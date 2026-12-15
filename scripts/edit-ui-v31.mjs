// v31 UI/描画編集: 3D作戦盤「地球が白すぎる」の修正（描画レイヤーのみ。エンジン・セーブ・監査には触らない）
// 診断（v30実機プローブ・画質別測定）:
//   - ポストON（最高/高）: 白ピクセル率9.5%・彩度0.415 / ポストOFF（中）: 白3.1%・彩度0.515
//     → v29ポスト（ブルーム閾値0.68-1.05＋合成露出1.12）が白飛ばしを増幅していた。
//   - ポストOFFでも地表は白っぽい → 雲テクスチャ（540吹き出し・alpha最大0.46の重なり）と
//     JDへの焼き込み白靄（130楕円・alpha最大0.21）、大気リム加算（rim*1.85, alpha0.9）が土台の原因。
// 修正:
//   - 文1229 (JD 地球テクスチャ): 海を濃い青へ、大陸色を濃く、焼き込み白靄を130→40個・alpha低下
//   - 文1232 (tU 雲テクスチャ): 吹き出し540→300・alpha最大0.46→0.30、渦のalpha低下
//   - 文1237 (C0 作戦盤): 雲マテリアル opacity 0.88 / レンダラー露出 1.12→1.0 /
//     大気リム 1.85→1.15・alpha 0.9→0.55 / 夜側都市光 1.7→1.25 /
//     ブルーム閾値 smoothstep(0.68,1.05)→(0.85,1.30)・加算 0.85→0.55 / 合成露出 aces(c*1.12)→aces(c*1.0)
//     ※平行光源 2.9 は全体への影響を避けて変更しない
//   - 文1477: 検証レポートへv31追記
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
  const n = t.split(oldS).length - 1;
  if (n !== 1) throw new Error(`anchor count ${n} [${label}] in stmt ${idx}: ${oldS.slice(0, 80)}`);
  texts[idx] = t.replace(oldS, newS);
}

// ---------- 1229: JD 地球テクスチャ ----------
rep(1229,
  'n.addColorStop(0,"#123a5e"),n.addColorStop(0.5,"#14507e"),n.addColorStop(1,"#0d2c4a")',
  'n.addColorStop(0,"#0a2f57"),n.addColorStop(0.5,"#0e4d84"),n.addColorStop(1,"#082642")',
  'jd-ocean');
rep(1229,
  't.fillStyle=c%3===0?"#2e6b46":c%3===1?"#3d7d4e":"#8a7a4a"',
  't.fillStyle=c%3===0?"#256b41":c%3===1?"#35794a":"#7d6c3e"',
  'jd-land-1');
rep(1229,
  't.fillStyle=c%4===0?"#8a7a4a":c%4===1?"#2e6b46":"#57a06b"',
  't.fillStyle=c%4===0?"#7d6c3e":c%4===1?"#256b41":"#3f8f5f"',
  'jd-land-2');
rep(1229,
  'for(let r=0;r<130;r++)t.fillStyle=`rgba(255,255,255,${0.05+Math.random()*0.16})`',
  'for(let r=0;r<40;r++)t.fillStyle=`rgba(255,255,255,${0.03+Math.random()*0.07})`',
  'jd-haze');

// ---------- 1232: tU 雲テクスチャ ----------
rep(1232, 'for(let i=0;i<540;i++)', 'for(let i=0;i<300;i++)', 'tu-puffs');
rep(1232, '${0.16+Math.random()*0.3}', '${0.10+Math.random()*0.20}', 'tu-alpha');
rep(1232, '${0.34-o/130}', '${0.22-o/170}', 'tu-swirl-alpha');

// ---------- 1237: C0 3D作戦盤 ----------
// 雲マテリアルの不透明度
rep(1237,
  'map:tU(),transparent:!0,depthWrite:!1,roughness:1',
  'map:tU(),transparent:!0,opacity:0.88,depthWrite:!1,roughness:1',
  'c0-cloud-opacity');
// レンダラー露出
rep(1237, 'toneMappingExposure=1.12', 'toneMappingExposure=1', 'c0-exposure');
// 大気リム（縁の青い光は残すが本体を食わない強さに）
rep(1237, 'rim * 1.85', 'rim * 1.15', 'c0-rim-strength');
rep(1237, 'rim * 0.9', 'rim * 0.55', 'c0-rim-alpha');
// 夜側都市光
rep(1237, 'cc*ni*1.7', 'cc*ni*1.25', 'c0-night-lights');
// ポスト: ブルーム閾値（発光物だけ拾う）
rep(1237, 'smoothstep(0.68,1.05,l)', 'smoothstep(0.85,1.30,l)', 'c0-bloom-threshold');
// ポスト: ブルーム加算量と合成露出
rep(1237,
  'c+=texture2D(tBl,vUv).rgb*0.85;c=aces(c*1.12)',
  'c+=texture2D(tBl,vUv).rgb*0.55;c=aces(c*1.0)',
  'c0-bloom-gain-exposure');

// ---------- 1477: 検証レポート追記 ----------
rep(1477,
  '自動劣化はポスト処理→解像度→全体の順に段階化。',
  '自動劣化はポスト処理→解像度→全体の順に段階化。 地球の白飛ばし修正（v31）：画質別の実測で切り分け、主因は雲レイヤーの濃さ・地球テクスチャの焼き込み白靄と、ポスト処理の低すぎるブルーム閾値＋露出1.12の増幅と特定。海を濃い青・大陸を緑〜茶の階調に戻し、雲を薄く（540→300・不透明度0.88）、焼き込み白靄を削減、大気リムと夜側都市光を抑制、ブルーム閾値を発光物だけに効く水準へ引き上げ、露出を1.0に統一。',
  'report-v31');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v31 applied');
