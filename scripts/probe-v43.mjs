// v43 verification probe: spectator cinematic overlays must not overlap the
// side panels. Drives a real AI-watch battle beat (CCA scenario) at
// 1280 / 1920 / 2560 / 390 px, measures telop & cut-in geometry against
// the side-panel asides, checks the event overlay column, and verifies a
// v42-exported save imports into the v43 build.
//   node scripts/probe-v43.mjs <v43html> <v42html>
import puppeteer from 'puppeteer';
import fs from 'node:fs';
const [, , htmlPath, html42Path] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
const info = (label, extra = '') => console.log(`INFO ${label}${extra ? ' — ' + extra : '' }`);

async function newPage(w, h, path = htmlPath) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  const errs = [];
  page.on('pageerror', (e) => { if (!e.message.includes('actions')) errs.push(e.message.slice(0, 160)); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('actions') && !m.text().includes('ERR_FAILED')) errs.push('console: ' + m.text().slice(0, 140)); });
  page.on('requestfailed', (r) => info('requestfailed', r.url().slice(0, 110)));
  await page.goto('file://' + path, { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(2800);
  return { page, errs };
}
const click = (page, re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 30); }
  return null;
}, re);
const clickAria = (page, label) => page.evaluate((l) => {
  const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || '') === l);
  if (b) { b.click(); return true; } return false;
}, label);

async function startWatch(page, speedLabel) {
  await click(page, '勢力モード'); await sleep(600);
  await click(page, '第二次ネオ・ジオン抗争'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(5500);
  await click(page, 'AI観戦'); await sleep(3500);
  await clickAria(page, '速度 ' + speedLabel);
}

const measureCine = (page) => page.evaluate(() => {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), display: getComputedStyle(el).display }; };
  const ov = (a, b) => { if (!a || !b || a.display === 'none' || b.display === 'none' || !a.w || !b.w) return 0; const ox = Math.min(a.right, b.right) - Math.max(a.x, b.x); const oy = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y); return ox > 0 && oy > 0 ? ox * oy : 0; };
  const root = document.querySelector('[aria-label="AI観戦シネマティック画面"]');
  const left = document.querySelector('aside[aria-label^="左サイド"]');
  const right = document.querySelector('aside[aria-label^="右サイド"]');
  const telop = document.querySelector('.v36-telopwrap');
  const span = telop ? telop.querySelector('span') : null;
  const cutinTelop = document.querySelector('.cutin-telop');
  const cutinTitle = document.querySelector('.v43-cutin-title');
  const cutinL = document.querySelector('.cutin-left');
  const cutinR = document.querySelector('.cutin-right');
  const L = R(left), Rt = R(right), T = R(telop), S = R(span);
  return {
    kind: root ? root.getAttribute('data-kind') : null,
    angle: root ? (root.className.match(/v36-ang-\w+/) || [])[0] : null,
    left: L, right: Rt, telop: T, span: S,
    telopVsPanels: ov(T, L) + ov(T, Rt), spanVsPanels: ov(S, L) + ov(S, Rt),
    cutinTelop: R(cutinTelop), cutinTelopVsPanels: ov(R(cutinTelop), L) + ov(R(cutinTelop), Rt),
    cutinTitle: R(cutinTitle), cutinL: R(cutinL), cutinR: R(cutinR),
    docScrollH: document.documentElement.scrollHeight, innerH: window.innerHeight,
    docScrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
    narration: telop ? telop.innerText.slice(0, 60) : null,
  };
});

async function reachBattle(page, budgetMs, fastPoll = false) {
  const t0 = Date.now();
  while (Date.now() - t0 < budgetMs) {
    const m = await measureCine(page);
    if (m.kind === 'battle' && m.telop) return m;
    if (m.kind === 'event') await clickAria(page, '再生');
    await sleep(fastPoll ? 130 : 300);
  }
  return null;
}

// ---------- Phase A: desktop widths, split angle (default) ----------
for (const [W, H] of [[1920, 1080], [1280, 800], [2560, 1440]]) {
  const { page, errs } = await newPage(W, H);
  await startWatch(page, '4倍');
  const m = await reachBattle(page, 300000);
  ok(!!m, `battle beat reached @${W}`, m ? m.narration || '' : 'timeout');
  if (m) {
    await clickAria(page, '一時停止'); await sleep(700);
    const p = await measureCine(page);
    info(`@${W} split`, JSON.stringify({ telop: p.telop, span: p.span, left: p.left, right: p.right }));
    ok(p.telopVsPanels === 0, `telop box vs panels overlap=0 @${W}`, `area=${p.telopVsPanels}`);
    ok(p.spanVsPanels === 0, `telop text vs panels overlap=0 @${W}`, `area=${p.spanVsPanels}`);
    ok(p.docScrollH === p.innerH, `no page scroll @${W}`, `${p.docScrollH}/${p.innerH}`);
    await page.screenshot({ path: `/tmp/v43-fix-${W}-split.png` });
    // text angle: telop must stay in the column too
    await clickAria(page, '観戦アングル 文'); await sleep(600);
    const t = await measureCine(page);
    ok(t.telopVsPanels === 0 && t.spanVsPanels === 0, `text-angle telop vs panels overlap=0 @${W}`, `wrap=${t.telopVsPanels} span=${t.spanVsPanels}`);
    await page.screenshot({ path: `/tmp/v43-fix-${W}-text.png` });
    await clickAria(page, '観戦アングル 分割'); await sleep(400);
  }
  ok(errs.length === 0, `no page errors @${W}`, errs.slice(0, 3).join(' | '));
  await page.close();
}

// ---------- Phase B: mobile 390px — bottom band, no h-overflow ----------
{
  const { page, errs } = await newPage(390, 844);
  await startWatch(page, '4倍');
  const m = await reachBattle(page, 300000);
  ok(!!m, 'battle beat reached @390', m ? m.narration || '' : 'timeout');
  if (m) {
    await clickAria(page, '一時停止'); await sleep(600);
    const p = await measureCine(page);
    info('@390', JSON.stringify({ telop: p.telop, span: p.span }));
    ok(p.telop && p.telop.x <= 2 && p.telop.right >= 388, 'mobile telop is a full-width bottom band', JSON.stringify(p.telop));
    ok(p.telop && p.telop.y > 844 * 0.45, 'mobile telop sits in the lower half', `y=${p.telop && p.telop.y}`);
    ok(p.docScrollW <= p.innerW, 'no horizontal overflow @390', `${p.docScrollW}/${p.innerW}`);
    await page.screenshot({ path: '/tmp/v43-fix-390.png' });
  }
  ok(errs.length === 0, 'no page errors @390', errs.slice(0, 3).join(' | '));
  await page.close();
}

// ---------- Phase C: cut-in geometry @1920 (speed 1x, fast polling) ----------
{
  const { page, errs } = await newPage(1920, 1080);
  await startWatch(page, '1倍');
  let cap = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 420000) {
    const m = await measureCine(page);
    if (m.cutinTelop) { cap = m; break; }
    if (m.kind === 'event') await clickAria(page, '再生');
    await sleep(130);
  }
  ok(!!cap, 'cut-in captured @1920');
  if (cap) {
    info('cutin', JSON.stringify({ telop: cap.cutinTelop, title: cap.cutinTitle, L: cap.cutinL, R: cap.cutinR, left: cap.left, right: cap.right }));
    ok(cap.cutinTelopVsPanels === 0, 'cut-in telop vs panels overlap=0 @1920', `area=${cap.cutinTelopVsPanels}`);
    ok(cap.cutinTitle && cap.left && cap.cutinTitle.x >= cap.left.right - 1 && cap.cutinTitle.right <= cap.right.x + 1, 'cut-in title inside center column @1920', JSON.stringify(cap.cutinTitle));
    await page.screenshot({ path: '/tmp/v43-fix-1920-cutin.png' });
  }
  ok(errs.length === 0, 'no page errors (cut-in run)', errs.slice(0, 3).join(' | '));
  await page.close();
}

// ---------- Phase D: v42 save -> v43 import ----------
{
  const navClick = (page, txt) => page.evaluate((t) => {
    const nav = document.querySelector('nav[aria-label="メインメニュー"]');
    const c = [...(nav ? nav.querySelectorAll('button') : [])].find((e) => (e.innerText || '').trim() === t);
    if (c) { c.click(); return true; } return false;
  }, txt);
  const { page: p42 } = await newPage(1280, 800, html42Path);
  await click(p42, '勢力モード'); await sleep(600);
  await click(p42, '第二次ネオ・ジオン抗争'); await sleep(600);
  await click(p42, 'シミュレーション開始'); await sleep(5500);
  const before = await p42.evaluate(() => { const g = window.__WG; return g ? { y: g.year, m: g.month, p: g.player } : null; });
  await p42.evaluate(() => {
    window.__blobs = [];
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { window.__blobs.push(blob); return orig(blob); };
  });
  await navClick(p42, '世界線'); await sleep(900);
  await click(p42, 'セーブJSONをエクスポート'); await sleep(1200);
  const saveJson = await p42.evaluate(async () => (window.__blobs && window.__blobs[0]) ? await window.__blobs[0].text() : null);
  await p42.close();
  ok(!!saveJson && saveJson.includes('"version":"v42"'), 'v42 save exported', saveJson ? `${saveJson.length} chars` : 'no blob');
  if (saveJson) {
    fs.writeFileSync('/tmp/v43save.json', saveJson);
    const { page, errs } = await newPage(1280, 800);
    await click(page, '勢力モード'); await sleep(600);
    await click(page, 'サイド7襲撃直前'); await sleep(600);
    await click(page, 'シミュレーション開始'); await sleep(5500);
    await navClick(page, '世界線'); await sleep(900);
    const input = await page.$('input[type="file"]');
    ok(!!input, 'import file input present');
    if (input) {
      await input.uploadFile('/tmp/v43save.json');
      await sleep(2500);
      const after = await page.evaluate(() => { const g = window.__WG; return g ? { y: g.year, m: g.month, p: g.player } : null; });
      ok(!!after && before && after.y === before.y && after.m === before.m && after.p === before.p, 'v42 save restored in v43', `before=${JSON.stringify(before)} after=${JSON.stringify(after)}`);
    }
    ok(errs.length === 0, 'no page errors (save import)', errs.slice(0, 3).join(' | '));
    await page.close();
  }
}

// ---------- Phase E: event overlay column @1280 (delegate, like probe-v36c) ----------
{
  const { page, errs } = await newPage(1280, 800);
  await click(page, '勢力モード'); await sleep(600);
  await click(page, 'サイド7襲撃直前'); await sleep(600);
  await click(page, 'シミュレーション開始'); await sleep(5000);
  await click(page, 'AI代行'); await sleep(1200);
  await clickAria(page, '速度 高速スキップ');
  let ev = null;
  for (let i = 0; i < 160 && !ev; i++) {
    ev = await page.evaluate(() => {
      const root = document.querySelector('[aria-label="AI観戦シネマティック画面"]');
      if (!root) return null;
      const col = root.querySelector('.v43-evcol');
      const btns = [...root.querySelectorAll('button[aria-label^="イベント選択"]')];
      if (!col || !btns.length) return null;
      const R = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), right: Math.round(r.right), y: Math.round(r.y), bottom: Math.round(r.bottom) }; };
      const left = document.querySelector('aside[aria-label^="左サイド"]');
      const right = document.querySelector('aside[aria-label^="右サイド"]');
      const dias = [...root.querySelectorAll('.v43-evcol .cine-rise')].map(R);
      const bts = btns.map(R);
      const inter = (a, b) => Math.min(a.right, b.right) - Math.max(a.x, b.x) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 2;
      let overlap = false;
      for (const b of bts) for (const d of dias) if (inter(b, d)) overlap = true;
      return { col: R(col), left: R(left), right: R(right), choices: bts.length, overlap };
    });
    if (!ev) await sleep(700);
  }
  ok(!!ev, 'event choices reached @1280');
  if (ev) {
    info('event col', JSON.stringify(ev));
    ok(ev.col.x >= ev.left.right - 1 && ev.col.right <= ev.right.x + 1, 'event column inside center column @1280', `col=${ev.col.x}..${ev.col.right} panels=${ev.left.right}/${ev.right.x}`);
    ok(!ev.overlap, 'event choices vs dialogue overlap=0 @1280');
    await page.screenshot({ path: '/tmp/v43-fix-1280-event.png' });
  }
  ok(errs.length === 0, 'no page errors (event run)', errs.slice(0, 3).join(' | '));
  await page.close();
}

console.log(fails === 0 ? 'PROBE-V43: PASS' : `PROBE-V43: ${fails} FAILURES`);
await browser.close();
process.exit(fails ? 1 : 0);
