// v45 reproduction probe (baseline v44): items 1 (file:// save), 2 (390px event
// choices + scenario grid), 5a (v41 toolbar overlap), 5b ("toolbar" text leak).
//   node scripts/probe-v45-repro.mjs <html>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function newPage(w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message.slice(0, 140)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2500);
  return { page, errs };
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);

// ---------- item 5b + title scenario grid at 390 ----------
{
  const { page, errs } = await newPage(390, 844);
  const grid = await page.evaluate(() => {
    const els = [...document.querySelectorAll('div')].filter((d) => d.className && typeof d.className === 'string' && /grid/.test(d.className) && d.querySelectorAll(':scope > button, :scope > div').length >= 5);
    const out = [];
    for (const d of els.slice(0, 6)) {
      const kids = [...d.children].slice(0, 6).map((k) => { const r = k.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
      out.push({ cls: d.className.slice(0, 90), kids });
    }
    const toolbarText = [...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === 'toolbar')).map((e) => e.className && e.className.toString().slice(0, 60));
    return { out, toolbarText };
  });
  console.log('TITLE-GRIDS', JSON.stringify(grid.out));
  console.log('TOOLBAR-TEXT-NODES', JSON.stringify(grid.toolbarText));
  await click(page, '勢力モード'); await sleep(700);
  const sc = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter((b) => /UC00|シナリオ|一年戦争|サイド7/.test(b.innerText || '')).slice(0, 12);
    return btns.map((b) => { const r = b.getBoundingClientRect(); return { t: (b.innerText || '').replace(/\n/g, ' ').slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) }; });
  });
  console.log('SCENARIO-BTNS-390', JSON.stringify(sc));
  await page.close();
}

// ---------- item 2: side7 event choices at 390x844 ----------
{
  const { page } = await newPage(390, 844);
  console.log('start:', await click(page, '勢力モード')); await sleep(600);
  console.log('scenario:', await click(page, '一年戦争')); await sleep(600);
  console.log('begin:', await click(page, 'シミュレーション開始')); await sleep(3500);
  const ev = await page.evaluate(() => {
    const box = document.querySelector('.v37-event');
    if (!box) return { found: false, bodyHas: document.body.innerText.slice(0, 200) };
    const r = box.getBoundingClientRect();
    const btns = [...box.querySelectorAll('button')].map((b) => { const br = b.getBoundingClientRect(); return { t: (b.innerText || '').replace(/\n/g, ' ').slice(0, 26), w: Math.round(br.width), h: Math.round(br.height), y: Math.round(br.y) }; });
    return { found: true, box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, btns };
  });
  console.log('EVENT-390', JSON.stringify(ev));
  await page.screenshot({ path: '/tmp/v45-event-390.png' });
  await page.close();
}

// ---------- item 1 + 5a: desktop faction mode ----------
{
  const { page, errs } = await newPage(1280, 720);
  await click(page, '勢力モード'); await sleep(600);
  await click(page, '一年戦争'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(3500);
  const geo = await page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) }; };
    const tb = document.querySelector('.v41-toolbar');
    const side = document.querySelector('.v37-side');
    const ov = (a, b) => { if (!a || !b) return 0; const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x); const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return ox > 0 && oy > 0 ? ox * oy : 0; };
    return { toolbar: R(tb), side: R(side), overlap: ov(R(tb), R(side)), lsKeys: Object.keys(localStorage).filter((k) => k.includes('save')) };
  });
  console.log('GEO-1280', JSON.stringify(geo));
  // end turn -> autosave attempt
  console.log('endturn:', await click(page, 'ターン終了|次の月|▶')); await sleep(2500);
  const after = await page.evaluate(() => ({
    lsKeys: Object.keys(localStorage),
    bodyHasSaveFail: /失敗|エラー/.test(document.body.innerText),
  }));
  console.log('AFTER-TURN', JSON.stringify(after));
  console.log('ERRS', JSON.stringify(errs.slice(0, 8)));
  await page.close();
}
await browser.close();
