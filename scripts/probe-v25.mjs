// v25 検証プローブ: 完全委任／関係性の妥当性／暗殺フローと前提ゲート／スキルツリー／
// 固有アイテム／異名・タグ／監査リグレッション／UI実画面（委任トグル・特務パネル・用語・スマホ幅）。
//   node scripts/probe-v25.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [,, htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const engine = await page.evaluate(async () => {
  const out = { checks: [] };
  const ck = (name, cond, detail) => out.checks.push({ name, ok: !!cond, detail: String(detail ?? '') });
  const customDef = (stats, extra = {}) => ({ name: '検証・タロウ', role: 'MSパイロット', suit: '', stats, ambition: 50, ...extra });

  // --- 3. 関係性の妥当性 ---
  {
    const g = Ju('side7', 101, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55]), factionId: 'fed' });
    const rel = g.life.relations;
    const leader = Jr(g, 'fed');
    ck('custom: 指導者との関係は弱い(<=15)', rel[leader.id] <= 15, `${leader.name}=${rel[leader.id]}`);
    const vals = Object.values(rel);
    ck('custom: 初期関係は最大3人・全て30未満', vals.length <= 4 && vals.every((v) => v < 30), JSON.stringify(rel));
    const g2 = Ju('side7', 102, { kind: 'canon', pilotId: 'amuro' });
    const leader2 = Jr(g2, 'fed');
    ck('canon: 従来どおり指導者と35', g2.life.relations[leader2.id] === 35, `${leader2.name}=${g2.life.relations[leader2.id]}`);
  }

  // --- 5/7. キーワード能力 ---
  {
    const charTags = v25TagsOf(Ju('side7', 103, { kind: 'canon', pilotId: 'char' }), 'char').map((t) => t.id);
    ck('char: 潜入工作員が付く', charTags.includes('infiltrator'), charTags.join(','));
    const amuroTags = v25TagsOf(Ju('side7', 104, { kind: 'canon', pilotId: 'amuro' }), 'amuro').map((t) => t.id);
    ck('amuro: ニュータイプが付く', amuroTags.includes('newtype'), amuroTags.join(','));
    const g = Ju('side7', 105, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55], { tags: ['infiltrator', 'negotiator'] }), factionId: 'fed' });
    const mine = v25TagsOf(g, g.life.pilotId).map((t) => t.id);
    ck('custom: 選択タグ2つが反映', mine.includes('infiltrator') && mine.includes('negotiator'), mine.join(','));
    ck('異名: 実在キャラの固有異名', v25DisplayAlias(g, 'amuro') === '白い悪魔' && v25DisplayAlias(g, 'bright') === null, '');
  }

  // --- 5. スキルツリーと補正 ---
  {
    const g = Ju('side7', 106, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 80, 55, 55]), factionId: 'fed' });
    g.life.merit = 600;
    const before = v25SkillBonus(g, 'intel');
    const msg = v25UnlockSkill(g, 'i1');
    const after = v25SkillBonus(g, 'intel');
    ck('スキル解放で諜報補正+6', after - before === 6 && g.life.skills.includes('i1'), `${before}->${after} / ${msg}`);
    const blocked = v25UnlockSkill(g, 'i3');
    ck('スキルは順序どおりのみ解放可', !g.life.skills.includes('i3'), blocked);
    const bd = v25BonusBreakdown(g, 'intel');
    ck('補正内訳にスキルが出る', bd.some((b) => b.label.includes('潜入基礎')), JSON.stringify(bd));
  }

  // --- 4. 暗殺：前提不足→実行不可 ---
  {
    let allBlocked = true; let sample = '';
    for (const seed of [201, 202, 203]) {
      const g = Ju('side7', seed, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 30, 55, 55]), factionId: 'fed' });
      const info = v25AssassInfo(g, 'kycilia');
      const r = v25StartPrep(g, 'kycilia');
      if (info.ok || g.life.ops || !r.includes('実行不可')) { allBlocked = false; sample = `${info.ok}/${r}`; }
    }
    ck('暗殺: 前提不足では準備すら始まらない', allBlocked, sample);
  }

  // --- 4. 暗殺：前提充足→準備→実行（成功例をシード探索） ---
  {
    let success = null; let executed = 0;
    for (let seed = 300; seed < 340 && !success; seed++) {
      const g = Ju('side7', seed, { kind: 'custom', def: customDef([60, 60, 60, 60, 60, 60, 60, 90, 60, 40], { tags: ['infiltrator'] }), factionId: 'fed' });
      const info = v25AssassInfo(g, 'kycilia');
      if (!info.ok) continue;
      v25StartPrep(g, 'kycilia');
      if (!g.life.ops) continue;
      JU(g, []); JU(g, []);
      if (g.life.ops?.stage !== 'ready') continue;
      v25ExecuteAssass(g); executed++;
      if (!g.pilots.kycilia.alive) success = { seed, chance: info.chance };
    }
    ck('暗殺: 準備→実行で標的が死亡するケースがある', !!success, JSON.stringify(success) + ` executed=${executed}`);
  }

  // --- 1. 完全委任：個人的な出来事の自動処理 ---
  {
    const g = Ju('side7', 401, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55]), factionId: 'fed' });
    g.life.aiFull = true;
    g.life.pendingPersonal = { id: 'honor', title: '叙勲の誘い', body: '', choices: [{ id: 'accept', label: '受ける' }, { id: 'decline', label: '辞退する' }] };
    const resolved = v25AiResolvePending(g);
    ck('完全委任: 個人的な出来事を自動処理', resolved && !g.life.pendingPersonal, '');
    ck('完全委任: 思考ログに理由が残る', (g.life.aiLog ?? []).some((x) => x.text.includes('完全委任')), (g.life.aiLog ?? []).map((x) => x.text).join(' / ').slice(0, 120));
    const g2 = Ju('side7', 402, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55]), factionId: 'fed' });
    g2.life.pendingPersonal = { id: 'honor', title: '叙勲の誘い', body: '', choices: [{ id: 'accept', label: '受ける' }] };
    ck('完全委任OFF: 従来どおり停止する', v24AiBlocked(g2) !== null && !v25AiResolvePending(g2) && !!g2.life.pendingPersonal, v24AiBlocked(g2) ?? '');
  }

  // --- 1. 完全委任：根幹分岐（運命の選択） ---
  {
    const g = Ju('side7', 403, { kind: 'canon', pilotId: 'amuro' });
    g.pendingEvent = 'side7';
    if (to(g)?.level === 'decider') _f(g, 'steal');
    const hadFate = !!g.life.pendingFate;
    g.life.aiFull = true; g.life.aiCore = true;
    const resolved = hadFate && v25AiResolvePending(g);
    ck('完全委任(根幹ON): 運命の選択を自動処理', resolved && !g.life.pendingFate, `hadFate=${hadFate} status=${g.life.status}`);
    const g2 = Ju('side7', 404, { kind: 'canon', pilotId: 'amuro' });
    g2.pendingEvent = 'side7';
    if (to(g2)?.level === 'decider') _f(g2, 'steal');
    g2.life.aiFull = true; // aiCoreはOFF
    ck('根幹OFF: 運命の選択では停止する', !!g2.life.pendingFate && v24AiBlocked(g2) !== null && !v25AiResolvePending(g2), '');
  }

  // --- 6. 固有アイテム ---
  {
    const g = Ju('side7', 501, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55]), factionId: 'fed' });
    g.life.money = 3000;
    const refused = v25BuyItem(g, 'tem_circuit');
    ck('一点物: 所有者存命中は買えない', !g.life.items.includes('tem_circuit') && refused.includes('私物'), refused);
    g.pilots.tem_ray.alive = false;
    const before = v25SkillBonus(g, 'research');
    const bought = v25BuyItem(g, 'tem_circuit');
    ck('一点物: 所有者死亡後は購入でき効果が効く', g.life.items.includes('tem_circuit') && v25SkillBonus(g, 'research') - before === 6, bought);
  }

  // --- セーブ互換: v25フィールドを欠いた状態でも遅延初期化される ---
  {
    const g = Ju('side7', 601, { kind: 'custom', def: customDef([55, 55, 55, 55, 55, 55, 55, 55, 55, 55]), factionId: 'fed' });
    const plain = JSON.parse(JSON.stringify(g));
    delete plain.life.skills; delete plain.life.items; delete plain.life.ops; delete plain.life.aiFull;
    let okCompat = true;
    try { za(plain); v25Init(plain); v25Xp(plain); v25AssassTargets(plain); } catch (e) { okCompat = false; }
    ck('旧セーブ互換: フィールド欠落でも初期化される', okCompat && Array.isArray(plain.life.skills) && Array.isArray(plain.life.items), '');
  }

  // --- 監査リグレッション（世界監査2ラン＋人生監査フル） ---
  {
    const sum = await a6(2, 240, true, () => {}, () => false);
    out.audit = { counts: sum.counts, lifeRuns: sum.lifeRuns, lifeMonths: sum.lifeMonths, aiRuns: sum.aiRuns, aiMonths: sum.aiMonths, fullRuns: sum.fullRuns, fullMonths: sum.fullMonths };
    const totalV = Object.values(sum.counts ?? {}).reduce((a, b) => a + b, 0);
    ck('監査: 違反0件', totalV === 0, JSON.stringify(sum.counts));
    ck('監査: 完全委任ケースが走った', (sum.fullRuns ?? 0) >= 2 && (sum.fullMonths ?? 0) > 0, `fullRuns=${sum.fullRuns} fullMonths=${sum.fullMonths}`);
    ck('監査: 暗殺前提違反0件', !(sum.counts ?? {})['assassination-without-prereq'], '');
  }
  return out;
});

console.log(JSON.stringify(engine, null, 1));

// ---------- UI実画面 ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (re) => page.evaluate((src) => {
  const rx = new RegExp(src);
  const c = [...document.querySelectorAll('button')].find((e) => rx.test(e.innerText || ''));
  if (c) { c.scrollIntoView(); c.click(); return (c.innerText || '').replace(/\n/g, ' ').slice(0, 40); }
  return null;
}, re);
const clickAria = (label) => page.evaluate((lb) => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === lb);
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
}, label);

console.log('mode:', await click('人生モード')); await sleep(900);
console.log('custom tab:', await clickAria('オリジナル人物を作成')); await sleep(700);
await page.evaluate(() => { const i = document.querySelector('#custom-name'); if (i) { i.focus(); document.execCommand('selectAll', false, null); document.execCommand('insertText', false, '検証ハナコ'); } });
console.log('tag infiltrator:', await clickAria('キーワード能力 潜入工作員'));
console.log('tag negotiator:', await clickAria('キーワード能力 交渉人'));
const startBtns = await page.evaluate(() => [...document.querySelectorAll('button')].map((e) => (e.innerText || '').replace(/\n/g, ' ').slice(0, 40)).filter((t) => t.includes('開始')));
console.log('start buttons:', JSON.stringify(startBtns));
console.log('start:', await click('人生を開始')); await sleep(4500);
const ui = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    hasOpsPanel: text.includes('スキル・所持品・特務'),
    hasAssass: text.includes('特務（潜入・暗殺）'),
    hasPrereq: text.includes('前提：実効諜報'),
    hasFullToggle: text.includes('完全委任：'),
    hasCoreToggle: text.includes('根幹分岐も任せる：'),
    hasTagChip: text.includes('潜入工作員'),
    hasTree: text.includes('潜入基礎'),
    noFeudal: !text.includes('主君') && !text.includes('仕官'),
    hasRoninWord: text.includes('浪人'),
  };
});
console.log('UI:', JSON.stringify(ui));
console.log('full toggle click:', await click('完全委任：')); await sleep(600);
const afterToggle = await page.evaluate(() => document.body.innerText.includes('完全委任：ON'));
console.log('UI full-delegation ON:', afterToggle);

// スマホ幅
await page.setViewport({ width: 390, height: 844 });
await sleep(800);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
console.log('pageerrors:', JSON.stringify(errors));
await browser.close();
