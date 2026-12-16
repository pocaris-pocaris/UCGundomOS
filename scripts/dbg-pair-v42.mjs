// debug pair promotion for hathaway scenario
import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';
const [, , htmlPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
const out = inCtx(`(() => {
  const g = Ql('hathaway', 'fed', 42);
  const casts = V39CAST.filter((wk) => wk.cast.includes('kenneth') || wk.cast.includes('gigi') || wk.protag === 'hathaway');
  const fA = V39Base(g, 'fed'), fB = V39Base(g, 'mafty');
  const sA = fA.slice(0, 6), sB = fB.slice(0, 6);
  const iA = new Set(sA.map((p) => p.id)), iB = new Set(sB.map((p) => p.id));
  const pA = new Set(), pB = new Set();
  for (const wk of V39CAST) {
    const hasA = wk.cast.some((id) => iA.has(id)), hasB = wk.cast.some((id) => iB.has(id));
    if (iA.has(wk.protag)) wk.cast.forEach((id) => { if (id !== wk.protag && !iB.has(id) && fB.some((p) => p.id === id)) pB.add(id); });
    if (iB.has(wk.protag)) wk.cast.forEach((id) => { if (id !== wk.protag && !iA.has(id) && fB.some((p) => p.id === id)) pA.add(id); });
    if (hasA && !iB.has(wk.protag) && fB.some((p) => p.id === wk.protag)) pB.add(wk.protag);
    if (hasB && !iA.has(wk.protag) && fA.some((p) => p.id === wk.protag)) pA.add(wk.protag);
  }
  return { casts, sA: sA.map(p=>p.id), sB: sB.map(p=>p.id), pA: [...pA], pB: [...pB],
           pairFed: V39Pair(g, 'fed', 'mafty', 6).map((p) => p.id) };
})()`);
console.log(JSON.stringify(out, null, 1));
process.exit(0);
