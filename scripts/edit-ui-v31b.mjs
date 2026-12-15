// v31 第2段: ポスト経路（最高/高）の残りの白さを詰める（描画レイヤーのみ）
// - 文1237: 地球マテリアルに青寄りのティント（color 0xa8c4e0）を掛け、海の青を深くする（全画質に効く）
// - 文1237: 雲マテリアル opacity 0.88→0.80
// - 文1237: ブルーム閾値 (0.85,1.30)→(0.88,1.35)、加算 0.55→0.45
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
  'new Ei({map:JD(),roughness:0.62,metalness:0.08})',
  'new Ei({map:JD(),color:11061984,roughness:0.62,metalness:0.08})',
  'c0-earth-tint');
rep(1237, 'opacity:0.88,depthWrite:!1,roughness:1', 'opacity:0.8,depthWrite:!1,roughness:1', 'c0-cloud-opacity-2');
rep(1237, 'smoothstep(0.85,1.30,l)', 'smoothstep(0.88,1.35,l)', 'c0-bloom-threshold-2');
rep(1237, 'rgb*0.55;c=aces(c*1.0)', 'rgb*0.45;c=aces(c*1.0)', 'c0-bloom-gain-2');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31b applied');
