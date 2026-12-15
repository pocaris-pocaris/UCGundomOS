// v34 追補パッチ: (1) C0登録で専用グループと ring/line ファクトリを C0 スコープで生成する
// (2) MS名の型式番号を落とした短縮名（例: ガンダム）も照合面に加える
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));

function patchWhere(marker, pairs) {
  const idx = stmts.findIndex((t) => t.includes(marker));
  if (idx < 0) throw new Error("marker not found: " + marker);
  let text = stmts[idx];
  for (const [from, to, count] of pairs) {
    const n = text.split(from).length - 1;
    if (n !== count) throw new Error(`stmt ${idx}: expected ${count} of ${from.slice(0, 70)}..., got ${n}`);
    text = text.split(from).join(to);
  }
  stmts[idx] = text;
  console.log("patched stmt", idx);
}

patchWhere("window.__V34BR({grp,pos:Bi,ring,glow:v28Glow,line})", [
  ["let v34E=null;try{v34E=window.__V34BR({grp,pos:Bi,ring,glow:v28Glow,line})}catch(_){}",
   "let v34E=null;try{let v34G=new ji;y.add(v34G);let v34Ring=(c2,r2,o2)=>{let m2=new it(new Da(r2,0.09,8,40),new $n({color:new _t(c2),transparent:!0,opacity:o2,depthWrite:!1}));m2.rotation.x=Math.PI/2.3;return m2};let v34Line=(pts,c2,o2)=>new Ps(new Gn().setFromPoints(pts),new Ls({color:c2,transparent:!0,opacity:o2}));v34E=window.__V34BR({grp:v34G,pos:Bi,ring:v34Ring,glow:v28Glow,line:v34Line})}catch(_){}", 1],
]);

patchWhere("function v34BuildSurfaces()", [
  ['for (const m of Ki) push(m.name, "ms", m.id);',
   'for (const m of Ki) { push(m.name, "ms", m.id); const sh = m.name.replace(/^[A-Za-z0-9][A-Za-z0-9\\-+.]*\\s+/, ""); if (sh !== m.name) push(sh, "ms", m.id); }', 1],
  ['for (const pid of Object.keys(I4)) for (const e of I4[pid]) if (e.msId) push(e.name, "ms", e.msId);',
   'for (const pid of Object.keys(I4)) for (const e of I4[pid]) if (e.msId) { push(e.name, "ms", e.msId); const sh = e.name.replace(/^[A-Za-z0-9][A-Za-z0-9\\-+.]*\\s+/, ""); if (sh !== e.name) push(sh, "ms", e.msId); }', 1],
]);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("done, statements:", stmts.length);
