// v45 横断確認: 監査ドライバ群 (nz / rz / oz と v26〜v44 の各検査関数) が使う
// リテラルIDが実データに存在するかを洗い出す回帰スクリプト。
// src/engine/audit.ts の文字列リテラルと pilots.<id> プロパティ参照を抽出し、
//  (1) 実データのID集合（イベント/選択肢/人物/勢力/シナリオ/MS/技術）に存在するか
//  (2) 存在しないものは、監査内部の分類（違反種別・モード名・人生モード列挙値・
//      状態フィールド名・意図的に「不在を検査する」旧ID等）に理由付きで分類できるか
// を照合する。未分類のリテラルが残れば失敗する。
// 使い方: node scripts/audit-id-crosscheck-v45.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const loadGlob = (dir) => fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.json')).sort().flatMap((f) => load(`${dir}/${f}`));

const people = loadGlob('data/people'), ms = loadGlob('data/ms');
const events = ['events-0079-0089', 'events-0090-0109', 'events-0110-plus'].flatMap((n) => load(`data/events/${n}.json`));
const SETS = {
  event: new Set(events.map((e) => e.id)),
  choice: new Set(events.flatMap((e) => e.choices.map((c) => c.id))),
  person: new Set(people.map((p) => p.id)),
  faction: new Set(load('data/factions.json').map((f) => f.id)),
  scenario: new Set(load('data/scenarios.json').map((s) => s.id)),
  ms: new Set(ms.map((m) => m.id)),
  tech: new Set(load('data/techs.json').map((t) => t.id)),
};
const ALL = new Set(Object.values(SETS).flatMap((s) => [...s]));

// 監査内部リテラル（データIDではないもの）の分類と理由
const INTERNAL = {
  // ri() の違反種別は sz() の集計キーでもある（下で ri 実引数と自動照合する）
  kind: ['amuro-survival-range', 'assassination-without-prereq', 'branch-event-none', 'choice-unknown', 'dead-acting', 'dead-dialogue', 'dead-faction-territory', 'dead-leader', 'dead-transfer', 'duplicate-thought', 'duplicate-title', 'entity-resolution', 'era-label', 'event-double', 'event-early', 'event-late', 'event-worldline', 'hero-identity-consistency', 'identity-merge', 'life-confinement-overrun', 'life-softlock', 'ms-early', 'numeric', 'orphan-pilot', 'pending-unknown', 'ple-split', 'resurrection', 'ride-early', 'successor-auto-selected', 'worldline-mismatch'],
  // ri() 第3引数のサブラベル / oz・各検査のラン識別ラベル (az の label)
  label: ['ai-ace-char', 'ai-career-amuro', 'ai-free-custom', 'ai-full-career-amuro', 'ai-full-free-custom', 'ai-log', 'ai-step', 'amuro-steal-captive', 'amuro-steal-escape', 'amuro-steal-hide', 'blocked-msg', 'canon-range', 'char-steal-captive', 'custom-fed', 'death-setup', 'false-positive', 'kamille-side7', 'longest', 'merge', 'rescue', 'resolve', 'split', 'state', 'succession', 'succession2'],
  // 監査モード名 (e6) と ZA のビート種別・委任種別
  mode: ['gq', 'manual', 'oneyear', 'proxy', 'watch', 'battle', 'ending', 'episode', 'era', 'event', 'faction', 'montage', 'ride'],
  // 人生モードの列挙値: 運命 (K0/J0), AI方針, 状態, 候補種別, イベント関与レベル, 行動
  lifeEnum: ['ace', 'active', 'captured', 'career', 'custom', 'dead', 'decider', 'disciple', 'duty', 'ended', 'free', 'hide', 'leader', 'participant', 'rejoin', 'retired', 'ronin'],
  // 状態オブジェクトのフィールド名・型名など、IDでない技術的リテラル
  field: ['any', 'corruption', 'intel', 'order', 'string', 'support'],
  // v40 が「残っていないこと」を検査する旧人物ID（データに不在であることが正）
  gonePerson: ['gerrat_schmeiser', 'quattro', 'weller_colonel'],
};
const internalOf = (v) => Object.entries(INTERNAL).find(([, arr]) => arr.includes(v))?.[0] ?? null;

const src = fs.readFileSync(path.join(root, 'src/engine/audit.ts'), 'utf8');
const sf = ts.createSourceFile('audit.ts', src, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
const lits = new Map(); const riKinds = new Set();
const walk = (n) => {
  if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && /^[a-z][a-z0-9_-]*$/.test(n.text))
    lits.set(n.text, (lits.get(n.text) ?? 0) + 1);
  if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'ri' && n.arguments.length && ts.isStringLiteral(n.arguments[0]))
    riKinds.add(n.arguments[0].text);
  ts.forEachChild(n, walk);
};
walk(sf);
// pilots.<id> プロパティ参照も人物IDとして照合する
for (const m of src.matchAll(/\.pilots\.([a-z][a-z0-9_]*)/g)) lits.set(m[1], (lits.get(m[1]) ?? 0) + 1);

let fails = 0;
const rows = [];
for (const [v, c] of [...lits.entries()].sort()) {
  const hit = Object.entries(SETS).filter(([, s]) => s.has(v)).map(([k]) => k).join('/');
  const internal = internalOf(v);
  if (hit) rows.push(`OK   ${v} x${c} -> data:${hit}`);
  else if (internal === 'gonePerson') {
    const absent = !SETS.person.has(v);
    rows.push(`${absent ? 'OK  ' : 'FAIL'} ${v} x${c} -> 旧ID（不在を検査する対象） data不在=${absent}`);
    if (!absent) fails++;
  } else if (internal) rows.push(`OK   ${v} x${c} -> internal:${internal}`);
  else { rows.push(`FAIL ${v} x${c} -> 未分類（データにも内部分類にも無い）`); fails++; }
}
console.log(rows.join('\n'));
// ri 違反種別の自己整合: 実引数の種別が全て INTERNAL.kind に宣言されていること
for (const k of riKinds) if (!INTERNAL.kind.includes(k)) { console.log(`FAIL ri種別 ${k} が INTERNAL.kind 未宣言`); fails++; }
for (const k of INTERNAL.kind) if (!riKinds.has(k)) { console.log(`FAIL INTERNAL.kind の ${k} は ri で未使用（宣言だけ残っている）`); fails++; }
console.log(`INFO literals=${lits.size} riKinds=${riKinds.size}`);
console.log(fails === 0 ? 'AUDIT-ID-CROSSCHECK: PASS' : `AUDIT-ID-CROSSCHECK: ${fails} FAILURES`);
process.exit(fails ? 1 : 0);
