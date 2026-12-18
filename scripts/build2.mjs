// ステージ2ビルド: 単体HTMLを「framework + data(JSON注入) + engine(TS) + ui」で再合成する。
// - framework/ui/data の文は src/legacy/bundle.js からマニフェストに従って抽出する。
// - data 文のうち外部化対象の宣言子は、初期化子を __UC_DATA__.<key> 参照へ差し替える。
//   __UC_DATA__ は data/ のJSONから組み立てて同一スクリプトの先頭に注入する。
// - engine は src/engine/*.ts を TypeScript トランスパイルして連結する（= TSが正）。
//   node scripts/build2.mjs --version v24 --out dist/uc-worldos-v23-2026-12-14.html
import ts from 'typescript';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const args = process.argv.slice(2);
// 後勝ち: npm run build -- --version v45 のように後から渡した指定で上書きできるようにする。
const opt = (k, d) => { const i = args.lastIndexOf(k); return i >= 0 ? args[i + 1] : d; };
const version = opt('--version', 'v23');
// ビルド日付はタイトルと既定の出力ファイル名で共通に使う（--date YYYY-MM-DD で固定指定可）。
const pad2 = (n) => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
const buildDate = opt('--date', today);
if (!/^\d{4}-\d{2}-\d{2}$/.test(buildDate)) throw new Error(`--date は YYYY-MM-DD 形式で指定すること: ${buildDate}`);
const outPath = opt('--out', `dist/uc-worldos-${version}-${buildDate}.html`);
// Windows では URL.pathname が "/J:/..." になり path.join で "J:\\J:\\..." と二重化するため fileURLToPath を使う。
const root = fileURLToPath(new URL('..', import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'scripts/manifest.json'), 'utf8'));

// ---------- __UC_DATA__ を data/ JSONから組み立てる ----------
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const evRaw = [...readJson('data/events/events-0079-0089.json'), ...readJson('data/events/events-0090-0109.json'), ...readJson('data/events/events-0110-plus.json')];
const evById = Object.fromEntries(evRaw.map(e => [e.id, e]));
const events = readJson('data/events/order.json').map(id => evById[id]);
const cut = readJson('data/cutscenes-parts.json');
const DATA = {
  people: [1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => readJson(`data/people/people-0${i}.json`)),
  ms: [1, 2, 3, 4, 5, 6].flatMap(i => readJson(`data/ms/ms-0${i}.json`)),
  factions: readJson('data/factions.json'),
  bases: readJson('data/bases.json'),
  events,
  techs: readJson('data/techs.json'),
  scenarios: readJson('data/scenarios.json'),
  works: readJson('data/works.json'),
  worksIndex: readJson('data/works-index.json'),
  tree: readJson('data/worldline-tree.json'),
  eraFactions: readJson('data/era-factions.json'),
  cutUu: cut.Uu, cutZu: cut.zu, cutOu: cut.Ou, cutFu: cut.Fu,
  personas: readJson('data/ai-personas.json'),
  rides: readJson('data/rides.json'),
};
// バンドル内変数名 -> __UC_DATA__ キー
const TARGETS = {
  at: 'people', Ki: 'ms', Ho: 'factions', Jn: 'bases', Di: 'events', _r: 'techs',
  Vo: 'scenarios', C4: 'works', Ui: 'worksIndex', cf: 'tree', w1: 'eraFactions',
  Uu: 'cutUu', zu: 'cutZu', Ou: 'cutOu', Fu: 'cutFu', H0: 'personas', I4: 'rides',
};

// ---------- バンドルへ宣言子初期化子の差し替えを適用 ----------
let bundle = fs.readFileSync(path.join(root, 'src/legacy/bundle.js'), 'utf8');
{
  const sf = ts.createSourceFile('bundle.js', bundle, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
  const edits = [];
  for (const st of sf.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && TARGETS[d.name.text] && d.initializer) {
        edits.push({ start: d.initializer.getStart(sf), end: d.initializer.getEnd(), text: `__UC_DATA__.${TARGETS[d.name.text]}` });
      }
    }
  }
  if (edits.length !== Object.keys(TARGETS).length) throw new Error(`外部化対象の宣言子が ${edits.length} 件しか見つからない (期待 ${Object.keys(TARGETS).length})`);
  edits.sort((a, b) => b.start - a.start);
  for (const e of edits) bundle = bundle.slice(0, e.start) + e.text + bundle.slice(e.end);
  console.log('data externalization: replaced', edits.length, 'initializers');
}

// ---------- 差し替え後のバンドルから文を再抽出 ----------
const sf2 = ts.createSourceFile('bundle.js', bundle, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
if (sf2.statements.length !== 1645) throw new Error(`文の数が変わった: ${sf2.statements.length}`); // v45: +1 = storage-facade IIFE appended to bundle.js
const stmtText = (i) => sf2.statements[i].getText(sf2);
const engineSet = new Set(Object.values(manifest.engine).flat());
const dataSet = new Set(manifest.data);
const framework = [], dataBlock = [], uiBlock = [];
sf2.statements.forEach((st, i) => {
  if (i <= manifest.frameworkEnd) framework.push(stmtText(i));
  else if (dataSet.has(i)) dataBlock.push(stmtText(i));
  else if (!engineSet.has(i)) uiBlock.push(stmtText(i));
});

// ---------- エンジンTSをトランスパイル ----------
const ENGINE_ORDER = ['core', 'factions', 'battle', 'pilots', 'events', 'works', 'life', 'life/ai', 'life/skills', 'audit'];
const engineJs = ENGINE_ORDER.map(mod => {
  const src = fs.readFileSync(path.join(root, `src/engine/${mod}.ts`), 'utf8');
  const out = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None }, fileName: `${mod}.ts` });
  if (out.diagnostics?.length) throw new Error(`transpile diagnostics in ${mod}: ${out.diagnostics.map(d => d.messageText.messageText).join('; ')}`);
  return `// ===== src/engine/${mod}.ts =====\n` + out.outputText;
});

// ---------- 連結 ----------
let js = [
  `var __UC_DATA__=${JSON.stringify(DATA)};`,
  ...framework,
  ...dataBlock,
  ...engineJs,
  ...uiBlock,
].join('\n');
if (!js.includes('var Na="v21"')) throw new Error('バージョン定数 Na="v21" が見つからない');
js = js.replace('var Na="v21"', `var Na="${version}"`);
// v45: build date Es comes from the same build info as the title / file name
// (single source: --date or today), so the in-game version line and the
// HTML-save file name can no longer drift from the actual build.
if (!js.includes('Es="2026-12-14"')) throw new Error('ビルド日付定数 Es="2026-12-14" が見つからない');
js = js.replace('Es="2026-12-14"', `Es="${buildDate}"`);

const css = fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');
const head = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<link rel="icon" href="data:,">
<title>宇宙世紀 WorldOS シミュレータ ${version} (${buildDate}) ローカル版</title>
<style>`;
const html = head + css + `</style></head>\n<body><div data-generated-space-root=""></div>\n<script>` + js + `</script>\n</body></html>`;
fs.mkdirSync(path.dirname(path.resolve(root, outPath)), { recursive: true });
fs.writeFileSync(path.resolve(root, outPath), html);
console.log('built', outPath, html.length, 'chars');
