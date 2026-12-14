import puppeteer from 'puppeteer';
const [,, htmlPath] = process.argv;
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message.slice(0,200)));
await page.goto('file://' + htmlPath, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise(r => setTimeout(r, 2500));
const result = await page.evaluate(() => {
  const out = [];
  const cases = [
    { pilotId: 'amuro', fate: 'rejoin', policy: 'career', seed: 777 },
    { pilotId: 'amuro', fate: 'rejoin', policy: 'free', seed: 777 },
    { pilotId: 'amuro', fate: 'rejoin', policy: 'career', seed: 2024 },
    { pilotId: 'kamille', fate: 'rejoin', policy: 'ace', seed: 555 },
    { pilotId: null, fate: 'hide', policy: 'free', seed: 99 },
  ];
  for (const c of cases) {
    let g = c.pilotId
      ? Ju('side7', c.seed, { kind: 'canon', pilotId: c.pilotId })
      : Ju('side7', c.seed, { kind: 'custom', def: { name: '検証・ジロウ', role: 'MSパイロット', suit: '', stats: [60,70,65,70,60,55,50,55,60,40], ambition: 50 }, factionId: 'fed' });
    g.life.aiPolicy = c.policy;
    if (c.pilotId) { g.pendingEvent = 'side7'; if (to(g)?.level === 'decider') _f(g, 'steal'); }
    let softlock = 0, months = 0;
    for (let m = 0; m < 130; m++) {
      const s = g.life;
      if (s.status === 'dead' || s.status === 'retired' || s.status === 'ended') break;
      months++;
      if (kA(g) === 0) softlock++;
      if (s.pendingFate) K0(g, c.fate);
      else if (s.pendingReturn) J0(g, m % 3 === 2 ? 'ronin' : 'rejoin');
      else if (s.pendingPersonal) ag(g, s.pendingPersonal.choices[0].id);
      else {
        const inv = to(g);
        if (inv) { const ev = Di.find(x => x.id === inv.eventId);
          if (inv.level === 'decider' && ev) _f(g, ev.choices[0].id);
          else if (inv.level === 'participant') ed(g, 'duty');
          else xf(g);
        } else v24AiActions(g);
      }
      rg(g);
    }
    out.push({ who: c.pilotId || 'custom', policy: c.policy, seed: c.seed, months, softlock,
      status: g.life.status, deathCause: g.life.deathCause || null, deathDate: g.life.deathDate || null,
      sorties: g.life.sorties ?? 0, kills: ff(g, g.life.pilotId) });
  }
  return out;
});
console.log(JSON.stringify(result, null, 1));
console.log('pageerrors:', errors.length ? errors.slice(0,5) : 'none');
await browser.close();
