// v40 module: person-ID merge display (era names) + alias history row.
// The merge itself lives in the engine (src/engine/core.ts: pSeg / dName /
// v40Migrate in Ka). This module only adapts display surfaces that receive
// raw person defs: PilotDetail (I1) and the side panels (L0 via V40Pair).
// v39's display-layer identity groups are retired by edit-ui-v40.mjs
// (V39GROUPS emptied; V39Timeline back to a single-ID timeline;
// V39IdentRow delegated to V40AliasRow below) — no double bookkeeping.
function V40Disp(e, p) {
  if (!p || !p.aliases) return p;
  const seg = pSeg(e, p);
  if (!seg) return p;
  return { ...p, name: seg.name, role: seg.role ?? p.role, suit: seg.suit ?? p.suit };
}
function V40Pair(e, fid, foeFid, lim) {
  return V39Pair(e, fid, foeFid, lim).map((p) => V40Disp(e, p));
}
// "名義履歴" row for the person detail: era segments with years/factions,
// plus resolution-only aliases （別名）. Shown only for merged persons.
function V40AliasRow(e, i) {
  if (!i || !i.aliases || !i.aliases.length) return null;
  const pad = (y) => String(y).padStart(4, "0");
  const segs = i.aliases.filter((a) => a.from != null && a.to != null);
  const others = i.aliases.filter((a) => a.from == null || a.to == null).map((a) => a.name);
  const parts = segs.map((a, ix) => {
    const f = Ho.find((x) => x.id === a.faction);
    return w("span", { children: [ix ? "／" : "", `UC${pad(a.from)}–${pad(a.to)} `, b("span", { className: "font-bold", children: a.name }), f ? `（${f.short}）` : ""] }, "v40seg" + ix);
  });
  return w("p", { className: "mono mt-2 border border-[#26374d] bg-black/40 p-2 text-xs leading-5 text-[var(--dim)]", children: [
    "名義履歴：", ...parts,
    others.length ? b("span", { className: "block", children: `別名：${others.join("、")}` }) : null,
    b("span", { className: "block text-[11px]", children: "v40で人物IDを統合済み。能力・年表・搭乗履歴・関係性は名義を跨いで1人分として蓄積されます。" }),
  ] });
}
