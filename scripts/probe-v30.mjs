// v30 検証プローブ: 作品「主要人物」フルネーム化
//   node scripts/probe-v30.mjs <htmlPath>
// - タイトル v30 表示
// - 作品パネルで 0083 が「コウ・ウラキ、アナベル・ガトー、シーマ・ガラハウ」表示
// - ΖΖ は「ジュドー・アーシタ、ハマーン・カーン、プル」（プルは未変換のまま）
// - 図鑑検索で主要人物が表示されること、スマホ幅はみ出し・ページエラー
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.setViewport({ width: 390, height: 844 });
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);

console.log('title v30:', await page.evaluate(() => document.body.innerText.includes('v30')));

const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
console.log('mode:', await click('勢力モード')); await sleep(800);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(800);
console.log('start:', await click('シミュレーション開始')); await sleep(2000);
console.log('open works tab:', await click('作品年表'));
await sleep(1500);

const setQuery = (q) => page.evaluate((v) => {
  const inp = document.querySelector('input[aria-label="図鑑・作品を検索"]');
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(inp, v);
  inp.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}, q);
console.log('search 0083:', await setQuery('STARDUST'));
await sleep(1200);
const openDetail = (title) => page.evaluate((t) => {
  const b = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === `詳細 ${t}`);
  if (b) { b.scrollIntoView(); b.click(); return true; }
  return false;
}, title);
const detailText = () => page.evaluate(() => {
  const art = document.querySelector('article[aria-label^="作品詳細"]');
  return art ? art.innerText : '';
});

console.log('open 0083 detail:', await openDetail('機動戦士ガンダム0083 STARDUST MEMORY'));
await sleep(1200);
const d1 = await detailText();
console.log('0083 detail found:', d1.length > 0);
console.log('0083 full names:', d1.includes('コウ・ウラキ、アナベル・ガトー、シーマ・ガラハウ'));
console.log('0083 short names gone:', !d1.includes('コウ、ガトー、シーマ'));
await page.screenshot({ path: '/tmp/v30-works0083.png' });

console.log('search ZZ:', await setQuery('ガンダムΖΖ'));
await sleep(1200);
console.log('open ZZ detail:', await openDetail('機動戦士ガンダムΖΖ'));
await sleep(1200);
const d2 = await detailText();
console.log('ZZ full names:', d2.includes('ジュドー・アーシタ') && d2.includes('ハマーン・カーン'));
console.log('ZZ プル kept:', /主要人物：[^\n]*プル/.test(d2));

// 横はみ出し
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('horizontal overflow(px):', overflow);
console.log('pageerrors:', errors.length ? errors.slice(0, 4) : 'none');
await browser.close();
