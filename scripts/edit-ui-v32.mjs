// v32 UI/描画編集: NASA実写テクスチャの導入（描画レイヤーのみ。エンジン・セーブ・監査には触らない）
// 素材（すべてNASAのパブリックドメイン画像を加工したもの。生成手順は scripts/fetch-nasa-textures.py）:
//   - 地球表面: NASA Visible Earth "Blue Marble / Land ocean ice 2048" (2048x1024 JPEG)
//   - 夜側都市光: NASA GIBS VIIRS Black Marble (2048x1024 -> 1024x512, 極域バンドを黒へフェード)
//   - 雲: NASAの衛星雲画像由来テクスチャ (1024x512 RGBA WebP, alpha 0.92倍+ガウスで柔軟化)
//   - 月面: NASA SVS CGI Moon Kit / LROC color map (2048x1024 -> 1024x512 JPEG)
// 実装方式: 各テクスチャは従来のプロシージャルCanvasを初期値として生成し、
//   data URI 画像の読み込みが成功したら texture.image を差し替える（失敗時はプロシージャルのまま=自動フォールバック）。
//   差し替えヘルパー window.__NTx と素材辞書 window.__NTD は JD（文1229）の初回実行時に定義される。
//   JD は作戦盤構築で tU・夜光・月より先に呼ばれるため、後続の利用側は window.__NTx を参照できる。
// 色調整: 地球マテリアルの青ティント（v31, 0xa8c4e0）は実写の色を二重に青くするため白（0xffffff）へ戻す。
//   雲ティント 0x8a8a8a・不透明度0.85、夜光シェーダ、露出・ブルームは v31 のまま（実写側で再検証）。
// 文の総数・順序は変えない（文内置換のみ）。
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const uris = JSON.parse(readFileSync(new URL('../nasa-out/uris.json', import.meta.url), 'utf8'));
const SURF = uris['earth_surface.jpg'], CLOUD = uris['earth_clouds.webp'],
      NIGHT = uris['earth_night.jpg'], MOON = uris['moon.jpg'];
if (!SURF || !CLOUD || !NIGHT || !MOON) throw new Error('nasa-out/uris.json に素材が揃っていない');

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

// ---------- 1229: JD 地球テクスチャ + 素材辞書/差し替えヘルパー定義 ----------
rep(1229,
  'let a=new Bo(e);return a.colorSpace=Oo,a}',
  'let a=new Bo(e);a.colorSpace=Oo;try{if(!window.__NTD){window.__NTD={s:"' + SURF + '",c:"' + CLOUD + '",n:"' + NIGHT + '",m:"' + MOON + '"};window.__NTx=function(t,k){try{var im=new Image();im.onload=function(){t.image=im;t.needsUpdate=!0};im.onerror=function(){};t.anisotropy=8;im.src=window.__NTD[k]}catch(_){}}}window.__NTx(a,"s")}catch(_){}return a}',
  'jd-nasa-surface');

// ---------- 1232: tU 雲テクスチャ ----------
rep(1232,
  'let n=new Bo(e);return n.colorSpace=Oo,n}',
  'let n=new Bo(e);n.colorSpace=Oo;try{window.__NTx&&window.__NTx(n,"c")}catch(_){}return n}',
  'tu-nasa-clouds');

// ---------- 1237: C0 作戦盤 ----------
// 地球マテリアルの青ティントを白へ（実写テクスチャの色をそのまま使う）
rep(1237,
  'map:JD(),color:11061984',
  'map:JD(),color:16777215',
  'c0-earth-tint-white');
// 夜側都市光シェーダのテクスチャを Black Marble へ差し替え
rep(1237,
  'let tx=new Bo(cv);tx.colorSpace=Oo;let mm=',
  'let tx=new Bo(cv);tx.colorSpace=Oo;try{window.__NTx&&window.__NTx(tx,"n")}catch(_){}let mm=',
  'c0-nasa-night');
// 月面テクスチャを LROC カラーマップへ差し替え
rep(1237,
  'map:R0({base:"#a9adb2",blotch:["#8d9299","#c2c6cb","#7c828a","#b4b8bd"],craters:!0})',
  'map:(function(){let t=R0({base:"#a9adb2",blotch:["#8d9299","#c2c6cb","#7c828a","#b4b8bd"],craters:!0});try{window.__NTx&&window.__NTx(t,"m")}catch(_){}return t})()',
  'c0-nasa-moon');

// ---------- 1477: 検証レポートへ v32 追記（NASAクレジット含む） ----------
rep(1477,
  '露出を1.0に統一。',
  '露出を1.0に統一。 実写テクスチャ（v32）：地球の表面・雲・夜の都市光と月面にNASAの実写素材を採用した（出典：NASA Visible Earth（Blue Marble）／NASA GIBS VIIRS Black Marble／NASA SVS CGI Moon Kit（LROC）。雲はNASAの衛星雲画像由来のテクスチャ。いずれもパブリックドメイン）。テクスチャは読み込み成功時に差し替わり、失敗した場合は従来のプロシージャル生成テクスチャへ自動で戻る。v31の白飛び対策（雲のティント・露出・ブルーム閾値）は実写側でも維持し、地球マテリアルの青ティントだけは実写の色と二重になるため白色に戻した。',
  'report-v32');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v32 applied');
