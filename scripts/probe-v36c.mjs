// v36c 検証: シネマティックのイベント選択オーバーレイで会話・説明・選択肢が重ならないこと。
// AI代行モードで開始し（プレイヤー勢力のイベントは選択待ちになる）、高速スキップで
// イベントビートまで進め、シネマティック内の選択肢が出たところで幾何チェック＋撮影。
import puppeteer from 'puppeteer';
const htmlPath = process.argv[2];
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.click(); return (c.innerText || '').slice(0, 24); } return null;
}, re);
await click('勢力モード'); await sleep(600);
await click('サイド7襲撃直前'); await sleep(600);
await click('シミュレーション開始'); await sleep(4000);
console.log('proxy:', await click('AI代行'));
await sleep(1200);
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === '速度 高速スキップ'); b && b.click(); });

const measure = () => page.evaluate(() => {
  const root = document.querySelector('[aria-label="AI観戦シネマティック画面"]');
  if (!root) return { noroot: true };
  const btns = [...root.querySelectorAll('button[aria-label^="イベント選択"]')];
  if (!btns.length) return null;
  const R = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), t: Math.round(r.top) }; };
  const stack = root.querySelector('.v36-evstack');
  const title = stack ? stack.querySelector('h2') : null;
  const scroll = stack ? stack.querySelector('.overflow-y-auto') : null;
  const dialogue = stack ? [...stack.querySelectorAll('.cine-rise')] : [];
  const telop = root.querySelector('.v36-telopwrap');
  const inter = (a, b) => Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) > 2 && Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) > 2;
  const btnRects = btns.map(R);
  const diaRects = dialogue.map(R);
  const sr = scroll ? R(scroll) : null;
  // dialogue boxes are clipped by the scroll area: use their visible intersection
  const vis = (r) => sr ? { x: Math.max(r.x, sr.x), y: Math.max(r.y, sr.y), w: Math.min(r.x + r.w, sr.x + sr.w) - Math.max(r.x, sr.x), h: 0, t: Math.max(r.t, sr.t), b: Math.min(r.b, sr.b) } : r;
  let overlap = false;
  for (const br of btnRects) for (const dr of diaRects) if (inter(br, vis(dr))) overlap = true;
  if (title) { const tr = R(title); for (const br of btnRects) if (inter(br, tr)) overlap = true; for (const dr of diaRects) if (inter(dr, tr)) overlap = true; }
  return {
    kind: root.getAttribute('data-kind'),
    choices: btns.map((b) => (b.getAttribute('aria-label') || '').slice(0, 26)),
    btnRects, diaCount: dialogue.length, diaRects,
    titleRect: title ? R(title) : null,
    scrollRect: scroll ? R(scroll) : null,
    telopPresent: !!telop,
    overlap,
    allInViewport: btnRects.every((r) => r.t >= 0 && r.b <= window.innerHeight),
    stackFlex: stack ? getComputedStyle(stack).flexDirection : null,
  };
});

let found = null;
for (let i = 0; i < 240; i++) {
  found = await measure();
  if (found && !found.noroot) break;
  await sleep(700);
}
console.log('event overlay (desktop):', JSON.stringify(found));
if (found && !found.noroot) {
  await sleep(2600); // let wipe / cine-rise animations settle before shooting
  found = await measure();
  console.log('event overlay (desktop, settled):', JSON.stringify(found));
  await page.screenshot({ path: '/tmp/v36c-event-desktop.png' });
  await page.setViewport({ width: 390, height: 844 });
  await sleep(1200);
  const m2 = await measure();
  console.log('event overlay (mobile):', JSON.stringify(m2));
  await page.screenshot({ path: '/tmp/v36c-event-mobile.png' });
}
console.log('pageerrors:', JSON.stringify(errors.slice(0, 5)), 'count=', errors.length);
await browser.close();
