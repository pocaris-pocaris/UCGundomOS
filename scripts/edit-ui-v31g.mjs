// v31 第7段（本命）: 雲マテリアルに色ティントを掛け、強い平行光での白飽和を断つ（描画レイヤーのみ）
// 切り分け結果: 大気リム除去では改善せず、雲レイヤー除去で地表が完全に回復した。
//   雲は MeshStandardMaterial で RGB=白のテクスチャが平行光2.9に照らされ、線形空間では
//   約2.9の色が alpha 合成されるため、ポスト経路（一括ACES）で白く飛ぶ。直接経路は
//   マテリアル毎にACES圧縮されてから合成されるため目立たなかった。
// 修正: 雲マテリアルの color に 0x8a8a8a（線形で約0.25）を掛け、昼側の雲の線形輝度を
//   約0.7に抑える。昼夜の陰影はライティング由来のまま残る。opacity は 0.62→0.85 に戻す。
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
  'map:tU(),transparent:!0,opacity:0.62,depthWrite:!1,roughness:1',
  'map:tU(),color:9079434,transparent:!0,opacity:0.85,depthWrite:!1,roughness:1',
  'c0-cloud-tint');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31g applied');
