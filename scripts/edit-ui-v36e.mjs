// v36e: in the v36c flex-column event overlay, the title and the dialogue
// container became static (in-flow) elements, so the absolutely-positioned
// TU backdrop SVG (first child) painted OVER them (positioned elements paint
// above static ones regardless of DOM order) — buttons looked ghosted and
// elementFromPoint hit the SVG. Give both in-flow blocks position:relative
// (z-10) so DOM order paints them above the backdrop again.
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
const idx = stmts.findIndex((s) => s.includes("v36-evstack"));
if (idx < 0) { console.error("v36-evstack not found"); process.exit(1); }
let s = stmts[idx];
const pairs = [
  ['className:"pointer-events-none shrink-0 px-4 pt-5 text-center lg:px-64"',
   'className:"pointer-events-none relative z-10 shrink-0 px-4 pt-5 text-center lg:px-64"'],
  ['className:"mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-4 pb-2 lg:max-w-xl xl:max-w-2xl"',
   'className:"relative z-10 mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-4 pb-2 lg:max-w-xl xl:max-w-2xl"'],
];
for (const [from, to] of pairs) {
  const found = s.split(from).length - 1;
  if (found !== 1) { console.error(`expected 1 of ${from.slice(0, 60)}, found ${found}`); process.exit(1); }
  s = s.split(from).join(to);
}
stmts[idx] = s;
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("patched stmt", idx);
