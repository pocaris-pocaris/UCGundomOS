// v42 UI patch: appends scripts/v42-module.js to the bundle (display-layer
// panel-sort importance for v40-added characters + v42 save filename) and
// updates build2.mjs's statement-count guard to the new count.
// Engine/save/audit untouched.
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v42-module.js";
const BUILD = "scripts/build2.mjs";
let b = fs.readFileSync(BUNDLE, "utf8");
if (b.includes("V42IMP")) { console.error("v42 already applied"); process.exit(1); }

const count = (src) => ts.createSourceFile("bundle.js", src, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS).statements.length;
const before = count(b);
b += "\n" + fs.readFileSync(MODULE, "utf8");
const after = count(b);
fs.writeFileSync(BUNDLE, b);
console.log(`appended v42 module; statements ${before} -> ${after}`);

let bd = fs.readFileSync(BUILD, "utf8");
const guard = `statements.length !== ${before}`;
if (!bd.includes(guard)) { console.error(`build2 guard "${guard}" not found`); process.exit(1); }
bd = bd.split(guard).join(`statements.length !== ${after}`);
fs.writeFileSync(BUILD, bd);
console.log(`build2 statement guard -> ${after}`);
