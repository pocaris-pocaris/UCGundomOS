// v38 セーブ互換テスト: v37で書き出したセーブJSONを v38 で読み込めるか。
//   node scripts/probe-v38-save.mjs <oldHtml> <newHtml>
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const [oldHtml, newHtml] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test((e.innerText || '').trim()));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, re);

// --- export from old build ---
const dlDir = '/tmp/v38-save-dl';
fs.rmSync(dlDir, { recursive: true, force: true }); fs.mkdirSync(dlDir, { recursive: true });
const p1 = await browser.newPage();
await p1.setViewport({ width: 1280, height: 720 });
p1.on('pageerror', (e) => errors.push('old: ' + e.message.slice(0, 120)));
const cdp = await p1.createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
await p1.goto('file://' + oldHtml, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2800);
await click(p1, '勢力モード'); await sleep(600);
await click(p1, 'サイド7襲撃直前'); await sleep(600);
await click(p1, 'シミュレーション開始'); await sleep(5500);
await click(p1, '進める|次の月'); await sleep(1200);
await p1.evaluate(() => { const n = document.querySelector('nav[aria-label="メインメニュー"]'); const c = [...n.querySelectorAll('button')].find((e) => (e.innerText || '').includes('世界線')); c && c.click(); });
await sleep(1000);
console.log('export:', await click(p1, '書き出し|エクスポート'));
await sleep(2500);
const files = fs.readdirSync(dlDir).filter((f) => f.endsWith('.json'));
console.log('downloaded:', JSON.stringify(files));
await p1.close();
if (!files.length) { console.log('SAVE COMPAT: FAIL (no export)'); await browser.close(); process.exit(1); }
const savePath = dlDir + '/' + files[0];

// --- import into new build ---
const p2 = await browser.newPage();
await p2.setViewport({ width: 1280, height: 720 });
p2.on('pageerror', (e) => errors.push('new: ' + e.message.slice(0, 120)));
await p2.goto('file://' + newHtml, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2800);
const input = await p2.$('input[type="file"]');
console.log('file input found:', !!input);
if (input) { await input.uploadFile(savePath); await sleep(3500); }
const state = await p2.evaluate(() => ({
  inGame: !!document.querySelector('.v37-main'),
  hud: (document.querySelector('.v37-main')?.innerText || '').slice(0, 60).replace(/\n/g, ' '),
}));
console.log('after import:', JSON.stringify(state));
console.log('pageerrors:', JSON.stringify(errors));
console.log(state.inGame && errors.length === 0 ? 'SAVE COMPAT: PASS' : 'SAVE COMPAT: CHECK');
await browser.close();
