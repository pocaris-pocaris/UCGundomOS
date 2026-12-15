// v33 (local bundle): 実写テクスチャ横展開。
// 方式は v32 を踏襲: プロシージャルを初期値とし、画像の読込成功時にだけ差し替える
// (window.__NTD 辞書 + window.__NTx、差し替え時は dispose してから needsUpdate)。
// 天の川 (eU) と太陽は JD() より前に生成されるため、__NTx 未定義時は
// window.__NTp へ積み、JD 側で定義直後にフラッシュする。
// 素材: nasa-out/uris33.json (scripts/fetch-textures-v33.py が生成)
//   mw   : ESO eso0932a (ESO/S. Brunier, CC BY 4.0) を減光
//   mars : Solar System Scope (CC BY 4.0), NASA バイキング画像データに基づく
//   jup  : NASA/JPL-Caltech/SSI PIA07782 カッシーニ円筒マップ (PD)
//   ven  : Solar System Scope (CC BY 4.0), NASA マゼラン レーダーデータに基づく
//   sun  : Solar System Scope (CC BY 4.0), NASA SDO 画像データに基づく
//   neb1 : NASA, ESA/Hubble 創造の柱 (2014)
//   neb2 : NASA, ESA/Hubble オリオン大星雲 (2006)
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'src/legacy/bundle.js';
const src = readFileSync(P, 'utf8');
const sf = ts.createSourceFile('b.js', src, ts.ScriptTarget.ESNext, true);
if (sf.statements.length !== 1496) throw new Error(`statement count ${sf.statements.length}`);
const stmts = sf.statements.map((st) => st.getText());
const U = JSON.parse(readFileSync(new URL('../nasa-out/uris33.json', import.meta.url), 'utf8'));
const uri = (name) => {
  const u = U[name];
  if (!u) throw new Error('uris33.json missing ' + name);
  return u;
};

function rep(idx, before, after, label) {
  const s = stmts[idx];
  const n = s.split(before).length - 1;
  if (n !== 1) throw new Error(`stmt ${idx} [${label}]: anchor found ${n} times`);
  stmts[idx] = s.replace(before, after);
  console.log(`stmt ${idx}: ${label} OK`);
}

const swapCall = (texVar, key) =>
  `try{window.__NTx&&window.__NTx(${texVar},"${key}")}catch(_){}`;
const swapOrPend = (texVar, key) =>
  `try{if(window.__NTx)window.__NTx(${texVar},"${key}");else(window.__NTp=window.__NTp||[]).push([${texVar},"${key}"])}catch(_){}`;

// ---- stmt 1229 (JD): 辞書へ新キーを追加 / PS2フィルタフック / 保留フラッシュ ----
rep(
  1229,
  '"};window.__NTx=function(t,k){',
  `",mars:"${uri('mars.jpg')}",jup:"${uri('jupiter.jpg')}",ven:"${uri('venus.jpg')}",sun:"${uri('sun.jpg')}",mw:"${uri('milkyway.webp')}",neb1:"${uri('nebula1.webp')}",neb2:"${uri('nebula2.webp')}"};window.__NTx=function(t,k){`,
  'NTD dict +7 keys'
);
rep(
  1229,
  'im.onload=function(){t.image=im;try{t.dispose()}catch(_){}t.needsUpdate=!0}',
  'im.onload=function(){t.image=im;try{t.dispose()}catch(_){}if(window.__PS2ON){try{t.minFilter=1006;t.generateMipmaps=!1}catch(_){}}t.needsUpdate=!0}',
  'NTx PS2 filter hook'
);
rep(
  1229,
  'window.__NTx(a,"s")}catch(_){}return a}',
  'window.__NTx(a,"s");try{if(window.__NTp&&window.__NTp.length){let pq=window.__NTp;window.__NTp=[];for(let pi of pq)window.__NTx(pi[0],pi[1])}}catch(_){}}catch(_){}return a}',
  'NTp pending flush'
);

// ---- stmt 1231 (eU): 天の川をスカイテクスチャへ ----
rep(
  1231,
  'let i=new Bo(e);return i.colorSpace=Oo,i}',
  `let i=new Bo(e);i.colorSpace=Oo;${swapOrPend('i', 'mw')}return i}`,
  'milky way sky swap'
);

// ---- stmt 1237 (C0) ----
// 太陽: 実写テクスチャ (初期値は放射グラデーション)
rep(
  1237,
  'new $n({color:16774876,fog:!1})',
  `new $n({map:(function(){let cv=document.createElement("canvas");cv.width=256;cv.height=128;let cx2=cv.getContext("2d");let gr=cx2.createRadialGradient(128,64,6,128,64,120);gr.addColorStop(0,"#fff7da");gr.addColorStop(.55,"#ffd76e");gr.addColorStop(1,"#ff9a3c");cx2.fillStyle=gr;cx2.fillRect(0,0,256,128);let tx=new Bo(cv);tx.colorSpace=Oo;${swapOrPend('tx', 'sun')}return tx})(),color:16777215,fog:!1})`,
  'sun photo texture'
);
// 火星
rep(
  1237,
  'R0({base:"#a8502f",blotch:["#c46a42","#8a3f26","#d18a5a","#6e3a28"],craters:!0,polarCap:!0})',
  `(function(){let t=R0({base:"#a8502f",blotch:["#c46a42","#8a3f26","#d18a5a","#6e3a28"],craters:!0,polarCap:!0});${swapCall('t', 'mars')}return t})()`,
  'mars photo texture'
);
// 木星
rep(
  1237,
  'R0({base:"#c8a878",blotch:["#e8d4ae","#a87e56"],bands:["#8a6a46","#d8bc94","#b08a5e","#e8d4ae","#a87e56","#e2cba2","#9a7a52","#d0b088","#7e6242"],redSpot:!0})',
  `(function(){let t=R0({base:"#c8a878",blotch:["#e8d4ae","#a87e56"],bands:["#8a6a46","#d8bc94","#b08a5e","#e8d4ae","#a87e56","#e2cba2","#9a7a52","#d0b088","#7e6242"],redSpot:!0});${swapCall('t', 'jup')}return t})()`,
  'jupiter photo texture'
);
// 金星
rep(
  1237,
  'R0({base:"#c9a45e",blotch:["#e0c084","#b08c4c","#ecd8a8"],swirls:!0})',
  `(function(){let t=R0({base:"#c9a45e",blotch:["#e0c084","#b08c4c","#ecd8a8"],swirls:!0});${swapCall('t', 'ven')}return t})()`,
  'venus photo texture'
);
// 星雲スプライト: 変数宣言 + 生成 (空球の直後)
rep(1237, 'let N=new it(new ui(540,32,20)', 'let v33Neb=null;let N=new it(new ui(540,32,20)', 'nebula var decl');
rep(
  1237,
  'y.add(N),y.add(new b0(9418968,0.62));',
  `y.add(N),y.add(new b0(9418968,0.62));try{v33Neb=new ji;let mkNb=(k,px,py,pz,sc,op)=>{let cv=document.createElement("canvas");cv.width=96;cv.height=96;let cx2=cv.getContext("2d");let gr=cx2.createRadialGradient(48,48,2,48,48,48);gr.addColorStop(0,"rgba(200,180,255,0.85)");gr.addColorStop(0.6,"rgba(140,120,220,0.35)");gr.addColorStop(1,"rgba(120,100,200,0)");cx2.fillStyle=gr;cx2.fillRect(0,0,96,96);let tx=new Bo(cv);tx.colorSpace=Oo;try{window.__NTx&&window.__NTx(tx,k)}catch(_){}let sp=new Vh(new Au({map:tx,transparent:!0,opacity:op,depthWrite:!1,blending:Us,fog:!1}));sp.position.set(px,py,pz);sp.scale.set(sc,sc,1);return sp};v33Neb.add(mkNb("neb1",-350,170,-300,210,0.5));v33Neb.add(mkNb("neb2",330,-140,-330,260,0.42));y.add(v33Neb)}catch(_){}`,
  'nebula sprites'
);
// 画質連動の表示切替と自動劣化に星雲グループを追随
rep(
  1237,
  'Ye.visible=De!=="low",Ye2.visible=De!=="low",v28Night.visible=De!=="low",N.visible=De!=="low",Se()',
  'Ye.visible=De!=="low",Ye2.visible=De!=="low",v28Night.visible=De!=="low",N.visible=De!=="low",v33Neb&&(v33Neb.visible=De!=="low"),Se()',
  'nebula visibility in Vn'
);
rep(
  1237,
  'Ye.visible=!1,Ye2.visible=!1,v28Night.visible=!1,E.castShadow=!1,jt.current="low"',
  'Ye.visible=!1,Ye2.visible=!1,v28Night.visible=!1,v33Neb&&(v33Neb.visible=!1),E.castShadow=!1,jt.current="low"',
  'nebula hide on degrade'
);

// ---- stmt 1477: 検証レポートへ v33 の出典クレジットを追記 ----
rep(
  1477,
  '白色に戻した。"]})',
  '白色に戻した。 実写テクスチャ横展開（v33）：背景の天の川はESO全天パノラマ（eso0932a、ESO/S. Brunier、CC BY 4.0）を盤の視認性を保つ明度まで減光してスカイスフィアへ適用し、従来の多層パララックス星空と併用する（低画質では従来どおり星空のみ）。火星はNASAバイキング探査機の画像データに基づくカラーマップ、木星はNASA/JPL-Caltech/SSIのカッシーニ円筒マップ（PIA07782、パブリックドメイン）、金星はNASAマゼラン探査機のレーダー観測データに基づく着色マップ、太陽はNASA SDOの画像データに基づく表面テクスチャ（火星・金星・太陽のテクスチャ配布元はSolar System Scope、CC BY 4.0）。遠景にはハッブル宇宙望遠鏡の星雲写真（創造の柱／オリオン大星雲、NASA・ESA/Hubble）を加算合成スプライトとして2点だけ薄く配置した。いずれもv32と同じくプロシージャルを初期値とし、読込成功時にだけ差し替える。"]})',
  'v33 credits in report'
);

writeFileSync(P, stmts.join('\n'));
console.log('bundle.js updated (v33 textures)');
