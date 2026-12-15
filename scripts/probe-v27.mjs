// v27 検証プローブ: 後継者選択ハードストップ（完全委任＋根幹分岐委任ONでもAIは後継者を自動選択しない）
//   node scripts/probe-v27.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [, , htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const engine = await page.evaluate(async () => {
  const out = { checks: [] };
  const ck = (name, cond, detail) => out.checks.push({ name, ok: !!cond, detail: String(detail ?? '') });
  const def = { name: '検証・ハヤテ', role: 'MSパイロット', suit: '', stats: [60, 70, 65, 70, 60, 55, 50, 55, 60, 40], ambition: 50 };
  const kill = (g) => {
    g.pilots[g.life.pilotId].alive = false;
    for (let k = 0; k < 8 && g.life.status !== 'dead'; k++) {
      const s = g.life;
      if (s.pendingFate) K0(g, 'rejoin');
      else if (s.pendingReturn) J0(g, 'rejoin');
      else if (s.pendingPersonal) ag(g, s.pendingPersonal.choices[0].id);
      else {
        const c = to(g);
        if (c) {
          if (c.level === 'decider') { const ev = Di.find((d) => d.id === c.eventId); if (ev) _f(g, ev.choices[0].id); else break; }
          else if (c.level === 'participant') ed(g, 'duty');
          else xf(g);
        } else rg(g);
      }
    }
  };

  // --- 1. 完全委任＋根幹分岐委任ONで戦死 → AIは後継者を自動選択せず停止し続ける ---
  {
    const g = Ju('side7', 8001, { kind: 'custom', def, factionId: 'fed' });
    g.life.aiPolicy = 'career'; g.life.aiFull = true; g.life.aiCore = true;
    const pid = g.life.pilotId, gen = g.life.generation;
    kill(g);
    ck('戦死が確定する', g.life.status === 'dead', g.life.status);
    ck('死因・日時が記録される', !!g.life.deathCause && !!g.life.deathDate, `${g.life.deathDate} ${g.life.deathCause}`);
    let allStopped = true, reason = '';
    for (let k = 0; k < 3; k++) { const st = v24AiStep(g); if (!st.stopped) allStopped = false; reason = st.reason; }
    ck('AI代行: 3回連続で停止', allStopped, reason.slice(0, 60));
    ck('停止理由: 後継者選択のため停止＋死因を含む', reason.includes('後継者選択のため停止') && reason.includes('死因'), reason.slice(0, 90));
    ck('解決層: 死去状態を処理しない', v25AiResolvePending(g) === false, '');
    ck('後継者は自動選択されていない', g.life.generation === gen && g.life.pilotId === pid && g.life.status === 'dead',
      `gen=${g.life.generation} pid=${g.life.pilotId} status=${g.life.status}`);
    ck('AI思考ログ: 後継者選択のため停止が記録', (g.life.aiLog ?? []).some((x) => String(x?.text ?? x).includes('後継者選択のため停止')),
      (g.life.aiLog ?? [])[0]?.text?.slice(0, 50));
    // プレイヤーの手動選択は従来どおり可能（回帰）
    g.pilots.bright.alive = true; g.pilots.bright.status = '現役'; g.pilots.bright.faction = 'fed';
    g.life.relations.bright = 100;
    const cand = WA(g).find((c) => c.kind === 'disciple');
    ck('手動: 後継者候補が提示される', !!cand, cand?.name);
    if (cand) { $A(g, cand); ck('手動: 選択で継承できる', g.life.generation === gen + 1 && g.life.status === 'active', `gen=${g.life.generation}`); }
  }

  // --- 2. 引退でもハードストップ（委任ON） ---
  {
    const g = Ju('side7', 8002, { kind: 'custom', def, factionId: 'fed' });
    g.life.aiFull = true; g.life.aiCore = true;
    const pid = g.life.pilotId;
    GA(g);
    ck('引退が確定する', g.life.status === 'retired', g.life.status);
    const st = v24AiStep(g);
    ck('AI代行: 引退でも停止し後継者を選ばない', st.stopped && g.life.pilotId === pid && g.life.status === 'retired', st.reason?.slice(0, 50));
  }

  // --- 3. 委任OFF（従来挙動の回帰）: 戦死で停止 ---
  {
    const g = Ju('side7', 8003, { kind: 'custom', def, factionId: 'fed' });
    kill(g);
    const st = v24AiStep(g);
    ck('委任OFF: 戦死で停止', st.stopped && g.life.status === 'dead', st.reason?.slice(0, 50));
  }

  // --- 4. 監査リグレッション（後継者ハードストップ検査を含む） ---
  {
    const sum = await a6(2, 240, true, () => {}, () => false);
    out.audit = { counts: sum.counts, lifeRuns: sum.lifeRuns, fullRuns: sum.fullRuns };
    const totalV = Object.values(sum.counts ?? {}).reduce((a, b) => a + b, 0);
    ck('監査: 違反0件', totalV === 0, JSON.stringify(sum.counts));
    ck('監査: 後継者自動選択0件', !(sum.counts ?? {})['successor-auto-selected'], '');
    ck('監査: 主人公同一性違反0件', !(sum.counts ?? {})['hero-identity-consistency'], '');
  }
  return out;
});
console.log(JSON.stringify(engine, null, 1));

// ---------- UI ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (re) => page.evaluate((src) => {
  const c = [...document.querySelectorAll('button')].find((e) => new RegExp(src).test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
const clickAria = (label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === lb);
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
}, label);

const title = await page.evaluate(() => document.body.innerText.includes('v27'));
console.log('title v27:', title);
console.log('mode:', await click('人生モード')); await sleep(900);
console.log('custom tab:', await clickAria('オリジナル人物を作成')); await sleep(700);
await page.evaluate(() => { const i = document.querySelector('#custom-name'); if (i) { i.focus(); document.execCommand('selectAll', false, null); document.execCommand('insertText', false, '検証ハナコ'); } });
console.log('start:', await click('人生を開始')); await sleep(4500);
const ui = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    toggleNote: text.includes('※後継者選択は常に対象外（必ず止まります）'),
    toggleLabel: text.includes('根幹分岐も任せる：OFF（運命の選択等は自分で決める）'),
    panelDesc: text.includes('後継者選択だけは委任範囲にかかわらず必ず停止'),
    heroShown: text.includes('検証ハナコ'),
  };
});
console.log('UI:', JSON.stringify(ui));

await page.setViewport({ width: 390, height: 844 });
await sleep(800);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
console.log('pageerrors:', JSON.stringify(errors));
await browser.close();
