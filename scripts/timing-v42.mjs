// Instrumented timing for regress-v40b path: load time + per-chunk sim time.
import { loadBundle } from './eval-bundle.mjs';
const [, , html, monthsArg] = process.argv;
const months = Number(monthsArg ?? 60);
const t0 = Date.now();
const { sandbox: S } = loadBundle(html);
console.log(`LOAD_MS=${Date.now() - t0}`);
const g = S.Ql('side7', 'fed', 42);
let chunkStart = Date.now();
for (let k = 0; k < months; k++) {
  S.Jl(g);
  let guard = 0;
  while (g.pendingEvent && guard++ < 4) {
    const ev = S.Di.find((d) => d.id === g.pendingEvent);
    const ch = ev?.choices?.[0]?.id ?? 'canon';
    try { S.zr(g, g.pendingEvent, ch); } catch { break; }
  }
  if ((k + 1) % 10 === 0) {
    console.log(`MONTH ${k + 1} CUM_MS=${Date.now() - t0} CHUNK_MS=${Date.now() - chunkStart} fired=${g.firedEvents.size} pending=${g.pendingEvent ?? '-'}`);
    chunkStart = Date.now();
  }
}
console.log(JSON.stringify({
  fired: [...g.firedEvents].sort(),
  deaths: g.deaths, battles: g.battles,
  year: g.year, month: g.month, totalMs: Date.now() - t0,
}));
