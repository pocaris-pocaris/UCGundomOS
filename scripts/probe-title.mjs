import puppeteer from 'puppeteer';
const [,, htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);
const info = await page.evaluate(() => ({
  buttons: [...document.querySelectorAll('button')].map(e=>(e.innerText||'').replace(/\n/g,' ').slice(0,40)).filter(Boolean),
  inputs: [...document.querySelectorAll('input')].map(e=>({type:e.type, accept:e.accept||'', id:e.id})),
  labels: [...document.querySelectorAll('label')].map(e=>(e.innerText||'').slice(0,30)).filter(Boolean),
}));
console.log(JSON.stringify(info, null, 1));
await browser.close();
