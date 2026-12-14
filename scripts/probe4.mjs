import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,150)));
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
const text = () => page.evaluate(() => document.body.innerText);
const clickBtn = (reSrc, exact=false) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const c = [...document.querySelectorAll('button')].find(e => rx.test(e.innerText||''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText||'').slice(0,40); }
  return null;
}, reSrc);
const fresh = async () => { await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 }); await sleep(3000); };

// 人生モード: モード→シナリオ→人物→開始
await fresh();
await clickBtn('人生モード'); await sleep(700);
await clickBtn('サイド7襲撃直前'); await sleep(700);
console.log(`[${label}] person:`, await clickBtn('アムロ・レイ')); await sleep(1000);
const startBtns = await page.evaluate(() => [...document.querySelectorAll('button')].map(e=>(e.innerText||'').slice(0,40)).filter(s=>/開始|決定|生きる/.test(s)));
console.log(`[${label}] life start candidates:`, JSON.stringify(startBtns));
await clickBtn('シミュレーション開始|人生を開始|開始する'); await sleep(5000);
let t = await text();
console.log(`[${label}] LIFE in-game:`, /階級|司令|所持金|月次|上司/.test(t) ? 'OK' : 'CHECK');
console.log(`[${label}] life sample:`, t.replace(/\n/g,' / ').slice(0,240));

// AI観戦: モード→シナリオ→開始系
await fresh();
await clickBtn('AI観戦'); await sleep(700);
await clickBtn('サイド7襲撃直前'); await sleep(700);
const sb = await page.evaluate(() => [...document.querySelectorAll('button')].map(e=>(e.innerText||'').slice(0,40)).filter(s=>/開始/.test(s)));
console.log(`[${label}] spectate start candidates:`, JSON.stringify(sb));
await clickBtn('開始'); await sleep(7000);
t = await text();
console.log(`[${label}] SPECTATE sample:`, t.replace(/\n/g,' / ').slice(0,240));
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0,4) : 'none');
await browser.close();
