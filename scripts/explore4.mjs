import ts from 'typescript';
import fs from 'fs';
const js = fs.readFileSync('/tmp/bundle.js','utf8');
const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
const groups = new Map();
function visit(node){
  if (ts.isObjectLiteralExpression(node)){
    const keys = node.properties.map(p=>p.name?.text||'?');
    if (keys.includes('id') || keys.includes('choices') || keys.includes('title')){
      const sig = keys.join(',');
      if(!groups.has(sig)) groups.set(sig,0);
      groups.set(sig, groups.get(sig)+1);
    }
  }
  node.forEachChild(visit);
}
visit(sf);
for (const [k,c] of [...groups.entries()].sort((a,b)=>b[1]-a[1]).slice(0,45)) console.log(c, ' ', k.slice(0,170));
