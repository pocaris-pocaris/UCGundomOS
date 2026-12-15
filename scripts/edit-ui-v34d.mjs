// v34 追補3: 顔表示をイベント購読コンポーネント経由にし、フォールバック（シルエット）を渡す
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));

function patch(idx, pairs) {
  let text = stmts[idx];
  for (const [from, to, count] of pairs) {
    const n = text.split(from).length - 1;
    if (n !== count) throw new Error(`stmt ${idx}: expected ${count} of ${from.slice(0, 70)}..., got ${n}`);
    text = text.split(from).join(to);
  }
  stmts[idx] = text;
  console.log("patched stmt", idx);
}

patch(1331, [
  ["children:v34FaceImg(n.id)||b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})",
   "children:v34FaceImg(n.id,b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing}))", 1],
]);
patch(1334, [
  ["children:v34FaceImg(i.id)||b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})",
   "children:v34FaceImg(i.id,b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing}))", 1],
]);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("done");
