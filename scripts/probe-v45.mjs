// v45 verification probe: items 1 (save round-trip), 2 (390px choices +
// side7 branch), 5a (toolbar overlap), 5b (stray text), 5c (HTML save
// name), 5d (pilot count from data), no-scroll at 3 sizes.
//   node scripts/probe-v45.mjs <v45html>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, label, extra = '') => { console.log(`${c ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!c) fails++; };
async function newPage(w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  const errs = [];
  const failedReqs = [];
  page.on('pageerror', (e) => { if (!e.message.includes('actions')) errs.push(e.message.slice(0, 120)); });
  page.on('requestfailed', (r) => failedReqs.push(r.url()));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('actions') && !m.text().startsWith('Failed to load resource')) errs.push(m.text().slice(0, 120)); });
  page.__failedReqs = failedReqs;
  await page.evaluateOnNewDocument(() => {
    window.__dl = null;
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.download) window.__dl = this.download; return orig.call(this); };
  });
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2500);
  return { page, errs };
}
const click = (page, re) => page.evaluate((src) => { const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || '')); if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); } return null; }, re);
const clickAria = (page, label) => page.evaluate((l) => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === l); if (b) { b.click(); return true; } return false; }, label);
const scrollCheck = (page) => page.evaluate(() => { const r = document.querySelector('[data-generated-space-root]'); return { doc: document.documentElement.scrollHeight - innerHeight, root: r ? r.scrollHeight - r.clientHeight : -1 }; });
const stray = (page) => page.evaluate(() => [...document.querySelectorAll('*')].flatMap((e) => [...e.childNodes]).filter((n) => n.nodeType === 3 && ['toolbar', 'vitals', 'caption'].includes(n.textContent.trim())).length);

// ---------- desktop: items 1, 5a, 5b, 5c, 5d ----------
{
  const { page, errs } = await newPage(1280, 720);
  const title = await page.evaluate(() => document.body.innerText);
  ok(/実在キャラ497人から一人を選ぶか/.test(title), '5d life description uses data count (497)');
  await click(page, '勢力モード'); await sleep(600);
  await click(page, '一年戦争'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(3500);
  // resolve event(s), then end turn -> autosave
  for (let i = 0; i < 3; i++) {
    const had = await page.evaluate(() => { const box = document.querySelector('.v37-event'); if (!box) return false; const last = box.querySelector(':scope > div:last-child'); const b = last ? [...last.querySelectorAll('button')].filter((x) => (x.innerText || '').length > 4)[0] : null; if (b) { b.click(); return true; } return false; });
    if (!had) break;
    await sleep(900);
  }
  await click(page, 'ターン終了'); await sleep(2200);
  const auto = await page.evaluate(() => { const k = 'uc-worldos-save-v1:autosave'; const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; });
  ok(!!auto && /UC0079/.test(auto.label), '1 autosave in localStorage', auto ? auto.label : '');
  // a fresh event may be pending after the turn; resolve so the toolbar is shown
  for (let i = 0; i < 3; i++) {
    const had = await page.evaluate(() => { const box = document.querySelector('.v37-event'); if (!box) return false; const last = box.querySelector(':scope > div:last-child'); const b = last ? [...last.querySelectorAll('button')].filter((x) => (x.innerText || '').length > 4)[0] : null; if (b) { b.click(); return true; } return false; });
    if (!had) break;
    await sleep(900);
  }
  // toolbar geometry with no event open
  const geo = await page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
    const ov = (a, b) => { if (!a || !b || !a.w || !b.w) return 0; const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x); const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return ox > 0 && oy > 0 ? Math.round(ox * oy) : 0; };
    const tb = document.querySelector('.v41-toolbar');
    return { tb: R(tb), side: ov(R(tb), R(document.querySelector('.v37-side'))), log: ov(R(tb), R(document.querySelector('.v37-log'))) };
  });
  ok(!!geo.tb && geo.tb.w > 0 && geo.side === 0 && geo.log === 0, '5a toolbar visible + overlap 0 vs side/log', JSON.stringify(geo.tb));
  ok((await stray(page)) === 0, '5b no stray toolbar/vitals/caption text');
  // expand その他 and save HTML -> filename from build info
  ok(await clickAria(page, 'その他のツール'), '5a その他 toggle reachable'); await sleep(500);
  const geo2 = await page.evaluate(() => { const tb = document.querySelector('.v41-toolbar'); const sd = document.querySelector('.v37-side'); if (!tb || !sd) return -1; const a = tb.getBoundingClientRect(), b = sd.getBoundingClientRect(); const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x); const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return ox > 0 && oy > 0 ? Math.round(ox * oy) : 0; });
  ok(geo2 === 0, '5a expanded menu overlap 0 vs side panel');
  await click(page, 'HTML保存');
  let dl = null;
  for (let i = 0; i < 40 && !dl; i++) { await sleep(500); dl = await page.evaluate(() => window.__dl); }
  ok(/^uc-worldos-v45-\d{4}-\d{2}-\d{2}\.html$/.test(dl || ''), '5c HTML save name from build info', String(dl));
  // manual slot save via aria label (worldline tab)
  ok(await clickAria(page, 'タブ 世界線'), 'worldline tab reachable');
  await sleep(1000);
  ok(await clickAria(page, 'スロット1にセーブ'), '1 manual save button reachable');
  await sleep(1200);
  const slot1 = await page.evaluate(() => localStorage.getItem('uc-worldos-save-v1:slot1'));
  ok(!!slot1, '1 manual slot1 in localStorage');
  const sc = await scrollCheck(page);
  ok(sc.doc <= 0, 'no page scroll at 1280x720', JSON.stringify(sc));
  // reload -> title lists saves -> load slot1 -> restored
  await page.reload({ waitUntil: 'networkidle0' }); await sleep(2800);
  ok(await clickAria(page, '折りたたみ セーブデータ'), '1 title save fold reachable'); await sleep(800);
  const listed = await page.evaluate(() => document.body.innerText);
  ok(/オートセーブ UC0079/.test(listed), '1 title lists autosave after reload');
  const loaded = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /をロード$/.test(e.getAttribute('aria-label') || '')); if (b) { b.click(); return (b.getAttribute('aria-label') || '').slice(0, 40); } return null; });
  await sleep(2500);
  const st = await page.evaluate(() => { const wg = window.__WG ? { y: window.__WG.year, m: window.__WG.month, wl: window.__WG.worldline } : null; const m = document.body.innerText.match(/UC(\d{4})\.(\d{2})/); return wg || (m ? { y: parseInt(m[1], 10), m: parseInt(m[2], 10), wl: 'text' } : null); });
  ok(!!st && st.y === 79, '1 save loaded and game restored', JSON.stringify(st) + ' via ' + loaded);
  ok(errs.length === 0 && page.__failedReqs.every((u) => u.includes('/actions') || u.includes('raw.githubusercontent.com')), 'no page errors (desktop)', errs.slice(0, 3).join(' | ') + ' failedReqs=' + JSON.stringify([...new Set(page.__failedReqs)]));
  await page.close();
}

// ---------- 390px: item 2 choices + side7 branch ----------
{
  const { page, errs } = await newPage(390, 844);
  await click(page, '勢力モード'); await sleep(600);
  const scen = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /サイド7襲撃直前/.test(x.innerText || '')); if (!b) return null; const r = b.getBoundingClientRect(); b.click(); return { w: Math.round(r.width) }; });
  ok(!!scen && scen.w >= 300, '2 scenario card full width at 390px', JSON.stringify(scen));
  await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(3500);
  const ev = await page.evaluate(() => {
    const box = document.querySelector('.v37-event');
    if (!box) return null;
    const btns = [...box.querySelectorAll('button')].map((b) => { const r = b.getBoundingClientRect(); return { t: (b.innerText || '').replace(/\n/g, ' ').slice(0, 18), w: Math.round(r.width), h: Math.round(r.height), visH: Math.round(Math.min(r.bottom, box.getBoundingClientRect().bottom) - Math.max(r.top, box.getBoundingClientRect().top)) }; });
    return btns;
  });
  console.log('EVENT BTNS', JSON.stringify(ev));
  const steal = ev && ev.find((b) => /奪取を許す/.test(b.t));
  ok(!!steal && steal.visH >= 40, '2 third choice （奪取を許す） visible/reachable at 390px', JSON.stringify(steal));
  await page.evaluate(() => { const box = document.querySelector('.v37-event'); const b = [...box.querySelectorAll('button')].find((x) => /奪取を許す/.test(x.innerText || '')); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } });
  await sleep(2000);
  const wl = await page.evaluate(() => (window.__WG ? window.__WG.worldline : null));
  ok(wl === 'gquuuuuux', '2 steal choice switches worldline to GQ', String(wl));
  const sc2 = await scrollCheck(page);
  ok(sc2.doc <= 0, 'no page scroll at 390x844', JSON.stringify(sc2));
  ok(errs.length === 0 && page.__failedReqs.every((u) => u.includes('/actions')), 'no page errors (390px)', errs.slice(0, 3).join(' | ') + ' failedReqs=' + JSON.stringify(page.__failedReqs.slice(0, 3)));
  await page.screenshot({ path: '/tmp/v45-390-after.png' });
  await page.close();
}

// ---------- 1920 wide: no scroll + toolbar ----------
{
  const { page } = await newPage(1920, 1080);
  await click(page, '勢力モード'); await sleep(600);
  await click(page, '一年戦争'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(3500);
  const sc = await scrollCheck(page);
  ok(sc.doc <= 0, 'no page scroll at 1920x1080', JSON.stringify(sc));
  await page.close();
}
console.log(fails ? `PROBE-V45: ${fails} FAIL` : 'PROBE-V45: ALL OK');
await browser.close();
process.exit(fails ? 1 : 0);
