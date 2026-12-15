// v34 追補2: バンドル末尾の v34 モジュール文（1496番以降）を、修正済み
// scripts/v34-module.js の文で置き換える（children を props 内へ移した版）。
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
if (stmts.length !== 1533) throw new Error("unexpected stmt count: " + stmts.length);
if (!stmts[1496].includes("V34STOP")) throw new Error("stmt 1496 is not v34 module: " + stmts[1496].slice(0, 80));

const modSrc = fs.readFileSync("scripts/v34-module.js", "utf8");
const modSf = ts.createSourceFile("v34-module.js", modSrc, ts.ScriptTarget.Latest, true);
const modStmts = modSf.statements.map((s) => modSrc.slice(s.getStart(), s.getEnd()));
console.log("module statements:", modStmts.length);

const out = [...stmts.slice(0, 1496), ...modStmts];
fs.writeFileSync(BUNDLE, out.join("\n") + "\n");
console.log("total statements:", out.length);
