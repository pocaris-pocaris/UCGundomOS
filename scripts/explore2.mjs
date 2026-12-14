import ts from 'typescript';
import fs from 'fs';
const js = fs.readFileSync('/tmp/bundle.js','utf8');
const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
// collect callee names from top-level array vars
const callees = new Map();
for (const st of sf.statements){
  if (!ts.isVariableStatement(st)) continue;
  for (const d of st.declarationList.declarations){
    if (d.initializer && ts.isArrayLiteralExpression(d.initializer)){
      for (const el of d.initializer.elements){
        if (ts.isCallExpression(el) && ts.isIdentifier(el.expression)){
          const n=el.expression.text;
          if(!callees.has(n)) callees.set(n,{count:0,vars:[]});
          const c=callees.get(n); c.count++; if(!c.vars.includes(d.name.text)) c.vars.push(d.name.text);
        }
      }
    }
  }
}
console.log('callees:', [...callees.entries()].map(([n,c])=>`${n}:${c.count}`).join(' '));
// find definitions
function findDef(name){
  for (const st of sf.statements){
    if (ts.isFunctionDeclaration(st) && st.name?.text===name) return st;
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations){
      if (d.name.text===name && d.initializer && (ts.isArrowFunction(d.initializer)||ts.isFunctionExpression(d.initializer))) return d.initializer;
    }
  }
  return null;
}
for (const [name,c] of callees){
  const def = findDef(name);
  if (!def){ console.log(`\n## ${name} (${c.count}) vars=${c.vars.join(',')} — NO TOP-LEVEL DEF`); continue; }
  const params = def.parameters.map(p=>p.name.text + (p.initializer?('='+p.initializer.getText(sf).slice(0,30)):''));
  // find returned object literal
  let retKeys=null;
  const body = def.body;
  const visit=(n)=>{
    if (retKeys) return;
    if (ts.isReturnStatement(n) && n.expression && ts.isObjectLiteralExpression(n.expression)){
      retKeys = n.expression.properties.map(p=>{
        const k=p.name?(p.name.text||'?'):'?';
        let v='?';
        if (ts.isPropertyAssignment(p)) v = ts.isIdentifier(p.initializer)?p.initializer.text:ts.SyntaxKind[p.initializer.kind];
        else if (ts.isShorthandPropertyAssignment(p)) v=p.name.text;
        return `${k}:${v}`;
      });
      return;
    }
    n.forEachChild(visit);
  };
  if (body) visit(body);
  // concise expression body
  if (!retKeys && body && ts.isObjectLiteralExpression(body)) retKeys=body.properties.map(p=>p.name?.text);
  if (!retKeys && body && ts.isParenthesizedExpression(body) && ts.isObjectLiteralExpression(body.expression)) retKeys=body.expression.properties.map(p=>p.name?.text);
  console.log(`\n## ${name} (${c.count}) vars=${c.vars.join(',')}`);
  console.log('  params:', params.join(', '));
  console.log('  returns:', retKeys? retKeys.join(', ') : '(no obj return found)');
}
