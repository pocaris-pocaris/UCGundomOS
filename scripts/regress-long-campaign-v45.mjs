// v45 回帰検査: 長期キャンペーン到達（BRUSHUP-v43 第4節の手動確認をスクリプト化）
// UC0153.01開始（victoryシナリオ・連邦・シード79）で月次処理を回し、
// UC0175.12を終えて UC0176.01 に ending「長期キャンペーン到達」が出ることを確認する。
// 使い方: node scripts/regress-long-campaign-v45.mjs [htmlPath]
//   htmlPath 省略時は dist/uc-worldos-v44-2026-12-17.html
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBundle } from './eval-bundle.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = process.argv[2] ?? path.join(root, 'dist/uc-worldos-v44-2026-12-17.html');
const { sandbox: S } = loadBundle(htmlPath);
if (typeof S.Ql !== 'function' || typeof S.Jl !== 'function' || typeof S.zr !== 'function')
  throw new Error('エンジン関数 (Ql/Jl/zr) が見つからない');

const g = S.Ql('victory', 'fed', 79);
if (!(g.year === 153 && g.month === 1)) { console.log(`FAIL 開始年月が UC0153.01 でない: ${g.year}.${g.month}`); process.exit(1); }
console.log(`INFO start ${S.ct(g.year, g.month)} scenario=victory player=${g.player} worldline=${g.worldline} endYear check via Jl`);

let months = 0, endingAt = null;
const guard = 12 * 40; // 最大40年で打ち切り
while (months < guard) {
  // 保留イベントは監査ドライバ nz と同じ流儀で AI 選択 (Ys) により解決する
  for (let p = 0; p < 12 && g.pendingEvent; p++) {
    const d = S.Di.find((x) => x.id === g.pendingEvent);
    if (!d) { console.log(`FAIL 未知の保留イベント: ${g.pendingEvent}`); process.exit(1); }
    const y = (g.year - d.year) * 12 + (g.month - d.month);
    if (p >= 4 && y < 6) break;
    S.zr(g, d.id, S.Ys(g, d).choiceId);
  }
  S.Jl(g, { skipAi: !0 });
  months++;
  if (g.ending) { endingAt = { year: g.year, month: g.month, ending: g.ending }; break; }
  if (g.year > 176 || (g.year === 176 && g.month > 1)) break;
}

let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
ok(!!endingAt, 'ending が発生した', endingAt ? `${endingAt.year}.${endingAt.month}` : `未発生 (${months}か月経過, 現在 ${g.year}.${g.month})`);
if (endingAt) {
  ok(endingAt.ending.includes('長期キャンペーン到達'), 'ending が「長期キャンペーン到達」である', endingAt.ending.slice(0, 80));
  ok(endingAt.year === 176 && endingAt.month === 1, '到達年月が UC0176.01 である', S.ct(endingAt.year, endingAt.month));
}
console.log(`INFO months elapsed=${months}`);
console.log(fails === 0 ? 'REGRESS-LONG-CAMPAIGN: PASS' : `REGRESS-LONG-CAMPAIGN: ${fails} FAILURES`);
process.exit(fails ? 1 : 0);
