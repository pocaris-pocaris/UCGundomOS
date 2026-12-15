// v33 最終確認: 人生モード(ジオンキャラ)の勢力色連動 + v32->v33 セーブ互換
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const [, , htmlPath, oldPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) failures++; };
async function newPage(w = 1280, h = 800) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message.slice(0, 200)));
  await page.setViewport({ width: w, height: h });
  return page;
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
const clickAria = (page, label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === lb);
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
}, label);
const accent = (page) => page.evaluate(() => {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const m = v.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  return m ? { r: +m[1], g: +m[2], b: +m[3] } : { raw: v };
});

// --- 人生モード: シャア (ジオン) ---
const p1 = await newPage();
await p1.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await click(p1, '人生モード'); await sleep(1000);
console.log('char pick:', await click(p1, 'シャア・アズナブル')); await sleep(700);
console.log('life start:', await click(p1, '人生を開始')); await sleep(5500);
const acc = await accent(p1);
check('life zeon (シャア): accent follows affiliation red', acc.r > 170 && acc.r > acc.g + 50, JSON.stringify(acc));
await p1.screenshot({ path: '/tmp/v33-life-zeon.png' });
check('life zeon: no errors', p1.errors.length === 0, p1.errors.slice(0, 3).join(' | '));
await p1.close();

// --- セーブ互換: v32 で書き出し -> v33 で読み込み ---
const dlDir = '/tmp/v33-dl2';
fs.rmSync(dlDir, { recursive: true, force: true }); fs.mkdirSync(dlDir, { recursive: true });
const pOld = await newPage();
const cdp = await pOld.createCDPSession();
await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
await pOld.goto('file://' + oldPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await click(pOld, '勢力モード'); await sleep(600);
await click(pOld, 'サイド7襲撃直前'); await sleep(400);
await click(pOld, 'シミュレーション開始'); await sleep(3500);
await pOld.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === '世界線');
  if (b) { b.scrollIntoView(); b.click(); }
});
await sleep(1500);
check('v32: export button clicked', await clickAria(pOld, 'セーブJSONをエクスポート'));
await sleep(2500);
const files = fs.readdirSync(dlDir).filter((f) => f.endsWith('.json'));
console.log('exported:', files);
check('v32: export produced json', files.length === 1);
if (files.length) {
  const save = JSON.parse(fs.readFileSync(dlDir + '/' + files[0], 'utf8'));
  console.log('save meta:', save.app, 'version=', save.version, 'label=', save.label);
  const pNew = await newPage(390, 844);
  await pNew.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2500);
  const input = await pNew.$('input[type="file"]');
  check('v33: file input exists', !!input);
  if (input) {
    await input.uploadFile(dlDir + '/' + files[0]);
    await sleep(5000);
    const hud = await pNew.evaluate(() => [...document.querySelectorAll('button')].some((e) => /ターン終了/.test(e.innerText || '')));
    check('save compat: v32 save restores in v33 (HUD)', hud);
    check('save compat: no errors', pNew.errors.length === 0, pNew.errors.slice(0, 3).join(' | '));
  }
  await pNew.close();
}
await pOld.close();
await browser.close();
console.log(failures === 0 ? 'PROBE v33-final: ALL PASS' : `PROBE v33-final: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
