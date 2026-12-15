// v29 検証プローブ: ビジュアル強化第3弾（コードのみ）
//   node scripts/probe-v29.mjs <htmlPath>
// - タイトル: v29表示・ロゴのグリッチクラス
// - 勢力モード: ポストプロセス稼働（window.__v29post.frames）・画質「最高」・FPS実測
// - フォールバック: 画質「低/中」（ポストOFF経路）でも盤が描画される
// - 人生モード: v29-panel / 観戦: v29-grain
// - カットイン用CSSの存在確認
// - 監査リグレッション・スマホ幅・ページエラー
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

console.log('title v29:', await page.evaluate(() => document.body.innerText.includes('v29')));
console.log('logo glitch class:', await page.evaluate(() => !!document.querySelector('.v29-logo')));
await page.screenshot({ path: '/tmp/v29-title.png' });

// ---------- 勢力モード + ポストプロセス ----------
console.log('mode:', await click('勢力モード')); await sleep(800);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(800);
console.log('start:', await click('シミュレーション開始')); await sleep(1500);
console.log('quality ultra btn:', await clickAria('3D画質 最高')); await sleep(1600);
const post1 = await page.evaluate(() => {
  const v = window.__v29post;
  const cv = document.querySelector('canvas');
  return { postOk: v?.ok ?? null, frames: v?.frames ?? -1, postOff: v?.postOff ?? null, canvas: !!cv, cw: cv?.width ?? 0, ch: cv?.height ?? 0 };
});
console.log('post early:', JSON.stringify(post1));
await page.screenshot({ path: '/tmp/v29-faction-post.png' });

// 数ターン進行（戦闘FX・カメラ・インパクト系の経路を通す）
for (let i = 0; i < 5; i++) { await click('翌月'); await sleep(1100); }
const post2 = await page.evaluate(() => {
  const v = window.__v29post;
  return { postOk: v?.ok ?? null, frames: v?.frames ?? -1, postOff: v?.postOff ?? null };
});
console.log('post after turns:', JSON.stringify(post2));
await page.screenshot({ path: '/tmp/v29-faction-2.png' });

// FPS実測（3D盤表示中、rAF 4秒）
const fps = await page.evaluate(() => new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const loop = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(loop); else res(Math.round(n / ((performance.now() - t0) / 1000) * 10) / 10); };
  requestAnimationFrame(loop);
}));
console.log('FPS (probe/swiftshader, faction 3D):', fps);

// ---------- フォールバック（ポストOFF経路: 画質 低→中） ----------
console.log('quality low btn:', await clickAria('3D画質 低')); await sleep(2500);
const fb1 = await page.evaluate(() => {
  const cv = document.querySelector('canvas');
  return { canvas: !!cv, cw: cv?.width ?? 0, ch: cv?.height ?? 0 };
});
console.log('fallback low:', JSON.stringify(fb1));
await page.screenshot({ path: '/tmp/v29-faction-low.png' });
console.log('quality mid btn:', await clickAria('3D画質 中')); await sleep(2000);
console.log('fallback mid canvas:', await page.evaluate(() => !!document.querySelector('canvas')));

// ---------- 人生モード ----------
await page.reload({ waitUntil: 'networkidle0' }); await sleep(2500);
console.log('mode life:', await click('人生モード')); await sleep(900);
console.log('amuro:', await click('人物 アムロ')); await sleep(800);
console.log('life start:', await click('人生を開始')); await sleep(4500);
const life = await page.evaluate(() => {
  const hero = document.querySelector('[aria-label="主人公カード"]');
  return {
    heroPanel: hero ? hero.className.includes('v29-panel') : null,
    radar: !!document.querySelector('.v28-radar svg'),
  };
});
console.log('life:', JSON.stringify(life));
await page.screenshot({ path: '/tmp/v29-life-1.png' });

// ---------- 観戦（グレイン） ----------
await page.reload({ waitUntil: 'networkidle0' }); await sleep(2500);
console.log('mode watch:', await click('AI観戦')); await sleep(900);
console.log('watch start:', await click('観戦開始|シミュレーション開始')); await sleep(6000);
const watch = await page.evaluate(() => ({
  grain: !!document.querySelector('.v29-grain'),
  wipe: !!document.querySelector('.v28-wipe'),
  cine: !!document.querySelector('.cine-vignette'),
}));
console.log('watch:', JSON.stringify(watch));
await page.screenshot({ path: '/tmp/v29-watch-1.png' });

// ---------- カットインCSSの存在 ----------
const cutinCss = await page.evaluate(() => {
  let found = { cam: 0, flash: false };
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch { continue; }
    for (const r of rules) { const t = r.cssText || ''; if (t.includes('.cutin-cam-1')) found.cam++; if (t.includes('.cutin-hitflash')) found.flash = true; }
  }
  return found;
});
console.log('cutin css:', JSON.stringify(cutinCss));

// ---------- スマホ幅 ----------
await page.setViewport({ width: 390, height: 844 });
await sleep(900);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
await page.screenshot({ path: '/tmp/v29-mobile.png' });

// ---------- 監査リグレッション ----------
const audit = await page.evaluate(async () => {
  const sum = await a6(2, 240, true, () => {}, () => false);
  const totalV = Object.values(sum.counts ?? {}).reduce((a, b) => a + b, 0);
  return { totalV, counts: sum.counts };
});
console.log('audit:', JSON.stringify(audit));

console.log('pageerrors:', JSON.stringify(errors));
await browser.close();
