// セーブJSONインポート互換プローブ: 指定HTMLに指定セーブを読み込ませ、ゲームが復元されるか確認
import puppeteer from 'puppeteer';
const [,, htmlPath, savePath, label] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0, 150)));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
const input = await page.$('input[type="file"]');
if (!input) { console.log(`[${label}] NO FILE INPUT`); await browser.close(); process.exit(1); }
await input.uploadFile(savePath);
await sleep(5000);
const state = await page.evaluate(() => ({
  hasHud: [...document.querySelectorAll('button')].some(e => /ターン終了/.test(e.innerText || '')),
  textHead: document.body.innerText.replace(/\n/g, ' / ').slice(0, 200),
}));
console.log(`[${label}] imported: HUD=${state.hasHud}`);
console.log(`[${label}] text:`, state.textHead);
console.log(`[${label}] pageerrors:`, errors.length ? errors.slice(0, 4) : 'none');
await browser.close();
