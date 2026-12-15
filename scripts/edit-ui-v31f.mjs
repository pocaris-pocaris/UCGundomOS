// v31 第6段: 雲レイヤーの実効不透明度をさらに下げる（描画レイヤーのみ）
// 診断: 線形空間で合成される透明層（特に雲）のエネルギーが一括ACESで持ち上がるのが白さの本丸。
//   雲マテリアル opacity を 0.80→0.62 とし、直接経路でも雲が地表を覆い隠さない濃度に統一する。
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

rep(1237, 'opacity:0.8,depthWrite:!1,roughness:1', 'opacity:0.62,depthWrite:!1,roughness:1', 'c0-cloud-opacity-3');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31f applied');
