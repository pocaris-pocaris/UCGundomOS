import ts from 'typescript';
import fs from 'fs';
const js = fs.readFileSync('/tmp/bundle.js','utf8');
const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
const groups = new Map();
function shapeOf(el){
  if (ts.isObjectLiteralExpression(el)){
    return 'obj{'+el.properties.map(p=>p.name?.text||'?').join(',')+'}';
  }
  if (ts.isCallExpression(el)) return 'call:'+(el.expression.text||'?');
  if (ts.isArrayLiteralExpression(el)) return 'arr['+el.elements.length+']';
  return ts.SyntaxKind[el.kind];
}
function visit(node, varName){
  if (ts.isVariableDeclaration(node) && node.initializer) varName = node.name.text||varName;
  if (ts.isArrayLiteralExpression(node) && node.elements.length>=3){
    const shapes = new Map();
    for (const el of node.elements){ const s=shapeOf(el); shapes.set(s,(shapes.get(s)||0)+1); }
    for (const [s,c] of shapes){
      if (c<3) continue;
      const key=s.slice(0,160);
      if(!groups.has(key)) groups.set(key,{total:0,arrays:[]});
      const g=groups.get(key); g.total+=c; g.arrays.push(`${varName||'?'}[${node.elements.length}]x${c}`);
    }
  }
  node.forEachChild(ch=>visit(ch, varName));
}
visit(sf, null);
for (const [k,g] of [...groups.entries()].sort((a,b)=>b[1].total-a[1].total)){
  console.log(`TOTAL ${g.total}  ${k}`);
  console.log('   ', g.arrays.slice(0,10).join('  '));
}
