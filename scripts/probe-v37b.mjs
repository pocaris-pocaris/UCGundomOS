// v37 focused re-verification after v37.3 fixes: event window, dex pilots, works, tree, mobile event.
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function newPage(w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return page;
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test((e.innerText || '').trim()));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, re);
const navClick = (page, label) => page.evaluate((t) => {
  const nav = document.querySelector('nav[aria-label="メインメニュー"]');
  const c = [...nav.querySelectorAll('button')].find((e) => (e.innerText || '').includes(t));
  if (c) { c.click(); return t; }
  return null;
}, label);
const MEASURE = `(() => {
  const de = document.documentElement; const offs = [];
  document.querySelectorAll('*').forEach((el) => {
    if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 8) {
      const cls = typeof el.className === 'string' ? el.className : '';
      offs.push({ tag: el.tagName, cls: cls.slice(0, 56), sh: el.scrollHeight, ch: el.clientHeight, oy: getComputedStyle(el).overflowY, txt: (el.innerText || '').replace(/\\s+/g, ' ').slice(0, 40) });
    }
  });
  return { pageV: de.scrollHeight - window.innerHeight, offs: offs.slice(0, 10) };
})()`;
async function startGame(page) {
  await click(page, '勢力モード'); await sleep(600);
  await click(page, 'サイド7襲撃直前'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(5500);
}
async function advanceToEvent(page, max) {
  for (let i = 0; i < max; i++) {
    const has = await page.evaluate(() => { const e = document.querySelector('.v37-event'); return e ? e.getBoundingClientRect().height : 0; });
    if (has > 40) return i;
    const r = await click(page, '進める|次の月|1か月'); if (!r) return -1;
    await sleep(1000);
  }
  return max;
}

// ---- desktop 1280x720 ----
const page = await newPage(1280, 720);
await startGame(page);
const months = await advanceToEvent(page, 16);
console.log('event after months:', months);
console.log('map:', JSON.stringify(await page.evaluate(MEASURE)));
await page.screenshot({ path: '/tmp/v37b-map-720.png' });
console.log('nav dex:', await navClick(page, '図鑑')); await sleep(1000);
console.log('dex pilots:', JSON.stringify(await page.evaluate(MEASURE)));
await page.screenshot({ path: '/tmp/v37b-dex-720.png' });
console.log('nav works:', await navClick(page, '作品')); await sleep(1000);
console.log('works:', JSON.stringify(await page.evaluate(MEASURE)));
await page.screenshot({ path: '/tmp/v37b-works-720.png' });
console.log('tree:', await click(page, '世界線ツリー')); await sleep(900);
const tree = await page.evaluate(() => {
  const tb = document.querySelector('.v37-treebox');
  const r = tb ? tb.getBoundingClientRect() : null;
  return { treebox: r ? [Math.round(r.width), Math.round(r.height)] : null };
});
console.log('works tree:', JSON.stringify(await page.evaluate(MEASURE)), JSON.stringify(tree));
await page.screenshot({ path: '/tmp/v37b-tree-720.png' });
await page.close();

// ---- mobile 390 event ----
const mp = await newPage(390, 844);
await startGame(mp);
const mm = await advanceToEvent(mp, 16);
console.log('mobile event after months:', mm);
console.log('mobile map:', JSON.stringify(await mp.evaluate(MEASURE)));
await mp.screenshot({ path: '/tmp/v37b-map-390.png' });
await mp.close();

console.log('pageerrors:', JSON.stringify(errors.slice(0, 6)), 'count=', errors.length);
await browser.close();
