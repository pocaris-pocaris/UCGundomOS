import ts from 'typescript';
import fs from 'fs';
import vm from 'vm';

const htmlPath = process.argv[2];
const html = fs.readFileSync(htmlPath,'utf8');
const jsStart = html.indexOf('<script>')+8;
const jsEnd = html.lastIndexOf('</script>');
const js = html.slice(jsStart, jsEnd);
fs.mkdirSync(new URL('../src/legacy', import.meta.url), {recursive:true});
fs.writeFileSync(new URL('../src/legacy/bundle.js', import.meta.url), js);
const cssStart = html.indexOf('<style>')+7;
const cssEnd = html.indexOf('</style>');
fs.mkdirSync(new URL('../src/ui', import.meta.url), {recursive:true});
fs.writeFileSync(new URL('../src/ui/styles.css', import.meta.url), html.slice(cssStart, cssEnd));
console.log('bundle bytes', js.length, 'css bytes', cssEnd-cssStart);

const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
const sandbox = { console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, URL, Date, Math, JSON, Promise, Reflect, Proxy, Symbol, Error, TypeError, RangeError, SyntaxError, ReferenceError, EvalError, URIError, AggregateError, Map, Set, WeakMap, WeakSet, Array, Object, String, Number, Boolean, BigInt, RegExp, parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined, encodeURIComponent, decodeURIComponent, escape, unescape, structuredClone: (x)=>JSON.parse(JSON.stringify(x)) };
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
sandbox.navigator = { userAgent:'node', language:'ja' };
sandbox.location = { href:'http://localhost/', protocol:'http:', host:'localhost' };
vm.createContext(sandbox);

const declared = []; // {name, text}
let failed = [];
for (const st of sf.statements){
  const text = st.getText(sf);
  // record declared names
  const names=[];
  if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) names.push(d.name.text);
  if (ts.isFunctionDeclaration(st) && st.name) names.push(st.name.text);
  if (ts.isClassDeclaration(st) && st.name) names.push(st.name.text);
  try { vm.runInContext(text, sandbox, {timeout: 5000}); for (const n of names) declared.push(n); }
  catch(e){ failed.push({names, text, err: String(e).slice(0,120)}); }
}
// retry pass for failed statements (deps may have resolved)
for (let round=0; round<3; round++){
  const still=[];
  let progressed=false;
  for (const f of failed){
    try { vm.runInContext(f.text, sandbox, {timeout:5000}); for (const n of f.names) declared.push(n); progressed=true; }
    catch(e){ still.push(f); }
  }
  failed=still; if(!progressed) break;
}
console.log('declared ok:', declared.length, 'failed statements:', failed.length);
fs.writeFileSync('/tmp/failed.json', JSON.stringify(failed.map(f=>({names:f.names, err:f.err, head:f.text.slice(0,80)})), null, 1));
// inventory of array/object globals
const inv = {};
for (const name of new Set(declared)){
  let v; try { v = sandbox[name]; } catch { continue; }
  if (Array.isArray(v) && v.length>=3){
    const el = v.find(x=>x && typeof x==='object');
    inv[name] = { type:'array', len: v.length, keys: el && !Array.isArray(el) ? Object.keys(el).slice(0,14) : (Array.isArray(el)? 'array-elems' : typeof el) };
  }
}
console.log(JSON.stringify(inv, null, 1));
fs.writeFileSync('/tmp/inventory.json', JSON.stringify({declared:[...new Set(declared)], inv}, null, 1));
