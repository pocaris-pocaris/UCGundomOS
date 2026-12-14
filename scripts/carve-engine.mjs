// ステージ2: バンドルのエンジン文を src/engine/*.ts へ切り出す（文面は無改変で移送）。
// 同時に src/engine/globals.d.ts（エンジン外で定義される共有グローバルの宣言）を生成する。
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

const root = new URL('..', import.meta.url).pathname;
const js = fs.readFileSync(path.join(root, 'src/legacy/bundle.js'), 'utf8');
const sf = ts.createSourceFile('bundle.js', js, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'scripts/manifest.json'), 'utf8'));

const engineStmts = new Map(); // stmtIdx -> module
for (const [mod, idxs] of Object.entries(manifest.engine)) for (const i of idxs) engineStmts.set(i, mod);
const dataSet = new Set(manifest.data);
const classified = new Set([...dataSet, ...engineStmts.keys()]);
const ui = [];
sf.statements.forEach((st, i) => { if (i > manifest.frameworkEnd && !classified.has(i)) ui.push(i); });
console.log('ui (complement):', ui.join(','));

const HEADERS = {
  core: 'エンジン中核: 乱数・日付・状態正規化・ゲーム生成(Ql)・月進行(Jl)・世界線/時代ヘルパー',
  factions: '勢力ロジック: 勢力生成・継承・AIターン(qu)・外交/内政ヘルパー',
  battle: '戦闘解決: 拠点攻撃の勝敗・損害計算 (Ws/Kl)',
  pilots: '人物ロジック: 搭乗履歴・人物年表・状態遷移・戦死/行方不明ガード',
  events: 'イベント: 発火判定(M1)・解決(zr)・AI選択(Ys)・台詞/年代記ヘルパー',
  works: '作品索引ロジック: 対応の深さ・資料ステータス・世界線ツリー経路（純関数）',
  life: '人生モード: 行動・上司/司令・昇進・所持金/評価・捕虜/行方不明フェイルセーフ・後継',
  audit: '監査エンジン: 矛盾監査ドライバ(nz)・違反記録(ri)・ソフトロック検査(rz/sz/a6)・観戦ビート生成(ZA)',
};
const byMod = new Map();
for (const [i, mod] of engineStmts) {
  if (!byMod.has(mod)) byMod.set(mod, []);
  byMod.get(mod).push(i);
}
const engineDefined = new Set();
for (const [mod, idxs] of byMod) {
  idxs.sort((a, b) => a - b);
  const parts = idxs.map(i => {
    const st = sf.statements[i];
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) engineDefined.add(d.name.text);
    if (ts.isFunctionDeclaration(st) && st.name) engineDefined.add(st.name.text);
    if (ts.isClassDeclaration(st) && st.name) engineDefined.add(st.name.text);
    return `// --- bundle stmt #${i} ---\n${st.getText(sf)}`;
  });
  let body = parts.join('\n\n');
  // 署名パッチ（型注釈の付与など、挙動を変えない書き換え）を適用
  const patches = JSON.parse(fs.readFileSync(path.join(root, 'scripts/signature-patches.json'), 'utf8'));
  for (const p of patches.filter(p => p.module === mod)) {
    const count = body.split(p.find).length - 1;
    if (count !== 1) throw new Error(`signature patch not unique/found in ${mod}: ${p.find} (count=${count})`);
    body = body.replace(p.find, p.replace);
  }
  const out = `// ${HEADERS[mod]}\n// 元バンドル (src/legacy/bundle.js) のトップレベル文を文単位で移送したもの。\n// 文面は等価性維持のため無改変。型は globals.d.ts と src/types.ts が担う。\n// このファイルはスクリプト形式（import/exportなし）で、ビルド時に他モジュールと\n// 同一スコープへ連結される。\n\n${body}\n`;
  fs.writeFileSync(path.join(root, `src/engine/${mod}.ts`), out);
  console.log(`src/engine/${mod}.ts`, idxs.length, 'stmts,', out.length, 'chars');
}

// globals.d.ts: エンジン外（framework/data/ui）で定義されるトップレベル名の宣言
const loc = {};
sf.statements.forEach((st, i) => {
  const reg = (name, kind) => { (loc[name] ??= []).push({ stmt: i, kind }); };
  if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) reg(d.name.text, 'var');
  if (ts.isFunctionDeclaration(st) && st.name) reg(st.name.text, 'function');
  if (ts.isClassDeclaration(st) && st.name) reg(st.name.text, 'class');
});
const TYPED = {
  at: 'Person[]', Ki: 'MobileSuit[]', Ho: 'Faction[]', Jn: 'Base[]', Di: 'GameEvent[]',
  _r: 'Tech[]', Vo: 'Scenario[]', Ui: 'WorkIndexEntry[]', C4: 'WorkDetail[]', cf: 'any[]',
};
const decls = [];
for (const [name, entries] of Object.entries(loc)) {
  if (engineDefined.has(name)) continue;
  const kind = entries[0].kind;
  if (TYPED[name]) decls.push(`declare var ${name}: ${TYPED[name]};`);
  else if (kind === 'function') decls.push(`declare function ${name}(...args: any[]): any;`);
  else if (kind === 'class') decls.push(`declare class ${name} { constructor(...args: any[]); [key: string]: any }`);
  else decls.push(`declare var ${name}: any;`);
}
const dts = `// エンジン外（framework / data / ui 層）で定義され、エンジンとスコープを共有する\n// グローバルの宣言。carve-engine.mjs がバンドルのトップレベル名から自動生成する。\n// 主要データは src/types.ts の型で宣言し、それ以外は段階移行のため any とする。\nimport type { Person, MobileSuit, Faction, Base, GameEvent, Tech, Scenario, WorkIndexEntry, WorkDetail } from "../types";\n\ndeclare global {\n${decls.sort().map(d => '  ' + d).join('\n')}\n  type Person = import("../types").Person;\n  type MobileSuit = import("../types").MobileSuit;\n  type Faction = import("../types").Faction;\n  type Base = import("../types").Base;\n  type GameEvent = import("../types").GameEvent;\n  type Tech = import("../types").Tech;\n  type Scenario = import("../types").Scenario;\n  type WorkIndexEntry = import("../types").WorkIndexEntry;\n  type WorkDetail = import("../types").WorkDetail;\n  type SaveState = import("../types").SaveState;\n  type SaveFile = import("../types").SaveFile;\n  type PilotState = import("../types").PilotState;\n  type FactionState = import("../types").FactionState;\n  type TerritoryState = import("../types").TerritoryState;\n}\n\nexport {};\n`;
fs.writeFileSync(path.join(root, 'src/engine/globals.d.ts'), dts);
console.log('globals.d.ts:', decls.length, 'declarations');
