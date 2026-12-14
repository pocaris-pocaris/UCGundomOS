import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,150)));
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
const clickBtn = (reSrc) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const c = [...document.querySelectorAll('button')].find(e => rx.test(e.innerText||''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText||'').slice(0,40); }
  return null;
}, reSrc);
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);
await clickBtn('AI観戦'); await sleep(700);
await clickBtn('サイド7襲撃直前'); await sleep(700);
console.log(`[${label}] spectate start:`, await clickBtn('AI観戦を開始'));
await sleep(9000);
const t = await page.evaluate(() => document.body.innerText);
console.log(`[${label}] SPECTATE in-view:`, /第.話|一時停止|倍速|観戦中|シネマティック/.test(t) ? 'OK' : 'CHECK');
console.log(`[${label}] sample:`, t.replace(/\n/g,' / ').slice(0,300));
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0,4) : 'none');
await browser.close();
