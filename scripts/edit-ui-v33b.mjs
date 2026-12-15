// v33 (local bundle): PS2モード (表示テーマ) + 所属勢力カラーの動的テーマ。
// PS2モード: 設定トグル (localStorage "uc-worldos-theme") -> <html class="ps2mode">
//   (CSS は src/ui/styles.css 末尾) + window.__PS2ON + CustomEvent "v33ps2" で
//   3D盤へ通知: ポスト処理OFF / 解像度 0.55 固定 / テクスチャのミップ無効化。
//   画質設定・自動劣化とは独立 (pixelRatio の決定箇所すべてに __PS2ON ガード)。
// 勢力テーマ: 設定トグル (localStorage "uc-worldos-ftheme", 既定ON) ->
//   所属勢力色を HSL で明度/彩度クランプして --accent/--amber/--border/--blue へ。
//   勢力モード=自勢力 / 人生モード=主人公の所属 (無所属は中立色) / 観戦=選択中の勢力。
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'src/legacy/bundle.js';
const src = readFileSync(P, 'utf8');
const sf = ts.createSourceFile('b.js', src, ts.ScriptTarget.ESNext, true);
if (sf.statements.length !== 1496) throw new Error(`statement count ${sf.statements.length}`);
const stmts = sf.statements.map((st) => st.getText());

function rep(idx, before, after, label) {
  const s = stmts[idx];
  const n = s.split(before).length - 1;
  if (n !== 1) throw new Error(`stmt ${idx} [${label}]: anchor found ${n} times`);
  stmts[idx] = s.replace(before, after);
  console.log(`stmt ${idx}: ${label} OK`);
}

// ---------- stmt 1237 (C0): 盤側の PS2 対応 ----------
// v29 に ps2 フラグ追加し、ポスト処理の条件へ組み込む
rep(1237, 'let v29={ok:!1,postOff:!1,', 'let v29={ok:!1,postOff:!1,ps2:!1,', 'v29.ps2 flag');
rep(
  1237,
  'if(v29.ok&&!v29.postOff&&(jt.current==="high"||jt.current==="ultra"))',
  'if(v29.ok&&!v29.postOff&&!v29.ps2&&(jt.current==="high"||jt.current==="ultra"))',
  'post disabled in PS2'
);
// pixelRatio の決定箇所 (Vn / 自動劣化 第1段階 / 第2段階) に PS2 ガード
rep(
  1237,
  'd.setPixelRatio(De==="high"||De==="ultra"?Math.min(window.devicePixelRatio,2):De==="mid"?Math.min(window.devicePixelRatio,1.5):1)',
  'd.setPixelRatio(window.__PS2ON?0.55:De==="high"||De==="ultra"?Math.min(window.devicePixelRatio,2):De==="mid"?Math.min(window.devicePixelRatio,1.5):1)',
  'Vn pixelRatio PS2 guard'
);
rep(
  1237,
  'v29.postOff=!0,d.setPixelRatio(Math.min(window.devicePixelRatio,1.25))',
  'v29.postOff=!0,d.setPixelRatio(window.__PS2ON?0.55:Math.min(window.devicePixelRatio,1.25))',
  'degrade1 pixelRatio PS2 guard'
);
rep(
  1237,
  'else{da=2,d.setPixelRatio(1)',
  'else{da=2,d.setPixelRatio(window.__PS2ON?0.55:1)',
  'degrade2 pixelRatio PS2 guard'
);
// "v33ps2" イベントでフィルタ切替 + ポスト無効化。クリーンアップで購読解除。
rep(
  1237,
  'return tr(),()=>{if(cancelAnimationFrame(ei)',
  'let v33ApplyPs2=()=>{try{let on=!!window.__PS2ON;v29.ps2=on;hn="";let seen=new Set();y.traverse((oo)=>{let mms=oo.material?(Array.isArray(oo.material)?oo.material:[oo.material]):[];for(let mm of mms){for(let kk in mm){let tx=mm[kk];if(tx&&tx.isTexture&&!seen.has(tx)){seen.add(tx);try{tx.minFilter=on?1006:1008;tx.generateMipmaps=!on;tx.needsUpdate=!0}catch(_){}}}}})}catch(_){}};window.addEventListener("v33ps2",v33ApplyPs2);v33ApplyPs2();return tr(),()=>{window.removeEventListener("v33ps2",v33ApplyPs2);if(cancelAnimationFrame(ei)',
  'PS2 apply listener in C0'
);

// ---------- stmt 1477 (QA): 状態・エフェクト・設定トグル ----------
rep(
  1477,
  '[It,Dt]=U4(),[ae,Pe]=Te(null),',
  '[It,Dt]=U4(),[P2m,P2s]=Te(()=>{try{return window.localStorage.getItem("uc-worldos-theme")==="ps2"}catch(_){return!1}}),[FTm,FTs]=Te(()=>{try{return window.localStorage.getItem("uc-worldos-ftheme")!=="off"}catch(_){return!0}}),[ae,Pe]=Te(null),',
  'PS2/FT state'
);
const PS2_FX =
  'Dn(()=>{try{document.documentElement.classList.toggle("ps2mode",P2m);window.__PS2ON=P2m;window.localStorage.setItem("uc-worldos-theme",P2m?"ps2":"std");window.dispatchEvent(new Event("v33ps2"))}catch(_){}},[P2m]);';
const FT_FX =
  'Dn(()=>{try{window.localStorage.setItem("uc-worldos-ftheme",FTm?"on":"off");let st=document.documentElement.style;let keys=["--accent","--amber","--border","--blue"];if(!FTm||!t){for(let k of keys)st.removeProperty(k);return}let fid=H==="watch"?s:fe==="life"?(t.life&&t.life.pilotId&&t.pilots&&t.pilots[t.life.pilotId]?t.pilots[t.life.pilotId].faction:null)??t.player:t.player;let hex=null;try{hex=fid&&fid!=="neutral"?Y(fid).color:null}catch(_){hex=null}let toHsl=(hx)=>{let r=parseInt(hx.slice(1,3),16)/255,g=parseInt(hx.slice(3,5),16)/255,b=parseInt(hx.slice(5,7),16)/255;let mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let sv=d===0?0:d/(1-Math.abs(2*l-1));let h=0;if(d!==0){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,sv,l]};let toCss=(h,sv,l)=>{let c=(1-Math.abs(2*l-1))*sv,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r=0,g=0,b=0;if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}let f=(v)=>Math.round((v+m)*255);return "rgb("+f(r)+","+f(g)+","+f(b)+")"};let cl=(v,a2,b2)=>Math.min(b2,Math.max(a2,v));if(!hex||hex[0]!=="#"||hex.length!==7){st.setProperty("--accent","#a9c0d6");st.setProperty("--amber","#c6d7e8");st.setProperty("--border","#41546c");st.setProperty("--blue","#a9c0d6");return}let hsl=toHsl(hex);let ac=toCss(hsl[0],cl(hsl[1],.55,.95),cl(hsl[2],.6,.72));st.setProperty("--accent",ac);st.setProperty("--blue",ac);st.setProperty("--amber",toCss(hsl[0],cl(hsl[1],.6,.95),cl(hsl[2],.7,.82)));st.setProperty("--border",toCss(hsl[0],cl(hsl[1]*.8,.2,.6),.27))}catch(_){}},[FTm,fe,t,s,H]);';
rep(
  1477,
  'Dn(()=>{if(t?.successionPending&&Le!=="watch")Be(!1)},[t?.successionPending,Le]);',
  'Dn(()=>{if(t?.successionPending&&Le!=="watch")Be(!1)},[t?.successionPending,Le]);' + PS2_FX + FT_FX,
  'PS2/FT effects'
);
// タイトル画面「表示設定」グループへトグル追加
rep(
  1477,
  'children:["アニメーション",It?"ON":"OFF"]}),b("span",{className:"text-xs text-[var(--dim)]"',
  'children:["アニメーション",It?"ON":"OFF"]}),b("button",{type:"button",onClick:()=>P2s(!P2m),"aria-pressed":P2m,"aria-label":"表示テーマ PS2モード",className:"px-3 py-2 text-sm",children:["PS2モード",P2m?"ON":"OFF"]}),b("button",{type:"button",onClick:()=>FTs(!FTm),"aria-pressed":FTm,"aria-label":"所属勢力カラーの動的テーマ",className:"px-3 py-2 text-sm",children:["勢力色テーマ",FTm?"ON":"OFF"]}),b("span",{className:"text-xs text-[var(--dim)]"',
  'title settings toggles'
);
// ゲーム内ツールバーへトグル追加
rep(
  1477,
  'children:["アニメーション",It?"ON":"OFF"]})]})',
  'children:["アニメーション",It?"ON":"OFF"]}),w("button",{type:"button",onClick:()=>P2s(!P2m),"aria-pressed":P2m,"aria-label":"表示テーマ PS2モード",className:"px-2.5 py-1 text-xs",children:["PS2",P2m?"ON":"OFF"]}),w("button",{type:"button",onClick:()=>FTs(!FTm),"aria-pressed":FTm,"aria-label":"所属勢力カラーの動的テーマ",className:"px-2.5 py-1 text-xs",children:["勢力色",FTm?"ON":"OFF"]})]})',
  'toolbar toggles'
);

writeFileSync(P, stmts.join('\n'));
console.log('bundle.js updated (v33 PS2 + faction theme)');
