// v39 module: work-protagonist panel priority + same-person identity links.
// Display layer only — engine, save format and audit are untouched.
// Appended to the bundle by scripts/edit-ui-v39.mjs. Uses bundle-scope
// data (at=PILOTS, C4=WORKS, ba=PILOT_IMPORTANCE, K4=pilotTimelineView)
// and React helpers (b/w) like the v36/v37 modules.
//
// Protagonist of a work = first-listed major character in the works data
// (139 detailed works). Medium priority: anime (TV/劇場版/OVA/配信/映像)=1,
// manga=2, novel/game/other=3. A person whose pilot note explicitly says
// 主人公 is the fallback for tier 3. The boost applies only to actual MS
// pilots (ship captains / scholars / engineers do not take protagonist
// slots). Same-person identity groups (display layer only, IDs are NOT
// merged): char=quattro, bosch=weller_colonel — only the era-current
// name is displayed, and detail timelines are merged across names.
const V39GROUPS = [["char", "quattro"], ["bosch", "weller_colonel"]];
const V39GOF = {};
V39GROUPS.forEach((g) => g.forEach((id) => { V39GOF[id] = g; }));
const V39BYNAME = {};
at.forEach((p) => { V39BYNAME[p.name] = p.id; });
function V39MTier(m) {
  return /TV|劇場版|OVA|配信アニメ|短編映像|短編CG|短編ONA|実写映画|映像/.test(m || "") ? 1
    : /漫画/.test(m || "") ? 2 : 3;
}
const V39PT = {};
C4.forEach((wk) => {
  const f = String(wk.chars || "").split("、")[0].trim();
  const id = V39BYNAME[f];
  if (!id) return;
  const t = V39MTier(wk.medium);
  if (V39PT[id] === undefined || t < V39PT[id]) V39PT[id] = t;
});
at.forEach((p) => {
  if (V39PT[p.id] === undefined && /主人公/.test(p.note || "")) V39PT[p.id] = 3;
});
const V39CAST = [];
C4.forEach((wk) => {
  const names = String(wk.chars || "").split("、").map((s) => s.trim()).filter(Boolean);
  if (!names.length) return;
  const first = V39BYNAME[names[0]];
  if (!first) return;
  const cast = names.slice(0, 3).map((n) => V39BYNAME[n]).filter(Boolean);
  if (cast.length >= 2) V39CAST.push({ protag: first, cast });
});
function V39IsPilot(p) {
  const s = p.suit || "";
  if (!s || s.startsWith("—")) return false;
  if (/艦長|空母|司令部|旗艦|象徴|本部|政府|ホワイトベース|ラー・カイラム|アーガマ/.test(s)) return false;
  return Math.max(p.stats[1] || 0, p.stats[2] || 0) >= 50;
}
function V39Tier(p) { return V39IsPilot(p) ? (V39PT[p.id] ?? 9) : 9; }
function V39Sort(i, a) {
  const ti = V39Tier(i), ta = V39Tier(a);
  if (ti !== ta) return ti - ta;
  return (ba[a.id] ?? 50) - (ba[i.id] ?? 50);
}
// Faction-agnostic "is this identity on stage right now" (mirrors C1's
// checks minus the faction match) — used to pick the displayed name of a
// same-person group.
function V39Active(e, p) {
  const a = e.pilots[p.id];
  if (!a) return false;
  if (p.gqOnly && e.worldline !== "gquuuuuux") return false;
  if (p.branch && !e.flags[p.branch]) return false;
  if (a.status === "未登場" || a.status === "ジークアクス世界のみ" || a.status === "別枝のみ" || p.from > e.year) return false;
  if (!a.alive && e.year > p.to + 2) return false;
  if (!a.alive) {
    const r = [...(e.pilotTimeline?.[p.id] ?? [])].reverse().find((o) => o.kind === "戦死" || o.kind === "死亡");
    if (r && (e.year - r.year) * 12 + (e.month - r.month) > 24) return false;
  }
  return true;
}
// True when another name of the same person is the era-current one:
// the active group member whose name-use started latest (tie: group order).
function V39Suppressed(e, p) {
  const g = V39GOF[p.id];
  if (!g) return false;
  let best = p.id, bf = p.from, bi = g.indexOf(p.id);
  g.forEach((id, ix) => {
    if (id === p.id) return;
    const d = at.find((x) => x.id === id);
    if (!d || !V39Active(e, d)) return;
    if (d.from > bf || (d.from === bf && ix < bi)) { best = id; bf = d.from; bi = ix; }
  });
  return best !== p.id;
}
// Full eligible list for a faction (C1's filter + identity suppression +
// protagonist sort), unsliced — the base for pair promotion.
function V39Base(e, t) {
  return at.filter((i) => {
    const a = e.pilots[i.id];
    if (!a || a.faction !== t) return false;
    if (i.gqOnly && e.worldline !== "gquuuuuux") return false;
    if (i.branch && !e.flags[i.branch]) return false;
    if (a.status === "未登場" || a.status === "ジークアクス世界のみ" || a.status === "別枝のみ" || i.from > e.year) return false;
    if (!a.alive && e.year > i.to + 2) return false;
    if (!a.alive) {
      const r = [...(e.pilotTimeline?.[i.id] ?? [])].reverse().find((o) => o.kind === "戦死" || o.kind === "死亡");
      if (r && (e.year - r.year) * 12 + (e.month - r.month) > 24) return false;
    }
    return !V39Suppressed(e, i);
  }).sort(V39Sort);
}
// Same-work pair promotion: when a work's cast (first 3 listed) shows on
// one side, its protagonist is promoted on the other side, and vice versa.
// Promotion replaces the last non-protagonist member (or appends when the
// panel is not full). Returns the list for faction t (opponent n).
function V39Pair(e, t, n, lim) {
  const fA = V39Base(e, t), fB = V39Base(e, n);
  const sA = fA.slice(0, lim), sB = fB.slice(0, lim);
  const iA = new Set(sA.map((p) => p.id)), iB = new Set(sB.map((p) => p.id));
  const pA = new Set(), pB = new Set();
  for (const wk of V39CAST) {
    const hasA = wk.cast.some((id) => iA.has(id)), hasB = wk.cast.some((id) => iB.has(id));
    if (iA.has(wk.protag)) wk.cast.forEach((id) => { if (id !== wk.protag && !iB.has(id) && fB.some((p) => p.id === id)) pB.add(id); });
    if (iB.has(wk.protag)) wk.cast.forEach((id) => { if (id !== wk.protag && !iA.has(id) && fA.some((p) => p.id === id)) pA.add(id); });
    if (hasA && !iB.has(wk.protag) && fB.some((p) => p.id === wk.protag)) pB.add(wk.protag);
    if (hasB && !iA.has(wk.protag) && fA.some((p) => p.id === wk.protag)) pA.add(wk.protag);
  }
  const apply = (sel, full, promos) => {
    if (!promos.size) return sel;
    const out = [...sel];
    for (const id of promos) {
      if (out.some((p) => p.id === id)) continue;
      const cand = full.find((p) => p.id === id);
      if (!cand) continue;
      if (out.length < lim) { out.push(cand); }
      else {
        let ix = -1;
        for (let i = out.length - 1; i >= 0; i--) { if (V39Tier(out[i]) >= 9) { ix = i; break; } }
        if (ix < 0) continue;
        out[ix] = cand;
      }
      out.sort(V39Sort);
    }
    return out;
  };
  return apply(sA, fA, pA);
}
// Detail timeline merged across a same-person group (name-era order).
function V39Timeline(e, p) {
  const g = V39GOF[p.id];
  if (!g || g.length < 2) return K4(e, p.id);
  let out = [];
  g.forEach((id) => { out = out.concat(K4(e, id)); });
  return out.sort((a, r) => (a.year - r.year) || (a.month - r.month));
}
// "同一人物" row for the person detail (display layer; IDs stay separate).
function V39IdentRow(e, i) {
  const g = V39GOF[i.id];
  if (!g) return null;
  const others = g.filter((id) => id !== i.id).map((id) => at.find((p) => p.id === id)).filter(Boolean);
  if (!others.length) return null;
  return w("p", { className: "mono mt-2 border border-[#26374d] bg-black/40 p-2 text-xs leading-5 text-[var(--dim)]", children: [
    "同一人物：", i.name,
    others.map((d) => w("span", { children: ["／", b("button", { type: "button", "aria-label": `同一人物 ${d.name} のカードを開く`,
      className: "min-h-0 cursor-pointer px-0 py-0 font-bold underline decoration-dotted decoration-2 underline-offset-2 hover:opacity-75",
      onClick: () => { if (window.__V34OPEN) window.__V34OPEN("pilot", d.id); }, children: d.name })] }, d.id)),
    b("span", { className: "block text-[11px]", children: "同一人物の名義を跨いだ年表は下に統合表示しています（データ上は名義別のままです）。" }),
  ] });
}
