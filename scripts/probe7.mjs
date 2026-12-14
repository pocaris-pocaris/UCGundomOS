// 実画面プローブ（最終版）: 勢力モード開始 / 人生モード開始 / AI観戦開始 / 監査100ラン。
//   node scripts/probe.mjs <htmlPath> <label>
import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,150)));
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
const text = () => page.evaluate(() => document.body.innerText);
const clickBtn = (reSrc) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const els = [...document.querySelectorAll('button')];
  const c = els.find(e => rx.test(e.innerText||''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText||'').slice(0,40); }
  return null;
}, reSrc);
const fresh = async () => { await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 }); await sleep(3000); };

// --- 勢力モード ---
await fresh();
await clickBtn('勢力モード'); await sleep(800);
await clickBtn('サイド7襲撃直前'); await sleep(800);
console.log(`[${label}] start click:`, await clickBtn('シミュレーション開始'));
await sleep(5000);
let t = await text();
console.log(`[${label}] FACTION in-game:`, /ターン終了|作戦|拠点/.test(t) && !t.includes('モード選択') ? 'OK' : 'CHECK', '| sample:', t.replace(/\n/g,' / ').slice(0,200));

// --- 人生モード ---
await fresh();
await clickBtn('人生モード'); await sleep(1000);
t = await text();
console.log(`[${label}] LIFE char-select:`, /人物|アムロ|オリジナル/.test(t) ? 'OK' : 'NG');
await clickBtn('アムロ'); await sleep(1000);
const lifeStart = await clickBtn('開始|この人物|決定');
await sleep(4000);
t = await text();
console.log(`[${label}] LIFE start btn:`, lifeStart, '| in-life:', /階級|司令|所持金|月給|行動/.test(t) ? 'OK' : 'CHECK', '| sample:', t.replace(/\n/g,' / ').slice(0,200));

// --- AI観戦 ---
await fresh();
await clickBtn('AI観戦'); await sleep(800);
await clickBtn('サイド7襲撃直前'); await sleep(800);
console.log(`[${label}] spectate start:`, await clickBtn('シミュレーション開始'));
await sleep(6000);
t = await text();
console.log(`[${label}] SPECTATE:`, /第.話|観戦|再生|ナレーション|UC00/.test(t) ? 'OK' : 'CHECK', '| sample:', t.replace(/\n/g,' / ').slice(0,200));
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0,4) : 'none');
await browser.close();
