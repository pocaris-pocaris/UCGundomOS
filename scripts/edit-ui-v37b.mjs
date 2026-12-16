// v37.1: works page size 12 -> 10 (fits the two-column window at 720p).
import fs from "node:fs";
import ts from "typescript";
const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
let s = stmts[1356];
const pairs = [
  ['children:["表示中 ",v37wp*12+1,"〜",Math.min((v37wp+1)*12,It.length),', 'children:["表示中 ",v37wp*10+1,"〜",Math.min((v37wp+1)*10,It.length),', 1],
  ['children:It.slice(v37wp*12,(v37wp+1)*12).map(L)', 'children:It.slice(v37wp*10,(v37wp+1)*10).map(L)', 1],
  ['b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:12})', 'b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:10})', 1],
];
for (const [from, to, count] of pairs) {
  const found = s.split(from).length - 1;
  if (found !== count) { console.error(`expected ${count} of ${from.slice(0, 60)}, found ${found}`); process.exit(1); }
  s = s.split(from).join(to);
}
stmts[1356] = s;
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("v37.1 works pageSize patched");
