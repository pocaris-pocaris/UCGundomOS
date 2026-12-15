// v28 検証プローブ: ビジュアル強化第2弾
//   node scripts/probe-v28.mjs <htmlPath>
// - エンジン監査リグレッション（v27検査込み）
// - 勢力モード: 3D盤の描画・情勢グラフ出現・FPS実測
// - 人生モード: レーダーチャート/スキルツリー発光クラス/主人公カード質感
// - 観戦: ワイプ要素
// - スマホ幅・ページエラー
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
await page.setViewport({ width: 1280, height: 800 });
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
const clickAria = (label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === lb);
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
}, label);

console.log('title v28:', await page.evaluate(() => document.body.innerText.includes('v28')));

// ---------- 勢力モード ----------
console.log('mode:', await click('勢力モード')); await sleep(800);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(800);
console.log('start:', await click('シミュレーション開始')); await sleep(6000);
const fac1 = await page.evaluate(() => {
  const cv = document.querySelector('canvas');
  return {
    canvas: !!cv, cw: cv?.width ?? 0, ch: cv?.height ?? 0,
    chartYet: !!document.querySelector('[aria-label="情勢グラフ（領地推移）"]'),
    glass: !!document.querySelector('.v28-glass'),
  };
});
console.log('faction initial:', JSON.stringify(fac1));
await page.screenshot({ path: '/tmp/v28-faction-1.png' });

// 数ターン進めて情勢グラフ（2か月以上の履歴で出現）を確認
for (let i = 0; i < 4; i++) { await click('翌月'); await sleep(1200); }
const fac2 = await page.evaluate(() => {
  const el = document.querySelector('[aria-label="情勢グラフ（領地推移）"]');
  return {
    chart: !!el,
    lines: el ? el.querySelectorAll('polyline').length : 0,
    chartText: el ? el.innerText.slice(0, 60) : '',
  };
});
console.log('faction chart:', JSON.stringify(fac2));
await page.screenshot({ path: '/tmp/v28-faction-2.png' });

// FPS実測（3D盤表示中、rAF 4秒）
const fps = await page.evaluate(() => new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const loop = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(loop); else res(Math.round(n / ((performance.now() - t0) / 1000) * 10) / 10); };
  requestAnimationFrame(loop);
}));
console.log('FPS (probe/swiftshader, faction 3D):', fps);

// ---------- 人生モード ----------
await page.reload({ waitUntil: 'networkidle0' }); await sleep(2500);
console.log('mode life:', await click('人生モード')); await sleep(900);
console.log('amuro:', await click('人物 アムロ')); await sleep(800);
console.log('life start:', await click('人生を開始')); await sleep(4500);
const life = await page.evaluate(() => {
  const radar = document.querySelector('.v28-radar svg');
  return {
    heroGlass: !!document.querySelector('[aria-label="主人公カード"]')?.className.includes('v28-glass'),
    avatar: !!document.querySelector('.v28-avatar'),
    radar: !!radar,
    radarPolys: radar ? radar.querySelectorAll('polygon').length : 0,
    radarLabels: radar ? radar.querySelectorAll('text').length : 0,
    treeRow: !!document.querySelector('.v28-tree'),
    nodeOn: document.querySelectorAll('.v28-node-on').length,
    items: document.querySelectorAll('.v28-item').length,
    report: !!document.querySelector('[aria-label="月次レポート"]')?.className.includes('v28-report'),
    alias: !!document.querySelector('.v28-alias'),
  };
});
console.log('life:', JSON.stringify(life));
await page.screenshot({ path: '/tmp/v28-life-1.png', fullPage: false });

// ---------- スマホ幅 ----------
await page.setViewport({ width: 390, height: 844 });
await sleep(900);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
await page.screenshot({ path: '/tmp/v28-life-mobile.png' });

// ---------- 監査リグレッション ----------
const audit = await page.evaluate(async () => {
  const sum = await a6(2, 240, true, () => {}, () => false);
  const totalV = Object.values(sum.counts ?? {}).reduce((a, b) => a + b, 0);
  return { totalV, counts: sum.counts };
});
console.log('audit:', JSON.stringify(audit));

console.log('pageerrors:', JSON.stringify(errors));
await browser.close();
