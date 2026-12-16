// v42 item4: UC0105 (hathaway) panel candidate ranking for kenneth / gigi.
//   node scripts/check-0105-v42.mjs <html>
import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';
const [, , htmlPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
const out = inCtx(`(() => {
  const g = Ql('hathaway', 'fed', 42);
  const res = {};
  for (const f of ['fed', 'mafty', 'anaheim', 'neutral']) {
    const base = V39Base(g, f);
    res[f] = base.map((p, i) => ({ rank: i + 1, id: p.id, name: p.name, tier: V39Tier(p), imp: ba[p.id] ?? 50, isPilot: V39IsPilot(p) }));
  }
  const pairFed = V39Pair(g, 'fed', 'mafty', 6).map((p) => p.id);
  const pairMafty = V39Pair(g, 'mafty', 'fed', 6).map((p) => p.id);
  return { res, pairFed, pairMafty,
    pt: { kenneth: V39PT['kenneth'] ?? null, gigi: V39PT['gigi'] ?? null, hathaway: V39PT['hathaway'] ?? null },
    imp: { kenneth: ba['kenneth'] ?? null, gigi: ba['gigi'] ?? null } };
})()`);
console.log(JSON.stringify(out, null, 1));
process.exit(0);
