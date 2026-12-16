// v40 検証プローブ: ID統合の実画面確認。
//   node scripts/probe-v40.mjs <htmlPath>
// チェック: UC0087でパネルがクワトロ・バジーナ表示（シャアと二重表示しない）、
// 詳細に名義履歴行、UC0079/UC0093ではシャア・アズナブル表示、ページエラー0件。
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = "") => { console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`); if (!cond) fails++; };
const info = (label, extra = "") => console.log(`INFO ${label}${extra ? " — " + extra : ""}`);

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
const FACTION_TABS = ['連邦', 'ジオン', 'ティターンズ', 'エゥーゴ', 'ネオ・ジオン', 'デラーズ', '袖付き', 'マフティー', 'カラバ'];
async function expandPanel(page) {
  const t = await panelText(page);
  if (t.length > 120) return;
  await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="主要キャラ・搭乗機体"]');
    if (!sec) return;
    const h = [...sec.querySelectorAll('button')].find((e) => (e.innerText || '').includes('主要キャラ'));
    if (h) h.click();
  });
  await sleep(800);
}
async function clickTab(page, label) {
  await page.evaluate((l) => {
    const sec = document.querySelector('section[aria-label="主要キャラ・搭乗機体"]');
    if (!sec) return;
    const b = [...sec.querySelectorAll('button')].find((e) => (e.innerText || '').replace(/\s/g, '') === l);
    if (b) b.click();
  }, label);
  await sleep(700);
}
async function panelBothSides(page) {
  await expandPanel(page);
  let txt = await panelText(page);
  for (const t of FACTION_TABS) {
    await clickTab(page, t);
    txt += "\n@@TAB@@\n" + (await panelText(page));
  }
  return txt;
}

// ---- UC0087: Quattro display + alias history in detail ----
{
  const page = await newPage();
  await startScenario(page, 'グリプス戦役');
  const txt = await panelBothSides(page);
  ok(txt.includes('クワトロ・バジーナ'), 'UI 0087: panel shows クワトロ・バジーナ');
  ok(!txt.includes('シャア・アズナブル'), 'UI 0087: シャア・アズナブル not double-displayed');
  await page.screenshot({ path: '/tmp/v40-0087-panel.png' });
  await clickTab(page, 'エゥーゴ');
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
  ok(dlg.includes('名義履歴'), 'UI 0087: detail shows 名義履歴 row');
  ok(dlg.includes('UC0079') && dlg.includes('シャア・アズナブル'), 'UI 0087: alias row lists 0079 シャア segment');
  ok(dlg.includes('百式'), 'UI 0087: detail suit is 百式 (era segment)');
  await page.screenshot({ path: '/tmp/v40-0087-quattro-detail.png' });
  await page.close();
}

// ---- UC0079: Char as シャア・アズナブル ----
{
  const page = await newPage();
  await startScenario(page, 'UC0079 開戦');
  const txt = await panelBothSides(page);
  ok(txt.includes('シャア・アズナブル'), 'UI 0079: panel shows シャア・アズナブル');
  ok(!txt.includes('クワトロ・バジーナ'), 'UI 0079: no クワトロ・バジーナ');
  await page.screenshot({ path: '/tmp/v40-0079-panel.png' });
  await page.close();
}

// ---- UC0093: Char back as シャア・アズナブル ----
// NOTE: at CCA start the displayed sides are 連邦 vs レムナント (pre-existing
// R1 behaviour, unchanged since before v39 — axis is not an initial side),
// so Char cannot appear on the start panel. His 0093 name/faction/pair-lead
// are asserted at function level in check-v40.mjs instead.
{
  const page = await newPage();
  await startScenario(page, '第二次ネオ・ジオン抗争');
  const txt = await panelBothSides(page);
  ok(txt.includes('アムロ・レイ'), 'UI 0093: panel renders (連邦 side shows アムロ・レイ)');
  ok(!txt.includes('クワトロ・バジーナ'), 'UI 0093: no クワトロ・バジーナ');
  info('UI 0093: initial sides are fed/remnant (pre-existing); axis panel verified at function level');
  await page.screenshot({ path: '/tmp/v40-0093-panel.png' });
  await page.close();
}

// ---- UC0105: Kenneth / Gigi (soft check: top-6 panel枠次第) ----
{
  const page = await newPage();
  await startScenario(page, '閃光のハサウェイ');
  const txt = await panelBothSides(page);
  info('UI 0105: ケネス・スレッグ on panel', String(txt.includes('ケネス・スレッグ')));
  info('UI 0105: ギギ・アンダルシア on panel', String(txt.includes('ギギ・アンダルシア')));
  await page.screenshot({ path: '/tmp/v40-0105-panel.png' });
  await page.close();
}

ok(errors.length === 0, 'page errors = 0', errors.slice(0, 3).join(' | '));
console.log(fails === 0 ? 'PROBE PASSED' : `${fails} PROBE FAILURES`);
await browser.close();
process.exit(fails === 0 ? 0 : 1);
