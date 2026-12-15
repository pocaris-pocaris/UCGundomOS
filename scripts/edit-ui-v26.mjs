// v26 UI編集: バンドル文1472（人生画面）へ
// (1) 後継者候補の種別ラベル（子／弟子／本人）を出し分ける
// (2) 被害セーブ復旧バナー（検出時のみ表示）と復旧完了ノート表示を差し込む
// 文の総数・順序は変えない（文内置換のみ）。
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const path = 'src/legacy/bundle.js';
const src = readFileSync(path, 'utf8');
const sf = ts.createSourceFile('b.js', src, ts.ScriptTarget.ESNext, true);
if (sf.statements.length !== 1496) throw new Error(`statement count ${sf.statements.length}`);
const texts = sf.statements.map((st) => st.getText());

function rep(idx, oldS, newS, label) {
  const t = texts[idx];
  if (!t.includes(oldS)) throw new Error(`anchor not found [${label}] in stmt ${idx}: ${oldS.slice(0, 80)}`);
  texts[idx] = t.replace(oldS, newS);
}

// (1) 候補ラベル
rep(1472, 'k.kind==="child"?"子":"部下"',
  'k.kind==="child"?"子":k.kind==="disciple"?"弟子":k.kind==="assume"?"本人":"部下"',
  'successor-kind-label');

// (2) 復旧バナー＋復旧ノート（司令達成バナーの直前）
const banner =
  'v26RescueInfo(e)&&b("div",{role:"alert",className:"mb-3 border border-[var(--red)] bg-[#2a0d0d] px-4 py-3",children:[' +
  'b("p",{className:"text-sm font-bold text-[var(--red)]",children:"主人公の同一性に問題が見つかりました"}),' +
  'b("p",{className:"mt-1 text-xs leading-5 text-[var(--dim)]",children:`現在の主人公は実在キャラ「${v26RescueInfo(e).canonName}」になっています（旧仕様の継承で、オリジナル主人公「${v26RescueInfo(e).origName}」が置き換わってしまったセーブです）。世界の進行は保持したまま、主人公を「${v26RescueInfo(e).origName}の弟子」として作り直せます。第1代時点への完全な巻き戻しはできません。`}),' +
  'w("div",{className:"mt-2 flex flex-wrap gap-2",children:[' +
  'b("button",{type:"button","aria-label":"主人公の同一性を復旧する",onClick:()=>t((v)=>v26RescueApply(v)),className:"mono border border-[var(--red)] px-3 py-2 text-xs font-bold text-[var(--red)]",children:"復旧する（弟子として作り直す）"}),' +
  'b("button",{type:"button","aria-label":"復旧を後でにする",onClick:()=>t((v)=>{if(v.life)v.life.rescueDismissed=!0;return""}),className:"mono border border-[var(--border)] px-3 py-2 text-xs text-[var(--dim)]",children:"今はしない"})]})]}),' +
  'r.repairNote&&b("p",{role:"status",className:"mb-3 border border-[var(--amber)] bg-[#241a08] px-3 py-2 text-sm leading-6 text-[var(--amber)]",children:r.repairNote}),';
rep(1472, 'Sn>0&&Je===null&&w("div",{className:"done-banner',
  banner + 'Sn>0&&Je===null&&w("div",{className:"done-banner',
  'rescue-banner');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v26 applied');
