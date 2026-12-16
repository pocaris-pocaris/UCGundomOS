// v37.3: tag pilot stats grid (CSS hides it in the dex list; detail keeps it);
// works page size 9 -> 6 (2 rows x 3 cols fit the window at 720p).
import fs from "node:fs";
import ts from "typescript";
const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
function patch(idx, pairs) {
  let s = stmts[idx];
  for (const [from, to, count] of pairs) {
    const found = s.split(from).length - 1;
    if (found !== count) { console.error(`stmt ${idx}: expected ${count} of ${from.slice(0, 60)}, found ${found}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  stmts[idx] = s;
}
patch(1477, [
  ['b("div",{className:"mt-2 grid grid-cols-2 gap-x-3 gap-y-1",children:v.stats.map(',
   'b("div",{className:"mt-2 grid grid-cols-2 gap-x-3 gap-y-1 v37-pilotstats",children:v.stats.map(', 1],
]);
patch(1356, [
  ['children:["表示中 ",v37wp*9+1,"〜",Math.min((v37wp+1)*9,It.length),', 'children:["表示中 ",v37wp*6+1,"〜",Math.min((v37wp+1)*6,It.length),', 1],
  ['children:It.slice(v37wp*9,(v37wp+1)*9).map(L)', 'children:It.slice(v37wp*6,(v37wp+1)*6).map(L)', 1],
  ['b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:9})', 'b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:6})', 1],
]);
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("v37.3 patched");
