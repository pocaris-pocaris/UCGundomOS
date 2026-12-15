// ===== v34: 実体カード／戦火マップ／タイムライン帯／顔スロット（UI層のみ） =====
// このファイルは edit-ui-v34.mjs がバンドル末尾へ文として追加する。
// バンドルのトップレベル名（at=人物, Ki=MS, Ho=勢力, Jn=拠点, I4=搭乗履歴,
// Y=factionById, ft=territoryById, Kr=pilotRideView, Jt=ownedTerritories,
// gi=factionPower, Gu=scenarioById, ct=dateLabel, w/b=要素生成, Te=useState,
// I1=PilotDetail, A1=MiniBar, v25DisplayAlias=異名）を共有スコープで使う。
// 注意: このフレームワークでは children は props 内に置く（第3引数は key）。
var V34STOP = new Set(["レイ", "マス", "連邦軍", "ジオン軍", "地球", "宇宙", "月", "作戦", "戦闘", "部隊", "艦隊", "司令", "総帥", "将軍", "大佐", "中佐", "少佐", "大尉", "中尉", "少尉", "曹長", "軍曹", "伍長", "兵長"]);
var v34Surfaces = null;
var v34ByFirst = null;
function v34BuildSurfaces() {
  if (v34Surfaces) return v34Surfaces;
  const list = [];
  const push = (s, kind, id) => {
    if (!s) return;
    s = String(s).trim();
    if (s.length < 2 || V34STOP.has(s)) return;
    list.push({ s, kind, id });
  };
  for (const p of at) {
    push(p.name, "pilot", p.id);
    const base = p.name.replace(/（.*?）/g, "");
    if (base !== p.name) push(base, "pilot", p.id);
    const m = p.name.match(/（(.+?)）/);
    if (m) push(m[1], "pilot", p.id);
    for (const part of base.split("・")) push(part, "pilot", p.id);
  }
  for (const m of Ki) { push(m.name, "ms", m.id); const sh = m.name.replace(/^[A-Za-z0-9][A-Za-z0-9\-+.]*\s+/, ""); if (sh !== m.name) push(sh, "ms", m.id); }
  for (const pid of Object.keys(I4)) for (const e of I4[pid]) if (e.msId) { push(e.name, "ms", e.msId); const sh = e.name.replace(/^[A-Za-z0-9][A-Za-z0-9\-+.]*\s+/, ""); if (sh !== e.name) push(sh, "ms", e.msId); }
  for (const f of Ho) {
    if (f.id === "neutral") continue;
    push(f.name, "faction", f.id);
    push(f.short, "faction", f.id);
  }
  const pri = { pilot: 0, ms: 1, faction: 2 };
  const seen = new Map();
  for (const e of list) {
    const cur = seen.get(e.s);
    if (!cur || pri[e.kind] < pri[cur.kind]) seen.set(e.s, e);
  }
  v34Surfaces = [...seen.values()];
  v34ByFirst = new Map();
  for (const e of v34Surfaces) {
    const k = e.s[0];
    if (!v34ByFirst.has(k)) v34ByFirst.set(k, []);
    v34ByFirst.get(k).push(e);
  }
  for (const arr of v34ByFirst.values()) arr.sort((a, b2) => b2.s.length - a.s.length);
  return v34Surfaces;
}
function v34Segments(text) {
  if (typeof text !== "string" || !text) return [text];
  v34BuildSurfaces();
  const out = [];
  let buf = "", i = 0;
  while (i < text.length) {
    const cand = v34ByFirst.get(text[i]);
    let hit = null;
    if (cand) for (const e of cand) if (text.startsWith(e.s, i)) { hit = e; break; }
    if (hit) {
      if (buf) { out.push(buf); buf = ""; }
      out.push(hit);
      i += hit.s.length;
    } else { buf += text[i]; i++; }
  }
  if (buf) out.push(buf);
  return out;
}
function v34Ent(text) {
  if (typeof text !== "string") return text;
  return v34Segments(text).map((seg, ix) => typeof seg === "string" ? seg
    : b("button", { type: "button", className: "v34-ent", "aria-label": seg.s + "のカードを開く", onClick: () => window.__V34OPEN && window.__V34OPEN(seg.kind, seg.id), children: seg.s }, "v34e" + ix));
}
function v34FindBase(text) {
  if (!text) return null;
  const names = [...Jn].sort((a, b2) => b2.name.length - a.name.length);
  for (const t of names) {
    if (text.includes(t.name)) return t.id;
    const short = t.name.replace(/（.*?）/g, "");
    if (short.length >= 3 && text.includes(short)) return t.id;
  }
  return null;
}
function v34ChronicleBase(m) {
  return v34FindBase((m.narration || "") + " " + (m.montage || []).join(" "));
}
var v34RideMap = null;
function v34RideNameToMs() {
  if (v34RideMap) return v34RideMap;
  const map = {};
  for (const m of Ki) map[m.name] = m.id;
  for (const pid of Object.keys(I4)) for (const e of I4[pid]) if (e.msId) map[e.name] = e.msId;
  v34RideMap = map;
  return map;
}
function v34MsIdForRide(pilotId, rideName) {
  if (!rideName) return null;
  const chain = I4[pilotId] || [];
  const hit = chain.find((e) => e.name === rideName);
  if (hit && hit.msId) return hit.msId;
  const map = v34RideNameToMs();
  if (map[rideName]) return map[rideName];
  const ms = Ki.find((m) => rideName.includes(m.name));
  return ms ? ms.id : null;
}
// ---------- 顔スロット（UI層レジストリ。セーブには含めない） ----------
var V34FACEKEY = "uc-worldos-faces-v1";
function v34Faces() {
  try { return JSON.parse(localStorage.getItem(V34FACEKEY) || "{}"); } catch (_) { return {}; }
}
function v34Face(id) { return v34Faces()[id] || null; }
function v34SetFace(id, dataUrl) {
  const all = v34Faces();
  if (dataUrl) all[id] = dataUrl; else delete all[id];
  try { localStorage.setItem(V34FACEKEY, JSON.stringify(all)); } catch (_) {}
  try { window.dispatchEvent(new Event("v34face")); } catch (_) {}
}
function V34FaceView({ id, fb }) {
  const [, setN] = Te(0);
  Dn(() => {
    const h = () => setN((x) => x + 1);
    window.addEventListener("v34face", h);
    return () => window.removeEventListener("v34face", h);
  }, []);
  const u = v34Face(id);
  return u ? w("img", { src: u, className: "h-full w-full object-cover", alt: "登録された顔画像" }) : (fb || null);
}
function v34FaceImg(id, fb) {
  return b(V34FaceView, { id, fb });
}
function V34FaceCtl({ pilotId }) {
  const [n, setN] = Te(0);
  const has = !!v34Face(pilotId);
  const onFile = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      try {
        const sc = Math.min(1, 192 / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        v34SetFace(pilotId, cv.toDataURL("image/jpeg", 0.85));
      } catch (_) {}
      URL.revokeObjectURL(url);
      setN(n + 1);
    };
    img.onerror = () => { URL.revokeObjectURL(url); };
    img.src = url;
  };
  return w("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: [
    b("label", { className: "mono cursor-pointer border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--dim)]", children: [has ? "顔画像を変更" : "顔画像を登録", w("input", { type: "file", accept: "image/*", className: "hidden", onChange: onFile })] }, "facelabel"),
    has ? b("button", { type: "button", className: "mono border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--dim)]", onClick: () => { v34SetFace(pilotId, null); setN(n + 1); }, children: "顔画像を削除" }, "facedel") : null,
    b("span", { className: "mono text-[10px] leading-4 text-[var(--dim)]", children: "顔画像はこの端末にのみ保存され、セーブデータには含まれません" }, "facenote"),
  ] });
}
// ---------- 戦闘集計（戦火マップ／リンク太さ） ----------
var v34BCCache = { key: "", val: null };
function v34BattleCounts(g) {
  const key = g.turn + ":" + (g.battles || 0) + ":" + (g.deaths || 0);
  if (v34BCCache.key === key && v34BCCache.val) return v34BCCache.val;
  const counts = {};
  let total = 0;
  const tl = g.pilotTimeline || {};
  for (const pid of Object.keys(tl)) for (const e of tl[pid]) {
    if (e.kind !== "戦闘") continue;
    total++;
    if (e.place) {
      const t = Jn.find((x) => x.name === e.place || x.name.replace(/（.*?）/g, "") === e.place);
      if (t) counts[t.id] = (counts[t.id] || 0) + 1;
    }
  }
  v34BCCache = { key, val: { counts, total } };
  return v34BCCache.val;
}
function v34LinkHeat(g, a, b2) {
  const { counts } = v34BattleCounts(g);
  return (counts[a] || 0) + (counts[b2] || 0);
}
// ---------- タイムライン帯 ----------
function V34Band({ game, pilotId, onFocus }) {
  const g = game;
  if (!g) return null;
  const sc = Gu(g.scenarioId);
  const startYm = sc.year * 12 + sc.month;
  const endYm = g.year * 12 + g.month;
  const months = Math.max(1, endYm - startYm + 1);
  const W = Math.max(320, months * 7);
  const dens = new Array(months).fill(0);
  const deaths = [];
  const tl = g.pilotTimeline || {};
  const pids = pilotId ? [pilotId] : Object.keys(tl);
  for (const pid of pids) for (const e of tl[pid] || []) {
    const ix = e.year * 12 + e.month - startYm;
    if (ix < 0 || ix >= months) continue;
    if (e.kind === "戦闘") dens[ix]++;
    if (e.kind === "戦死" || e.kind === "死亡") deaths.push({ ix, pid, date: e.date, title: e.title });
  }
  const falls = [];
  if (!pilotId) for (const le of g.log || []) {
    if (!/陥落|占領|制圧|奪取|解放/.test(le.text)) continue;
    const base = v34FindBase(le.text);
    if (!base) continue;
    const m = le.date.match(/(\d{4})\.(\d{1,2})/);
    if (!m) continue;
    const ix = Number(m[1]) * 12 + Number(m[2]) - startYm;
    if (ix < 0 || ix >= months) continue;
    falls.push({ ix, base, date: le.date });
  }
  const maxD = Math.max(1, ...dens);
  const yearTicks = [];
  for (let ix = 0; ix < months; ix += 60) yearTicks.push({ ix, label: "UC" + String(Math.floor((startYm + ix) / 12)).padStart(4, "0") });
  return w("div", { className: "v34-band", "aria-label": "タイムライン帯（戦死・陥落・戦闘密度）", children: [
    w("div", { className: "v34-band-head mono", children: ["タイムライン帯 ", b("span", { className: "text-[var(--red)]", children: "†戦死" }, "h1"), " ", b("span", { className: "text-[var(--amber)]", children: "▼陥落・占領" }, "h2"), " ", b("span", { className: "text-[var(--dim)]", children: "棒＝戦闘密度" }, "h3")] }),
    w("div", { className: "v34-band-scroll", children: [
      w("div", { className: "v34-band-inner", style: { width: W + "px" }, children: [
        ...dens.map((d, ix) => d ? w("span", { className: "v34-band-dens", style: { left: ix * 7 + "px", height: Math.round(5 + d / maxD * 20) + "px" } }, "d" + ix) : null),
        ...yearTicks.map((t) => w("span", { className: "v34-band-year mono", style: { left: t.ix * 7 + "px" }, children: t.label }, "y" + t.ix)),
        ...falls.map((f2, ix) => b("button", { type: "button", className: "v34-band-fall", "aria-label": f2.date + " " + ft(f2.base).name + "の戦況", title: f2.date + " " + ft(f2.base).name, onClick: () => { if (onFocus) onFocus(f2.base); if (window.__V34HL) window.__V34HL(f2.base); }, style: { left: f2.ix * 7 + "px" }, children: "▼" }, "f" + ix)),
        ...deaths.map((d, ix) => b("button", { type: "button", className: "v34-band-death", "aria-label": d.date + " " + d.title, title: d.date + " " + d.title, onClick: () => window.__V34OPEN && window.__V34OPEN("pilot", d.pid), style: { left: d.ix * 7 + "px" }, children: "†" }, "x" + ix)),
      ] }),
    ] }),
  ] });
}
// ---------- MSカード／勢力カード ----------
function V34MsCard({ game, msId, onBack, onClose }) {
  const def = Ki.find((m) => m.id === msId);
  if (!def) return null;
  const f = Y(def.faction);
  const riders = at.filter((p) => (I4[p.id] || []).some((e) => e.msId === msId));
  const map = v34RideNameToMs();
  const current = at.filter((p) => {
    const cur = game.pilotRides && game.pilotRides[p.id] && game.pilotRides[p.id].current;
    return cur && map[cur] === msId && game.pilots[p.id] && game.pilots[p.id].alive;
  });
  const bar = (label, v) => b(A1, { label, value: v, color: "var(--accent)" }, "bar" + label);
  return w("div", { className: "fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-2 sm:items-center", role: "dialog", "aria-label": def.name + "の機体カード", children: [
    w("section", { className: "max-h-[88vh] w-full max-w-lg overflow-y-auto border bg-[#0a100d] p-4", style: { borderColor: f.color }, children: [
      w("div", { className: "flex items-start gap-3", children: [
        w("div", { className: "min-w-0 flex-1", children: [
          b("h3", { className: "text-lg font-bold text-white", children: def.name }, "t"),
          w("p", { className: "mono text-xs text-[var(--dim)]", children: ["UC", String(def.year).padStart(4, "0"), " 登場／", b("button", { type: "button", className: "v34-ent", style: { color: f.color }, onClick: () => window.__V34OPEN && window.__V34OPEN("faction", def.faction), children: "●" + f.name }, "fb"), "／", def.special] }, "sub"),
        ] }),
        b("button", { type: "button", "aria-label": "戻る", onClick: onBack, className: "mono shrink-0 border border-[var(--border)] px-3 py-1 text-xs text-[var(--dim)]", children: "戻る" }, "back"),
        b("button", { type: "button", "aria-label": "カードを閉じる", onClick: onClose, className: "mono shrink-0 border border-[var(--border)] px-3 py-1 text-xs text-[var(--dim)]", children: "閉じる" }, "close"),
      ] }),
      w("div", { className: "mt-3 grid grid-cols-2 gap-x-4 gap-y-1", children: [
        bar("装甲", def.armor), bar("機動", def.mobility), bar("火力", def.firepower), bar("射程", def.range), bar("索敵", def.sensor), bar("信頼性", def.reliability),
      ] }),
      w("p", { className: "mono mt-2 text-xs leading-5 text-[var(--dim)]", children: ["宇宙適性", def.space, "／地上適性", def.ground, "／水中適性", def.water, def.transform ? "／変形機構あり" : "", def.psycommu ? "／サイコミュ" + def.psycommu : "", "／コスト", def.cost, "／生産", def.months, "か月"] }, "spec"),
      riders.length ? w("div", { className: "mt-3", children: [
        b("h4", { className: "mono text-xs font-bold tracking-widest text-[var(--amber)]", children: "主な搭乗者" }, "rh"),
        w("div", { className: "mt-1 flex flex-wrap gap-1.5", children: riders.map((p) => b("button", { type: "button", className: "mono border border-[var(--border)] px-2 py-1 text-xs", style: { color: Y(game.pilots[p.id] ? game.pilots[p.id].faction : p.faction).color }, onClick: () => window.__V34OPEN && window.__V34OPEN("pilot", p.id), children: p.name }, "r" + p.id)) }),
      ] }) : null,
      current.length ? w("p", { className: "mono mt-2 text-xs leading-5 text-[var(--dim)]", children: ["この世界線での現搭乗者：", current.map((p) => p.name).join("、")] }, "cur") : null,
    ] }),
  ] });
}
function V34FactionCard({ game, fid, onBack, onClose }) {
  const def = Y(fid);
  const st = game.factions[fid];
  const leaderId = game.factionLeaders && game.factionLeaders[fid];
  const leader = leaderId ? at.find((p) => p.id === leaderId) : null;
  const terr = Jt(game, fid);
  const bar = (label, v) => b(A1, { label, value: Math.max(0, Math.min(100, Math.round(v))), color: def.color }, "bar" + label);
  return w("div", { className: "fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-2 sm:items-center", role: "dialog", "aria-label": def.name + "の勢力カード", children: [
    w("section", { className: "max-h-[88vh] w-full max-w-lg overflow-y-auto border bg-[#0a100d] p-4", style: { borderColor: def.color }, children: [
      w("div", { className: "flex items-start gap-3", children: [
        w("div", { className: "min-w-0 flex-1", children: [
          b("h3", { className: "text-lg font-bold", style: { color: def.color }, children: def.name }, "t"),
          w("p", { className: "mono text-xs text-[var(--dim)]", children: [def.ideology, "／", st ? (st.alive ? "存続中" : "滅亡") : "未登場", "／戦力 ", Math.round(gi(game, fid))] }, "sub"),
        ] }),
        b("button", { type: "button", "aria-label": "戻る", onClick: onBack, className: "mono shrink-0 border border-[var(--border)] px-3 py-1 text-xs text-[var(--dim)]", children: "戻る" }, "back"),
        b("button", { type: "button", "aria-label": "カードを閉じる", onClick: onClose, className: "mono shrink-0 border border-[var(--border)] px-3 py-1 text-xs text-[var(--dim)]", children: "閉じる" }, "close"),
      ] }),
      w("p", { className: "mt-2 text-sm leading-6 text-[var(--dim)]", children: def.desc }, "desc"),
      w("p", { className: "mt-2 text-sm", children: ["指導者：", leader
        ? b("button", { type: "button", className: "v34-ent", style: { color: def.color }, onClick: () => window.__V34OPEN && window.__V34OPEN("pilot", leader.id), children: leader.name }, "leader")
        : def.leader] }, "leaderline"),
      st ? w("div", { className: "mt-3 grid grid-cols-2 gap-x-4 gap-y-1", children: [
        bar("支持", st.support), bar("治安", st.order), bar("諜報", st.intel), bar("腐敗", st.corruption),
      ] }) : null,
      st ? w("p", { className: "mono mt-2 text-xs leading-5 text-[var(--dim)]", children: ["資金 ", Math.round(st.funds).toLocaleString("ja-JP"), "／資源 ", Math.round(st.resources).toLocaleString("ja-JP")] }, "funds") : null,
      w("div", { className: "mt-3", children: [
        b("h4", { className: "mono text-xs font-bold tracking-widest text-[var(--amber)]", children: "領地（" + terr.length + "）" }, "th"),
        w("p", { className: "mt-1 text-sm leading-6", children: terr.length ? terr.map((id) => ft(id).name).join("、") : "なし" }, "tlist"),
      ] }),
    ] }),
  ] });
}
function V34Host({ game }) {
  const [stack, setStack] = Te([]);
  window.__V34OPEN = (kind, id) => {
    if (id == null) return;
    setStack((s) => [...s.slice(-7), { kind, id }]);
  };
  if (!game || !stack.length) return null;
  const top = stack[stack.length - 1];
  const pop = () => setStack((s) => s.slice(0, -1));
  const clear = () => setStack([]);
  if (top.kind === "pilot") return b(I1, { game, pilotId: top.id, onClose: pop });
  if (top.kind === "ms") return b(V34MsCard, { game, msId: top.id, onBack: pop, onClose: clear });
  return b(V34FactionCard, { game, fid: top.id, onBack: pop, onClose: clear });
}
// ---------- 戦火マップ／ハイライト／季節色調（C0が公開する盤フックを使う） ----------
window.__V34BS = window.__V34BS || [];
window.__V34BR = (B) => {
  const e = { B, alive: true };
  window.__V34BS.push(e);
  return e;
};
function v34B() {
  const list = window.__V34BS || [];
  for (let i = list.length - 1; i >= 0; i--) if (list[i].alive) return list[i].B;
  return null;
}
var v34ScarSig = "";
function v34DisposeObj(o) {
  if (o && o.traverse) o.traverse((c) => {
    if (c.geometry && c.geometry.dispose) c.geometry.dispose();
    if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => { if (m.map && m.map.dispose) m.map.dispose(); if (m.dispose) m.dispose(); });
  });
}
function v34RefreshScars() {
  const B = v34B();
  const g = window.__WG;
  if (!B || !g) return;
  const { counts, total } = v34BattleCounts(g);
  let dmg = 0;
  for (const id of Object.keys(g.territories || {})) dmg += Math.round(g.territories[id].damage || 0);
  const sig = total + ":" + dmg + ":" + g.turn;
  if (sig === v34ScarSig) return;
  v34ScarSig = sig;
  while (B.grp.children.length) {
    const ch = B.grp.children[B.grp.children.length - 1];
    B.grp.remove(ch);
    v34DisposeObj(ch);
  }
  for (const id of Object.keys(counts)) {
    const p = B.pos[id];
    if (!p) continue;
    const c = Math.min(1 + counts[id] * 0.35, 3.2);
    const ring = B.ring("#ff7a2f", 2.1 * c, 0.8);
    ring.position.copy(p);
    B.grp.add(ring);
    const gl = B.glow(5.5 * c);
    gl.position.copy(p);
    B.grp.add(gl);
  }
  const all = [];
  const tl = g.pilotTimeline || {};
  for (const pid of Object.keys(tl)) for (const e of tl[pid]) if (e.kind === "戦闘" && e.place) all.push(e);
  all.sort((a, b2) => (a.year - b2.year) * 12 + (a.month - b2.month));
  const seq = [];
  for (const e of all) {
    const t = Jn.find((x) => x.name === e.place || x.name.replace(/（.*?）/g, "") === e.place);
    if (t && B.pos[t.id] && seq[seq.length - 1] !== t.id) seq.push(t.id);
  }
  const pts = seq.slice(-60).map((id) => B.pos[id]);
  if (pts.length > 1) B.grp.add(B.line(pts, 0xff9a3f, 0.26));
}
var v34HLState = null;
window.__V34HL = (id) => {
  v34HLState = { id, t0: performance.now(), obj: null };
  const step = () => {
    const B = v34B();
    if (!B || !v34HLState) return;
    const p = B.pos[v34HLState.id];
    if (!p) { v34HLState = null; return; }
    if (!v34HLState.obj) {
      const r = B.ring("#ffd23f", 3.6, 0.95);
      r.position.copy(p);
      B.grp.add(r);
      const gl = B.glow(12);
      gl.position.copy(p);
      B.grp.add(gl);
      v34HLState.obj = [r, gl];
    }
    const k = (performance.now() - v34HLState.t0) / 3000;
    if (k >= 1) {
      v34HLState.obj.forEach((o) => { B.grp.remove(o); v34DisposeObj(o); });
      v34HLState = null;
      return;
    }
    v34HLState.obj[0].scale.setScalar(1 + Math.sin(k * Math.PI * 6) * 0.13 + k * 0.6);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
var V34SEASON_TINT = [0x2a4a2e, 0x1c3a5e, 0x5e3a1c, 0x24304a];
var V34ZONE_TINT = { mars: 0x7a3a14, venus: 0x8a6a1c, jupiter: 0x4a3a5e };
function v34TickTint() {
  const g = window.__WG;
  const fog = window.__V34FOG;
  if (!g || !fog || typeof _t !== "function") return;
  const season = Math.floor(((g.month - 1) % 12) / 3);
  const c = new _t(0x030609);
  c.lerp(new _t(V34SEASON_TINT[season]), 0.22);
  const sel = window.__WS ? ft(window.__WS) : null;
  if (sel && V34ZONE_TINT[sel.zone]) c.lerp(new _t(V34ZONE_TINT[sel.zone]), 0.13);
  fog.color.copy(c);
  if (window.__V34Amb) window.__V34Amb.color.copy(new _t(0x8fbad8)).lerp(new _t(V34SEASON_TINT[season]), 0.18);
}
setInterval(() => {
  try { v34RefreshScars(); } catch (_) {}
  try { v34TickTint(); } catch (_) {}
}, 600);
