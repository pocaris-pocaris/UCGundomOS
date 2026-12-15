// v27 UI編集: バンドル文1472（人生画面）へ
// (1) 「根幹分岐も任せる」トグルの説明を実挙動に合わせ、後継者選択は常に対象外と明記する
// (2) AIパネル説明文に後継者選択のハードストップを追記する
// (3) 後継者選択モーダルに前任の死因・日時・場所を明示する情報ブロックを差し込む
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

// (1) トグルのラベル＋対象外の注記
rep(1472,
  'aiCoreS?"根幹分岐も任せる：ON（運命の選択・後継も自動）":"根幹分岐も任せる：OFF（運命の選択・後継は自分で決める）"})]}),',
  'aiCoreS?"根幹分岐も任せる：ON（運命の選択等を自動）":"根幹分岐も任せる：OFF（運命の選択等は自分で決める）"})]}),' +
  'b("p",{className:"mt-1 text-[11px] leading-4 text-[var(--amber)]",children:"※後継者選択は常に対象外（必ず止まります）"}),',
  'ai-core-toggle-note');

// (2) AIパネル説明文
rep(1472,
  'AI代行は方針に従って自動で行動する。停止条件は下の委任範囲で切り替えられる（初期設定では重大分岐で自動停止し、選択をあなたに返す）。',
  'AI代行は方針に従って自動で行動する。停止条件は下の委任範囲で切り替えられる（初期設定では重大分岐で自動停止し、選択をあなたに返す）。ただし後継者選択だけは委任範囲にかかわらず必ず停止し、AIが自動で選ぶことはない。',
  'ai-panel-desc-successor');

// (3) 後継者モーダル: 死因・日時・場所の明示ブロック（年代記の直前）
const deathInfo =
  '(y&&!g)&&b("div",{role:"alert",className:"mt-3 border border-[var(--red)] bg-[#2a0d0d] px-3 py-2 text-sm leading-6",children:[' +
  'b("p",{children:["日時：",r.deathDate??"不明"]}),' +
  'b("p",{children:["場所：",r.deathPlace??"不明"]}),' +
  'b("p",{children:[r.status==="dead"?"死因：":"理由：",r.deathCause??"不明"]}),' +
  'b("p",{className:"mt-1 font-bold text-[var(--amber)]",children:"AI代行は後継者選択のため停止した。後継者はあなたが選んでください。"})]}),';
rep(1472,
  'b("pre",{className:"mt-3 whitespace-pre-wrap',
  deathInfo + 'b("pre",{className:"mt-3 whitespace-pre-wrap',
  'successor-death-info');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v27 applied');
