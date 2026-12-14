// v24 実画面プローブ（本フロー）:
//   人生開始(アムロ) → サイド7決断を解決 → 参謀提示 → ワンタップ実行
//   → AI代行開始(エース街道/×4) → 思考ログ・月進行・同僚ランキング → 重大分岐停止の有無
//   node scripts/probe-v24.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [,, htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,200)));
const sleep = (ms)=>new Promise(r=>setTimeout(r,ms));
const text = () => page.evaluate(() => document.body.innerText);
const click = (re) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const c = [...document.querySelectorAll('button')].find(e => rx.test(e.getAttribute('aria-label')||'') || rx.test(e.innerText||''));
  if (c) { c.scrollIntoView(); c.click(); return (c.getAttribute('aria-label')||c.innerText||'').replace(/\n/g,' ').slice(0,50); }
  return null;
}, re);
const clickAria = (label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find(e => (e.getAttribute('aria-label')||'') === lb && !e.disabled);
  if (c) { c.scrollIntoView(); c.click(); return true; } return false;
}, label);

await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);
await click('人生モード'); await sleep(800);
await click('人物 アムロ'); await sleep(800);
await click('人生を開始'); await sleep(4000);
let t = await text();
console.log('AI panel:', t.includes('AI参謀 // STAFF') ? 'OK' : 'NG');
console.log('boss trait (Bright=strict expected):', (t.match(/上司AIの性格：(\S+)/)||[])[1] || 'NG');
console.log('globals exposed:', await page.evaluate(() => typeof v24Advise + '/' + typeof v24BossTraitOf + '/' + typeof v24AiStep));

console.log('resolve side7:', await click('阻止を確定'));
await sleep(2500);
t = await text();
const recM = t.match(/今月のおすすめ（(.+?)）\n\n(.+?)\n\n(.+?)\n/);
console.log('advisor:', recM ? `OK voice=${recM[1]} rec=${recM[2]} reason=${recM[3].slice(0,50)}` : 'NG');

console.log('advisor exec:', await clickAria('参謀のおすすめを実行する'));
await sleep(1200);

// 方針=エース街道, 速度×4 にして AI代行開始
await page.evaluate(() => {
  const set = (label, val) => { const s = [...document.querySelectorAll('select')].find(x => (x.getAttribute('aria-label')||'') === label); if (s) { s.value = val; s.dispatchEvent(new Event('change', { bubbles: true })); } };
  set('AI代行の方針', 'ace'); set('AI代行の速度', '400');
});
await sleep(600);
console.log('AI proxy start:', await clickAria('AI代行を開始する'));
await sleep(30000);
t = await text();
const logs = (t.match(/AI代行：/g) || []).length;
console.log('AI thought log lines:', logs);
const lived = t.match(/この人生 (\d+)か月目/);
console.log('months lived:', lived ? lived[1] : '?');
console.log('peer ranking (report/panel):', /同期ランキング/.test(t) ? 'OK' : 'NG');
console.log('AI auto-stop note:', /のためAI代行を自動停止した/.test(t) ? 'STOPPED at major branch' : 'not stopped (running or finished interval)');
console.log('pageerrors:', errors.length ? errors.slice(0,5) : 'none');
await browser.close();
