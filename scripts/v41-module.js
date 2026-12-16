// v41 module: relationship graph + family tree, custom start, worldline
// comparison, achievements, chronicle digest, battle-log context lines,
// standalone-HTML save. Display / UI layer only — the engine, save format
// and audit are untouched, except that custom start drives the existing
// title-screen controls (Ql / Ju paths) so normal scenarios keep their
// exact determinism. Achievements live in localStorage, separate from saves.
// ---------- shared lookups ----------
const V41BYNAME = {};
at.forEach((p) => { V41BYNAME[p.name] = p.id; (p.aliases ?? []).forEach((a) => { if (a && a.name) V41BYNAME[a.name] = p.id; }); });
const V41DEF = (id) => at.find((p) => p.id === id);
const V41ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function V41DispName(g, p) { try { return dName(g, p); } catch (_) { return p.name; } }
// ---------- relationship derivation (data-grounded only) ----------
// Sources: (1) person notes that mention another person by name, classified
// by the kinship/role keyword attached to the mention; (2) shared surname
// (family houses); (3) shared work cast lists (works data). Nothing is
// invented: every edge carries the label of its source.
const V41ETYPE = {
  fam: { label: "家族", color: "#ffd23f", w: 5 },
  blood: { label: "一族（同姓）", color: "#c9a227", w: 2 },
  mentor: { label: "師弟", color: "#7ee0ff", w: 4 },
  rival: { label: "ライバル", color: "#ff5d73", w: 4 },
  love: { label: "恋愛・婚約", color: "#ff9de2", w: 4 },
  chain: { label: "上司・部下", color: "#9db1c7", w: 3 },
  rel: { label: "関連（ノート言及）", color: "#5b7186", w: 2 },
  work: { label: "同作品の共演", color: "#3d5a78", w: 1 },
};
const V41EDGES = new Map(); // "a|b" -> {a,b,types:Set,labels:[]}
const V41PARENTS = new Map(); // childId -> Set(parentId) from note statements
function v41AddEdge(a, b, type, label) {
  if (!a || !b || a === b) return;
  const k = a < b ? a + "|" + b : b + "|" + a;
  let e = V41EDGES.get(k);
  if (!e) { e = { a: a < b ? a : b, b: a < b ? b : a, types: new Set(), labels: [] }; V41EDGES.set(k, e); }
  e.types.add(type);
  if (label && !e.labels.includes(label)) e.labels.push(label);
}
function v41Surname(p) {
  const parts = String(p.name || "").split("・").filter(Boolean);
  if (parts.length < 2) return null;
  const s = parts[parts.length - 1];
  return s.length >= 2 ? s : null;
}
const V41FAMS = {}; // surname -> [personIds]
at.forEach((p) => { const s = v41Surname(p); if (s) (V41FAMS[s] = V41FAMS[s] || []).push(p.id); });
(function v41BuildEdges() {
  // (1) note mentions. Notes refer to people by short name (ブライト, ドズル…),
  // so a unique first-token form is also an accepted mention key.
  const tokCount = {};
  for (const p of at) { const t = String(p.name || "").split("・")[0]; if (t) tokCount[t] = (tokCount[t] || 0) + 1; }
  const shortOf = (p) => { const t = String(p.name || "").split("・")[0]; return t && t.length >= 3 && tokCount[t] === 1 && t !== p.name ? t : null; };
  for (const A of at) {
    const note = A.note || "";
    if (!note) continue;
    for (const B of at) {
      if (B.id === A.id) continue;
      const names = [B.name, ...((B.aliases ?? []).map((x) => x && x.name).filter(Boolean))];
      const sh = shortOf(B); if (sh) names.push(sh);
      let hit = null;
      for (const nm of names) { if (nm && note.includes(nm)) { hit = nm; break; } }
      if (!hit) continue;
      let done = false;
      const m = note.match(new RegExp(V41ESC(hit) + "の(実父|実母|父|母|兄|姉|弟|妹|息子|娘|妻|夫)"));
      if (m) {
        const w = m[1];
        v41AddEdge(A.id, B.id, "fam", `${A.name}は${B.name}の${w}`);
        if (w === "父" || w === "母" || w === "実父" || w === "実母") {
          if (!V41PARENTS.has(B.id)) V41PARENTS.set(B.id, new Set());
          V41PARENTS.get(B.id).add(A.id);
        }
        if (w === "息子" || w === "娘") {
          if (!V41PARENTS.has(A.id)) V41PARENTS.set(A.id, new Set());
          V41PARENTS.get(A.id).add(B.id);
        }
        done = true;
      }
      if (!done && /師匠|師事|弟子|教え子|教官/.test(note)) { v41AddEdge(A.id, B.id, "mentor", `${A.name}のノートに師弟関係の言及`); done = true; }
      if (!done && /宿敵|好敵手|ライバル/.test(note)) { v41AddEdge(A.id, B.id, "rival", `${A.name}のノートに宿敵・ライバルの言及`); done = true; }
      if (!done && /恋人|婚約|恋心|想いを寄せ/.test(note)) { v41AddEdge(A.id, B.id, "love", `${A.name}のノートに恋愛・婚約の言及`); done = true; }
      if (!done && /上司|部下|指揮下|配下/.test(note)) { v41AddEdge(A.id, B.id, "chain", `${A.name}のノートに上司・部下の言及`); done = true; }
      if (!done && /家族|一族|血縁|血筋/.test(note)) { v41AddEdge(A.id, B.id, "fam", `${A.name}のノートに家族・血縁の言及`); done = true; }
      if (!done) v41AddEdge(A.id, B.id, "rel", `${A.name}のノートで言及`);
    }
  }
  // (2) surname houses
  for (const s of Object.keys(V41FAMS)) {
    const ids = V41FAMS[s];
    if (ids.length < 2 || ids.length > 14) continue;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++)
      v41AddEdge(ids[i], ids[j], "blood", `同姓の一族（${s}）`);
  }
  // (3) work co-cast (first 4 listed per work)
  C4.forEach((wk) => {
    const names = String(wk.chars || "").split("、").map((x) => x.trim()).filter(Boolean).slice(0, 4);
    const ids = names.map((n) => V41BYNAME[n]).filter(Boolean);
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++)
      v41AddEdge(ids[i], ids[j], "work", `『${wk.title}』共演`);
  });
})();
function v41Neighbors(id) {
  const out = [];
  for (const e of V41EDGES.values()) {
    if (e.a !== id && e.b !== id) continue;
    const other = e.a === id ? e.b : e.a;
    let wsum = 0, top = null;
    for (const t of e.types) { wsum += V41ETYPE[t].w; if (!top || V41ETYPE[t].w > V41ETYPE[top].w) top = t; }
    out.push({ id: other, edge: e, w: wsum, top });
  }
  out.sort((x, y) => (y.w - x.w) || ((ba[y.id] ?? 0) - (ba[x.id] ?? 0)));
  return out;
}
function v41EdgeColor(e) { let top = "work"; for (const t of e.types) if (V41ETYPE[t].w > V41ETYPE[top].w) top = t; return V41ETYPE[top].color; }
// ---------- relationship graph / family tree panel ----------
function V41GraphPanel(e) {
  const g = e.game;
  const [tab, setTab] = Te(e.tab || "rel");
  const [center, setCenter] = Te(e.centerId || (g && g.life && g.life.pilotId) || "amuro");
  const [query, setQuery] = Te("");
  const [fam, setFam] = Te(() => {
    const c = V41DEF(center);
    const s = c && v41Surname(c);
    return (s && V41FAMS[s] && V41FAMS[s].length >= 2) ? s : (Object.keys(V41FAMS).filter((k) => V41FAMS[k].length >= 3).sort((a, b) => V41FAMS[b].length - V41FAMS[a].length)[0] || "");
  });
  const cdef = V41DEF(center);
  const nbsAll = tab === "rel" ? v41Neighbors(center).slice(0, 16) : [];
  const nbs = nbsAll.slice(0, 12);
  const W = 720, H = 500, CX = W / 2, CY = H / 2, R = 185;
  const famIds = (V41FAMS[fam] || []).slice();
  const genOf = (id, seen) => {
    seen = seen || new Set();
    if (seen.has(id)) return 0;
    seen.add(id);
    const ps = V41PARENTS.get(id);
    if (!ps || !ps.size) return 0;
    let mx = 0;
    ps.forEach((pid) => { if (famIds.includes(pid)) mx = Math.max(mx, genOf(pid, seen) + 1); });
    return mx;
  };
  const hasParents = famIds.some((id) => (V41PARENTS.get(id) || new Set()).size && [...(V41PARENTS.get(id) || [])].some((p) => famIds.includes(p)));
  let famRows = [];
  if (tab === "fam" && famIds.length) {
    if (hasParents) {
      const mx = Math.max(...famIds.map((id) => genOf(id)));
      for (let gi = 0; gi <= mx; gi++) famRows.push({ label: `第${gi + 1}世代`, ids: famIds.filter((id) => genOf(id) === gi) });
    } else {
      const sorted = famIds.slice().sort((a, b) => (V41DEF(a).from - V41DEF(b).from) || ((ba[b] ?? 0) - (ba[a] ?? 0)));
      const chunk = Math.ceil(sorted.length / Math.min(3, sorted.length));
      for (let i = 0; i < sorted.length; i += chunk) famRows.push({ label: `登場年順 ${i / chunk + 1}段目（親子関係の明記がないため推定）`, ids: sorted.slice(i, i + chunk) });
    }
  }
  const personBtn = (p, extra) => b("button", { type: "button", onClick: () => { try { window.__V34OPEN && window.__V34OPEN("pilot", p.id); } catch (_) {} }, className: "mono border border-[var(--border)] bg-black/40 px-2 py-1 text-[11px] hover:border-[var(--accent)]", children: [V41DispName(g, p), b("span", { className: "text-[var(--dim)]", children: ` UC${String(p.from).padStart(4, "0")}–${String(p.to).padStart(4, "0")}` })] }, "pb" + p.id);
  return w("div", { className: "fixed inset-0 z-[66] flex items-center justify-center bg-black/70 p-3", role: "dialog", "aria-label": "人物関係性グラフ", children:
    w("div", { className: "v29-panel max-h-[92dvh] w-full max-w-4xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4", children: [
      w("div", { className: "flex flex-wrap items-center gap-2", children: [
        b("h3", { className: "mono text-sm font-bold text-[var(--amber)]", children: "人物関係性グラフ／家系図" }),
        b("span", { className: "flex gap-1", children: [["rel", "関係図"], ["fam", "家系図"]].map(([v, l]) => b("button", { type: "button", onClick: () => setTab(v), className: "mono border px-2 py-1 text-[11px] " + (tab === v ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--dim)]"), children: l }, v)) }),
        b("button", { type: "button", "aria-label": "関係性グラフを閉じる", onClick: e.onClose, className: "mono ml-auto border border-[var(--border)] px-3 py-1 text-sm", children: "閉じる" }),
      ] }),
      tab === "rel" ? w(Xn, { children: [
        w("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
          b("input", { "aria-label": "中心人物を検索", value: query, onChange: (v) => setQuery(v.target.value), placeholder: "人物名で検索して中心に設定", className: "mono min-w-52 flex-1 border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-sm" }),
          b("span", { className: "mono text-[11px] text-[var(--dim)]", children: "線の色＝関係種別。ノードのタップで中心を移動、名前ボタンで人物カード。" }),
        ] }),
        query.trim() ? b("div", { className: "mt-1 flex flex-wrap gap-1", children: at.filter((p) => p.name.includes(query.trim())).slice(0, 8).map((p) => b("button", { type: "button", onClick: () => { setCenter(p.id); setQuery(""); }, className: "mono border border-[var(--border)] px-2 py-1 text-[11px]", children: p.name }, p.id)) }) : null,
        b("svg", { viewBox: `0 0 ${W} ${H}`, className: "mt-2 w-full border border-[#16202e] bg-black/40", children: [
          ...nbs.map((nb, ix) => {
            const ang = (ix / Math.max(1, nbs.length)) * Math.PI * 2 - Math.PI / 2;
            const x = CX + Math.cos(ang) * R, y = CY + Math.sin(ang) * (R * 0.78);
            return b("line", { x1: CX, y1: CY, x2: x, y2: y, stroke: v41EdgeColor(nb.edge), strokeWidth: 1 + Math.min(3, nb.w / 3), opacity: 0.75 }, "ln" + nb.id);
          }),
          ...nbs.map((nb, ix) => {
            const ang = (ix / Math.max(1, nbs.length)) * Math.PI * 2 - Math.PI / 2;
            const x = CX + Math.cos(ang) * R, y = CY + Math.sin(ang) * (R * 0.78);
            const p = V41DEF(nb.id);
            const nm = V41DispName(g, p);
            const short = nm.length > 11 ? nm.slice(0, 11) + "…" : nm;
            return w("g", { onClick: () => setCenter(nb.id), style: { cursor: "pointer" }, children: [
              b("circle", { cx: x, cy: y, r: 15, fill: "#0a1420", stroke: v41EdgeColor(nb.edge), strokeWidth: 1.6 }),
              b("text", { x: x, y: y + 28, fill: "#cfe3ff", fontSize: 10.5, textAnchor: "middle", children: short }),
            ] }, "nd" + nb.id);
          }),
          w("g", { children: [
            b("circle", { cx: CX, cy: CY, r: 26, fill: "#12263f", stroke: "var(--amber)", strokeWidth: 2 }),
            b("text", { x: CX, y: CY + 5, fill: "#fff", fontSize: 13, fontWeight: "bold", textAnchor: "middle", children: cdef ? V41DispName(g, cdef) : "" }),
          ] }, "center"),
        ] }),
        w("div", { className: "mt-2 flex flex-wrap gap-1.5", children: Object.keys(V41ETYPE).map((t) => b("span", { className: "mono border px-2 py-0.5 text-[10px]", style: { color: V41ETYPE[t].color, borderColor: V41ETYPE[t].color }, children: V41ETYPE[t].label }, t)) }),
        b("div", { className: "mt-2 space-y-1", children: nbsAll.map((nb) => { const p = V41DEF(nb.id); return w("p", { className: "text-xs leading-5 text-[var(--dim)]", children: [b("b", { className: "text-[var(--text)]", children: V41DispName(g, p) }), "：", nb.edge.labels.slice(0, 2).join("／")] }, "el" + nb.id); }) }),
        b("p", { className: "mt-2 text-[11px] leading-5 text-[var(--dim)]", children: "関係は人物DBのノート言及・同姓の一族・作品共演リストだけから構築しています（推測の関係は入れていません）。縁が薄い人物は共演のみが表示されます。" }),
      ] }) : w(Xn, { children: [
        w("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
          b("span", { className: "mono text-xs text-[var(--dim)]", children: "一族：" }),
          b("select", { "aria-label": "家系図の一族を選択", value: fam, onChange: (v) => setFam(v.target.value), className: "mono border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm", children: Object.keys(V41FAMS).filter((k) => V41FAMS[k].length >= 2).sort((a, b) => V41FAMS[b].length - V41FAMS[a].length).map((k) => b("option", { value: k, children: `${k}家（${V41FAMS[k].length}人）` }, k)) }),
          b("span", { className: "mono text-[11px] text-[var(--dim)]", children: hasParents ? "世代はノートの親子言及に基づきます" : "親子関係の明記がない一族は登場年順の推定配置です" }),
        ] }),
        b("div", { className: "mt-3 space-y-3", children: famRows.map((row, ri) => w("div", { className: "border border-[#16202e] bg-black/30 p-2", children: [
          b("p", { className: "mono text-[11px] text-[var(--amber)]", children: row.label }),
          b("div", { className: "mt-1.5 flex flex-wrap gap-1.5", children: row.ids.map((id) => personBtn(V41DEF(id))) }),
        ] }, "fr" + ri)) }),
        hasParents ? b("div", { className: "mt-2 space-y-1", children: famIds.flatMap((id) => { const ps = [...(V41PARENTS.get(id) || [])].filter((p) => famIds.includes(p)); return ps.map((pid) => w("p", { className: "text-xs text-[var(--dim)]", children: [`${V41DEF(pid).name} → ${V41DEF(id).name}（親子：ノートの言及に基づく）`] }, "pc" + pid + id)); }) }) : null,
        b("p", { className: "mt-2 text-[11px] leading-5 text-[var(--dim)]", children: "家系図は同姓の一族と、人物DBノートに明記された親子関係だけから作っています。血縁の明記がない同姓は「一族」としてまとめて表示します。" }),
      ] }),
    ] }) });
}
function V41RelBtns(e, i) {
  if (!i || !i.id) return null;
  const open = (tab) => { try { window.__V41UI && window.__V41UI.openGraph(i.id, tab); } catch (_) {} };
  return w("p", { className: "mono mt-2 flex gap-2", children: [
    b("button", { type: "button", onClick: () => open("rel"), className: "border border-[var(--accent)] px-2 py-1 text-[11px] text-[var(--accent)]", children: "関係図で見る" }, "rel"),
    b("button", { type: "button", onClick: () => open("fam"), className: "border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--dim)]", children: "家系図で見る" }, "fam"),
  ] });
}
// ---------- worldline comparison ----------
function v41CanonState(year) {
  const pilots = {};
  for (const p of at) pilots[p.id] = { alive: p.from <= year && year <= p.to, faction: p.faction, status: year < p.from ? "未登場" : year > p.to ? "正史では退場" : "存命（正史）" };
  const factions = {};
  for (const p of at) { if (p.from <= year && year <= p.to && p.faction !== "neutral") factions[p.faction] = { alive: true }; }
  return { year, month: 1, worldline: "canon", scenarioId: "(正史)", player: null, canon: 100, divergence: 0, pilots, factions, territories: null, seed: null };
}
function V41ComparePanel(e) {
  const g = e.game;
  const [saves, setSaves] = Te(null);
  const [selA, setSelA] = Te("current");
  const [selB, setSelB] = Te("canon");
  const [loaded, setLoaded] = Te({});
  const [err, setErr] = Te("");
  Dn(() => {
    let dead = false;
    (async () => {
      try {
        const r = await ws.listSaves({});
        if (!dead) setSaves((r.saves || []).filter((s) => s.slot !== "works-checklist"));
      } catch (_) { if (!dead) setSaves([]); }
    })();
    return () => { dead = true; };
  }, []);
  const loadOne = async (sel) => {
    if (sel === "current") return g;
    if (sel === "canon") return null; // built after the other side is known
    if (loaded[sel]) return loaded[sel];
    const r = await ws.loadGame({ slot: sel });
    if (!r.found) throw new Error("セーブが見つかりません");
    const st = JSON.parse(r.stateJson);
    try { Ka(st); } catch (_) {}
    setLoaded((m) => ({ ...m, [sel]: st }));
    return st;
  };
  const [pair, setPair] = Te(null);
  Dn(() => {
    let dead = false;
    (async () => {
      try {
        let A = await loadOne(selA), B = await loadOne(selB);
        const yr = (A && A.year) || (B && B.year) || (g && g.year) || 79;
        if (selA === "canon") A = v41CanonState(yr);
        if (selB === "canon") B = v41CanonState(yr);
        if (!dead) { setPair({ A, B }); setErr(""); }
      } catch (ex) { if (!dead) setErr(String((ex && ex.message) || ex)); }
    })();
    return () => { dead = true; };
  }, [selA, selB, saves]);
  const opts = [["current", "現在のゲーム"], ["canon", "正史の予定（人物DB基準）"], ...((saves || []).map((s) => [s.slot, `セーブ：${s.label}`]))];
  const sel = (val, set, label) => w("label", { className: "mono text-xs text-[var(--dim)]", children: [label, b("select", { "aria-label": label, value: val, onChange: (v) => set(v.target.value), className: "mono ml-1 border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm text-[var(--text)]", children: opts.map(([v, l]) => b("option", { value: v, children: l }, v)) })] });
  let body = null;
  if (err) body = b("p", { className: "mt-3 text-sm text-[var(--red)]", children: "読み込み失敗：" + err });
  else if (!pair || !pair.A || !pair.B) body = b("p", { className: "mt-3 text-sm text-[var(--dim)]", children: "読み込み中…" });
  else {
    const { A, B } = pair;
    const head = (S, tag) => w("div", { className: "border border-[var(--border)] bg-black/30 p-2", children: [
      b("p", { className: "mono text-[11px] text-[var(--amber)]", children: tag }),
      b("p", { className: "text-sm font-bold", children: S ? `${ct(S.year, S.month)}／${S.worldline === "gquuuuuux" ? "ジークアクス世界" : "正史軸"}／${S.player ? Y(S.player).name : "—"}` : "—" }),
      b("p", { className: "mono text-[11px] text-[var(--dim)]", children: S ? `正史度 ${Math.round(S.canon ?? 0)}%／改変度 ${Math.round(S.divergence ?? 0)}%／戦死 ${S.deaths ?? "—"}人／戦闘 ${S.battles ?? "—"}回` : "" }),
    ] }, tag);
    const terrN = (S, f) => S && S.territories ? Object.values(S.territories).filter((t) => t.owner === f).length : 0;
    const mainSet = new Set(Vo.flatMap((s) => s.factions || []));
    const fids = [...new Set([...Object.keys(A.factions || {}), ...Object.keys(B.factions || {})])].filter((f) => f !== "neutral" && (terrN(A, f) > 0 || terrN(B, f) > 0 || mainSet.has(f)));
    const frow = (fid) => {
      const fa = A.factions && A.factions[fid], fb = B.factions && B.factions[fid];
      const terr = (S, f) => S.territories ? Object.values(S.territories).filter((t) => t.owner === f).length : null;
      const pow = (S, f) => { try { return S.territories ? Math.round(gi(S, f)) : null; } catch (_) { return null; } };
      const cell = (v) => v === null || v === undefined ? "—" : v;
      return w("tr", { className: "border-b border-[#16202e]", children: [
        b("td", { className: "py-1 pr-2", style: { color: Y(fid).color }, children: Y(fid).short }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: fa ? (fa.alive ? "存続" : "滅亡") : "—" }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: cell(terr(A, fid)) }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: cell(pow(A, fid)) }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: cell(fa && fa.funds != null ? Math.round(fa.funds) : null) }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: fb ? (fb.alive ? "存続" : "滅亡") : "—" }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: cell(terr(B, fid)) }),
        b("td", { className: "py-1 pr-2 mono text-[11px]", children: cell(pow(B, fid)) }),
        b("td", { className: "py-1 mono text-[11px]", children: cell(fb && fb.funds != null ? Math.round(fb.funds) : null) }),
      ] }, fid);
    };
    const cand = at.filter((p) => (ba[p.id] ?? 0) >= 62 || (typeof V39PT !== "undefined" && (V39PT[p.id] ?? 9) <= 2));
    const diffs = cand.filter((p) => {
      const a = A.pilots && A.pilots[p.id], b2 = B.pilots && B.pilots[p.id];
      return !!a && !!b2 && !!a.alive !== !!b2.alive && !/未登場|別枝/.test(a.status || "") && !/未登場|別枝/.test(b2.status || "");
    }).slice(0, 60);
    body = w(Xn, { children: [
      w("div", { className: "mt-3 grid gap-2 sm:grid-cols-2", children: [head(A, "A"), head(B, "B")] }),
      b("div", { className: "mt-3 overflow-x-auto", children: b("table", { className: "w-full text-left text-xs", children: [
        b("thead", { children: w("tr", { className: "mono text-[var(--dim)]", children: [b("th", { children: "勢力" }), b("th", { children: "A 存続" }), b("th", { children: "A 領地" }), b("th", { children: "A 戦力" }), b("th", { children: "A 資金" }), b("th", { children: "B 存続" }), b("th", { children: "B 領地" }), b("th", { children: "B 戦力" }), b("th", { children: "B 資金" })] }) }),
        b("tbody", { children: fids.map(frow) }),
      ] }) }),
      b("h4", { className: "mono mt-4 text-xs font-bold text-[var(--amber)]", children: `主要人物の生死の差分（${diffs.length}件）` }),
      diffs.length ? b("div", { className: "mt-1 space-y-1", children: diffs.map((p) => { const a = A.pilots[p.id], b2 = B.pilots[p.id]; return w("p", { className: "text-xs leading-5", children: [
        b("button", { type: "button", onClick: () => { try { window.__V34OPEN && window.__V34OPEN("pilot", p.id); } catch (_) {} }, className: "font-bold underline decoration-dotted underline-offset-2", children: p.name }),
        `：Aでは${a.alive ? "生存" : "死亡・不在"}（${a.status || ""}）／Bでは${b2.alive ? "生存" : "死亡・不在"}（${b2.status || ""}）`,
      ] }, "pd" + p.id); }) }) : b("p", { className: "mt-1 text-xs text-[var(--dim)]", children: "主要人物の生死に差分はありません。" }),
      b("p", { className: "mt-2 text-[11px] leading-5 text-[var(--dim)]", children: "「正史の予定」は人物DBの活動期間（from–to）から作った近似です。勢力の領地・戦力・資金は正史側には存在しないため「—」になります。" }),
    ] });
  }
  return w("div", { className: "fixed inset-0 z-[66] flex items-center justify-center bg-black/70 p-3", role: "dialog", "aria-label": "世界線の比較", children:
    w("div", { className: "v29-panel max-h-[92dvh] w-full max-w-4xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4", children: [
      w("div", { className: "flex flex-wrap items-center gap-2", children: [
        b("h3", { className: "mono text-sm font-bold text-[var(--amber)]", children: "世界線の比較" }),
        sel(selA, setSelA, "比較元A"), sel(selB, setSelB, "比較先B"),
        b("button", { type: "button", "aria-label": "世界線の比較を閉じる", onClick: e.onClose, className: "mono ml-auto border border-[var(--border)] px-3 py-1 text-sm", children: "閉じる" }),
      ] }),
      body,
    ] }) });
}
// ---------- achievements ----------
const V41ACHKEY = "uc-worldos-v41-ach";
function v41AchLoad() { try { return JSON.parse(localStorage.getItem(V41ACHKEY) || '{"got":{}}'); } catch (_) { return { got: {} }; } }
function v41AchSave(s) { try { localStorage.setItem(V41ACHKEY, JSON.stringify(s)); } catch (_) {} }
const V41ACH = [
  { id: "start", title: "旅立ち", desc: "いずれかのモードでゲームを開始する", check: (g) => !!g },
  { id: "amuro93", title: "白い悪魔は死なない", desc: "アムロ・レイをUC0093まで生存させる", check: (g) => g.year >= 93 && !!(g.pilots && g.pilots.amuro && g.pilots.amuro.alive) },
  { id: "char93", title: "赤い彗星の帰還", desc: "シャア・アズナブルをUC0093まで生存させる", check: (g) => g.year >= 93 && !!(g.pilots && g.pilots.char && g.pilots.char.alive) },
  { id: "kamille88", title: "壊れなかった心", desc: "カミーユ・ビダンをUC0088まで生存させる", check: (g) => g.year >= 88 && !!(g.pilots && g.pilots.kamille && g.pilots.kamille.alive) },
  { id: "judau89", title: "ジュドーの時代", desc: "ジュドー・アーシタをUC0089まで生存させる", check: (g) => g.year >= 89 && !!(g.pilots && g.pilots.judau && g.pilots.judau.alive) },
  { id: "banagher97", title: "可能性の獣", desc: "バナージ・リンクスをUC0097まで生存させる", check: (g) => g.year >= 97 && !!(g.pilots && g.pilots.banagher && g.pilots.banagher.alive) },
  { id: "hathaway106", title: "閃光の先へ", desc: "ハサウェイ・ノアをUC0106まで生存させる", check: (g) => g.year >= 106 && !!(g.pilots && g.pilots.hathaway && g.pilots.hathaway.alive) },
  { id: "uso154", title: "Vの時代まで", desc: "ウッソ・エヴィンをUC0154まで生存させる", check: (g) => g.year >= 154 && !!(g.pilots && g.pilots.uso && g.pilots.uso.alive) },
  { id: "gq", title: "赤いガンダムの世界", desc: "ジークアクス世界に到達する", check: (g) => g.worldline === "gquuuuuux" },
  { id: "diverge50", title: "歴史の書き換え", desc: "歴史改変度50%以上に到達する", check: (g) => (g.divergence ?? 0) >= 50 },
  { id: "canon90", title: "正史の守護者", desc: "UC0087以降も正史再現度90%以上を保つ", check: (g) => g.year >= 87 && (g.canon ?? 0) >= 90 },
  { id: "terr25", title: "大勢力", desc: "自勢力の領地を25拠点以上にする", check: (g) => { try { return Jt(g, g.player).length >= 25; } catch (_) { return false; } } },
  { id: "terrall", title: "全拠点制圧", desc: "いずれかの勢力が全拠点を制圧する", check: (g) => { try { return Object.keys(g.factions).some((f) => f !== "neutral" && g.factions[f] && g.factions[f].alive && Jt(g, f).length >= Jn.length); } catch (_) { return false; } } },
  { id: "kills15", title: "エースの誕生", desc: "いずれかのパイロットの撃墜数が15以上になる", check: (g) => Object.values(g.pilotRides || {}).some((r) => (r.kills ?? 0) >= 15) },
  { id: "kills40", title: "撃墜王", desc: "いずれかのパイロットの撃墜数が40以上になる", check: (g) => Object.values(g.pilotRides || {}).some((r) => (r.kills ?? 0) >= 40) },
  { id: "battles100", title: "百戦錬磨の世界", desc: "累計戦闘数が100回以上になる", check: (g) => (g.battles ?? 0) >= 100 },
  { id: "year100", title: "一世紀を見た", desc: "UC0100に到達する", check: (g) => g.year >= 100 },
  { id: "year153", title: "長期キャンペーン完走圏", desc: "UC0153に到達する", check: (g) => g.year >= 153 },
  { id: "ending", title: "結末到達", desc: "いずれかの結末に到達する", check: (g) => !!g.ending },
  { id: "life_general", title: "提督への階段", desc: "人生モードで階級が提督（少将）以上になる", check: (g) => !!(g.life && (g.life.rank ?? 0) >= 5) },
  { id: "life_leader", title: "指導者の座", desc: "人生モードで勢力の指導者になる", check: (g) => !!(g.life && (g.life.status === "leader" || (g.life.rank ?? 0) >= 7)) },
  { id: "life_gen2", title: "受け継がれる意志", desc: "人生モードで第2代以降へ継承する", check: (g) => !!(g.life && (g.life.generation ?? 1) >= 2) },
  { id: "life_married", title: "伴侶", desc: "人生モードで結婚する", check: (g) => !!(g.life && g.life.partnerId) },
  { id: "life_alias", title: "異名持ち", desc: "人生モードで異名を獲得する", check: (g) => !!(g.life && g.life.alias) },
];
function v41AchCheck(g) {
  if (!g) return [];
  const st = v41AchLoad();
  const got = [];
  for (const a of V41ACH) {
    if (st.got[a.id]) continue;
    let ok = false;
    try { ok = !!a.check(g); } catch (_) {}
    if (ok) { st.got[a.id] = { g: ct(g.year, g.month), r: new Date().toISOString() }; got.push(a); }
  }
  if (got.length) v41AchSave(st);
  return got;
}
function V41AchPanel(e) {
  const st = v41AchLoad();
  const n = Object.keys(st.got).length;
  return w("div", { className: "fixed inset-0 z-[66] flex items-center justify-center bg-black/70 p-3", role: "dialog", "aria-label": "実績", children:
    w("div", { className: "v29-panel max-h-[92dvh] w-full max-w-3xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4", children: [
      w("div", { className: "flex flex-wrap items-center gap-2", children: [
        b("h3", { className: "mono text-sm font-bold text-[var(--amber)]", children: `実績（${n}／${V41ACH.length}）` }),
        b("span", { className: "mono text-[11px] text-[var(--dim)]", children: "実績はこの端末に記録され、セーブデータとは別に保持されます。観戦・代行でも取得できます。" }),
        b("button", { type: "button", "aria-label": "実績を閉じる", onClick: e.onClose, className: "mono ml-auto border border-[var(--border)] px-3 py-1 text-sm", children: "閉じる" }),
      ] }),
      b("div", { className: "mt-3 grid gap-2 sm:grid-cols-2", children: V41ACH.map((a) => { const got = st.got[a.id]; return w("div", { className: "border p-3 " + (got ? "border-[var(--amber)] bg-[#171208]" : "border-[var(--border)] bg-black/30"), children: [
        b("p", { className: "font-bold " + (got ? "text-[var(--amber)]" : "text-[var(--dim)]"), children: (got ? "🏆 " : "🔒 ") + a.title }),
        b("p", { className: "mt-1 text-xs leading-5 text-[var(--dim)]", children: a.desc }),
        got ? b("p", { className: "mono mt-1 text-[11px] text-[var(--dim)]", children: `取得：${got.g}（${new Date(got.r).toLocaleDateString("ja-JP")}）` }) : null,
      ] }, a.id); }) }),
    ] }) });
}
// ---------- chronicle digest ----------
function v41DigestItems(g) {
  const items = [];
  const score = (en) => {
    const txt = (en.title || "") + " " + (en.narration || "") + " " + ((en.thoughts || []).join(" "));
    let s = 0;
    if (/分岐|ジークアクス|世界線/.test(txt)) s += 5;
    if (/時代遷移|新時代/.test(txt)) s += 4;
    if (/滅亡|消滅|壊滅/.test(txt)) s += 4;
    if (/戦死|散る|命を落と/.test(txt)) s += 3;
    if (/指導者|総帥|即位|就任|後継/.test(txt)) s += 3;
    if (/終戦|停戦|統一|制圧/.test(txt)) s += 3;
    if (/陥落|奪取|奪還/.test(txt)) s += 2;
    if (/乗り換え/.test(txt)) s += 1;
    return s;
  };
  (g.chronicle || []).forEach((en, ix) => {
    const s = score(en) + (ix === 0 ? 3 : 0);
    if (s >= 3) items.push({ date: en.date, title: en.title, text: en.narration || "", en, key: "c" + ix });
  });
  for (const p of at) {
    if (!((ba[p.id] ?? 0) >= 76 || (typeof V39PT !== "undefined" && (V39PT[p.id] ?? 9) <= 2))) continue;
    const tl = (g.pilotTimeline && g.pilotTimeline[p.id]) || [];
    for (const t of tl) {
      if (t.kind === "戦死" || t.kind === "死亡") items.push({ date: ct(t.year, t.month), title: `${V41DispName(g, p)} 戦死`, text: [t.title, t.detail, t.cause ? `原因：${t.cause}` : "", t.place ? `場所：${t.place}` : ""].filter(Boolean).join("／"), pid: p.id, key: "d" + p.id + t.year + t.month });
    }
  }
  const parse = (d) => { const m = /(\d+)\.(\d+)/.exec(d || ""); return m ? (+m[1]) * 12 + (+m[2]) : 0; };
  items.sort((a, b) => parse(a.date) - parse(b.date));
  return items.slice(0, 48);
}
function V41DigestPanel(e) {
  const g = e.game;
  const items = g ? v41DigestItems(g) : [];
  return w("div", { className: "fixed inset-0 z-[66] flex items-center justify-center bg-black/70 p-3", role: "dialog", "aria-label": "年代記 総集編", children:
    w("div", { className: "v29-panel max-h-[92dvh] w-full max-w-3xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4", children: [
      w("div", { className: "flex flex-wrap items-center gap-2", children: [
        b("h3", { className: "mono text-sm font-bold text-[var(--amber)]", children: "年代記 総集編（ダイジェスト）" }),
        b("span", { className: "mono text-[11px] text-[var(--dim)]", children: `${items.length}件の節目` }),
        b("button", { type: "button", "aria-label": "総集編を閉じる", onClick: e.onClose, className: "mono ml-auto border border-[var(--border)] px-3 py-1 text-sm", children: "閉じる" }),
      ] }),
      items.length ? b("div", { className: "mt-3 space-y-2", children: items.map((it) => w("article", { className: "border-b border-[#16202e] pb-2", children: [
        w("p", { className: "mono text-[11px] text-[var(--dim)]", children: [it.date] }),
        b("h5", { className: "font-bold", children: it.title }),
        it.text ? b("p", { className: "mt-0.5 text-sm leading-6 text-[var(--dim)]", children: it.text }) : null,
        w("p", { className: "mt-1 flex gap-2", children: [
          it.en ? b("button", { type: "button", onClick: () => { try { const bid = v34ChronicleBase(it.en); if (bid && window.__V34HL) window.__V34HL(bid); } catch (_) {} }, className: "mono border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--dim)]", children: "盤で表示" }, "hl") : null,
          it.pid ? b("button", { type: "button", onClick: () => { try { window.__V34OPEN && window.__V34OPEN("pilot", it.pid); } catch (_) {} }, className: "mono border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--dim)]", children: "人物カード" }, "pc") : null,
        ] }),
      ] }, it.key)) }) : b("p", { className: "mt-3 text-sm text-[var(--dim)]", children: "まだ節目が記録されていません。歴史が動くと、ここに総集編が編まれます。" }),
      b("p", { className: "mt-2 text-[11px] leading-5 text-[var(--dim)]", children: "分岐・時代遷移・勢力滅亡・指導者交代・主要人物の戦死など、年代記の節目だけを抜き出しています。全話は世界線タブの年代記で読めます。" }),
    ] }) });
}
function V41DigestBar(e) {
  return w("div", { className: "mb-2 flex items-center gap-2 border border-[var(--border)] bg-black/30 px-2 py-1.5", children: [
    b("span", { className: "mono text-[11px] text-[var(--dim)]", children: "年代記の見方：" }),
    b("button", { type: "button", onClick: () => { try { window.__V41UI && window.__V41UI.openDigest(); } catch (_) {} }, className: "mono border border-[var(--amber)] px-2 py-1 text-[11px] text-[var(--amber)]", children: "総集編（節目だけ）で見る" }),
    b("span", { className: "mono text-[11px] text-[var(--dim)]", children: "← 節目だけのダイジェスト表示に切り替え" }),
  ] });
}
// ---------- battle-log context lines (display layer) ----------
const V41CTXCACHE = new WeakMap();
const V41NAMES = at.map((p) => ({ name: p.name, id: p.id })).sort((a, b) => b.name.length - a.name.length);
function v41CtxCompute(g, en) {
  const text = en.text || "";
  if (!/攻撃|侵攻|陥落|防衛|交戦|戦闘|撃破|進撃|迎撃|制圧|奪還|占領/.test(text) && !/戦闘|交戦|侵攻/.test(en.kind || "")) return null;
  const facts = [];
  const pids = [];
  for (const cand of V41NAMES) { if (pids.length >= 3) break; if (text.includes(cand.name) && !pids.includes(cand.id)) pids.push(cand.id); }
  if (pids.length >= 2) {
    outer: for (const wk of C4) {
      const chars = wk.chars || "";
      if (pids.every((pid) => { const d = V41DEF(pid); return d && chars.includes(d.name); })) { facts.push(`因縁の対峙：『${wk.title}』以来の間柄`); break outer; }
    }
  }
  let baseName = null, baseId = null;
  try { baseId = typeof v34FindBase === "function" ? v34FindBase(text) : null; } catch (_) {}
  if (baseId) { const bd = ft(baseId); baseName = bd && bd.name; }
  if (baseName) {
    let n = 0;
    for (const l of (g.log || [])) { if (l !== en && (l.text || "").includes(baseName) && /攻撃|侵攻|陥落|防衛|交戦|戦闘|撃破|制圧|奪還/.test(l.text || "")) n++; }
    if (n >= 1) facts.push(`${baseName}での交戦は通算${n + 1}度目`);
  }
  if (pids.length && baseName) {
    for (const pid of pids) {
      const rides = (typeof I4 !== "undefined" && I4[pid]) || [];
      const past = rides.filter((r) => (r.year ?? 0) < g.year - 1).map((r) => r.name);
      const cur = g.pilotRides && g.pilotRides[pid] ? g.pilotRides[pid].current : null;
      const hit = past.find((nm) => nm && nm !== cur && text.includes(nm));
      if (hit) { const d = V41DEF(pid); facts.push(`${d ? d.name : ""}のかつての乗機「${hit}」がこの戦場に`); break; }
    }
  }
  {
    const fnames = [];
    for (const f of Ho) { const nm = f.name || f.short; if (nm && text.includes(nm)) fnames.push(nm); if (fnames.length >= 2) break; }
    if (fnames.length >= 2) {
      let n = 0;
      for (const l of (g.log || [])) { if (l !== en && l.kind === "戦闘" && fnames.every((nm) => (l.text || "").includes(nm))) n++; }
      if (n >= 1) facts.push(`${fnames[0]}と${fnames[1]}の交戦は通算${n + 1}度目`);
    }
  }
  if (!facts.length) return null;
  return b("span", { className: "v41-ctx", children: "―― " + facts.slice(0, 2).join("／") });
}
function V41Ctx(g, en) {
  if (!g || !en) return null;
  if (V41CTXCACHE.has(en)) return V41CTXCACHE.get(en);
  let out = null;
  try { out = v41CtxCompute(g, en); } catch (_) { out = null; }
  V41CTXCACHE.set(en, out);
  return out;
}
// ---------- custom start (drives the existing title controls) ----------
function v41Sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function v41ClickLabel(label) {
  const els = [...document.querySelectorAll("button")];
  const el = els.find((x) => x.getAttribute("aria-label") === label);
  if (el) { try { el.scrollIntoView({ block: "center" }); } catch (_) {} el.click(); return true; }
  return false;
}
function v41SetInput(el, val) {
  if (!el) return false;
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}
function V41Title() {
  const [open, setOpen] = Te(false);
  const [mode, setMode] = Te("faction");
  const [play, setPlay] = Te("manual");
  const [scId, setScId] = Te("side7");
  const [fid, setFid] = Te("fed");
  const [pid, setPid] = Te("amuro");
  const [seed, setSeed] = Te("");
  const [note, setNote] = Te("");
  const [achOpen, setAchOpen] = Te(false);
  const sc = Vo.find((s) => s.id === scId) || Vo[0];
  const factions = (sc.factions || []).filter((f) => f !== "neutral");
  const pilots = (() => {
    try { if (typeof CA === "function") return CA(scId); } catch (_) {}
    return at.filter((p) => !p.branch && p.from <= sc.year + 3).map((def) => ({ def, startFaction: def.faction, early: def.from > sc.year }));
  })();
  const start = async () => {
    setNote("タイトル画面の操作を自動で進めています…");
    try {
      if (mode === "life") { v41ClickLabel("モード 人生モード"); await v41Sleep(200); v41ClickLabel("実在キャラから選ぶ"); await v41Sleep(120); }
      else if (mode === "watch") { v41ClickLabel("モード AI観戦"); await v41Sleep(200); }
      else { v41ClickLabel("モード 勢力モード"); await v41Sleep(200); }
      v41ClickLabel(`シナリオ ${sc.name}`);
      await v41Sleep(250);
      if (mode !== "life") { const f = Y(factions.includes(fid) ? fid : factions[0]); v41ClickLabel(`勢力 ${f.name}`); await v41Sleep(150); }
      if (mode === "faction" && play !== "manual") { v41ClickLabel(`プレイ方法 ${play === "watch" ? "AI観戦" : "AI代行"}`); await v41Sleep(150); }
      if (seed.trim()) { v41SetInput(document.getElementById("seed-input"), seed.trim()); await v41Sleep(120); }
      if (mode === "life") {
        const target = pilots.find((x) => x.def.id === pid) || pilots[0];
        if (target) {
          v41SetInput(document.querySelector('input[aria-label="人物を検索"]'), target.def.name);
          await v41Sleep(350);
          v41ClickLabel(`人物 ${target.def.name}`);
          await v41Sleep(200);
        }
      }
      const sb = document.querySelector('button[aria-label="シミュレーション開始"]');
      if (!sb) { setNote("開始ボタンが見つかりませんでした。タイトル画面の表示を確認してください。"); return; }
      sb.click();
      await v41Sleep(900);
      const g = window.__WG;
      const okk = !!g && g.scenarioId === scId && (mode === "life" ? (g.life && g.life.pilotId === pid) : (mode === "watch" ? true : g.player === (factions.includes(fid) ? fid : factions[0])));
      setNote(okk ? "カスタム開始できました。" : "開始は実行されましたが、条件の一致を確認できませんでした。画面を確認してください。");
      if (okk) setOpen(false);
    } catch (ex) { setNote("失敗：" + String((ex && ex.message) || ex)); }
  };
  return w(Xn, { children: [
    w("div", { className: "v41-titlebar", children: [
      b("button", { type: "button", onClick: () => setOpen(true), className: "v41-tbtn", children: "🎯 カスタム開始" }, "cs"),
      b("button", { type: "button", onClick: () => setAchOpen(true), className: "v41-tbtn", children: "🏆 実績" }, "ach"),
    ] }, "bar"),
    achOpen ? b(V41AchPanel, { onClose: () => setAchOpen(false) }, "achp") : null,
    open ? w("div", { className: "fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3", role: "dialog", "aria-label": "カスタム開始", children:
      w("div", { className: "v29-panel max-h-[92dvh] w-full max-w-2xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4", children: [
        w("div", { className: "flex flex-wrap items-center gap-2", children: [
          b("h3", { className: "mono text-sm font-bold text-[var(--amber)]", children: "カスタム開始（シナリオエディタ）" }),
          b("button", { type: "button", "aria-label": "カスタム開始を閉じる", onClick: () => setOpen(false), className: "mono ml-auto border border-[var(--border)] px-3 py-1 text-sm", children: "閉じる" }),
        ] }),
        b("p", { className: "mt-2 text-xs leading-5 text-[var(--dim)]", children: "開始年（シナリオ）・勢力・主人公を自由に組み合わせて開始します。開始は通常の開始処理（タイトル画面の選択）を通るため、通常シナリオの決定性は変わりません。存在しない勢力や時代の合わない人物は選べないようになっています。" }),
        w("div", { className: "mt-3 space-y-3", children: [
          w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: "モード" }),
            b("div", { className: "mt-1 flex flex-wrap gap-1.5", children: [["faction", "勢力モード"], ["life", "人生モード"], ["watch", "AI観戦"]].map(([v, l]) => b("button", { type: "button", onClick: () => setMode(v), className: "mono border px-3 py-2 text-sm " + (mode === v ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--dim)]"), children: l }, v)) }),
          ] }),
          mode === "faction" ? w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: "プレイ方法" }),
            b("div", { className: "mt-1 flex flex-wrap gap-1.5", children: [["manual", "手動プレイ"], ["watch", "AI観戦"], ["proxy", "AI代行"]].map(([v, l]) => b("button", { type: "button", onClick: () => setPlay(v), className: "mono border px-3 py-2 text-sm " + (play === v ? "border-[var(--accent)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--dim)]"), children: l }, v)) }),
          ] }) : null,
          w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: "開始年／シナリオ" }),
            b("select", { "aria-label": "カスタム開始のシナリオ", value: scId, onChange: (v) => { setScId(v.target.value); const s2 = Vo.find((x) => x.id === v.target.value); if (s2 && !s2.factions.includes(fid)) setFid(s2.factions.find((f) => f !== "neutral") || "fed"); }, className: "mono mt-1 w-full border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm", children: Vo.map((s) => b("option", { value: s.id, children: `${ct(s.year, s.month)} ${s.name}` }, s.id)) }),
          ] }),
          mode !== "life" ? w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: mode === "watch" ? "視点勢力" : "自勢力" }),
            b("div", { className: "mt-1 flex flex-wrap gap-1.5", children: factions.map((f) => { const F = Y(f); return b("button", { type: "button", onClick: () => setFid(f), className: "mono border px-3 py-2 text-sm font-bold", style: { borderColor: fid === f ? F.color : "var(--border)", color: F.color }, children: "● " + F.name }, f); }) }),
          ] }) : w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: `主人公（このシナリオで選べる${pilots.length}人）` }),
            b("select", { "aria-label": "カスタム開始の主人公", value: pid, onChange: (v) => setPid(v.target.value), className: "mono mt-1 w-full border border-[var(--border)] bg-[var(--surface2)] px-2 py-2 text-sm", children: pilots.map((x) => b("option", { value: x.def.id, children: `${x.def.name}（${Y(x.startFaction).short}／${x.def.role}）${x.early ? " ※早期登場" : ""}` }, x.def.id)) }),
          ] }),
          w("div", { children: [
            b("p", { className: "mono text-xs text-[var(--dim)]", children: "ランダムシード（任意）" }),
            b("input", { "aria-label": "カスタム開始のシード", inputMode: "numeric", value: seed, onChange: (v) => setSeed(v.target.value.replace(/[^0-9-]/g, "")), placeholder: "空欄でランダム", className: "mono mt-1 w-44 border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-sm" }),
          ] }),
        ] }),
        b("button", { type: "button", onClick: start, className: "mono mt-4 w-full bg-[var(--accent)] px-6 py-3 text-base font-bold text-[var(--on-accent)]", children: "▶ この条件で開始" }),
        note ? b("p", { role: "status", className: "mono mt-2 border border-[var(--amber)] p-2 text-xs text-[var(--amber)]", children: note }) : null,
      ] }) }, "panel") : null,
  ] });
}
// ---------- host ----------
function v41SaveHtml() {
  try {
    const html = "<!doctype html>\n" + document.documentElement.outerHTML;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "uc-worldos-v41-2026-12-16.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  } catch (_) { return false; }
}
function V41Host(e) {
  const [panel, setPanel] = Te(null); // graph|compare|ach|digest
  const [center, setCenter] = Te("amuro");
  const [gtab, setGtab] = Te("rel");
  const [note, setNote] = Te("");
  const g = (typeof window !== "undefined" && window.__WG) || e.game;
  Dn(() => {
    window.__V41UI = {
      openGraph: (id, tab) => { if (id) setCenter(id); setGtab(tab || "rel"); setPanel("graph"); },
      openDigest: () => setPanel("digest"),
      openCompare: () => setPanel("compare"),
      openAch: () => setPanel("ach"),
    };
    return () => { window.__V41UI = null; };
  }, []);
  Dn(() => {
    const id = setInterval(() => {
      const gg = window.__WG;
      if (!gg) return;
      const got = v41AchCheck(gg);
      if (got.length) { setNote("🏆 実績解除：" + got.map((a) => a.title).join("／")); setTimeout(() => setNote(""), 6000); }
    }, 2500);
    return () => clearInterval(id);
  }, []);
  const btn = (label, p, key) => b("button", { type: "button", onClick: () => setPanel(p), className: "v41-tbtn", children: label }, key);
  return w(Xn, { children: [
    w("div", { className: "v41-toolbar", children: [
      btn("関係図", "graph", "t1"),
      btn("世界線比較", "compare", "t2"),
      btn("🏆 実績", "ach", "t3"),
      btn("総集編", "digest", "t4"),
      b("button", { type: "button", onClick: () => { if (v41SaveHtml()) { setNote("ローカル版HTMLを保存しました"); setTimeout(() => setNote(""), 4000); } }, className: "v41-tbtn", children: "HTML保存" }, "t5"),
      note ? b("span", { className: "v41-note", children: note }, "tn") : null,
    ] }, "toolbar"),
    panel === "graph" && g ? b(V41GraphPanel, { game: g, centerId: center, tab: gtab, onClose: () => setPanel(null) }, "pg") : null,
    panel === "compare" && g ? b(V41ComparePanel, { game: g, onClose: () => setPanel(null) }, "pc") : null,
    panel === "ach" ? b(V41AchPanel, { onClose: () => setPanel(null) }, "pa") : null,
    panel === "digest" && g ? b(V41DigestPanel, { game: g, onClose: () => setPanel(null) }, "pd") : null,
  ] });
}
