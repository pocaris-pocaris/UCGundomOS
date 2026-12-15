// v34 検証プローブ: 実体カード（人物→MS→人物の遷移／勢力カード）、名前解決の誤爆、
// 戦火マップ／ハイライト、タイムライン帯、顔スロット登録→表示、監査リグレッション。
//   node scripts/probe-v34.mjs <htmlPath>
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);

// ---------- 1. 名前解決（エンジン文脈） ----------
const resolve = await page.evaluate(() => {
  const seg = (t) => v34Segments(t).filter((s) => typeof s !== 'string').map((s) => s.kind + ':' + s.id);
  return {
    basic: seg('アムロ・レイはガンダムに乗り、シャア・アズナブルと戦った'),
    factions: seg('ジオン公国と地球連邦の戦い'),
    negative: seg('ソーラ・レイが放たれ、マスカットの香りが漂う静かな作戦会議'),
    negative2: seg('ただの日常。誰もいない司令室で、静かに時間が流れる'),
    longest: seg('シャア・アズナブル専用ザク'),
    hasOpen: typeof window.__V34OPEN,
  };
});
console.log('resolve:', JSON.stringify(resolve));

// ---------- 2. ゲーム開始 ----------
const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
console.log('mode:', await click('勢力モード')); await sleep(800);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(800);
console.log('start:', await click('シミュレーション開始')); await sleep(6000);

// 数ターン進める（戦況ログと戦闘記録を作る）
for (let i = 0; i < 6; i++) { const r = await click('進める|次の月|1か月'); if (!r) break; await sleep(1200); }

const state1 = await page.evaluate(() => ({
  wg: !!window.__WG,
  battles: window.__WG ? window.__WG.battles : -1,
  entLinks: document.querySelectorAll('.v34-ent').length,
  boards: (window.__V34BS || []).filter((e) => e.alive).length,
  scarChildren: (() => { const B = (window.__V34BS || []).filter((e) => e.alive).pop(); return B ? B.B.grp.children.length : -1; })(),
}));
console.log('state1:', JSON.stringify(state1));

// ---------- 3. 実体カード遷移: 人物 → MS → 人物 ----------
await page.evaluate(() => window.__V34OPEN('pilot', 'amuro'));
await sleep(700);
const card1 = await page.evaluate(() => {
  const d = document.querySelector('[role="dialog"]');
  return {
    shown: !!d && d.innerText.includes('アムロ・レイ'),
    alias: document.body.innerText.includes('「白い悪魔」'),
    band: !!document.querySelector('.v34-band'),
    faceLabel: [...document.querySelectorAll('label')].some((l) => (l.innerText || '').includes('顔画像')),
    rideBtn: [...document.querySelectorAll('button.v34-ent')].map((b) => b.innerText).slice(0, 6),
    dialogBtns: d ? [...d.querySelectorAll('button')].map((b) => (b.innerText || '').slice(0, 24)).slice(0, 14) : [],
    kr: (() => { try { const v = Kr(window.__WG, 'amuro'); return v && v.current; } catch (e) { return 'ERR ' + e.message; } })(),
    dialogText: d ? d.innerText.replace(/\n/g, ' / ').slice(0, 420) : '',
  };
});
console.log('pilotCard:', JSON.stringify(card1));

const toMs = await page.evaluate(() => {
  const b = [...document.querySelectorAll('button.v34-ent')].find((x) => (x.innerText || '').includes('ガンダム'));
  if (b) { b.click(); return b.innerText; }
  return null;
});
await sleep(700);
const card2 = await page.evaluate(() => {
  const d = document.querySelector('[aria-label$="の機体カード"]');
  return {
    msShown: !!d,
    title: d ? (d.querySelector('h3')?.innerText || '') : '',
    riders: d ? [...d.querySelectorAll('button')].map((b) => b.innerText).filter((t) => t.includes('アムロ')) : [],
  };
});
console.log('toMs:', toMs, 'msCard:', JSON.stringify(card2));

const backToPilot = await page.evaluate(() => {
  const d = document.querySelector('[aria-label$="の機体カード"]');
  const b = d && [...d.querySelectorAll('button')].find((x) => (x.innerText || '').includes('アムロ・レイ'));
  if (b) { b.click(); return true; }
  return false;
});
await sleep(700);
const card3 = await page.evaluate(() => {
  const d = document.querySelector('[role="dialog"]');
  return { pilotAgain: !!d && d.innerText.includes('アムロ・レイ') && !document.querySelector('[aria-label$="の機体カード"]') };
});
console.log('backToPilot:', backToPilot, JSON.stringify(card3));

// 閉じる（I1の閉じるボタン→スタックpop）
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.innerText || '') === '閉じる'); if (b) b.click(); });
await sleep(500);

// ---------- 4. 勢力カード ----------
await page.evaluate(() => window.__V34OPEN('faction', 'zeon'));
await sleep(700);
const card4 = await page.evaluate(() => {
  const d = document.querySelector('[role="dialog"][aria-label$="の勢力カード"]');
  return {
    shown: !!d,
    hasLeader: d ? d.innerText.includes('指導者') : false,
    hasTerritory: d ? d.innerText.includes('領地') : false,
    head: d ? d.innerText.replace(/\n/g, ' / ').slice(0, 140) : '',
  };
});
console.log('factionCard:', JSON.stringify(card4));
await page.evaluate(() => { const d = document.querySelector('[role="dialog"][aria-label$="の勢力カード"]'); const b = d && [...d.querySelectorAll('button')].find((e) => (e.innerText || '') === '閉じる'); if (b) b.click(); });
await sleep(500);

// ---------- 5. ハイライト（盤で表示の実体） ----------
const hl = await page.evaluate(() => {
  const g = window.__WG;
  const id = Object.keys(g.territories)[0];
  window.__V34HL(id);
  return { id };
});
await sleep(1200);
const hlState = await page.evaluate(() => {
  const B = (window.__V34BS || []).filter((e) => e.alive).pop();
  return { grpChildren: B ? B.B.grp.children.length : -1 };
});
console.log('highlight:', JSON.stringify(hl), JSON.stringify(hlState));

// ---------- 5.5 戦火マップ: 合成した戦闘記録でモジュール経路を検証 ----------
const scars = await page.evaluate(() => {
  const real = window.__WG;
  const fake = JSON.parse(JSON.stringify(real));
  fake.turn = 999; fake.battles = 5; fake.deaths = 1;
  fake.pilotTimeline = {
    amuro: [
      { kind: '戦闘', place: 'サイド7', year: 79, month: 10, date: 'UC0079.10', title: '戦闘' },
      { kind: '戦闘', place: 'ルナツー', year: 79, month: 11, date: 'UC0079.11', title: '戦闘' },
    ],
    char: [
      { kind: '戦闘', place: 'サイド7', year: 79, month: 10, date: 'UC0079.10', title: '戦闘' },
    ],
  };
  window.__WG = fake;
  v34RefreshScars();
  const B = (window.__V34BS || []).filter((e) => e.alive).pop();
  const n = B ? B.B.grp.children.length : -1;
  const heat = v34LinkHeat(fake, 'side7', 'luna2');
  window.__WG = real;
  return { grpChildren: n, heat };
});
console.log('scars(synthetic):', JSON.stringify(scars));

// ---------- 6. 顔スロット: ファイル登録 → 表示 ----------
await page.evaluate(() => window.__V34OPEN('pilot', 'amuro'));
await sleep(700);
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
fs.writeFileSync('/tmp/face-test.png', png);
const input = await page.$('input[type="file"][accept="image/*"]');
console.log('fileInput:', !!input);
if (input) {
  await input.uploadFile('/tmp/face-test.png');
  await page.waitForSelector('img[alt="登録された顔画像"]', { timeout: 6000 }).catch(() => {});
  await sleep(400);
}
const face = await page.evaluate(() => ({
  stored: (() => { try { const j = JSON.parse(localStorage.getItem('uc-worldos-faces-v1') || '{}'); return !!j.amuro; } catch { return false; } })(),
  imgShown: !!document.querySelector('img[alt="登録された顔画像"]'),
}));
console.log('face:', JSON.stringify(face));
// 削除経路
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.innerText || '') === '顔画像を削除'); if (b) b.click(); });
await sleep(400);
const faceDel = await page.evaluate(() => {
  try { const j = JSON.parse(localStorage.getItem('uc-worldos-faces-v1') || '{}'); return !j.amuro; } catch { return false; }
});
console.log('faceDeleted:', faceDel);
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.innerText || '') === '閉じる'); if (b) b.click(); });
await sleep(400);

// ---------- 7. 監査リグレッション ----------
const audit = await page.evaluate(async () => {
  const sum = await a6(2, 240, true, () => {}, () => false);
  return { counts: sum.counts, text: (sum.text || '').split('\n').filter((l) => l.includes('実体カード')).join(' | ') };
});
console.log('audit counts:', JSON.stringify(audit.counts));
console.log('audit entity line:', audit.text);

// ---------- 8. スマホ幅 ----------
await page.setViewport({ width: 390, height: 844 });
await sleep(800);
await page.evaluate(() => window.__V34OPEN('faction', 'zeon'));
await sleep(700);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth, cardShown: !!document.querySelector('[role="dialog"][aria-label$="の勢力カード"]') }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
await page.screenshot({ path: '/tmp/shot-v34-mobile.png' });

console.log('pageerrors:', errors.length ? JSON.stringify(errors.slice(0, 5)) : 'none');
await browser.close();
