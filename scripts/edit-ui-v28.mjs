// v28 UI/描画編集: ビジュアル強化第2弾（エンジン・セーブ・監査には触らない）
// - 文1237 (C0 3D作戦盤): 地球の夜側都市光シェーダ / 星空パララックス第2層 / 選択拠点グロー / 大気リム強化 / 航路フロー粒子拡大 / 画質連動の可視制御
// - 文1469/1473 (Js/Fn バー): 幅トランジション
// - 文1472 (人生画面): 主人公カードのガラス質感・階級アバター発光・異名/タグのアイコン化・能力レーダーチャート・スキルツリー接続線と解放発光・所持品の質感・月次レポート見出し装飾
// - 文1331 (パイロットカード): 登場スライドイン
// - 文1337 (シネマティック): 場面転換ワイプ / テロップタイポグラフィ
// - 文1361 (検証レポート): ガラス質感
// - 文1477 (本体QA): 情勢グラフ（領地推移ミニチャート、UI層のみで履歴保持）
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

// ---------- 1237: C0 3D作戦盤 ----------
// グロー用スプライト生成ヘルパー（C0内ローカル）
rep(1237,
  'f.current=n;let m=Jn.map',
  'f.current=n;let v28Glow=(sc)=>{let cv=document.createElement("canvas");cv.width=128;cv.height=128;let cx=cv.getContext("2d");let gr=cx.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,"rgba(255,210,63,0.5)");gr.addColorStop(0.4,"rgba(255,210,63,0.16)");gr.addColorStop(1,"rgba(255,210,63,0)");cx.fillStyle=gr;cx.fillRect(0,0,128,128);let tx=new Bo(cv);let sp=new Vh(new Au({map:tx,transparent:!0,depthWrite:!1,blending:Us,fog:!1}));sp.scale.setScalar(sc);return sp};let m=Jn.map',
  'c0-glow-helper');

// 地球の夜側都市光（シェーダで夜側だけ点灯、大陸クラスタに沿った光点テクスチャ）
rep(1237,
  'y.add(J);let he=',
  'y.add(J);let v28Night=(()=>{let cv=document.createElement("canvas");cv.width=1024;cv.height=512;let cx=cv.getContext("2d");cx.fillStyle="#000000";cx.fillRect(0,0,1024,512);let cl=[[150,120,170,90],[230,250,90,130],[500,110,110,70],[530,220,120,130],[660,110,230,100],[760,250,90,70],[860,330,110,70],[430,90,60,50]];for(let vC of cl)for(let vQ=0;vQ<300;vQ++){cx.fillStyle="rgba(255,214,140,"+(0.3+Math.random()*0.65)+")";cx.fillRect(vC[0]+Math.random()*vC[2],vC[1]+Math.random()*vC[3],1.7,1.7)}let tx=new Bo(cv);tx.colorSpace=Oo;let mm=new it(new ui(Gi*1.004,48,32),new gr({uniforms:{uMap:{value:tx},uSun:{value:A}},vertexShader:"varying vec2 vUv; varying vec3 vN; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",fragmentShader:"uniform sampler2D uMap; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; void main(){ float dd=dot(normalize(vN),normalize(uSun)); float ni=smoothstep(0.15,-0.3,dd); vec3 cc=texture2D(uMap,vUv).rgb; gl_FragColor=vec4(cc*ni*1.7,1.0); }",transparent:!0,depthWrite:!1,blending:Us}));return mm})();y.add(v28Night);let he=',
  'c0-night-lights');

// 星空パララックス第2層（手前・小粒・逆方向へ微回転）
rep(1237,
  'y.add(Ye);let Ze=new ji;',
  'y.add(Ye);let Ye2=(()=>{let pg=new Gn,pf=new Float32Array(2400);for(let vQ=0;vQ<800;vQ++){let vV=new F().randomDirection().multiplyScalar(95+Math.random()*45);pf.set([vV.x,vV.y,vV.z],vQ*3)}pg.setAttribute("position",new ci(pf,3));return new Bs(pg,new Po({color:11587102,size:0.5,sizeAttenuation:!0,transparent:!0,opacity:0.7}))})();y.add(Ye2);let Ze=new ji;',
  'c0-star-layer2');

// 大気リム強化
rep(1237, 'rim * 1.5', 'rim * 1.85', 'c0-atmo-rim');

// 選択拠点リングへグローSpriteを付与
rep(1237, 'Ze.add(sn),Sn=new it', 'Ze.add(sn),sn.add(v28Glow(8.5)),Sn=new it', 'c0-selected-glow');

// 航路フロー粒子を大きく
rep(1237, 'size:0.85,vertexColors', 'size:1.15,vertexColors', 'c0-route-flow-size');

// 回転アニメーションへ夜光・星層を連動
rep(1237,
  'Z.rotation.y+=De*0.008',
  'Z.rotation.y+=De*0.008,v28Night.rotation.y+=De*0.008,Ye2.rotation.y-=De*0.0021,Ye.rotation.y+=De*0.0009',
  'c0-anim-rotate');

// 画質連動（低画質で夜光・星層を落とす）
rep(1237,
  'Ye.visible=De!=="low",N.visible=De!=="low"',
  'Ye.visible=De!=="low",Ye2.visible=De!=="low",v28Night.visible=De!=="low",N.visible=De!=="low"',
  'c0-quality-toggle');
rep(1237,
  'Ye.visible=!1,E.castShadow=!1',
  'Ye.visible=!1,Ye2.visible=!1,v28Night.visible=!1,E.castShadow=!1',
  'c0-autodegrade-toggle');

// ---------- 1469/1473: バーの幅トランジション ----------
rep(1469, 'className:"h-full",style:{width:', 'className:"h-full v28-bar",style:{width:', 'js-bar');
rep(1473, 'className:"h-full",style:{width:', 'className:"h-full v28-bar",style:{width:', 'fn-bar');

// ---------- 1472: 人生画面 ----------
// 主人公カード: ガラス質感＋RX-78-2ストライプ
rep(1472,
  'border-2 border-[var(--amber)] bg-[var(--surface)] p-4',
  'border-2 border-[var(--amber)] bg-[var(--surface)] p-4 v28-glass v28-hero',
  'life-hero-card');
// アバター: 発光
rep(1472,
  'flex h-20 w-20 items-center justify-center border-2 text-4xl font-bold',
  'flex h-20 w-20 items-center justify-center border-2 text-4xl font-bold v28-avatar',
  'life-avatar');
// 異名チップ: 発光
rep(1472,
  'border border-[var(--red)] px-2 py-0.5 font-bold text-[var(--red)]',
  'border border-[var(--red)] px-2 py-0.5 font-bold text-[var(--red)] v28-alias',
  'life-alias');
// キーワード能力タグ
rep(1472,
  'border border-[var(--border)] px-2 py-0.5 text-[var(--dim)]",children:tg.label',
  'border border-[var(--border)] px-2 py-0.5 text-[var(--dim)] v28-tag",children:tg.label',
  'life-tag');
// 能力レーダーチャート（能力値グリッドの直後）
rep(1472,
  '},Ya[ve]))}),r.achievements.length>0&&',
  '},Ya[ve]))}),(()=>{let vN=h.length;if(!vN)return null;let vMx=Math.max(100,...h);let vRing=[0.33,0.66,1].map((vF)=>{let vP=[];for(let vQ=0;vQ<vN;vQ++){let vA=Math.PI*2*vQ/vN-Math.PI/2;vP.push((70+Math.cos(vA)*58*vF).toFixed(1)+","+(70+Math.sin(vA)*58*vF).toFixed(1))}return b("polygon",{points:vP.join(" "),fill:"none",stroke:"#26374d",strokeWidth:"0.7"},"ring"+vF)});let vPts=h.map((vK,vE)=>{let vA=Math.PI*2*vE/vN-Math.PI/2,vR=Math.max(0,Math.min(1,vK/vMx))*58;return (70+Math.cos(vA)*vR).toFixed(1)+","+(70+Math.sin(vA)*vR).toFixed(1)}).join(" ");let vLbs=h.map((vK,vE)=>{let vA=Math.PI*2*vE/vN-Math.PI/2;return b("text",{x:70+Math.cos(vA)*68,y:70+Math.sin(vA)*68+3,"text-anchor":"middle",fill:"#9db1c7","font-size":"8.5",children:Ya[vE]},"lb"+vE)});return b("div",{className:"v28-radar mt-3 flex justify-center","aria-label":"能力レーダーチャート",children:b("svg",{viewBox:"0 0 140 140",className:"h-44 w-44","aria-hidden":"true",children:[...vRing,b("polygon",{points:vPts,fill:"rgba(77,163,255,0.28)",stroke:"#4da3ff",strokeWidth:"1.6"}),...vLbs]})})})(),r.achievements.length>0&&',
  'life-radar');
// スキルツリー: 接続線つき行＋解放ノード発光
rep(1472,
  'mt-1 flex flex-wrap gap-1.5",children:br.skills.map',
  'mt-1 flex flex-wrap items-center gap-1.5 v28-tree",children:br.skills.map',
  'life-tree-row');
rep(1472,
  '"border-[var(--accent)] text-[var(--accent)]":"border-[var(--border)]"',
  '"border-[var(--accent)] text-[var(--accent)] v28-node-on":"border-[var(--border)] v28-node"',
  'life-tree-node');
// 所持品: 質感
rep(1472,
  'flex items-center justify-between gap-2 border border-[var(--border)] px-2 py-1',
  'flex items-center justify-between gap-2 border border-[var(--border)] px-2 py-1 v28-item',
  'life-item');
// 月次レポート: ガラス質感＋見出し装飾
rep(1472,
  'bg-[var(--surface)] p-4","aria-label":"月次レポート"',
  'bg-[var(--surface)] p-4 v28-glass v28-report","aria-label":"月次レポート"',
  'life-report');

// ---------- 1331: パイロットカードのスライドイン ----------
rep(1331,
  'backdrop-blur-sm transition-transform ',
  'backdrop-blur-sm transition-transform v28-side-card ',
  'pilot-card-slide');

// ---------- 1337: シネマティック ----------
rep(1337,
  'b("div",{className:"cine-vignette pointer-events-none absolute inset-0"}),',
  'b("div",{className:"cine-vignette pointer-events-none absolute inset-0"}),w("div",{className:"v28-wipe pointer-events-none absolute inset-0 z-10","aria-hidden":"true"},"wipe-"+(n?.key??0)),',
  'cine-wipe');
rep(1337,
  'font-bold leading-6 text-white sm:text-base',
  'font-bold leading-6 text-white sm:text-base v28-telop',
  'cine-telop');

// ---------- 1361: 検証レポートのガラス質感 ----------
rep(1361,
  'className:"border border-[var(--border)] bg-[var(--surface)] p-4"',
  'className:"border border-[var(--border)] bg-[var(--surface)] p-4 v28-glass"',
  'report-glass');

// ---------- 1477: 情勢グラフ（領地推移ミニチャート） ----------
rep(1477,
  'w("div",{className:"relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black",children:[Z==="3d"?b(C0,',
  '(()=>{try{let vH=window.__v28hist;if(!vH)vH=window.__v28hist=[];let vKey=P.year*12+P.month;let vAll=of(P);if(vH.length&&vH[vH.length-1].k>vKey)vH.length=0;if(!vH.length||vH[vH.length-1].k!==vKey){let vD={};for(let vO of vAll)vD[vO.fid]=vO.terr;vH.push({k:vKey,d:vD});if(vH.length>72)vH.splice(0,vH.length-72)}if(vH.length<2)return null;let vTop=vAll.slice().sort((vA,vB)=>vB.terr-vA.terr).slice(0,5);let vMx=8;for(let vE of vH)for(let vO of vTop)vMx=Math.max(vMx,vE.d[vO.fid]??0);let vW=300,vHh=64;let vLines=vTop.map((vO)=>{let vPts=vH.map((vE,vIx)=>((vIx/(vH.length-1)*vW).toFixed(1))+","+((vHh-4-((vE.d[vO.fid]??0)/vMx)*(vHh-10)).toFixed(1))).join(" ");return w("polyline",{points:vPts,fill:"none",stroke:Y(vO.fid).color,strokeWidth:"1.6",className:"v28-chart-line"},vO.fid)});return b("div",{className:"v28-glass mt-2 p-3","aria-label":"情勢グラフ（領地推移）",children:[b("p",{className:"mono text-[11px] font-bold text-[var(--amber)]",children:"情勢グラフ // 領地推移（直近"+vH.length+"か月）"}),b("svg",{viewBox:"0 0 300 64",className:"mt-1 w-full",style:{height:"64px"},"aria-hidden":"true",children:vLines}),b("p",{className:"mono mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px]",children:vTop.map((vO)=>w("span",{style:{color:Y(vO.fid).color},children:["● ",Y(vO.fid).short," ",vO.terr]},vO.fid))})]})}catch(vErr){return null}})(),w("div",{className:"relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black",children:[Z==="3d"?b(C0,',
  'qa-chart');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v28 applied');
