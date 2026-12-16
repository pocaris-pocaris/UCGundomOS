// v40 UI patch: era-name display for merged persons + retirement of the
// v39 display-layer identity groups.
//  - YA (cinematic highlight leaders): aeug "quattro" -> "char".
//  - v34BuildSurfaces: alias names resolve to the merged person card.
//  - V39GROUPS emptied (IDs are merged in the data/engine now).
//  - V39Timeline -> single-ID timeline (K4); V39IdentRow -> V40AliasRow.
//  - I1 (PilotDetail): def passes through V40Disp (era name/role/suit).
//  - L0 (side panels): V39Pair result passes through V40Pair/V40Disp.
//  - Appends scripts/v40-module.js at the end of the bundle.
import fs from "node:fs";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v40-module.js";
const V39MOD = "scripts/v39-module.js";
let b = fs.readFileSync(BUNDLE, "utf8");
if (b.includes("V40AliasRow")) { console.error("v40 already applied"); process.exit(1); }

function rep(oldStr, newStr, label) {
  const n = b.split(oldStr).length - 1;
  if (n !== 1) { console.error(`anchor "${label}" count=${n} (expected 1)`); process.exit(1); }
  b = b.replace(oldStr, newStr);
  console.log(`patched ${label}`);
}

rep('aeug:"quattro"', 'aeug:"char"', "YA aeug leader");
rep('push(p.name, "pilot", p.id);',
  'push(p.name, "pilot", p.id); for (const al of p.aliases ?? []) push(al.name, "pilot", p.id);',
  "v34 surfaces aliases");
rep('const V39GROUPS = [["char", "quattro"], ["bosch", "weller_colonel"]];',
  'const V39GROUPS = []; // v40: 人物ID統合済みのため表示層の同一人物グループは廃止',
  "V39GROUPS retired");

// Replace the two v39 module functions with v40 delegations. The bundle
// holds the v39 module verbatim, so slice the exact blocks from its source.
const v39 = fs.readFileSync(V39MOD, "utf8");
function block(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  if (s < 0) { console.error("block start not found:", startMarker); process.exit(1); }
  const e = endMarker ? src.indexOf(endMarker, s) : src.length;
  if (e < 0) { console.error("block end not found:", endMarker); process.exit(1); }
  return src.slice(s, e);
}
const tl = block(v39, "// Detail timeline merged across", "// \"同一人物\" row");
rep(tl, `// v40: ID統合により単一IDの年表がそのまま名義跨ぎの年表になった。
function V39Timeline(e, p) {
  return K4(e, p.id);
}
`, "V39Timeline single-ID");
const ir = block(v39, "// \"同一人物\" row", null);
rep(ir.replace(/\s+$/, ""), `// v40: 名義履歴行（V40AliasRow）へ委譲。旧「同一人物」表示はID統合で不要になった。
function V39IdentRow(e, i) {
  return V40AliasRow(e, i);
}`, "V39IdentRow delegation");

rep("let i=at.find((p)=>p.id===t);if(!i)return null",
  "let i=V40Disp(e,at.find((p)=>p.id===t));if(!i)return null",
  "I1 era display");
rep("j=V39Pair(t,N,N===_?x:_,A?5:(D37||6))",
  "j=V40Pair(t,N,N===_?x:_,A?5:(D37||6))",
  "L0 era display");

const mod = fs.readFileSync(MODULE, "utf8");
b += "\n" + mod;
fs.writeFileSync(BUNDLE, b);
console.log("appended v40 module:", mod.length, "chars; bundle now", b.length, "chars");
