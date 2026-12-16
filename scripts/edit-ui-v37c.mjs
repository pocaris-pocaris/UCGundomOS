// v37.2: works intro -> fold; works page size 10 -> 9 (3-col grid at desktop).
import fs from "node:fs";
import ts from "typescript";
const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
let s = stmts[1356];
const pairs = [
  ['children:[w("p",{className:"text-sm text-[var(--dim)]",children:["宇宙世紀作品索引 "',
   'children:[b(V37Fold,{v37title:"作品索引について",children:[w("p",{className:"text-sm text-[var(--dim)]",children:["宇宙世紀作品索引 "', 1],
  ['表示する。"]}),w("div",{className:"mt-2 border border-[var(--border)] bg-[var(--surface)] p-3",children:',
   '表示する。"]})]}),w("div",{className:"mt-2 border border-[var(--border)] bg-[var(--surface)] p-3",children:', 1],
  ['children:["表示中 ",v37wp*10+1,"〜",Math.min((v37wp+1)*10,It.length),', 'children:["表示中 ",v37wp*9+1,"〜",Math.min((v37wp+1)*9,It.length),', 1],
  ['children:It.slice(v37wp*10,(v37wp+1)*10).map(L)', 'children:It.slice(v37wp*9,(v37wp+1)*9).map(L)', 1],
  ['b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:10})', 'b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:9})', 1],
];
for (const [from, to, count] of pairs) {
  const found = s.split(from).length - 1;
  if (found !== count) { console.error(`expected ${count} of ${from.slice(0, 60)}, found ${found}`); process.exit(1); }
  s = s.split(from).join(to);
}
stmts[1356] = s;
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("v37.2 works fold + pageSize 9 patched");
