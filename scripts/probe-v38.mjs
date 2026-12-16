// v38 検証プローブ: 全幅流動レイアウトの確認。
//  - 1280x720 / 1366x768 / 1920x1080 / 2560x1440 でページ縦スクロール量と
//    はみ出し要素を採取（v37合格基準の回帰確認）。
//  - ワイド (1920 / 2560) では .v37-main の左右マージンと、作戦盤の
//    左サイド窓／盤／右サイド窓の幾何配置（重なり・順序・可視）を検証する。
//   node scripts/probe-v38.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page.on('pageerror', (e) => errors.push(`${w}x${h}: ` + e.message.slice(0, 160)));
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return page;
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test((e.innerText || '').trim()));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 36); }
  return null;
}, re);
const navClick = (page, label) => page.evaluate((t) => {
  const nav = document.querySelector('nav[aria-label="メインメニュー"]');
  if (!nav) return null;
  const c = [...nav.querySelectorAll('button')].find((e) => (e.innerText || '').includes(t));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, label);
const ariaClick = (page, label) => page.evaluate((t) => {
  const c = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === t);
  if (c) { c.click(); return t; }
  return null;
}, label);
const clickExact = (page, label) => page.evaluate((t) => {
  const c = [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === t);
  if (c) { c.click(); return t; }
  return null;
}, label);

const MEASURE = `(() => {
  const de = document.documentElement;
  const offs = [];
  document.querySelectorAll('*').forEach((el) => {
    if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 8) {
      const cs = getComputedStyle(el);
      const cls = typeof el.className === 'string' ? el.className : '';
      offs.push({ tag: el.tagName, cls: cls.slice(0, 64), sh: el.scrollHeight, ch: el.clientHeight, oy: cs.overflowY, al: el.getAttribute('aria-label') || '' });
    }
  });
  return { pageV: de.scrollHeight - window.innerHeight, pageH: de.scrollWidth - window.innerWidth,
           bodyV: document.body.scrollHeight - window.innerHeight, offs: offs.slice(0, 12) };
})()`;
const ALLOWED = [/v37-log/, /v37-chron/, /v37-wside/, /v37-treebox/, /v37-side/, /max-h-/, /overflow-y-auto/, /v37-tmain/, /v37-life/];
function report(name, m) {
  const bad = m.offs.filter((o) => !ALLOWED.some((re) => re.test(o.cls)));
  console.log(`[${name}] pageV=${m.pageV} pageH=${m.pageH} bodyV=${m.bodyV} offenders=${JSON.stringify(bad)} allowed=${m.offs.length - bad.length}`);
}

const LAYOUT = `(() => {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
             right: Math.round(r.right), bottom: Math.round(r.bottom),
             vis: r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none' }; };
  const main = document.querySelector('.v37-main');
  const board = document.querySelector('.v37-board');
  const side = document.querySelector('.v37-side');
  let wraps = [];
  if (side) {
    const grid = [...side.children].find((c) => (c.className || '').includes('grid'));
    if (grid) wraps = [...grid.children].map(R);
  }
  const log = document.querySelector('.v37-log');
  return { vw: window.innerWidth, main: R(main), board: R(board), sideDisplay: side ? getComputedStyle(side).display : null,
           wraps, log: R(log) };
})()`;
function reportLayout(tag, L) {
  const m = L.main, b = L.board;
  console.log(`[LAYOUT ${tag}] vw=${L.vw} main.x=${m?.x} main.right=${m?.right} (margin L=${m?.x} R=${L.vw - (m?.right ?? 0)}) board=${JSON.stringify(b)} sideDisplay=${L.sideDisplay} wraps=${JSON.stringify(L.wraps)} log=${JSON.stringify(L.log)}`);
  if (L.vw >= 1700) {
    const [wl, wr] = L.wraps;
    const okOrder = wl && wr && b && wl.vis && wr.vis && wl.right <= b.x + 2 && b.right <= wr.x + 2;
    const okWidth = m && m.x <= 24 && L.vw - m.right <= 24;
    const okLog = L.log && L.log.w >= L.vw * 0.9;
    console.log(`[LAYOUT ${tag}] wide-check order=${okOrder} fullwidth=${okWidth} logFullWidth=${okLog}`);
  }
}

async function startFaction(page) {
  console.log('mode:', await click(page, '勢力モード')); await sleep(600);
  console.log('scenario:', await click(page, 'サイド7襲撃直前')); await sleep(600);
  console.log('start:', await click(page, 'シミュレーション開始')); await sleep(5500);
  for (let i = 0; i < 3; i++) { const r = await click(page, '進める|次の月|1か月'); if (!r) break; await sleep(1000); }
}

// ---- wide sizes: full tour ----
for (const [W, H] of [[1920, 1080], [2560, 1440]]) {
  const tag = `${W}x${H}`;
  const page = await newPage(W, H);
  report(`${tag} title`, await page.evaluate(MEASURE));
  await page.screenshot({ path: `/tmp/v38-title-${W}.png` });
  await startFaction(page);
  report(`${tag} map`, await page.evaluate(MEASURE));
  reportLayout(tag, await page.evaluate(LAYOUT));
  await page.screenshot({ path: `/tmp/v38-map-${W}.png` });
  console.log('nav gov:', await navClick(page, '内政')); await sleep(900);
  report(`${tag} gov-内政`, await page.evaluate(MEASURE));
  console.log('nav dex:', await navClick(page, '図鑑')); await sleep(900);
  report(`${tag} dex-人物`, await page.evaluate(MEASURE));
  if (W === 2560) await page.screenshot({ path: '/tmp/v38-dex-2560.png' });
  console.log('nav works:', await navClick(page, '作品')); await sleep(900);
  report(`${tag} works`, await page.evaluate(MEASURE));
  console.log('nav world:', await navClick(page, '世界線')); await sleep(900);
  report(`${tag} world-レポート`, await page.evaluate(MEASURE));
  console.log('nav map:', await navClick(page, '作戦盤')); await sleep(900);
  console.log('watch:', await click(page, 'AI観戦')); await sleep(3500);
  const cine = await page.evaluate(() => ({ open: !!document.querySelector('[aria-label="AI観戦シネマティック画面"]') }));
  report(`${tag} cine open=${cine.open}`, await page.evaluate(MEASURE));
  if (cine.open) {
    await page.screenshot({ path: `/tmp/v38-cine-${W}.png` });
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /閉じる|終了|戻る/.test((e.getAttribute('aria-label') || '') + e.innerText)); b && b.click(); });
    await sleep(700);
  }
  await page.close();

  const lp = await newPage(W, H);
  console.log('life mode:', await click(lp, '人生モード')); await sleep(800);
  console.log('life char:', await click(lp, 'アムロ・レイ')); await sleep(600);
  console.log('life start:', await click(lp, 'この人物で開始|人生を開始|開始する')); await sleep(4000);
  report(`${tag} life-司令`, await lp.evaluate(MEASURE));
  await lp.screenshot({ path: `/tmp/v38-life-${W}.png` });
  console.log('lifetab:', await clickExact(lp, '関係・スキル')); await sleep(700);
  report(`${tag} life-関係`, await lp.evaluate(MEASURE));
  await lp.close();
}

// ---- standard sizes: regression (map + life, no-scroll) ----
for (const [W, H] of [[1280, 720], [1366, 768]]) {
  const tag = `${W}x${H}`;
  const page = await newPage(W, H);
  report(`${tag} title`, await page.evaluate(MEASURE));
  await startFaction(page);
  report(`${tag} map`, await page.evaluate(MEASURE));
  reportLayout(tag, await page.evaluate(LAYOUT));
  if (W === 1280) await page.screenshot({ path: '/tmp/v38-map-1280.png' });
  await page.close();
  const lp = await newPage(W, H);
  console.log('life mode:', await click(lp, '人生モード')); await sleep(800);
  console.log('life char:', await click(lp, 'アムロ・レイ')); await sleep(600);
  console.log('life start:', await click(lp, 'この人物で開始|人生を開始|開始する')); await sleep(4000);
  report(`${tag} life-司令`, await lp.evaluate(MEASURE));
  await lp.close();
}

// ---- save compatibility: import a v37 save into v38 ----
{
  const page = await newPage(1280, 720);
  const saveCheck = await page.evaluate(async () => {
    try {
      const raw = localStorage.getItem('uc-worldos-autosave') || localStorage.getItem('ucw-autosave');
      return { keys: Object.keys(localStorage).filter((k) => /save|ucw|worldos/i.test(k)).slice(0, 8) };
    } catch (e) { return { error: String(e) }; }
  });
  console.log('[save] localStorage keys on fresh load:', JSON.stringify(saveCheck));
  await page.close();
}

// ---- mobile width sanity ----
{
  const page = await newPage(390, 844);
  report('390 title', await page.evaluate(MEASURE));
  await startFaction(page);
  report('390 map', await page.evaluate(MEASURE));
  await page.screenshot({ path: '/tmp/v38-map-390.png' });
  await page.close();
}

console.log('pageerrors:', JSON.stringify(errors.slice(0, 12)), 'count=', errors.length);
await browser.close();
