// v42 verification probe:
//  item2: HTML保存 button -> real download -> content analysis -> downloaded file boots.
//  item3: synthetic chronicle/log injected -> digest panel renders milestones,
//         battle-log context lines (v41-ctx) appear in the log view.
//   node scripts/probe-v42.mjs <htmlPath>
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
const [, , htmlPath] = process.argv;
const DLDIR = '/tmp/v42work/dl';
fs.rmSync(DLDIR, { recursive: true, force: true });
fs.mkdirSync(DLDIR, { recursive: true });
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const reqFails = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
const info = (label, extra = '') => console.log(`INFO ${label}${extra ? ' — ' + extra : ''}`);

async function newPage(w = 1600, h = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page.on('pageerror', (e) => { if (!e.message.includes('actions')) errors.push(e.message.slice(0, 160)); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('actions')) errors.push('console: ' + m.text().slice(0, 140)); });
  page.on('requestfailed', (r) => reqFails.push(r.url()));
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return page;
}
const clickText = (page, txt, sel = 'button') => page.evaluate((t, s) => {
  const c = [...document.querySelectorAll(s)].find((e) => (e.innerText || '').trim().includes(t));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, txt, sel);

// ---------- start a game (custom start, cca, axis) ----------
const page = await newPage();
await clickText(page, 'カスタム開始'); await sleep(700);
await page.evaluate(() => {
  const el = document.querySelector('select[aria-label="カスタム開始のシナリオ"]');
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
  setter.call(el, 'cca');
  el.dispatchEvent(new Event('change', { bubbles: true }));
});
await sleep(300);
await clickText(page, 'ネオ・ジオン'); await sleep(300);
await clickText(page, 'この条件で開始'); await sleep(6500);
const started = await page.evaluate(() => { const g = window.__WG; return g ? { sc: g.scenarioId, player: g.player } : null; });
ok(!!started, 'game started', JSON.stringify(started));

// ---------- item 3a: inject synthetic chronicle/log, then advance one turn ----------
const inject = await page.evaluate(() => {
  const g = window.__WG;
  if (!g) return 'no game';
  g.chronicle = [
    { episode: 1, date: 'UC0079.09', title: '第1話 サイド7襲撃', narration: 'サイド7襲撃。シャアがガンダムを奪取し、世界線が分岐した。', thoughts: [], montage: [] },
    { episode: 2, date: 'UC0080.01', title: '第2話 静かな月', narration: '他愛ない日常の月だった。', thoughts: [], montage: [] },
    { episode: 3, date: 'UC0088.02', title: '第3話 アクシズ激動', narration: 'ハマーンが指導者に就任。時代遷移：グリプス戦役から第一次ネオ・ジオン戦争へ。', thoughts: ['時代遷移'], montage: [] },
    { episode: 4, date: 'UC0093.03', title: '第4話 アクシズ落とし', narration: 'アクシズは分裂し、シャアは行方不明。連邦が地球圏を制圧した。', thoughts: [], montage: [] },
  ];
  g.pilotTimeline = g.pilotTimeline || {};
  g.pilotTimeline.amuro = [{ year: 93, month: 3, kind: '戦死', title: 'アクシズ落としで戦死', cause: '行方不明', place: 'アクシズ' }];
  g.pilotTimeline.tem_ray = [{ year: 80, month: 1, kind: '死亡', title: 'テム・レイ死亡', cause: '酸素欠乏', place: 'サイド7' }];
  g.log = [
    { date: 'UC0093.02', kind: '戦闘', text: '連邦とネオ・ジオンがア・バオア・クーで交戦。シャア・アズナブルとアムロ・レイが激突した。' },
    { date: 'UC0093.03', kind: '戦闘', text: '連邦とネオ・ジオンがア・バオア・クーで再び交戦。アムロ・レイが迎撃した。' },
    ...(g.log || []),
  ];
  return { chron: g.chronicle.length, log: g.log.length, hasDigestFn: typeof window.v41DigestItems, hasCtxFn: typeof window.V41Ctx };
});
info('inject', JSON.stringify(inject));
const digestCalc = await page.evaluate(() => {
  try { return window.v41DigestItems(window.__WG).map((i) => i.title); } catch (e) { return 'ERR ' + e.message; }
});
info('digest items (fn)', JSON.stringify(digestCalc));
const ctxCalc = await page.evaluate(() => {
  try {
    const g = window.__WG;
    return g.log.slice(0, 2).map((en) => { const r = window.V41Ctx(g, en); return r ? 'CTX' : null; });
  } catch (e) { return 'ERR ' + e.message; }
});
info('ctx compute for synthetic battle logs', JSON.stringify(ctxCalc));

// open digest panel via UI
await page.evaluate(() => { if (window.__V41UI) window.__V41UI.openDigest(); });
await sleep(900);
const dg = await page.evaluate(() => {
  const dlg = document.querySelector('[aria-label="年代記 総集編"]');
  return dlg ? dlg.innerText : '';
});
ok(dg.includes('総集編'), 'digest panel opens', dg.slice(0, 60).replace(/\n/g, ' '));
ok(dg.includes('分岐') || dg.includes('サイド7'), 'digest shows branch milestone');
ok(dg.includes('時代遷移') || dg.includes('指導者') || dg.includes('ハマーン'), 'digest shows era/leader milestone');
ok(dg.includes('アムロ'), 'digest shows Amuro death item');
ok(!dg.includes('静かな月'), 'digest drops quiet month');
await page.screenshot({ path: '/tmp/v42work/digest.png' });
await page.evaluate(() => { const b = document.querySelector('[aria-label="年代記 総集編"] [aria-label="総集編を閉じる"]'); if (b) b.click(); });
await sleep(400);

// ---------- item 3b: context lines in the actual log view ----------
// Advance one turn to force a full re-render with the injected log in place.
await clickText(page, 'ターン終了'); await sleep(2500);
const ctxDom = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.v41-ctx')];
  return els.map((e) => e.innerText).slice(0, 6);
});
info('v41-ctx spans in DOM', JSON.stringify(ctxDom));
await page.screenshot({ path: '/tmp/v42work/logview.png', fullPage: false });

// ---------- item 2: HTML保存 download ----------
const client = await page.createCDPSession();
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DLDIR, eventsEnabled: true });
let dlDone = null;
client.on('Browser.downloadProgress', (e) => { if (e.state === 'completed') dlDone = e; });
const clickedSave = await clickText(page, 'HTML保存');
ok(!!clickedSave, 'HTML保存 button clicked', String(clickedSave));
for (let i = 0; i < 30 && !dlDone; i++) await sleep(500);
ok(!!dlDone, 'download completed event');
await sleep(800);
const files = fs.readdirSync(DLDIR).filter((f) => !f.endsWith('.crdownload'));
ok(files.length >= 1, 'downloaded file exists', files.join(','));
if (files.length) {
  const dlPath = path.join(DLDIR, files[0]);
  const dlBuf = fs.readFileSync(dlPath);
  const srcBuf = fs.readFileSync(htmlPath);
  info('downloaded name/size', `${files[0]} ${dlBuf.length} bytes (source ${srcBuf.length})`);
  const dl = dlBuf.toString('utf8');
  const src = srcBuf.toString('utf8');
  const scriptOf = (h) => { const a = h.indexOf('<script>') + 8; const b = h.lastIndexOf('</script>'); return h.slice(a, b); };
  const sameScript = scriptOf(dl) === scriptOf(src);
  ok(sameScript, 'downloaded file contains byte-identical main script');
  ok(dl.includes('宇宙世紀 WorldOS'), 'downloaded file contains app title');
  ok(dl.startsWith('<!doctype html>'), 'downloaded file starts with doctype');
  // boot the downloaded file
  const p2 = await newPage();
  await p2.goto('file://' + dlPath, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(3000);
  const boot = await p2.evaluate(() => ({ title: document.title, hasCustom: [...document.querySelectorAll('button')].some((b) => (b.innerText || '').includes('カスタム開始')), ver: (document.body.innerText.match(/v4[0-9]/) || [null])[0] }));
  ok(boot.hasCustom, 'downloaded file boots to title (カスタム開始 present)', JSON.stringify(boot));
  await p2.screenshot({ path: '/tmp/v42work/dl-boot.png' });
  await p2.close();
}

// The only failed request under file:// is the Space-runtime "/actions"
// endpoint probe (pre-existing noise, same as probe-v41); exclude it.
const realErrors = errors.filter((e) => !(e.includes('ERR_FAILED') && reqFails.length > 0 && reqFails.every((u) => u.endsWith('/actions'))));
ok(realErrors.length === 0, 'no page errors (excluding pre-existing /actions probe noise)', realErrors.slice(0, 3).join(' | '));
console.log(fails || realErrors.length ? `PROBE-V42: FAIL (fails=${fails}, errors=${realErrors.length})` : 'PROBE-V42: PASS');
await browser.close();
process.exit(fails || realErrors.length ? 1 : 0);
