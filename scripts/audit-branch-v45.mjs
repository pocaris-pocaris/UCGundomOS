// v45 分岐監査 回帰スクリプト（BRUSHUP-v43 第1節-3）
//  0) 再現: 同梱 v44 HTML の旧 nz では、存在しない選択肢ID "stolen" が無言で正史扱いされ、
//     gq 監査ランが worldline=canon のまま違反0件で合格してしまうことを確認する。
//  1) 修正版 src/engine/audit.ts をトランスパイルして vm 上で nz を差し替え、
//     canon / gq / manual 各モードで違反0件、gq では worldline=gquuuuuux かつ
//     分岐専用イベント (worldline:"gquuuuuux") が1件以上発火することを確認する。
//  2) ネガティブテスト: nz の side7 選択を意図的に "stolen" へ戻した変種では、
//     新検査 choice-unknown が違反を検出して失敗することを確認する。
// 使い方: node scripts/audit-branch-v45.mjs [htmlPath]
//   htmlPath 省略時は dist/uc-worldos-v44-2026-12-17.html（エンジン土台として使用）
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { loadBundle } from './eval-bundle.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = process.argv[2] ?? path.join(root, 'dist/uc-worldos-v44-2026-12-17.html');
const auditTsPath = path.join(root, 'src/engine/audit.ts');
let fails = 0;
const ok = (cond, label, extra = '') => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };
const info = (label, extra = '') => console.log(`INFO ${label}${extra ? ' — ' + extra : ''}`);

// audit.ts をトランスパイルし、文単位で sandbox へ流し込んで監査関数群を差し替える
function applyAuditSource(sandbox, tsSource) {
  const js = ts.transpileModule(tsSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  const sf = ts.createSourceFile('audit.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
  let failed = [];
  for (const st of sf.statements) {
    const text = st.getText(sf);
    try { vm.runInContext(text, sandbox, { timeout: 10000 }); } catch (e) { failed.push(text); }
  }
  for (let round = 0; round < 3 && failed.length; round++) {
    const still = []; let progressed = false;
    for (const text of failed) { try { vm.runInContext(text, sandbox, { timeout: 10000 }); progressed = true; } catch { still.push(text); } }
    failed = still; if (!progressed) break;
  }
  if (failed.length) throw new Error(`audit.ts の文を ${failed.length} 件評価できなかった`);
}

function runNz(S, seed, mode, months = 240) {
  S.iz(months);
  const gen = S.nz(seed, mode);
  let step = gen.next(); while (!step.done) step = gen.next();
  const counts = {}; if (S.id) for (const [k, v] of S.id) counts[k] = v;
  return { ret: step.value, counts, total: Object.values(counts).reduce((a, b) => a + b, 0), examples: [...S.sg] };
}

// ---------- Phase 0: 旧バンドルでの再現 ----------
{
  const { sandbox: S } = loadBundle(htmlPath);
  const g1 = S.Ql('side7', 'fed', 7); g1.pendingEvent = 'side7';
  S.zr(g1, 'side7', 'stolen');
  info('repro zr("stolen")', `worldline=${g1.worldline} amuro.status=${g1.pilots.amuro?.status}（正史分岐として処理される）`);
  ok(g1.worldline === 'canon', '再現: zr に存在しないID "stolen" を渡すと無言で正史分岐になる');
  const g2 = S.Ql('side7', 'fed', 7); g2.pendingEvent = 'side7';
  S.zr(g2, 'side7', 'steal');
  ok(g2.worldline === 'gquuuuuux', '対照: zr("steal") では worldline が gquuuuuux になる', `worldline=${g2.worldline}`);
  const r = runNz(S, 7, 'gq');
  info('repro old nz gq', `ret=${JSON.stringify(r.ret)} violations=${r.total}`);
  ok(r.ret.worldline === 'canon' && r.total === 0, '再現: 旧 nz の gq ランは正史を走ったまま違反0件で合格していた');
}

// ---------- Phase 1: 修正版 audit.ts で各モード違反0件 ----------
{
  const { sandbox: S } = loadBundle(htmlPath);
  applyAuditSource(S, fs.readFileSync(auditTsPath, 'utf8'));
  for (const mode of ['canon', 'gq', 'manual']) {
    const r = runNz(S, 7, mode);
    info(`fixed nz ${mode}`, `ret=${JSON.stringify(r.ret)} violations=${JSON.stringify(r.counts)}`);
    ok(r.total === 0, `修正版 nz: ${mode} モード違反0件`, r.examples.map((x) => `${x.kind}:${x.detail}`).join(' | '));
    if (mode === 'gq') {
      ok(r.ret.worldline === 'gquuuuuux', '修正版 nz: gq ランの worldline が gquuuuuux', `worldline=${r.ret.worldline}`);
      ok(r.ret.gqFired >= 1, '修正版 nz: gq ランで分岐専用イベントが発火した', `gqFired=${r.ret.gqFired} [${(r.ret.gqEvents ?? []).join(',')}]`);
    }
    if (mode === 'canon') ok(r.ret.worldline === 'canon', '修正版 nz: canon ランの worldline は canon のまま', `worldline=${r.ret.worldline}`);
  }
}

// ---------- Phase 2: ネガティブテスト（"stolen" 変種は新検査が検出して失敗する） ----------
{
  const src = fs.readFileSync(auditTsPath, 'utf8');
  const GOOD = 'g=t==="gq"?"steal":t==="manual"?u()<0.5?"canon":"steal":"canon"';
  if (!src.includes(GOOD)) { console.log('FAIL ネガティブテスト前提: nz の side7 選択式が想定形でない'); fails++; }
  else {
    const variant = src.replace(GOOD, 'g=t==="gq"?"stolen":t==="manual"?u()<0.5?"canon":"stolen":"canon"');
    const { sandbox: S } = loadBundle(htmlPath);
    applyAuditSource(S, variant);
    const r = runNz(S, 7, 'gq');
    info('negative nz gq (stolen variant)', `violations=${JSON.stringify(r.counts)}`);
    ok((r.counts['choice-unknown'] ?? 0) >= 1, 'ネガティブ: "stolen" 変種で choice-unknown が検出される');
    ok((r.counts['branch-event-none'] ?? 0) >= 1, 'ネガティブ: "stolen" 変種で branch-event-none が検出される');
    ok(r.total > 0, 'ネガティブ: "stolen" 変種の監査ランは失敗する（違反>0）');
  }
}

// ---------- Phase 2b: worldline-mismatch のネガティブ（steal後に世界線が戻る回帰を模す） ----------
{
  const { sandbox: S } = loadBundle(htmlPath);
  applyAuditSource(S, fs.readFileSync(auditTsPath, 'utf8'));
  const origZr = S.zr;
  S.zr = function (g, id, choice) { const r = origZr(g, id, choice); if (id === 'side7' && choice === 'steal') g.worldline = 'canon'; return r; };
  const r = runNz(S, 7, 'gq');
  info('negative worldline-reset', `violations=${JSON.stringify(r.counts)}`);
  ok((r.counts['worldline-mismatch'] ?? 0) >= 1, 'ネガティブ: steal後に worldline が gquuuuuux でなければ worldline-mismatch が検出される');
}

console.log(fails === 0 ? 'AUDIT-BRANCH-V45: PASS' : `AUDIT-BRANCH-V45: ${fails} FAILURES`);
process.exit(fails ? 1 : 0);
