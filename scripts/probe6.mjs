// 探索プローブ: 勢力モード開始後のボタン一覧と localStorage キーを出す
import puppeteer from 'puppeteer';
const [,, htmlPath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0, 150)));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const clickBtn = (reSrc) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const c = [...document.querySelectorAll('button')].find(e => rx.test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').slice(0, 40); }
  return null;
}, reSrc);
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);
console.log('title has v23?:', await page.evaluate(() => document.body.innerText.includes('v23')));
await clickBtn('勢力モード'); await sleep(800);
await clickBtn('サイド7襲撃直前'); await sleep(800);
await clickBtn('シミュレーション開始'); await sleep(6000);
const info = await page.evaluate(() => ({
  buttons: [...document.querySelectorAll('button')].map(e => (e.innerText || '').replace(/\n/g, ' ').slice(0, 30)).filter(Boolean),
  lsKeys: Object.keys(localStorage),
}));
console.log(`[${label}] buttons:`, JSON.stringify(info.buttons, null, 0));
console.log(`[${label}] localStorage keys:`, JSON.stringify(info.lsKeys));
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0, 4) : 'none');
await browser.close();
