// v37 検証プローブ: 窓固定レイアウト（ページスクロール廃止）の確認。
// 対象サイズ 1280x720 / 1366x768 / 1920x1080 / 390x844 で
// タイトル／勢力（作戦盤・内政3タブ・図鑑4カテゴリ・作品・世界線3タブ）／観戦／人生（4タブ＋施設5タブ）を巡回し、
// ページ縦スクロール量と「内容がはみ出している要素」を採取する。
//   node scripts/probe-v37.mjs <htmlPath>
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

for (const [W, H] of [[1280, 720], [1366, 768], [1920, 1080]]) {
  const tag = `${W}x${H}`;
  const page = await newPage(W, H);
  report(`${tag} title`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-title-720.png' });
  // 勢力モード開始
  console.log('mode:', await click(page, '勢力モード')); await sleep(600);
  console.log('scenario:', await click(page, 'サイド7襲撃直前')); await sleep(600);
  console.log('start:', await click(page, 'シミュレーション開始')); await sleep(5500);
  for (let i = 0; i < 3; i++) { const r = await click(page, '進める|次の月|1か月'); if (!r) break; await sleep(1000); }
  report(`${tag} map`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-map-720.png' });
  if (W === 1920) await page.screenshot({ path: '/tmp/v37-map-1080.png' });
  // 内政 3タブ
  console.log('nav gov:', await navClick(page, '内政')); await sleep(900);
  report(`${tag} gov-内政`, await page.evaluate(MEASURE));
  console.log('govtab:', await clickExact(page, '開発・生産')); await sleep(700);
  report(`${tag} gov-開発生産`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-gov-720.png' });
  console.log('govtab:', await clickExact(page, '技術研究')); await sleep(700);
  report(`${tag} gov-技術`, await page.evaluate(MEASURE));
  // 図鑑 4カテゴリ
  console.log('nav dex:', await navClick(page, '図鑑')); await sleep(900);
  report(`${tag} dex-人物`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-dex-720.png' });
  for (const cat of ['MS', '技術', '勢力']) {
    console.log('dexcat:', await ariaClick(page, '図鑑 ' + cat)); await sleep(600);
    report(`${tag} dex-${cat}`, await page.evaluate(MEASURE));
  }
  console.log('dexpage:', await click(page, '次へ')); await sleep(500);
  report(`${tag} dex-次ページ`, await page.evaluate(MEASURE));
  // 作品年表
  console.log('nav works:', await navClick(page, '作品')); await sleep(900);
  report(`${tag} works`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-works-720.png' });
  console.log('workstree:', await click(page, 'ツリー')); await sleep(800);
  report(`${tag} works-ツリー`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-tree-720.png' });
  // 世界線 3タブ
  console.log('nav world:', await navClick(page, '世界線')); await sleep(900);
  report(`${tag} world-レポート`, await page.evaluate(MEASURE));
  if (W === 1280) await page.screenshot({ path: '/tmp/v37-world-720.png' });
  console.log('worldtab:', await clickExact(page, '順位・推移')); await sleep(600);
  report(`${tag} world-順位推移`, await page.evaluate(MEASURE));
  console.log('worldtab:', await clickExact(page, '年代記')); await sleep(600);
  report(`${tag} world-年代記`, await page.evaluate(MEASURE));
  // 観戦シネマティック
  console.log('nav map:', await navClick(page, '作戦盤')); await sleep(900);
  console.log('watch:', await click(page, 'AI観戦')); await sleep(3500);
  const cine = await page.evaluate(() => ({ open: !!document.querySelector('[aria-label="AI観戦シネマティック画面"]') }));
  report(`${tag} cine open=${cine.open}`, await page.evaluate(MEASURE));
  if (W === 1280 && cine.open) await page.screenshot({ path: '/tmp/v37-cine-720.png' });
  if (cine.open) {
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /閉じる|終了|戻る/.test((e.getAttribute('aria-label') || '') + e.innerText)); b && b.click(); });
    await sleep(700);
  }
  await page.close();

  // 人生モード
  const lp = await newPage(W, H);
  console.log('life mode:', await click(lp, '人生モード')); await sleep(800);
  console.log('life char:', await click(lp, 'アムロ・レイ')); await sleep(600);
  console.log('life start:', await click(lp, 'この人物で開始|人生を開始|開始する')); await sleep(4000);
  report(`${tag} life-司令`, await lp.evaluate(MEASURE));
  if (W === 1280) await lp.screenshot({ path: '/tmp/v37-life-720.png' });
  console.log('lifetab:', await clickExact(lp, '拠点施設')); await sleep(800);
  report(`${tag} life-施設0`, await lp.evaluate(MEASURE));
  if (W === 1280) await lp.screenshot({ path: '/tmp/v37-life-fac-720.png' });
  for (const ft of ['酒場・工廠', '移動', 'スキル・特務', '政務室']) {
    console.log('factab:', await clickExact(lp, ft)); await sleep(600);
    report(`${tag} life-施設-${ft}`, await lp.evaluate(MEASURE));
    if (W === 1280 && ft === 'スキル・特務') await lp.screenshot({ path: '/tmp/v37-life-skill-720.png' });
  }
  console.log('lifetab:', await clickExact(lp, 'AI参謀')); await sleep(700);
  report(`${tag} life-AI参謀`, await lp.evaluate(MEASURE));
  console.log('lifetab:', await clickExact(lp, '関係・スキル')); await sleep(700);
  report(`${tag} life-関係`, await lp.evaluate(MEASURE));
  if (W === 1280) await lp.screenshot({ path: '/tmp/v37-life-rel-720.png' });
  await lp.close();
}

// スマホ幅 390px（妥協許容だが実測を残す）
{
  const page = await newPage(390, 844);
  report('390 title', await page.evaluate(MEASURE));
  await page.screenshot({ path: '/tmp/v37-title-390.png' });
  console.log('mode:', await click(page, '勢力モード')); await sleep(600);
  console.log('scenario:', await click(page, 'サイド7襲撃直前')); await sleep(600);
  console.log('start:', await click(page, 'シミュレーション開始')); await sleep(5500);
  report('390 map', await page.evaluate(MEASURE));
  await page.screenshot({ path: '/tmp/v37-map-390.png' });
  await page.close();
  const lp = await newPage(390, 844);
  console.log('life mode:', await click(lp, '人生モード')); await sleep(800);
  console.log('life char:', await click(lp, 'アムロ・レイ')); await sleep(600);
  console.log('life start:', await click(lp, 'この人物で開始|人生を開始|開始する')); await sleep(4000);
  report('390 life', await lp.evaluate(MEASURE));
  await lp.screenshot({ path: '/tmp/v37-life-390.png' });
  await lp.close();
}

console.log('pageerrors:', JSON.stringify(errors.slice(0, 12)), 'count=', errors.length);
await browser.close();
