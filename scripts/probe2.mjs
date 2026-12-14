import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0,150)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise(r=>setTimeout(r, 3000));
const text = async () => await page.evaluate(() => document.body.innerText);
const clickByText = (re) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const els = [...document.querySelectorAll('button, [role=button], a, [class*=card], div')];
  const cand = els.filter(e => rx.test(e.innerText||'') && (e.innerText||'').length < 120)
                  .sort((a,b)=> (a.innerText||'').length - (b.innerText||'').length)[0];
  if (cand) { cand.click(); return (cand.innerText||'').slice(0,50); }
  return null;
}, re.source);
// 勢力モード → シナリオ → ゲーム開始系ボタンを最大3回試行
console.log(`[${label}] faction:`, await clickByText(/勢力モード/));
await new Promise(r=>setTimeout(r, 1200));
console.log(`[${label}] scenario:`, await clickByText(/サイド7襲撃直前/));
await new Promise(r=>setTimeout(r, 1200));
let t = await text();
console.log(`[${label}] pre-start has start btn:`, /開始する|ゲーム開始|この内容で/.test(t));
console.log(`[${label}] start:`, await clickByText(/開始する|ゲーム開始|この内容で|スタート/));
await new Promise(r=>setTimeout(r, 3500));
t = await text();
const inGame = /ターン終了|内政|生産|侵攻/.test(t);
console.log(`[${label}] IN-GAME:`, inGame ? 'OK' : 'NG');
console.log(`[${label}] body sample:`, t.replace(/\n/g,' / ').slice(0, 260));
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0,3) : 'none');
await browser.close();
