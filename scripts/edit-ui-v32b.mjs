// v32b: テクスチャ差し替えヘルパーの修正。
// 症状: window.__NTx が texture.image を別サイズの画像へ差し替えても、GPU側は旧サイズの
//   ストレージへ texSubImage2D しようとして ANGLE が "Offset overflows texture dimensions"
//   を出し、アップロードが失敗してプロシージャル画像のままになっていた。
// 対策: image 差し替え時に texture.dispose() で GPU テクスチャを破棄し、次回描画で
//   新しい画像サイズのまま再確保・再アップロードさせる。
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const path = 'src/legacy/bundle.js';
const src = readFileSync(path, 'utf8');
const sf = ts.createSourceFile('b.js', src, ts.ScriptTarget.ESNext, true);
if (sf.statements.length !== 1496) throw new Error(`statement count ${sf.statements.length}`);
const texts = sf.statements.map((st) => st.getText());

function rep(idx, oldS, newS, label) {
  const t = texts[idx];
  const n = t.split(oldS).length - 1;
  if (n !== 1) throw new Error(`anchor count ${n} [${label}] in stmt ${idx}: ${oldS.slice(0, 80)}`);
  texts[idx] = t.replace(oldS, newS);
}

rep(1229,
  'im.onload=function(){t.image=im;t.needsUpdate=!0}',
  'im.onload=function(){t.image=im;try{t.dispose()}catch(_){}t.needsUpdate=!0}',
  'ntx-dispose-on-swap');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v32b applied');
