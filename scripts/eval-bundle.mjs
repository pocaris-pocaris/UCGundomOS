// v21単体HTMLのバンドルをNode vmで評価し、モジュールスコープのデータ変数を回収する。
// ブラウザbootstrap（ReactDOM render）だけが document 不在で失敗し、それ以外は全て評価できる。
import ts from 'typescript';
import fs from 'fs';
import vm from 'vm';

export function loadBundle(htmlPath){
  const html = fs.readFileSync(htmlPath,'utf8');
  const js = html.slice(html.indexOf('<script>')+8, html.lastIndexOf('</script>'));
  const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
  const sandbox = { console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, URL };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
  sandbox.navigator = { userAgent:'node', language:'ja' };
  sandbox.location = { href:'http://localhost/', protocol:'http:', host:'localhost' };
  vm.createContext(sandbox);
  const declared = [];
  let failed = [];
  for (const st of sf.statements){
    const names=[];
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) names.push(d.name.text);
    if (ts.isFunctionDeclaration(st) && st.name) names.push(st.name.text);
    if (ts.isClassDeclaration(st) && st.name) names.push(st.name.text);
    const text = st.getText(sf);
    try { vm.runInContext(text, sandbox, {timeout:10000}); declared.push(...names); }
    catch(e){ failed.push({names, text, err:String(e).slice(0,100)}); }
  }
  for (let round=0; round<3; round++){
    const still=[]; let progressed=false;
    for (const f of failed){
      try { vm.runInContext(f.text, sandbox, {timeout:10000}); declared.push(...f.names); progressed=true; }
      catch { still.push(f); }
    }
    failed=still; if(!progressed) break;
  }
  return { sandbox, declared:[...new Set(declared)], failed, js, html };
}
