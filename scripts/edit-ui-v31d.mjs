// v31 第4段: ブルームの合成方式を変更（描画レイヤーのみ）
// 診断: HDR保持だけでは雲（輝度~3）がブライトパスに残り、ブラーを介して盤面全体へ乳白色の
//   ベールとして広がる。ブルームを「トーンマップ前のHDR加算」から「ACESで圧縮してから加算」
//   に変え、加算量の上限を抑える（発光物のグローは残し、地表への回り込みを断つ）。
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

rep(1237,
  'c+=texture2D(tBl,vUv).rgb*0.45;c=aces(c*1.0)',
  'c=aces(c)+aces(texture2D(tBl,vUv).rgb)*0.35',
  'c0-bloom-compose-ldr');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31d applied');
