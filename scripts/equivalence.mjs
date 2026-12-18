// 等価性検証: 旧ビルド(v22)と新ビルド(v23)を比較する。
//  1) データグローバル全量の正規化ディープ比較
//  2) 監査ドライバ nz による決定性シミュレーション: 全月の状態ハッシュ列を比較
// 使い方: node scripts/equivalence.mjs <oldHtml> <newHtml>
import fs from 'fs';
import { loadBundle } from './eval-bundle.mjs';
import { runSim, stableStringify, sha } from './sim-hash.mjs';

const [oldHtml, newHtml] = process.argv.slice(2);
if (!oldHtml || !newHtml) {
  console.error('使い方: node scripts/equivalence.mjs <oldHtml> <newHtml>');
  console.error('例: npm run equivalence -- dist/uc-worldos-v43-2026-12-16.html dist/uc-worldos-v44-2026-12-17.html');
  process.exit(2);
}
const norm = (v) => {
  if (v === undefined) return undefined;
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(norm);
  const o = {};
  for (const k of Object.keys(v).sort()) { const nv = norm(v[k]); if (nv !== undefined) o[k] = nv; }
  return o;
};
const dataHash = (html) => {
  const { sandbox: S } = loadBundle(html);
  const names = ['at', 'Ki', 'Ho', 'Jn', 'Di', '_r', 'Vo', 'Ui', 'C4', 'cf', 'w1', 'Uu', 'zu', 'Ou', 'Fu', 'H0', 'I4'];
  const out = {};
  for (const n of names) out[n] = sha(stableStringify(norm(S[n])));
  return out;
};
console.log('== data globals ==');
const dOld = dataHash(oldHtml), dNew = dataHash(newHtml);
let dataOk = true;
for (const k of Object.keys(dOld)) {
  const ok = dOld[k] === dNew[k];
  if (!ok) dataOk = false;
  console.log(`${ok ? 'OK ' : 'MISMATCH'} ${k}: ${dOld[k]} vs ${dNew[k]}`);
}
console.log('== simulations (nz driver, 240 months) ==');
const CASES = [[79, 'canon'], [42, 'manual'], [7, 'gq'], [123, 'canon']];
let simOk = true;
for (const [seed, mode] of CASES) {
  const a = runSim(oldHtml, seed, mode, 240);
  const b = runSim(newHtml, seed, mode, 240);
  let firstDiv = -1;
  for (let i = 0; i < Math.max(a.monthHashes.length, b.monthHashes.length); i++) {
    if (a.monthHashes[i] !== b.monthHashes[i]) { firstDiv = i; break; }
  }
  const ok = firstDiv === -1 && a.totalViolations === b.totalViolations && JSON.stringify(a.ret) === JSON.stringify(b.ret);
  if (!ok) simOk = false;
  console.log(`${ok ? 'OK ' : 'MISMATCH'} seed=${seed} mode=${mode}: final=${a.finalHash} vs ${b.finalHash}, violations=${a.totalViolations}/${b.totalViolations}, ret=${JSON.stringify(a.ret)} vs ${JSON.stringify(b.ret)}${firstDiv >= 0 ? `, FIRST DIVERGENCE at month ${firstDiv + 1}` : ''}`);
}
console.log(dataOk && simOk ? 'EQUIVALENCE: PASS' : 'EQUIVALENCE: FAIL');
process.exit(dataOk && simOk ? 0 : 1);
