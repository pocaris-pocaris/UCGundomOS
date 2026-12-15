// v31 第3段: ポスト経路のHDRクランプ解消（描画レイヤーのみ）
// 診断: v29の自作コンポーザはレンダーターゲットがUnsignedByteのため、シーンのHDR（平行光2.9で
//   輝度~2.9になる雲など）が1.0にクランプされ、階調を失った白が合成ACES+ガンマで持ち上がっていた。
//   直接描画経路（中/低）が正常なのは、マテリアル側でACESがHDRのまま圧縮されるため。
// 修正: RTをHalfFloat（three定数 zh=1016）にしてHDRを保持。あわせてブライトパスの閾値を
//   HDR前提（雲の輝度~2.9未満は拾わず、ビーム/エンジン光など強い発光だけ拾う）へ再設定する。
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
  'v29.rtA=new Lo(4,4,{samples:4});v29.rtB=new Lo(4,4);v29.rtC=new Lo(4,4);',
  'v29.rtA=new Lo(4,4,{samples:4,type:zh});v29.rtB=new Lo(4,4,{type:zh});v29.rtC=new Lo(4,4,{type:zh});',
  'c0-rt-halffloat');
rep(1237, 'smoothstep(0.88,1.35,l)', 'smoothstep(2.0,4.2,l)', 'c0-bloom-threshold-hdr');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31c applied');
