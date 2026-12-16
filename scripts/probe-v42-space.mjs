// v42 item2 (Space build): click HTML保存 in the locally served Space dist,
// capture the download, and test whether the downloaded file boots standalone.
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
const DLDIR = '/tmp/v42work/dl-space';
fs.rmSync(DLDIR, { recursive: true, force: true });
fs.mkdirSync(DLDIR, { recursive: true });
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
const info = (label, extra = '') => console.log(`INFO ${label}${extra ? ' — ' + extra : ''}`);
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900 });
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://localhost:8931/index.html', { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3500);
const title = await page.evaluate(() => ({
  hasCustom: [...document.querySelectorAll('button')].some((b) => (b.innerText || '').includes('カスタム開始')),
  hasSave: [...document.querySelectorAll('button')].some((b) => (b.innerText || '').includes('HTML保存')),
  ver: (document.body.innerText.match(/v4[0-9] \(2026[^)]*\)/) || [null])[0],
}));
info('space title', JSON.stringify(title));
// start a game so V41Host toolbar is surely mounted
if (title.hasCustom) {
  await page.evaluate(() => { [...document.querySelectorAll('button')].find((b) => (b.innerText || '').includes('カスタム開始')).click(); });
  await sleep(700);
  await page.evaluate(() => {
    const el = document.querySelector('select[aria-label="カスタム開始のシナリオ"]');
    if (!el) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(el, 'cca');
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await sleep(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.innerText || '').includes('ネオ・ジオン')); if (b) b.click(); });
  await sleep(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.innerText || '').includes('この条件で開始')); if (b) b.click(); });
  await sleep(6500);
}
const hasSave2 = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => (b.innerText || '').trim() === 'HTML保存'));
ok(hasSave2, 'HTML保存 button present in space build');
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DLDIR, eventsEnabled: true });
let dlDone = null;
client.on('Browser.downloadProgress', (e) => { if (e.state === 'completed') dlDone = e; });
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.innerText || '').trim() === 'HTML保存'); if (b) b.click(); });
for (let i = 0; i < 30 && !dlDone; i++) await sleep(500);
ok(!!dlDone, 'space: download completed');
await sleep(800);
const files = fs.readdirSync(DLDIR).filter((f) => !f.endsWith('.crdownload'));
ok(files.length >= 1, 'space: downloaded file exists', files.join(','));
if (files.length) {
  const dlPath = path.join(DLDIR, files[0]);
  const dl = fs.readFileSync(dlPath, 'utf8');
  info('space download size', String(dl.length));
  const scriptTags = [...dl.matchAll(/<script[^>]*>/g)].map((m) => m[0]);
  info('space download script tags', JSON.stringify(scriptTags));
  ok(!/src=/.test(scriptTags.join(' ')), 'space download has no external script refs');
  const p2 = await browser.newPage();
  const errs2 = [];
  p2.on('pageerror', (e) => errs2.push(e.message.slice(0, 120)));
  await p2.goto('file://' + dlPath, { waitUntil: 'networkidle0', timeout: 60000 }).catch((e) => errs2.push('goto: ' + e.message.slice(0, 80)));
  await sleep(3500);
  const boot = await p2.evaluate(() => ({ hasCustom: [...document.querySelectorAll('button')].some((b) => (b.innerText || '').includes('カスタム開始')), text: document.body.innerText.slice(0, 80) })).catch(() => null);
  ok(!!boot && boot.hasCustom, 'space-downloaded file boots standalone', JSON.stringify(boot));
  await p2.close();
}
info('space page errors (first 3)', errs.slice(0, 3).join(' | '));
console.log(fails ? `PROBE-V42-SPACE: FAIL (${fails})` : 'PROBE-V42-SPACE: PASS');
await browser.close();
process.exit(fails ? 1 : 0);
