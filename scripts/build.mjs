// 単体HTMLビルド: src/ui/styles.css + src/legacy/bundle.js を v21 と同形式の
// 単体HTMLへ再合成する。バージョンはバンドル内の定数 Na と <title> のみ差し替える。
//   node scripts/build.mjs --version v22 --out dist/uc-worldos-v22-2026-12-14.html
//   node scripts/build.mjs --version v21 --out /tmp/rebuilt-v21.html  (再現性チェック用)
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const opt = (k, d)=>{ const i = args.indexOf(k); return i>=0 ? args[i+1] : d; };
const version = opt('--version', 'v22');
const outPath = opt('--out', `dist/uc-worldos-${version}-2026-12-14.html`);
const root = new URL('..', import.meta.url).pathname;

const css = fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');
let bundle = fs.readFileSync(path.join(root, 'src/legacy/bundle.js'), 'utf8');
if (!bundle.includes('var Na="v21"')) throw new Error('バージョン定数 Na="v21" がバンドルに見つからない');
bundle = bundle.replace('var Na="v21"', `var Na="${version}"`);

const head = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<link rel="icon" href="data:,">
<title>宇宙世紀 WorldOS シミュレータ ${version} (2026-12-14) ローカル版</title>
<style>`;
const html = head + css + `</style></head>\n<body><div data-generated-space-root=""></div>\n<script>` + bundle + `</script>\n</body></html>`;
fs.mkdirSync(path.dirname(path.resolve(root, outPath)), { recursive: true });
fs.writeFileSync(path.resolve(root, outPath), html);
console.log('built', outPath, html.length, 'chars');
