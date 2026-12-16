// v41 UI patch: mounts V41Host (game screen) and V41Title (title screen),
// person-detail relationship buttons, battle-log context lines, chronicle
// digest bar. Appends scripts/v41-module.js at the end of the bundle and
// scripts/v41-styles.css to src/ui/styles.css. Updates build2.mjs's
// statement-count guard (1601 -> 1639). Engine/save/audit untouched.
import fs from "node:fs";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v41-module.js";
const CSS = "src/ui/styles.css";
const CSSADD = "scripts/v41-styles.css";
const BUILD = "scripts/build2.mjs";
let b = fs.readFileSync(BUNDLE, "utf8");
if (b.includes("V41Host")) { console.error("v41 already applied"); process.exit(1); }

function rep(oldStr, newStr, label, expect = 1) {
  const n = b.split(oldStr).length - 1;
  if (n !== expect) { console.error(`anchor "${label}" count=${n} (expected ${expect})`); process.exit(1); }
  b = b.split(oldStr).join(newStr);
  console.log(`patched ${label} (x${n})`);
}

rep('b(V36Host,{game:P},"v36host")',
  'b(V36Host,{game:P},"v36host"),b(V41Host,{game:P},"v41host")',
  "mount V41Host");
rep('b(V36Attract,{},"v36attract")',
  'b(V36Attract,{},"v36attract"),b(V41Title,{},"v41title")',
  "mount V41Title");
rep('V39IdentRow(e,i),b(V34FaceCtl',
  'V39IdentRow(e,i),V41RelBtns(e,i),b(V34FaceCtl',
  "person detail relation buttons");
rep('...v34Ent(v.text)]}',
  '...v34Ent(v.text),V41Ctx(P,v)]}',
  "log context lines", 2);
rep('b("div",{className:"mt-2 v37-chron v37-wg2 space-y-3",children:[...P.chronicle??[]].reverse().map((v)=>',
  'b("div",{className:"mt-2 v37-chron v37-wg2 space-y-3",children:[b(V41DigestBar,{game:P},"v41dbar"),...P.chronicle??[]].reverse().map((v)=>',
  "chronicle digest bar");

const mod = fs.readFileSync(MODULE, "utf8");
b += "\n" + mod;
fs.writeFileSync(BUNDLE, b);
console.log("appended v41 module:", mod.length, "chars; bundle now", b.length, "chars");

let css = fs.readFileSync(CSS, "utf8");
if (!css.includes(".v41-toolbar")) {
  css += "\n" + fs.readFileSync(CSSADD, "utf8");
  fs.writeFileSync(CSS, css);
  console.log("appended v41 styles; styles.css now", css.length, "chars");
}

let bd = fs.readFileSync(BUILD, "utf8");
if (!bd.includes("!== 1639")) {
  if (!bd.includes("!== 1601")) { console.error("build2 statement guard not found"); process.exit(1); }
  bd = bd.replace("!== 1601", "!== 1639").replace("!== 1601", "!== 1639");
  bd = bd.replace("statements.length !== 1601", "statements.length !== 1639");
  fs.writeFileSync(BUILD, bd);
  console.log("build2 statement guard -> 1639");
}
