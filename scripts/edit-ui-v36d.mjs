// v36d: give the Cinematic event overlay (v36c) a translucent backdrop so its
// title / dialogue / choices stay readable over the side panels and board on
// narrow screens (the overlay itself is transparent and panel text showed
// through, colliding visually with the event title on mobile).
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
const idx = stmts.findIndex((s) => s.includes("v36-evstack"));
if (idx < 0) { console.error("v36-evstack not found"); process.exit(1); }
const from = 'className:"absolute inset-0 flex flex-col v36-evstack"';
const to = 'className:"absolute inset-0 flex flex-col v36-evstack bg-black/55"';
const found = stmts[idx].split(from).length - 1;
if (found !== 1) { console.error(`expected 1 occurrence, found ${found}`); process.exit(1); }
stmts[idx] = stmts[idx].split(from).join(to);
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("patched stmt", idx);
