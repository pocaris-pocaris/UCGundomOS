import ts from 'typescript';
import fs from 'fs';
const html = fs.readFileSync(process.argv[2],'utf8');
const jsStart = html.indexOf('<script>')+8;
const jsEnd = html.lastIndexOf('</script>');
const js = html.slice(jsStart, jsEnd);
fs.writeFileSync('/tmp/bundle.js', js);
console.log('bundle chars', js.length);
const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
console.log('top-level statements', sf.statements.length);
const kinds={};
for (const st of sf.statements){ const k=ts.SyntaxKind[st.kind]; kinds[k]=(kinds[k]||0)+1; }
console.log(kinds);
// variable statements with array literal inits
for (const st of sf.statements){
  if (!ts.isVariableStatement(st)) continue;
  for (const d of st.declarationList.declarations){
    if (d.initializer && ts.isArrayLiteralExpression(d.initializer)){
      const els=d.initializer.elements;
      if (els.length>=5){
        const first=els[0];
        let shape=ts.SyntaxKind[first.kind];
        if (ts.isObjectLiteralExpression(first)){
          shape='obj{'+first.properties.map(p=>p.name?(p.name.text||"?"):"?").slice(0,8).join(',')+'}';
        } else if (ts.isCallExpression(first)){
          shape='call:'+first.expression.text||first.expression.getText(sf);
        }
        console.log('VAR', d.name.text, 'len', els.length, shape);
      }
    }
  }
}
