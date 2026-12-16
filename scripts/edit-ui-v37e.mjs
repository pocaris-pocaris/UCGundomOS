// v37.4: side panel shows 3 pilots (manual board) / 4 (cinematic asides).
import fs from "node:fs";
import ts from "typescript";
const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
let s = stmts[1335];
const pairs = [
  ['function T(N,E,A=!1,D37=!1){let D=Y(N),j=C1(t,N,A?5:(D37?4:6));',
   'function T(N,E,A=!1,D37=0){let D=Y(N),j=C1(t,N,A?5:(D37||6));', 1],
  ['compact:A||D37,highlighted:I(Z)', 'compact:A||!!D37,highlighted:I(Z)', 1],
  ['children:T(_,"left",!1,!0)}),b("div",{className:c==="right"?"":"hidden md:block",children:T(x,"right",!1,!0)})',
   'children:T(_,"left",!1,3)}),b("div",{className:c==="right"?"":"hidden md:block",children:T(x,"right",!1,3)})', 1],
  [',T(_,"left",!1,!0)]})', ',T(_,"left",!1,4)]})', 1],
  [',T(x,"right",!1,!0)]})', ',T(x,"right",!1,4)]})', 1],
];
for (const [from, to, count] of pairs) {
  const found = s.split(from).length - 1;
  if (found !== count) { console.error(`expected ${count} of ${from.slice(0, 60)}, found ${found}`); process.exit(1); }
  s = s.split(from).join(to);
}
stmts[1335] = s;
fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("v37.4 side counts patched");
