// v36 検証プローブ: 昼夜境界／被災／艦隊／交通／天候／リプレイ／アトラクト／フォト／
// ステータスアイコン／盛衰グラフ／監督AIジャンプ／マルチアングル／スクロール削減／人生バイタル。
//   node scripts/probe-v36.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(3000);

const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);

// ---------- 1. タイトル + 内部API ----------
const t0 = await page.evaluate(() => ({
  sun: typeof window.__V36SUN, boards: (window.__V36BS || []).length,
  attractFn: typeof V36Attract, hostFn: typeof V36Host, iconsFn: typeof v36Icons,
  titleClass: document.querySelector('.v36-title') ? 'v36-title' : (document.querySelector('.min-h-screen') ? 'min-h-screen' : 'none'),
}));
console.log('title:', JSON.stringify(t0));

// ---------- 2. ゲーム開始（勢力モード） ----------
console.log('mode:', await click('勢力モード')); await sleep(700);
console.log('scenario:', await click('サイド7襲撃直前')); await sleep(700);
console.log('start:', await click('シミュレーション開始')); await sleep(6000);
for (let i = 0; i < 4; i++) { const r = await click('進める|次の月|1か月'); if (!r) break; await sleep(1100); }

const s1 = await page.evaluate(() => {
  const sunA = window.__V36SUN ? { x: +window.__V36SUN.A.x.toFixed(3), y: +window.__V36SUN.A.y.toFixed(3), z: +window.__V36SUN.A.z.toFixed(3) } : null;
  const bd = (window.__V36BS || []).filter((b) => b.grp);
  const grpKids = bd.length ? bd[bd.length - 1].grp.children.length : -1;
  return {
    wg: !!window.__WG, sunA, boards: bd.length, grpKids,
    shellH: document.querySelector('.v36-shell')?.getBoundingClientRect().height,
    docScrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
    mainScrollable: (() => { const m = document.querySelector('.v36-main'); return m ? { sh: m.scrollHeight, ch: m.clientHeight } : null; })(),
    toolbar: !!document.querySelector('.v36-toolbar'),
    perf: window.__V36PERF ? { ema: Math.round(window.__V36PERF.ema), level: window.__V36PERF.level } : null,
  };
});
console.log('game1:', JSON.stringify(s1));
await sleep(3500);
const sunB = await page.evaluate(() => window.__V36SUN ? { x: +window.__V36SUN.A.x.toFixed(3), z: +window.__V36SUN.A.z.toFixed(3) } : null);
console.log('sun moved:', JSON.stringify({ from: s1.sunA, to: sunB, moved: JSON.stringify(s1.sunA) !== JSON.stringify(sunB) }));
await page.screenshot({ path: '/tmp/v36-map.png' });

// ---------- 3. ステータスアイコン（状態を仕込んで人物詳細を開く） ----------
const icons = await page.evaluate(() => {
  const g = window.__WG; if (!g) return { err: 'no game' };
  if (g.pilots.amuro) g.pilots.amuro.fatigue = 92;
  if (g.pilotRides.amuro) { g.pilotRides.amuro.wounded = true; g.pilotRides.amuro.ntAwakening = 70; }
  return { ok: true };
});
console.log('icons setup:', JSON.stringify(icons));
await page.evaluate(() => window.__V34OPEN && window.__V34OPEN('pilot', 'amuro'));
await sleep(900);
const icons2 = await page.evaluate(() => ({
  wound: document.body.innerText.includes('✚負傷'),
  fatigue: document.body.innerText.includes('疲労限界'),
  nt: document.body.innerText.includes('NT覚醒'),
}));
console.log('icons shown (detail view):', JSON.stringify(icons2));
await page.screenshot({ path: '/tmp/v36-pilot.png' });
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /閉じる/.test(e.getAttribute('aria-label') || '')); b && b.click(); });
await sleep(400);
// v36Icons のチップはサイドパネルのパイロットカード（wU）に出る。作戦盤で実カードを確認する
await click('作戦盤'); await sleep(1500);
const icons3 = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('button[aria-label^="キャラ詳細"]')];
  const amuro = cards.find((c) => (c.getAttribute('aria-label') || '').includes('アムロ'));
  const tx = amuro ? amuro.innerText : '';
  return { cardCount: cards.length, amuroFound: !!amuro, wound: tx.includes('✚負傷'), fatigue: tx.includes('疲労限界'), nt: tx.includes('NT覚醒'), sample: tx.slice(0, 120) };
});
console.log('icons shown (side card):', JSON.stringify(icons3));

// ---------- 4. リプレイ（戦闘ログを仕込んで年代記から再生） ----------
const rp = await page.evaluate(() => {
  const g = window.__WG; if (!g) return { err: 'no game' };
  const date = ct(g.year, g.month);
  g.log = [...(g.log || []), { date, text: '地球連邦軍がサイド3へ攻撃を開始、ジオン公国軍と交戦した' }];
  const en = { episode: 999, date, title: '検証用戦闘', narration: '地球連邦軍がサイド3へ攻撃を開始した', thoughts: [], montage: [] };
  const btn = v36ReplayBtn(g, en);
  const comp = v36ComputeReplay(g, en);
  return { btnType: typeof btn, comp: comp ? { from: comp.fx.from, to: comp.fx.to, label: comp.fx.label, lines: comp.lines.length, attacker: comp.attacker, defender: comp.defender, place: comp.place, result: comp.result, colorA: comp.colorA, colorD: comp.colorD, fx: comp.fx } : null };
});
console.log('replay compute:', JSON.stringify(rp));
if (rp.comp) {
  await page.evaluate((comp) => window.__V36UI.startReplay(comp), rp.comp);
  await sleep(900);
  const rp2 = await page.evaluate(() => ({ cutin: !!document.querySelector('[aria-label="戦闘演出（タップでスキップ）"]'), uiAlive: !!window.__V36UI, toolbar: !!document.querySelector('.v36-toolbar') }));
  console.log('replay cutin shown:', JSON.stringify(rp2));
  await page.screenshot({ path: '/tmp/v36-replay.png' });
  await sleep(2600);
}

// ---------- 5. 盛衰グラフ ----------
await page.evaluate(() => {
  const g = window.__WG; v36RecordHist(g);
  window.__V36UI.openGraph();
});
await sleep(700);
const gr = await page.evaluate(() => {
  const d = document.querySelector('[aria-label="勢力盛衰グラフ"]');
  return { shown: !!d, polylines: d ? d.querySelectorAll('polyline').length : 0, text: d ? d.innerText.slice(0, 60) : '' };
});
console.log('graph:', JSON.stringify(gr));
await page.screenshot({ path: '/tmp/v36-graph.png' });
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === '勢力盛衰グラフを閉じる'); b && b.click(); });
await sleep(400);

// ---------- 6. フォト保存 ----------
await page.evaluate(() => { const b = [...document.querySelectorAll('.v36-tbtn')].find((e) => e.innerText.includes('フォト')); b && b.click(); });
await sleep(1200);
const ph = await page.evaluate(() => ({
  bodyPhoto: document.body.classList.contains('v36-photo'),
  caption: document.querySelector('.v36-caption') ? getComputedStyle(document.querySelector('.v36-caption')).display : 'none',
  note: window.__V36NOTE || '',
  headerHidden: (() => { const h = document.querySelector('.v36-shell>header'); return h ? getComputedStyle(h).display : '?'; })(),
}));
console.log('photo:', JSON.stringify(ph));
await page.screenshot({ path: '/tmp/v36-photo.png' });
await page.evaluate(() => { const b = [...document.querySelectorAll('.v36-tbtn')].find((e) => e.innerText.includes('フォト')); b && b.click(); });
await sleep(400);

// ---------- 7. 監督AIジャンプ経路（手動で __V36JUMP を流して無事か） ----------
await page.evaluate(() => { window.__V36JUMP = { key: 424242, focus: 'side3' }; });
await sleep(2500);
console.log('director jump: no crash check via errors list');

// ---------- 8. マルチアングル観戦 ----------
console.log('watch:', await click('AI観戦')); await sleep(3500);
const cine = await page.evaluate(() => ({
  open: !!document.querySelector('[aria-label="AI観戦シネマティック画面"]'),
  angleBtns: [...document.querySelectorAll('button')].filter((e) => (e.getAttribute('aria-label') || '').startsWith('観戦アングル')).length,
}));
console.log('cine:', JSON.stringify(cine));
if (cine.open) {
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === '観戦アングル 文'); b && b.click(); });
  await sleep(600);
  const ang1 = await page.evaluate(() => document.querySelector('[aria-label="AI観戦シネマティック画面"]')?.className || '');
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === '観戦アングル 盤'); b && b.click(); });
  await sleep(600);
  const ang2 = await page.evaluate(() => document.querySelector('[aria-label="AI観戦シネマティック画面"]')?.className || '');
  console.log('angles:', JSON.stringify({ text: ang1.includes('v36-ang-text'), board: ang2.includes('v36-ang-board') }));
  await page.screenshot({ path: '/tmp/v36-cine.png' });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /閉じる|終了|戻る/.test((e.getAttribute('aria-label') || '') + e.innerText)); b && b.click(); });
  await sleep(600);
}

// ---------- 9. 人生モード: バイタル + ダッシュボード配置 ----------
// タイトルへ戻る手段がない場合は新規ページで開始する
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await sleep(2500);
console.log('life mode:', await click('人生モード')); await sleep(900);
console.log('life char:', await click('アムロ・レイ')); await sleep(700);
console.log('life start:', await click('この人物で開始|人生を開始|開始する')); await sleep(4000);
const life = await page.evaluate(() => {
  const vit = document.querySelector('.v36-vitals');
  const hero = document.querySelector('.v36-hero');
  const grid = document.querySelector('.v36-lifegrid, .v36-life .grid');
  const hb = hero ? hero.getBoundingClientRect() : null;
  const gb = grid ? grid.getBoundingClientRect() : null;
  return {
    vitals: vit ? vit.innerText.slice(0, 90) : null,
    heroLeft: hb ? Math.round(hb.x) : null, gridLeft: gb ? Math.round(gb.x) : null,
    heroTop: hb ? Math.round(hb.y) : null, gridTop: gb ? Math.round(gb.y) : null,
    docScrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
  };
});
console.log('life:', JSON.stringify(life));
await page.screenshot({ path: '/tmp/v36-life.png' });

// ---------- 10. スマホ幅 ----------
await page.setViewport({ width: 390, height: 844 });
await sleep(1200);
const mob = await page.evaluate(() => ({
  docW: document.documentElement.scrollWidth, innerW: window.innerWidth,
  docScrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
  vitals: !!document.querySelector('.v36-vitals'),
  footerVisible: (() => { const n = document.querySelector('nav[aria-label="メインメニュー"]'); return n ? getComputedStyle(n).position : 'none'; })(),
}));
console.log('mobile:', JSON.stringify(mob));
await page.screenshot({ path: '/tmp/v36-mobile.png' });

console.log('pageerrors:', JSON.stringify(errors.slice(0, 10)), 'count=', errors.length);
await browser.close();
