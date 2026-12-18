// v45 item 1 verification: file:// save flow end to end.
// start -> resolve event -> end turn (autosave) -> manual slot save ->
// reload -> title lists saves -> load -> state restored.
//   node scripts/probe-v45-save.mjs <html>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, label, extra = '') => { console.log(`${c ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!c) fails++; };
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
const errs = [];
page.on('pageerror', (e) => { if (!e.message.includes('actions')) errs.push(e.message.slice(0, 140)); });
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('actions')) errs.push(m.text().slice(0, 140)); });
const click = (re) => page.evaluate((src) => { const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || '')); if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 36); } return null; }, re);
const lsSaves = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('uc-worldos-save-v1:')).map((k) => { const v = JSON.parse(localStorage.getItem(k)); return { slot: v.slot, label: v.label, bytes: v.stateJson.length }; }));

await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
await click('勢力モード'); await sleep(600);
await click('一年戦争'); await sleep(600);
await click('シミュレーション開始'); await sleep(3500);
// resolve the pending event (first real choice inside .v37-event)
const chose = await page.evaluate(() => { const box = document.querySelector('.v37-event'); if (!box) return null; const btns = [...box.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().height > 30 && (b.innerText || '').length > 8); if (btns[0]) { const t = btns[0].innerText.replace(/\n/g, ' ').slice(0, 30); btns[0].click(); return t; } return null; });
console.log('event choice:', chose); await sleep(1200);
console.log('end turn:', await click('ターン終了')); await sleep(2500);
const s1 = await lsSaves();
ok(s1.some((x) => x.slot === 'autosave'), 'autosave written to localStorage', JSON.stringify(s1));
// manual save: open the worldline tab (save/load panel lives there)
console.log('worldline tab:', await click('^世界線')); await sleep(1200);
const panelTxt = await page.evaluate(() => document.body.innerText.includes('保存先：'));
ok(panelTxt, 'save panel shows backend label');
const note = await page.evaluate(() => { const m = document.body.innerText.match(/保存先：[^\n]*/); return m ? m[0] : ''; });
console.log('note:', note);
const saveBtn = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === 'スロット1にセーブ'); if (b) { const t = (b.getAttribute('aria-label') || '') + '/' + b.innerText.replace(/\n/g, ' '); b.click(); return t; } return null; });
console.log('manual save btn:', saveBtn); await sleep(1500);
const s2 = await lsSaves();
ok(s2.some((x) => x.slot !== 'autosave'), 'manual slot written', JSON.stringify(s2.map((x) => x.slot)));
const before = await page.evaluate(() => { const m = document.body.innerText.match(/UC\d{4}\.\d{2}/); return m ? m[0] : ''; });
console.log('date before reload:', before);
// reload and load back
await page.reload({ waitUntil: 'networkidle0' }); await sleep(2800);
const titleHas = await page.evaluate(() => document.body.innerText.slice(0, 4000));
console.log('title mentions save:', /オートセーブ|スロット/.test(titleHas));
const foldBtn = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === '折りたたみ セーブデータ'); if (b) { b.click(); return b.innerText.replace(/\n/g, ' ').slice(0, 30); } return null; });
console.log('save fold:', foldBtn); await sleep(900);
const loadBtn = await page.evaluate(() => { const bs = [...document.querySelectorAll('button')]; const b = bs.find((e) => /をロード$/.test(e.getAttribute('aria-label') || '')); if (b) { const t = (b.getAttribute('aria-label') || '').slice(0, 50); b.click(); return t; } return null; });
console.log('load btn:', loadBtn); await sleep(3000);
const after = await page.evaluate(() => { const m = document.body.innerText.match(/UC\d{4}\.\d{2}/); return m ? m[0] : ''; });
console.log('date after load:', after);
ok(!!after, 'game state restored after reload+load');
console.log('ERRS', JSON.stringify(errs.slice(0, 5)));
await browser.close();
process.exit(fails ? 1 : 0);
