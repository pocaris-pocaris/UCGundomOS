// 決定性シミュレーションハッシュ: 監査ドライバ nz を vm 上で直接回し、
// Jl（月進行）呼び出しごとのゲーム状態ハッシュと監査違反カウントを記録する。
// 使い方: node scripts/sim-hash.mjs <htmlPath> <seed> <mode> [months]
//   mode: canon | manual | gq   （nz の第2引数）
import fs from 'fs';
import crypto from 'crypto';
import { loadBundle } from './eval-bundle.mjs';

const [htmlPath, seedS, mode, monthsS] = process.argv.slice(2);
const seed = Number(seedS || 79);
const months = Number(monthsS || 240);

export function stableStringify(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'undefined';
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  const keys = Object.keys(v).sort();
  return '{' + keys.map(k => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}
export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

export function runSim(htmlPath, seed, mode, months) {
  const { sandbox } = loadBundle(htmlPath);
  const S = sandbox;
  if (typeof S.nz !== 'function') throw new Error('nz (監査ドライバ) が見つからない');
  // t6（監査の月数）を上書き
  try { S.t6 = months; } catch {}
  // Jl ラッパで月次状態ハッシュを捕捉
  const origJl = S.Jl;
  const monthHashes = [];
  let lastGame = null;
  S.Jl = function (g, o) {
    const r = origJl(g, o);
    lastGame = g;
    monthHashes.push(sha(stableStringify(g)));
    return r;
  };
  // 監査カウンタ初期化
  if (S.id && S.id.clear) S.id.clear();
  if (Array.isArray(S.sg)) S.sg.length = 0;
  const gen = S.nz(seed, mode);
  let step = gen.next();
  while (!step.done) step = gen.next();
  const ret = step.value;
  const counts = {};
  if (S.id) for (const [k, v] of S.id) counts[k] = v;
  return {
    seed, mode, months,
    ret,
    counts,
    totalViolations: Object.values(counts).reduce((a, b) => a + b, 0),
    monthHashes,
    finalHash: monthHashes[monthHashes.length - 1] ?? null,
    stateHash: lastGame ? sha(stableStringify(lastGame)) : null,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = runSim(htmlPath, seed, mode, months);
  console.log(JSON.stringify({ ...r, monthHashes: undefined, monthsRecorded: r.monthHashes.length, firstHash: r.monthHashes[0], midHash: r.monthHashes[Math.floor(r.monthHashes.length / 2)] }, null, 1));
}

// v42: bundle timers keep the event loop alive; exit explicitly when run
// as a CLI only — this file is also imported as a library (equivalence.mjs),
// where an unconditional exit would silently abort the importer.
if (import.meta.url === `file://${process.argv[1]}`) process.exit(0);
