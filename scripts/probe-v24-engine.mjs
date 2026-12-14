// v24 エンジン検証: AI代行の自律ラン（3方針×130か月）が詰まらないこと、
// 上司性格で司令が変わること、同僚ランキングが更新されることを、実ビルドのグローバル関数で確認する。
//   node scripts/probe-v24-engine.mjs <htmlPath>
import puppeteer from 'puppeteer';
const [,, htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,200)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise(r => setTimeout(r, 2500));

const result = await page.evaluate(() => {
  const out = {};
  // --- 上司性格の判定 ---
  out.traits = {};
  for (const name of ['ブライト・ノア','ギレン・ザビ','ハマーン・カーン','レビル']) {
    const p = at.find(x => x.name === name);
    if (p) out.traits[name] = v24BossTraitOf(p);
  }
  // --- AI代行 自律ラン ---
  out.runs = [];
  const cases = [
    { pilotId: 'amuro', fate: 'rejoin', policy: 'career', seed: 777 },
    { pilotId: 'char', fate: 'captured', policy: 'ace', seed: 31337 },
    { pilotId: null, fate: 'hide', policy: 'free', seed: 4242 },
  ];
  for (const c of cases) {
    let g = c.pilotId
      ? Ju('side7', c.seed, { kind: 'canon', pilotId: c.pilotId })
      : Ju('side7', c.seed, { kind: 'custom', def: { name: '検証・ジロウ', role: 'MSパイロット', suit: '', stats: [60,70,65,70,60,55,50,55,60,40], ambition: 50 }, factionId: 'fed' });
    g.life.aiPolicy = c.policy;
    if (c.pilotId === 'amuro' || c.pilotId === 'char') { g.pendingEvent = 'side7'; if (to(g)?.level === 'decider') _f(g, 'steal'); }
    let softlock = 0, stops = 0, months = 0, lastStatus = '';
    for (let m = 0; m < 130; m++) {
      const s = g.life;
      if (s.status === 'dead' || s.status === 'retired' || s.status === 'ended') { lastStatus = s.status; break; }
      months++;
      if (kA(g) === 0) softlock++;
      if (s.pendingFate) { K0(g, c.fate); stops++; }
      else if (s.pendingReturn) { J0(g, m % 3 === 2 ? 'ronin' : 'rejoin'); stops++; }
      else if (s.pendingPersonal) { ag(g, s.pendingPersonal.choices[0].id); stops++; }
      else {
        const inv = to(g);
        if (inv) {
          const ev = Di.find(x => x.id === inv.eventId);
          if (inv.level === 'decider' && ev) { _f(g, ev.choices[0].id); stops++; }
          else if (inv.level === 'participant') { ed(g, 'duty'); stops++; }
          else xf(g);
        } else {
          v24AiActions(g);
        }
      }
      rg(g);
      lastStatus = g.life.status;
    }
    out.runs.push({
      policy: c.policy, months, softlock, branchStops: stops, status: lastStatus,
      rank: g.life.rank, merit: Math.round(g.life.merit), money: Math.round(g.life.money ?? 0),
      directivesDone: g.life.directivesDone ?? 0, sorties: g.life.sorties ?? 0,
      aiLog: (g.life.aiLog ?? []).length, peerRank: g.life.peerRank ? `${g.life.peerRank.rank}/${g.life.peerRank.total}` : null,
      bossTrait: (() => { const b = v24BossTrait(g); return b ? `${b.name}:${b.label}` : null; })(),
    });
  }
  return out;
});
console.log(JSON.stringify(result, null, 1));
console.log('pageerrors:', errors.length ? errors.slice(0,5) : 'none');
await browser.close();
