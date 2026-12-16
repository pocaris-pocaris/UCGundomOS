// v41 実画面プローブ: カスタム開始（勢力/人生）、関係グラフ・家系図、世界線比較、
// 実績、総集編、人物詳細からの遷移、無スクロール、コンソールエラー。
//   node scripts/probe-v41.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const reqFails = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = "") => { console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`); if (!cond) fails++; };
const info = (label, extra = "") => console.log(`INFO ${label}${extra ? " — " + extra : ""}`);

async function newPage(w = 1600, h = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page.on('pageerror', (e) => { if (!e.message.includes('actions')) errors.push(e.message.slice(0, 160)); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('actions')) errors.push('console: ' + m.text().slice(0, 140)); });
  page.on('requestfailed', (r) => reqFails.push(r.url()));
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return page;
}
const clickText = (page, txt, sel = 'button') => page.evaluate((t, s) => {
  const c = [...document.querySelectorAll(s)].find((e) => (e.innerText || '').trim().includes(t));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, txt, sel);
const setSelect = (page, label, value) => page.evaluate((l, v) => {
  const el = document.querySelector(`select[aria-label="${l}"]`);
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
  setter.call(el, v);
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return el.value === v;
}, label, value);
const noScroll = async (page, label) => {
  const r = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, ih: window.innerHeight, sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  ok(r.sh <= r.ih + 2, `no vertical page scroll (${label})`, `${r.sh} <= ${r.ih}`);
  return r;
};

// ---------- 1. title + custom start (faction mode, CCA, Neo Zeon) ----------
{
  const page = await newPage();
  const hasBtn = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => (b.innerText || '').includes('カスタム開始')));
  ok(hasBtn, 'title shows カスタム開始 button');
  await clickText(page, 'カスタム開始'); await sleep(700);
  const dlg = await page.evaluate(() => !!document.querySelector('[aria-label="カスタム開始"]'));
  ok(dlg, 'custom start dialog opens');
  ok(await setSelect(page, 'カスタム開始のシナリオ', 'cca'), 'scenario select -> cca');
  await sleep(300);
  await clickText(page, 'ネオ・ジオン'); await sleep(300);
  await clickText(page, 'この条件で開始'); await sleep(6500);
  const g = await page.evaluate(() => { const g = window.__WG; return g ? { sc: g.scenarioId, player: g.player, mode: g.mode } : null; });
  ok(!!g, 'game started via custom start', JSON.stringify(g));
  ok(g && g.sc === 'cca', 'scenario is cca', JSON.stringify(g));
  ok(g && g.player === 'axis', 'player faction is axis (Neo Zeon)', JSON.stringify(g));
  await noScroll(page, 'game 1600x900');
  await page.screenshot({ path: '/tmp/v41-custom-start.png' });

  // ---------- 2. relationship graph + family tree ----------
  await clickText(page, '関係図'); await sleep(1200);
  const gr = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="人物関係性グラフ"]');
    if (!dlg) return null;
    return { svg: !!dlg.querySelector('svg'), circles: dlg.querySelectorAll('circle').length, text: dlg.innerText.slice(0, 120) };
  });
  ok(!!gr && gr.svg && gr.circles >= 3, 'relationship graph renders', JSON.stringify(gr));
  await page.screenshot({ path: '/tmp/v41-graph.png' });
  await clickText(page, '家系図'); await sleep(700);
  const fam = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="人物関係性グラフ"]');
    return dlg ? dlg.innerText : '';
  });
  ok(fam.includes('ザビ家') || fam.includes('ザビ'), 'family tree view shows ザビ house', fam.slice(0, 80).replace(/\n/g, ' '));
  await page.screenshot({ path: '/tmp/v41-family.png' });
  await page.evaluate(() => { const b = document.querySelector('[aria-label="人物関係性グラフ"] [aria-label="関係図を閉じる"]'); if (b) b.click(); });
  await sleep(500);

  // ---------- 3. worldline compare ----------
  await clickText(page, '世界線比較'); await sleep(1500);
  const cmp = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="世界線の比較"]');
    return dlg ? dlg.innerText : '';
  });
  ok(cmp.includes('正史'), 'compare panel renders (vs canon)', cmp.slice(0, 100).replace(/\n/g, ' '));
  ok(cmp.includes('勢力図の差分') || cmp.includes('主要人物の生死'), 'compare shows faction/life diffs');
  await page.screenshot({ path: '/tmp/v41-compare.png' });
  await page.evaluate(() => { const b = document.querySelector('[aria-label="世界線の比較"] [aria-label="比較を閉じる"]'); if (b) b.click(); });
  await sleep(400);

  // ---------- 4. achievements ----------
  await sleep(3200); // checker interval
  await clickText(page, '実績'); await sleep(800);
  const ach = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="実績"]');
    return dlg ? dlg.innerText : '';
  });
  ok(ach.includes('旅立ち'), 'achievement panel lists 旅立ち', ach.slice(0, 60).replace(/\n/g, ' '));
  ok(/実績（\d+／24）/.test(ach), 'achievement progress shown', ach.slice(0, 120).replace(/\n/g, ' '));
  await page.screenshot({ path: '/tmp/v41-ach.png' });
  await page.evaluate(() => { const b = document.querySelector('[aria-label="実績"] [aria-label="実績を閉じる"]'); if (b) b.click(); });
  await sleep(400);

  // ---------- 5. digest ----------
  await clickText(page, '総集編'); await sleep(800);
  const dg = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="年代記 総集編"]');
    return dlg ? dlg.innerText.slice(0, 100) : '';
  });
  ok(dg.length > 0, 'digest panel opens', dg.replace(/\n/g, ' '));
  await page.evaluate(() => { const b = document.querySelector('[aria-label="年代記 総集編"] [aria-label="総集編を閉じる"]'); if (b) b.click(); });
  await sleep(400);

  // ---------- 6. person detail -> graph transition ----------
  await page.evaluate(() => { if (window.__V34OPEN) window.__V34OPEN('pilot', 'char'); });
  await sleep(1200);
  const rel = await clickText(page, '関係図で見る');
  ok(!!rel, 'person detail has 関係図で見る button');
  await sleep(900);
  const center = await page.evaluate(() => {
    const dlg = document.querySelector('[aria-label="人物関係性グラフ"]');
    return dlg ? dlg.innerText : '';
  });
  ok(center.includes('セイラ・マス') && center.includes('家族'), 'graph opens centered on Char (sister Seila as family neighbor)', center.slice(0, 200).replace(/\n/g, ' '));
  await page.screenshot({ path: '/tmp/v41-graph-amuro.png' });
  await page.close();
}

// ---------- 7. custom start (life mode, Gryps, Kamille) ----------
{
  const page = await newPage();
  await clickText(page, 'カスタム開始'); await sleep(700);
  await clickText(page, '人生モード'); await sleep(300);
  ok(await setSelect(page, 'カスタム開始のシナリオ', 'gryps'), 'life: scenario -> gryps');
  await sleep(400);
  ok(await setSelect(page, 'カスタム開始の主人公', 'kamille'), 'life: protagonist -> kamille');
  await sleep(300);
  await clickText(page, 'この条件で開始'); await sleep(8000);
  const g = await page.evaluate(() => { const g = window.__WG; return g ? { sc: g.scenarioId, life: g.life && g.life.pilotId } : null; });
  ok(!!g && g.life === 'kamille', 'life mode starts with Kamille', JSON.stringify(g));
  await page.screenshot({ path: '/tmp/v41-life-start.png' });
  await page.close();
}

// ---------- 8. no-scroll at standard sizes + mobile title ----------
{
  const page = await newPage(1366, 768);
  await noScroll(page, 'title 1366x768');
  await page.close();
  const mp = await newPage(390, 844);
  await clickText(mp, 'カスタム開始'); await sleep(700);
  const mo = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, dlg: !!document.querySelector('[aria-label="カスタム開始"]') }));
  ok(mo.dlg, 'mobile: custom start dialog opens');
  info('mobile widths', JSON.stringify(mo));
  await mp.close();
}

const realErrors = errors.filter((e) => !(e.includes('ERR_FAILED') && reqFails.length > 0 && reqFails.every((u) => u.endsWith('/actions'))));
ok(realErrors.length === 0, 'no page errors (excluding pre-existing /actions probe noise)', realErrors.slice(0, 3).join(' | '));
console.log(fails || realErrors.length ? `PROBE-V41: FAIL (fails=${fails}, errors=${realErrors.length})` : 'PROBE-V41: PASS');
await browser.close();
process.exit(fails || realErrors.length ? 1 : 0);
