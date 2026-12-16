// v37 diagnostic: event window geometry + works screen geometry at 1280x720.
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 160)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2800);
const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test((e.innerText || '').trim()));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, re);
console.log('mode:', await click('勢力モード')); await sleep(600);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(600);
console.log('start:', await click('シミュレーション開始')); await sleep(5500);
// advance until an event window appears (max 14 months)
let hasEvent = false;
for (let i = 0; i < 30 && !hasEvent; i++) {
  const r = await click('進める|次の月|1か月'); if (!r) break;
  await sleep(1100);
  hasEvent = await page.evaluate(() => !!document.querySelector('.v37-event'));
}
console.log('event present:', hasEvent);
const geo = await page.evaluate(() => {
  const out = {};
  const map = document.querySelector('.v37-map');
  if (map) {
    const cs = getComputedStyle(map);
    out.mapRows = cs.gridTemplateRows;
    out.mapRect = (() => { const r = map.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })();
    out.children = [...map.children].map((el) => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 44), al: el.getAttribute('aria-label') || '', rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], sh: el.scrollHeight };
    });
  }
  const ev = document.querySelector('.v37-event');
  if (ev) {
    const cs = getComputedStyle(ev);
    const r = ev.getBoundingClientRect();
    out.event = { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], sh: ev.scrollHeight,
      alignSelf: cs.alignSelf, maxHeight: cs.maxHeight, height: cs.height, display: cs.display, gridRow: cs.gridRowStart + '/' + cs.gridRowEnd,
      kids: [...ev.children].map((k) => { const kr = k.getBoundingClientRect(); return { tag: k.tagName, cls: (typeof k.className === 'string' ? k.className : '').slice(0, 40), h: Math.round(kr.height) }; }) };
  }
  return out;
});
console.log(JSON.stringify(geo, null, 1));
await page.screenshot({ path: '/tmp/v37-diag-map.png' });
// works screen geometry
const navClick = (label) => page.evaluate((t) => {
  const nav = document.querySelector('nav[aria-label="メインメニュー"]');
  const c = [...nav.querySelectorAll('button')].find((e) => (e.innerText || '').includes(t));
  if (c) { c.click(); return c.innerText.replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, label);
console.log('nav works:', await navClick('作品')); await sleep(1000);
const wgeo = await page.evaluate(() => {
  const sec = document.querySelector('.v37-works');
  if (!sec) return { err: 'no works section' };
  return { secRect: (() => { const r = sec.getBoundingClientRect(); return [Math.round(r.height)]; })(),
    kids: [...sec.children].map((el) => { const r = el.getBoundingClientRect(); return { tag: el.tagName, cls: (typeof el.className === 'string' ? el.className : '').slice(0, 48), h: Math.round(r.height), sh: el.scrollHeight }; }) };
});
console.log('works:', JSON.stringify(wgeo));
await page.screenshot({ path: '/tmp/v37-diag-works.png' });
await browser.close();
