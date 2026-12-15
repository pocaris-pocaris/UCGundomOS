// v33 検証プローブ: 実写テクスチャ横展開 + PS2モード + 勢力色テーマ
//   node scripts/probe-v33.mjs <v33html> [v32html]
// - タイトル: トグル存在 / 既定値 / PS2 ON-OFF で class 切替
// - 勢力モード(連邦): アクセント色が連邦色に連動 / __NTD 全キー decode / 地球圏ショット
// - 地域ジャンプ: 火星・木星・金星方面のショット
// - PS2 ON (盤): canvas 解像度比 0.55 / __v29post.ps2 / OFF で完全復帰
// - 勢力テーマ OFF -> 既定色へ復帰
// - ジオン開始: アクセントが赤系へ / 人生モード(シャア): 所属連動
// - スマホ幅: はみ出しなし / ページエラーなし
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const [, , htmlPath, oldPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${extra}`); if (!ok) failures++; };

async function newPage(w = 1280, h = 800) {
  const page = await browser.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message.slice(0, 200)));
  page.on('consoleerror', (m) => { if (m.type() === 'error') page.errors.push('console: ' + m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: h });
  return page;
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
const clickAria = (page, label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === lb);
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
}, label);
const accent = (page) => page.evaluate(() => {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const m = v.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/) || v.match(/^#([0-9a-f]{6})$/i);
  if (!m) return { raw: v };
  if (m.length === 4) return { r: +m[1], g: +m[2], b: +m[3], raw: v };
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, raw: v };
});
async function startFaction(page, factionRe) {
  await click(page, '勢力モード'); await sleep(700);
  await click(page, 'サイド7襲撃直前'); await sleep(500);
  if (factionRe) { await click(page, factionRe); await sleep(400); }
  await click(page, 'シミュレーション開始'); await sleep(3500);
}

// ---------- タイトル ----------
const page = await newPage();
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
const titleBtns = await page.evaluate(() => [...document.querySelectorAll('button')].map((e) => e.innerText || ''));
check('title: PS2 toggle exists', titleBtns.some((t) => t.includes('PS2モード')));
check('title: FT toggle exists (default ON)', titleBtns.some((t) => t.includes('勢力色テーマON')));
check('title: report mentions v33', await page.evaluate(() => document.body.innerText.includes('実写テクスチャ横展開（v33）')));
const accTitle = await accent(page);
check('title: accent is default (no game)', accTitle.r === 77 && accTitle.b === 255, JSON.stringify(accTitle));
check('title: PS2 ON via aria', await clickAria(page, '表示テーマ PS2モード')); await sleep(600);
check('title: ps2mode class applied', await page.evaluate(() => document.documentElement.classList.contains('ps2mode')));
check('title: localStorage theme=ps2', await page.evaluate(() => localStorage.getItem('uc-worldos-theme') === 'ps2'));
await page.screenshot({ path: '/tmp/v33-title-ps2.png' });
check('title: PS2 OFF via aria', await clickAria(page, '表示テーマ PS2モード')); await sleep(600);
check('title: ps2mode class removed', await page.evaluate(() => !document.documentElement.classList.contains('ps2mode')));
await page.screenshot({ path: '/tmp/v33-title.png' });

// ---------- 勢力モード (連邦) ----------
await startFaction(page, '地球連邦');
check('faction: quality ultra', await clickAria(page, '3D画質 最高')); await sleep(3000);
const accFed = await accent(page);
check('faction fed: accent follows federation blue', accFed.b > 200 && accFed.b > accFed.r + 80, JSON.stringify(accFed));
const ntd = await page.evaluate(async () => {
  const d = window.__NTD || {};
  const out = {};
  for (const k of Object.keys(d)) {
    out[k] = await new Promise((res) => { const im = new Image(); im.onload = () => res(im.naturalWidth + 'x' + im.naturalHeight); im.onerror = () => res('ERROR'); im.src = d[k]; });
  }
  return out;
});
console.log('__NTD decoded:', JSON.stringify(ntd));
for (const k of ['s', 'c', 'n', 'm', 'mars', 'jup', 'ven', 'sun', 'mw', 'neb1', 'neb2'])
  check(`texture ${k} decodes`, !!ntd[k] && ntd[k] !== 'ERROR');
await page.screenshot({ path: '/tmp/v33-earth-ultra.png' });
const gameBtns = await page.evaluate(() => [...document.querySelectorAll('button')].map((e) => (e.innerText || '').replace(/\n/g, ' ').trim().slice(0, 26)).filter(Boolean));
console.log('GAME BUTTONS:', JSON.stringify(gameBtns));

// ---------- 地域ジャンプ ----------
for (const [re, name] of [['火星', 'mars'], ['木星', 'jupiter'], ['金星', 'venus']]) {
  const hit = await click(page, re);
  console.log(`jump ${name}: clicked=${hit}`);
  await sleep(3400);
  await page.screenshot({ path: `/tmp/v33-${name}.png` });
}
await click(page, '地球圏'); await sleep(3000);
await page.screenshot({ path: '/tmp/v33-earth-back.png' });

// ---------- PS2 (盤) ----------
const ratioBefore = await page.evaluate(() => { const cv = document.querySelector('canvas'); return cv ? cv.width / cv.clientWidth : 0; });
check('toolbar: PS2 ON', await clickAria(page, '表示テーマ PS2モード')); await sleep(1800);
const ps2State = await page.evaluate(() => { const cv = document.querySelector('canvas'); return { cls: document.documentElement.classList.contains('ps2mode'), ratio: cv ? cv.width / cv.clientWidth : 0, post: window.__v29post ? window.__v29post.ps2 : null, flag: window.__PS2ON }; });
check('PS2: class on', ps2State.cls);
check('PS2: canvas ratio ~0.55', Math.abs(ps2State.ratio - 0.55) < 0.08, `ratio=${ps2State.ratio.toFixed(2)} before=${ratioBefore.toFixed(2)}`);
check('PS2: v29.ps2 flag true', ps2State.post === true);
await page.screenshot({ path: '/tmp/v33-ps2-game.png' });
check('toolbar: PS2 OFF', await clickAria(page, '表示テーマ PS2モード')); await sleep(1800);
const ps2Off = await page.evaluate(() => { const cv = document.querySelector('canvas'); return { cls: document.documentElement.classList.contains('ps2mode'), ratio: cv ? cv.width / cv.clientWidth : 0, post: window.__v29post ? window.__v29post.ps2 : null }; });
check('PS2 OFF: class removed', !ps2Off.cls);
check('PS2 OFF: ratio restored', ps2Off.ratio > 0.9, `ratio=${ps2Off.ratio.toFixed(2)}`);
check('PS2 OFF: v29.ps2 false', ps2Off.post === false);

// ---------- 勢力テーマ OFF/ON ----------
check('toolbar: FT OFF', await clickAria(page, '所属勢力カラーの動的テーマ')); await sleep(700);
const accOff = await accent(page);
check('FT OFF: accent back to default', accOff.r === 77 && accOff.g === 163 && accOff.b === 255, JSON.stringify(accOff));
check('toolbar: FT ON', await clickAria(page, '所属勢力カラーの動的テーマ')); await sleep(700);
const accOn = await accent(page);
check('FT ON: accent follows again', accOn.b > 200 && accOn.b > accOn.r + 80, JSON.stringify(accOn));
check('faction page: no errors', page.errors.length === 0, page.errors.slice(0, 3).join(' | '));

// ---------- ジオン開始 ----------
const page2 = await newPage();
await page2.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await startFaction(page2, 'ジオン公国');
const accZeon = await accent(page2);
check('zeon: accent follows zeon red', accZeon.r > 180 && accZeon.g < 130 && accZeon.r > accZeon.g + 60, JSON.stringify(accZeon));
await page2.screenshot({ path: '/tmp/v33-zeon.png' });
check('zeon page: no errors', page2.errors.length === 0, page2.errors.slice(0, 3).join(' | '));
await page2.close();

// ---------- 人生モード (シャア=ジオン) ----------
const page3 = await newPage();
await page3.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await click(page3, '人生モード'); await sleep(900);
const charHit = await click(page3, '人物 シャア');
console.log('life char pick:', charHit);
await sleep(600);
await click(page3, '人生を開始'); await sleep(5000);
const accLife = await accent(page3);
check('life (zeon char): accent follows affiliation', accLife.r > 170 && accLife.r > accLife.g + 50, JSON.stringify(accLife));
await page3.screenshot({ path: '/tmp/v33-life.png' });
check('life page: no errors', page3.errors.length === 0, page3.errors.slice(0, 3).join(' | '));
await page3.close();

// ---------- スマホ幅 ----------
const page4 = await newPage(390, 844);
await page4.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await clickAria(page4, '表示テーマ PS2モード'); await sleep(500);
await page4.screenshot({ path: '/tmp/v33-mobile-ps2-title.png' });
await startFaction(page4, null);
await sleep(1500);
const overflow = await page4.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, cw: document.querySelector('canvas')?.width ?? 0, ccw: document.querySelector('canvas')?.clientWidth ?? 0 }));
check('mobile: no horizontal overflow', overflow.sw <= overflow.iw + 1, JSON.stringify(overflow));
check('mobile PS2: canvas ratio ~0.55', overflow.ccw > 0 && Math.abs(overflow.cw / overflow.ccw - 0.55) < 0.1, JSON.stringify(overflow));
await page4.screenshot({ path: '/tmp/v33-mobile-ps2-game.png' });
check('mobile page: no errors', page4.errors.length === 0, page4.errors.slice(0, 3).join(' | '));
await page4.close();
await page.close();

// ---------- セーブ互換 (v32 エクスポート -> v33 インポート) ----------
if (oldPath && fs.existsSync(oldPath)) {
  const dlDir = '/tmp/v33-dl';
  fs.rmSync(dlDir, { recursive: true, force: true }); fs.mkdirSync(dlDir, { recursive: true });
  const pOld = await newPage();
  const cdp = await pOld.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
  await pOld.goto('file://' + oldPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2500);
  await startFaction(pOld, null);
  const expHit = await click(pOld, '書き出し|エクスポート|セーブデータ.*保存|保存');
  console.log('v32 export click:', expHit);
  await sleep(2500);
  const files = fs.readdirSync(dlDir).filter((f) => f.endsWith('.json'));
  console.log('v32 exported files:', files);
  if (files.length) {
    const pNew = await newPage(390, 844);
    await pNew.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
    await sleep(2500);
    const input = await pNew.$('input[type="file"]');
    if (input) {
      await input.uploadFile(dlDir + '/' + files[0]);
      await sleep(5000);
      const hud = await pNew.evaluate(() => [...document.querySelectorAll('button')].some((e) => /ターン終了|翌月/.test(e.innerText || '')));
      check('save compat: v32 save imports into v33', hud);
      check('save compat: no errors', pNew.errors.length === 0, pNew.errors.slice(0, 3).join(' | '));
    } else check('save compat: file input exists', false);
    await pNew.close();
  } else check('save compat: v32 export produced a file', false);
  await pOld.close();
}

await browser.close();
console.log(failures === 0 ? 'PROBE v33: ALL PASS' : `PROBE v33: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
