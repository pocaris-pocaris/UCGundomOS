import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,150)));
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
const text = () => page.evaluate(() => document.body.innerText);
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);
await page.evaluate(() => { const c=[...document.querySelectorAll('button')].find(e=>/監査モード/.test(e.innerText||'')); if(c) c.click(); });
await sleep(1500);
const btns = await page.evaluate(() => [...document.querySelectorAll('button')].map(e=>(e.innerText||'').replace(/\n/g,' ').slice(0,50)).filter(Boolean));
console.log(`[${label}] audit panel buttons:`, JSON.stringify(btns.slice(0,20)));
await page.evaluate(() => { const c=[...document.querySelectorAll('button')].find(e=>/^100/.test(e.innerText||'')); if(c) c.click(); });
await sleep(500);
await page.evaluate(() => { const c=[...document.querySelectorAll('button')].find(e=>/実行|開始/.test(e.innerText||'') && !/観戦|シミュレーション/.test(e.innerText||'')); if(c) c.click(); });
console.log(`[${label}] audit started, waiting...`);
let done = null;
for (let i=0; i<40; i++){
  await sleep(10000);
  const t = await text();
  const m = t.match(/runs=\s*(\d+)\s*\/\s*(\d+)|(\d+)\s*\/\s*100\s*ラン|進捗[^0-9]*(\d+)%/);
  console.log(`  [${(i+1)*10}s]`, m ? m[0] : '...');
  if (/runs=100\/100|100\/100|完了/.test(t) && /violation|違反/.test(t)) { done = t; break; }
}
if (done){
  const seg = done.slice(Math.max(0, done.search(/violation|違反/) - 200), done.search(/violation|違反/) + 400);
  console.log(`[${label}] AUDIT RESULT:`, seg.replace(/\n/g,' / '));
} else {
  const t = await text();
  const i = t.search(/監査/);
  console.log(`[${label}] AUDIT TIMEOUT, panel text:`, t.slice(i, i+600).replace(/\n/g,' / '));
}
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0,4) : 'none');
await browser.close();
