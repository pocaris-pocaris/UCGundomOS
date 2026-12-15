// v26 検証プローブ: 主人公同一性（開始→12か月／弟子継承×2／被害セーブ復旧／監査／UI）
//   node scripts/probe-v26.mjs <htmlPath> <victimSavePath>
import puppeteer from 'puppeteer';
const [,, htmlPath, victimSave] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const engine = await page.evaluate(async () => {
  const out = { checks: [] };
  const ck = (name, cond, detail) => out.checks.push({ name, ok: !!cond, detail: String(detail ?? '') });
  const def = { name: '検証・シン', role: 'MSパイロット', suit: '', stats: [60, 70, 65, 70, 60, 55, 50, 55, 60, 40], ambition: 50 };

  // --- 開始→12か月: 同一性不変 ---
  {
    const g = Ju('side7', 7001, { kind: 'custom', def, factionId: 'fed' });
    const id0 = g.life.pilotId, name0 = en(g).name;
    for (let m = 0; m < 12; m++) rg(g);
    ck('開始→12か月: pilotId不変', g.life.pilotId === id0, `${id0} -> ${g.life.pilotId}`);
    ck('開始→12か月: 名前不変', en(g).name === name0 && name0 === '検証・シン', en(g).name);
    ck('開始: 上司は主人公自身でない', g.life.superiorId !== id0, `sup=${g.life.superiorId}`);
  }

  // --- 弟子継承: 新規カスタム人物が生成され、師本人は無傷 ---
  {
    const g = Ju('side7', 7002, { kind: 'custom', def, factionId: 'fed' });
    g.pilots.bright.alive = true; g.pilots.bright.status = '現役'; g.pilots.bright.faction = 'fed';
    g.life.relations.bright = 100;
    const cands = WA(g);
    const disc = cands.find((c) => c.kind === 'disciple');
    const assume = cands.find((c) => c.kind === 'assume');
    ck('候補: 弟子（新規人物）が並ぶ', !!disc && disc.name !== 'ブライト・ノア', disc?.name);
    ck('候補: 本人継承は別選択肢として分離', !!assume && assume.desc.includes('本人として引き継ぐ'), assume?.desc?.slice(0, 30));
    const brightBefore = JSON.stringify(g.pilots.bright);
    $A(g, disc);
    ck('弟子継承: pilotIdはcustomDefs管理下', !!g.life.customDefs[g.life.pilotId], g.life.pilotId);
    ck('弟子継承: pilotIdは実在IDでない', !at.find((s) => s.id === g.life.pilotId), g.life.pilotId);
    ck('弟子継承: 主人公名は弟子の名前', en(g).name === disc.name, en(g).name);
    ck('弟子継承: 世界のブライト本人は無傷', JSON.stringify(g.pilots.bright) === brightBefore, '');
    // 2代目も弟子継承
    g.life.relations.bright = 100;
    const d2 = WA(g).find((c) => c.kind === 'disciple');
    $A(g, d2);
    ck('2代目弟子継承: pilotIdはcustomDefs管理下', !!g.life.customDefs[g.life.pilotId] && !at.find((s) => s.id === g.life.pilotId), g.life.pilotId);
    ck('2代目弟子継承: 世代=3', g.life.generation === 3, g.life.generation);
  }

  // --- 本人継承（assume）は明示選択時のみ・assumedIdが立つ ---
  {
    const g = Ju('side7', 7003, { kind: 'custom', def, factionId: 'fed' });
    g.pilots.bright.alive = true; g.pilots.bright.status = '現役'; g.pilots.bright.faction = 'fed';
    g.life.relations.bright = 100;
    const assume = WA(g).find((c) => c.kind === 'assume');
    $A(g, assume);
    ck('本人継承: pilotId=bright かつ assumedId記録', g.life.pilotId === 'bright' && g.life.assumedId === 'bright', g.life.pilotId);
    ck('本人継承: 復旧対象に誤判定されない', v26RescueInfo(g) === null, '');
  }

  // --- 被害セーブ復旧 ---
  {
    const g = Ju('side7', 7004, { kind: 'custom', def: { ...def, name: 'シン・アスカ' }, factionId: 'fed' });
    for (let m = 0; m < 6; m++) rg(g);
    g.life.generation = 4; g.life.pilotId = 'revil'; g.life.money = 777;
    const yearBefore = `${g.year}.${g.month}`;
    const info = v26RescueInfo(g);
    ck('被害セーブ: 検出できる', !!info && info.origName === 'シン・アスカ' && info.canonName.includes('レビル'), JSON.stringify(info));
    const note = v26RescueApply(g);
    ck('被害セーブ: 復旧後はcustomDefs管理下', !!g.life.customDefs[g.life.pilotId] && !at.find((s) => s.id === g.life.pilotId), g.life.pilotId);
    ck('被害セーブ: 世界の進行は保持', `${g.year}.${g.month}` === yearBefore, `${yearBefore} -> ${g.year}.${g.month}`);
    ck('被害セーブ: 進行状況（世代・所持金）は保持', g.life.generation === 4 && g.life.money === 777, `gen=${g.life.generation} money=${g.life.money}`);
    ck('被害セーブ: 正直な注記が出る', !!note && note.includes('完全な巻き戻しはできません'), note?.slice(0, 60));
    ck('被害セーブ: 復旧後は再検出されない', v26RescueInfo(g) === null, '');
  }

  // --- 実在キャラ開始のセーブは無変更 ---
  {
    const g = Ju('side7', 7005, { kind: 'canon', pilotId: 'amuro' });
    for (let m = 0; m < 6; m++) rg(g);
    ck('canon開始: 復旧対象でない', v26RescueInfo(g) === null && g.life.pilotId === 'amuro', g.life.pilotId);
  }

  // --- 監査リグレッション ---
  {
    const sum = await a6(2, 240, true, () => {}, () => false);
    out.audit = { counts: sum.counts, lifeRuns: sum.lifeRuns, lifeMonths: sum.lifeMonths };
    const totalV = Object.values(sum.counts ?? {}).reduce((a, b) => a + b, 0);
    ck('監査: 違反0件', totalV === 0, JSON.stringify(sum.counts));
    ck('監査: 主人公同一性違反0件', !(sum.counts ?? {})['hero-identity-consistency'], '');
  }
  return out;
});
console.log(JSON.stringify(engine, null, 1));

// ---------- UI: 被害セーブをインポートして復旧バナーを確認 ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const input = await page.$('input[type="file"]');
if (!input) { console.log('NO FILE INPUT'); await browser.close(); process.exit(1); }
await input.uploadFile(victimSave);
await sleep(5000);
const ui1 = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    hasRescueBanner: text.includes('主人公の同一性に問題が見つかりました'),
    hasRevilHero: text.includes('レビル'),
    hasHonestNote: text.includes('完全な巻き戻しはできません'),
  };
});
console.log('UI victim import:', JSON.stringify(ui1));
const clicked = await page.evaluate(() => {
  const c = [...document.querySelectorAll('button')].find((e) => e.getAttribute('aria-label') === '主人公の同一性を復旧する');
  if (c) { c.scrollIntoView(); c.click(); return true; }
  return false;
});
console.log('rescue click:', clicked);
await sleep(2500);
const ui2 = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    bannerGone: !text.includes('主人公の同一性に問題が見つかりました'),
    hasRepairNote: text.includes('人生レイヤーを作り直しました'),
    hasDiscipleOfShin: text.includes('シン・アスカの弟子'),
  };
});
console.log('UI after rescue:', JSON.stringify(ui2));

// スマホ幅
await page.setViewport({ width: 390, height: 844 });
await sleep(800);
const mobile = await page.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, iw: window.innerWidth }));
console.log('mobile:', JSON.stringify(mobile), 'overflow:', mobile.sw > mobile.iw + 4);
console.log('pageerrors:', JSON.stringify(errors));
await browser.close();
