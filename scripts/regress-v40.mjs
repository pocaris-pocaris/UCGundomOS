// One-build regression fingerprint: side7/fed seed42, N months.
//   node scripts/regress-v40.mjs <html> [months]
import { loadBundle } from './eval-bundle.mjs';
const [, , html, monthsArg] = process.argv;
const months = Number(monthsArg ?? 240);
const { sandbox: S } = loadBundle(html);
const g = S.Ql('side7', 'fed', 42);
for (let k = 0; k < months; k++) S.Jl(g);
console.log(JSON.stringify({
  fired: [...g.firedEvents].sort(),
  deaths: g.deaths, battles: g.battles,
  amuroTl: (g.pilotTimeline.amuro ?? []).length,
  kamilleTl: (g.pilotTimeline.kamille ?? []).length,
  judauTl: (g.pilotTimeline.judau ?? []).length,
  year: g.year, month: g.month,
}));

// v42: bundle timers keep the event loop alive; exit explicitly (harness-only).
process.exit(0);
