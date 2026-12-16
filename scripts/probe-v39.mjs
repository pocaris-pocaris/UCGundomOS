// v39 検証プローブ: 主人公優先パネル／同一作品ペア／同一人物リンクの実画面確認。
//   node scripts/probe-v39.mjs <htmlPath>
// チェック: UC0083で連邦=コウ＆デラーズ=ガトーの同時表示、UC0087でクワトロ
// 詳細に「同一人物：シャア・アズナブル」が出ること、ページエラー0件。
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = "") => { console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`); if (!cond) fails++; };

async function newPage(w = 1600, h = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return page;
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test((e.innerText || '').trim()));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 36); }
  return null;
}, re);

async function startScenario(page, scenarioLabel) {
  await click(page, '勢力モード'); await sleep(600);
  await click(page, scenarioLabel); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(5000);
}
const panelText = (page) => page.evaluate(() => {
  const sec = document.querySelector('section[aria-label="主要キャラ・搭乗機体"]');
  return sec ? sec.innerText : "";
});

// ---- UC0083: Kou <=> Gato ----
{
  const page = await newPage();
  await startScenario(page, 'デラーズ紛争');
  const txt = await panelText(page);
  ok(txt.includes('コウ・ウラキ'), 'UI 0083: Fed panel shows Kou');
  ok(txt.includes('アムロ・レイ'), 'UI 0083: Fed panel shows Amuro');
  await page.screenshot({ path: '/tmp/v39-0083-panel.png' });
  // board side window is tabbed: switch to the Delaz side
  await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="主要キャラ・搭乗機体"]');
    if (!sec) return;
    const b = [...sec.querySelectorAll('button')].find((e) => (e.innerText || '').replace(/\s/g, '') === 'デラーズ');
    if (b) b.click();
  });
  await sleep(900);
  const txt2 = await panelText(page);
  ok(txt2.includes('アナベル・ガトー'), 'UI 0083: Delaz panel shows Gato');
  await page.screenshot({ path: '/tmp/v39-0083-delaz.png' });
  await page.close();
}

// ---- UC0087: Quattro detail with identity link ----
{
  const page = await newPage();
  await startScenario(page, 'グリプス戦役');
  const txt = await panelText(page);
  ok(txt.includes('クワトロ・バジーナ'), 'UI 0087: AEUG panel shows Quattro');
  ok(txt.includes('カミーユ・ビダン'), 'UI 0087: AEUG panel shows Kamille');
  ok(!txt.includes('シャア・アズナブル'), 'UI 0087: Char not double-displayed in side panels');
  await page.screenshot({ path: '/tmp/v39-0087-panel.png' });
  // open Quattro detail by clicking his card
  const opened = await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="主要キャラ・搭乗機体"]');
    if (!sec) return false;
    const el = [...sec.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.textContent || '').trim() === 'クワトロ・バジーナ');
    let n = el;
    for (let i = 0; i < 6 && n; i++) { if (n.onclick || n.tagName === 'BUTTON' || n.getAttribute('role') === 'button') { n.click(); return true; } n = n.parentElement; }
    if (el) { el.click(); return true; }
    return false;
  });
  await sleep(1200);
  const dlg = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]');
    return d ? d.innerText : "";
  });
  ok(opened && dlg.includes('クワトロ・バジーナ'), 'UI 0087: Quattro detail opens', `opened=${opened}`);
  ok(dlg.includes('同一人物'), 'UI 0087: detail shows 同一人物 row');
  ok(dlg.includes('シャア・アズナブル'), 'UI 0087: detail links to Char');
  await page.screenshot({ path: '/tmp/v39-0087-quattro-detail.png' });
  await page.close();
}

ok(errors.length === 0, 'page errors = 0', errors.slice(0, 3).join(' | '));
console.log(fails === 0 ? 'PROBE PASSED' : `${fails} PROBE FAILURES`);
await browser.close();
process.exit(fails === 0 ? 0 : 1);
