// Active regression fingerprint: side7/fed seed42, N months, resolving every
// pending event with its first choice (exercises zr / Vs / U0 paths).
//   node scripts/regress-v40b.mjs <html> [months]
import { loadBundle } from './eval-bundle.mjs';
const [, , html, monthsArg] = process.argv;
const months = Number(monthsArg ?? 240);
const { sandbox: S } = loadBundle(html);
const g = S.Ql('side7', 'fed', 42);
for (let k = 0; k < months; k++) {
  S.Jl(g);
  let guard = 0;
  while (g.pendingEvent && guard++ < 4) {
    const ev = S.Di.find((d) => d.id === g.pendingEvent);
    const ch = ev?.choices?.[0]?.id ?? 'canon';
    try { S.zr(g, g.pendingEvent, ch); } catch { break; }
  }
}
console.log(JSON.stringify({
  fired: [...g.firedEvents].sort(),
  deaths: g.deaths, battles: g.battles,
  amuroTl: (g.pilotTimeline.amuro ?? []).length,
  kamilleTl: (g.pilotTimeline.kamille ?? []).length,
  judauTl: (g.pilotTimeline.judau ?? []).length,
  charTl: (g.pilotTimeline.char ?? []).length,
  year: g.year, month: g.month,
}));
// The bundle registers setInterval timers in the sandbox, so Node's event
// loop never drains and the process would hang forever after printing.
// Exit explicitly (fixed in v42 verification; harness-only, no engine change).
process.exit(0);
