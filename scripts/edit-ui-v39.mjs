// v39 UI patch: work-protagonist panel priority + same-work pair display +
// same-person identity links (display layer only).
//  - C1 (majorPilots): sort by protagonist tier, then importance; suppress
//    the non-current name of a same-person group.
//  - T (sideColumn): use V39Pair so a work's cast and its protagonist show
//    on opposite sides together (e.g. Gato on Delaz <=> Kou on Federation).
//  - I1 (PilotDetail): merged timeline across identity names + 同一人物 row.
//  - Appends scripts/v39-module.js at the end of the bundle (new top-level
//    statements are classified as UI by the build manifest convention).
// Engine TS, save format and audit are untouched.
import fs from "node:fs";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v39-module.js";
let b = fs.readFileSync(BUNDLE, "utf8");
if (b.includes("V39GROUPS")) { console.error("v39 already applied"); process.exit(1); }

function rep(oldStr, newStr, label) {
  const n = b.split(oldStr).length - 1;
  if (n !== 1) { console.error(`anchor "${label}" count=${n} (expected 1)`); process.exit(1); }
  b = b.replace(oldStr, newStr);
  console.log(`patched ${label}`);
}

// A: C1 sort + identity suppression (filter tail is unique to C1).
rep(
  'return!0}).sort((i,a)=>(ba[a.id]??50)-(ba[i.id]??50)).slice(0,n)',
  'return!V39Suppressed(e,i)}).sort(V39Sort).slice(0,n)',
  "C1 sort/suppression",
);
// B: sideColumn uses the pair-aware selector. Opponent fid comes from the
// component closure (_ = leftId, x = rightId).
rep(
  "j=C1(t,N,A?5:(D37||6))",
  "j=V39Pair(t,N,N===_?x:_,A?5:(D37||6))",
  "T pair selector",
);
// C: PilotDetail timeline merged across identity names.
rep("u=K4(e,i.id)", "u=V39Timeline(e,i)", "I1 merged timeline");
// D: PilotDetail 同一人物 row right after the note paragraph.
rep(
  "children:i.note}),b(V34FaceCtl",
  "children:i.note}),V39IdentRow(e,i),b(V34FaceCtl",
  "I1 identity row",
);

const mod = fs.readFileSync(MODULE, "utf8");
b += "\n" + mod;
fs.writeFileSync(BUNDLE, b);
console.log("appended v39 module:", mod.length, "chars; bundle now", b.length, "chars");
