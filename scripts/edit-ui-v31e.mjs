// v31 第5段: 合成段で露出と彩度を直接経路の見え方に寄せる（描画レイヤーのみ）
// 診断: 生RT（線形HDR）は正常に暗い。白さの正体は「雲・大気・グロー等の透明レイヤーが
//   線形空間で合成されてから一括ACESされる」ことで、直接描画（マテリアル毎にトーンマップ→
//   表示空間で合成）より透明層の持ち上げがはるかに大きくなる、HDR合成の性質だった。
// 修正: 合成段の露出を 0.82 に下げ、ガンマ後に彩度を +12% 強調して直接経路の見え方へ寄せる。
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
  'c=aces(c)+aces(texture2D(tBl,vUv).rgb)*0.35;c=pow(c,vec3(0.4545));',
  'c=aces(c*0.82)+aces(texture2D(tBl,vUv).rgb)*0.3;c=pow(c,vec3(0.4545));c=mix(vec3(dot(c,vec3(0.299,0.587,0.114))),c,1.12);',
  'c0-composite-exposure-sat');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31e applied');
