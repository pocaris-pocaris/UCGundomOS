// v29 UI/描画編集: ビジュアル強化第3弾「コードだけで行けるところまで」（エンジン・セーブ・監査には触らない）
// - 文1229 (JD 地球テクスチャ): 大陸の密度・沿岸ディテール・グレイン・極冠のギザギザ縁
// - 文1230 (R0 惑星テクスチャ): ブロッチ/クレーター/縞の増量＋グレイン
// - 文1232 (tU 雲テクスチャ): 雲塊・渦の増量
// - 文1234 (v1 艦船): パーツ生成で精細化（船体/甲板/砲塔/艦橋窓/エンジン光/アンテナ/フィン）
// - 文1235 (nU コロニー): 窓光バンド（プロシージャルテクスチャ、ローターと共回転）
// - 文1236 (iU 要塞): 窓光ドット追加
// - 文1237 (C0 3D作戦盤): カスタムポストプロセス（Three.jsコアのみ: ブルーム/色収差/ビネット/
//   フィルムグレイン/スキャンライン/ACES＋露出。RT経由・失敗時は通常描画へ自動フォールバック）
//   ／MS造形の精細化（タイプ別武装・肩・バックパック・スラスター光・眼センサー）
//   ／ビームの着弾・発射口グロー／爆発シェーダ（火球→残光→煙の色段階）
//   ／戦闘カメラのバリエーション／ヒットストップ・スローモーション・画面シェイク
//   ／画質「最高(ultra)」対応／自動劣化の2段階化（ポストOFF→解像度→全体）
// - 文1241 (戦闘カットイン): カメラバリエーション3種＋ヒットフラッシュ
// - 文1337 (シネマティック): フィルムグレイン＋スキャンラインのオーバーレイ
// - 文1361/1472: パネル質感 v29-panel
// - 文1477: 画質に「最高」追加／タイトルロゴのグリッチ→確定アニメーション／検証レポート追記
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
rep(1229, 'c<26', 'c<64', 'jd-density');
rep(1229,
  't.fillStyle="rgba(255,255,255,0.85)",t.fillRect(0,0,1024,26),t.fillRect(0,486,1024,26);',
  'for(let[r,o,s,l]of i)for(let c=0;c<130;c++){let u=r+Math.random()*s,h=o+Math.random()*l,f=2+Math.random()*9;t.fillStyle=c%4===0?"#8a7a4a":c%4===1?"#2e6b46":"#57a06b",t.globalAlpha=0.25+Math.random()*0.5,t.beginPath(),t.ellipse(u,h,f,f*0.6,Math.random()*3,0,Math.PI*2),t.fill()}t.globalAlpha=1;for(let r=0;r<1500;r++)t.fillStyle="rgba(8,24,44,0.05)",t.fillRect(Math.random()*1024,Math.random()*512,1.7,1.7);for(let r=0;r<900;r++)t.fillStyle="rgba(255,255,255,0.045)",t.fillRect(Math.random()*1024,Math.random()*512,1.7,1.7);t.fillStyle="rgba(255,255,255,0.85)",t.fillRect(0,0,1024,26),t.fillRect(0,486,1024,26);for(let r=0;r<70;r++){t.fillStyle="rgba(255,255,255,0.8)",t.beginPath(),t.ellipse(Math.random()*1024,22+Math.random()*16,10+Math.random()*26,4+Math.random()*6,0,0,Math.PI*2),t.fill(),t.beginPath(),t.ellipse(Math.random()*1024,474+Math.random()*16,10+Math.random()*26,4+Math.random()*6,0,0,Math.PI*2),t.fill()}',
  'jd-detail');

// ---------- 1230: R0 惑星テクスチャ ----------
rep(1230, 'for(let a=0;a<240;a++)', 'for(let a=0;a<420;a++)', 'r0-blotch');
rep(1230, 'if(e.craters)for(let a=0;a<130;a++)', 'if(e.craters)for(let a=0;a<230;a++)', 'r0-craters');
rep(1230, 'for(let r=0;r<90;r++)', 'for(let r=0;r<170;r++)', 'r0-streaks');
rep(1230,
  'let i=new Bo(t);return i.colorSpace=Oo,i',
  'for(let a=0;a<1600;a++)n.fillStyle="rgba(0,0,0,0.05)",n.fillRect(Math.random()*512,Math.random()*256,1.4,1.4);let i=new Bo(t);return i.colorSpace=Oo,i',
  'r0-grain');

// ---------- 1232: tU 雲テクスチャ ----------
rep(1232, 'for(let i=0;i<340;i++)', 'for(let i=0;i<540;i++)', 'tu-puffs');
rep(1232, 'for(let i=0;i<7;i++)', 'for(let i=0;i<11;i++)', 'tu-swirls');

// ---------- 1234: v1 艦船の精細化 ----------
rep(1234,
  'function v1(e){let t=new ji,n=new Ei({color:new _t(e),roughness:0.45,metalness:0.6,emissive:new _t(e),emissiveIntensity:0.25}),i=new it(new Go(0.32,1.7,6),n);i.rotation.z=-Math.PI/2,t.add(i);let a=new it(new oa(0.7,0.08,1.25),n);a.position.x=-0.55,t.add(a);let r=new it(new oa(0.45,0.4,0.35),n);return r.position.set(-0.1,0.32,0),t.add(r),t}',
  'function v1(e){let t=new ji,n=new Ei({color:new _t(e),roughness:0.45,metalness:0.6,emissive:new _t(e),emissiveIntensity:0.25}),dk=new Ei({color:2831164,roughness:0.6,metalness:0.7}),gl=new Ei({color:11195391,emissive:6733055,emissiveIntensity:3.2,roughness:0.3}),wn=new Ei({color:16774876,emissive:16774876,emissiveIntensity:2.2,roughness:0.3}),i=new it(new Go(0.3,1.6,6),n);i.rotation.z=-Math.PI/2,i.position.x=0.35,t.add(i);let hull=new it(new oa(1.85,0.34,0.52),n);hull.position.x=-0.35,t.add(hull);let deck=new it(new oa(1.1,0.1,0.4),dk);deck.position.set(-0.3,0.22,0),t.add(deck);let a=new it(new oa(0.7,0.08,1.25),n);a.position.x=-0.55,t.add(a);for(let s of[-1,1]){let pod=new it(new oa(0.85,0.16,0.2),n);pod.position.set(-0.75,-0.05,s*0.48),pod.rotation.x=s*0.12,t.add(pod);let eng=new it(new ui(0.085,10,8),gl);eng.position.set(-1.32,-0.05,s*0.48),eng.rotation.z=Math.PI/2,t.add(eng);let tur=new it(new yr(0.085,0.11,0.3,8),dk);tur.position.set(0.28*s+0.1,0.26,0),tur.rotation.x=Math.PI/2,t.add(tur);let bar=new it(new oa(0.5,0.045,0.045),dk);bar.position.set(0.28*s+0.36,0.3,0),t.add(bar)}let r=new it(new oa(0.45,0.42,0.35),n);r.position.set(-0.25,0.42,0),t.add(r);let win=new it(new oa(0.3,0.07,0.37),wn);win.position.set(-0.18,0.5,0),t.add(win);let ant=new it(new yr(0.016,0.016,0.55,5),dk);ant.position.set(-0.38,0.85,0),t.add(ant);let fin=new it(new oa(0.05,0.34,0.3),n);fin.position.set(-1.05,0.28,0),t.add(fin);return t}',
  'v1-ship-detail');

// ---------- 1235: nU コロニーの窓光バンド ----------
rep(1235,
  'for(let h of[-0.85,0.85]){let f=new it(new oa(1.3,0.05,0.62),u);f.position.set(h,-1.35,0),t.add(f)}return t}',
  'for(let h of[-0.85,0.85]){let f=new it(new oa(1.3,0.05,0.62),u);f.position.set(h,-1.35,0),t.add(f)}let wb=(()=>{let cv=document.createElement("canvas");cv.width=256,cv.height=64;let cx=cv.getContext("2d");for(let q=0;q<340;q++){cx.fillStyle="rgba(255,224,160,"+(0.35+Math.random()*0.6)+")";cx.fillRect(Math.random()*256,6+Math.random()*52,1.6,1.1)}let tx=new Bo(cv);tx.colorSpace=Oo;let band=new it(new yr(0.575,0.575,2.3,14,1,!0),new $n({map:tx,transparent:!0,opacity:0.85,depthWrite:!1,blending:Us,side:ka}));band.rotation.z=Math.PI/2;return band})();a.add(wb);return t}',
  'nu-window-band');

// ---------- 1236: iU 要塞の窓光 ----------
rep(1236,
  'let l=new it(new Da(1.55,0.06,8,32),r);return l.rotation.x=Math.PI/2.4,n.add(l),n}',
  'let wl=new Ei({color:16774876,emissive:16774876,emissiveIntensity:2.4});for(let f=0;f<9;f++){let m=new it(new ui(0.045,6,5),wl),fa=f/9*Math.PI*2;m.position.set(Math.cos(fa)*(1.02+((f*37)%10)/22),Math.sin(fa*1.7)*0.62,Math.sin(fa)*(1.02+((f*53)%10)/22)),n.add(m)}let l=new it(new Da(1.55,0.06,8,32),r);return l.rotation.x=Math.PI/2.4,n.add(l),n}',
  'iu-window-lights');

// ---------- 1237: C0 3D作戦盤 ----------
// カスタムポストプロセス基盤（Three.jsコアのみで構成。失敗時は v29.ok=false で通常描画へ）
rep(1237,
  'd.domElement.setAttribute("aria-label","3D地球圏作戦盤。ドラッグで回転、ピンチでズーム、拠点タップで選択");',
  'd.domElement.setAttribute("aria-label","3D地球圏作戦盤。ドラッグで回転、ピンチでズーム、拠点タップで選択");let v29={ok:!1,postOff:!1,impact:0,fr:0,sl:0,shake:0,camN:0,frames:0};try{let fsG=new $h(2,2);let mkMat=(fr2,uni)=>new gr({uniforms:uni,vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}",fragmentShader:fr2,depthTest:!1,depthWrite:!1});let mkMesh=(mat)=>{let mm=new it(fsG,mat);mm.frustumCulled=!1,mm.visible=!1,v29.fsS.add(mm);return mm};v29.fsS=new h0;v29.fsC=new y0(-1,1,1,-1,0,1);v29.rtA=new Lo(4,4,{samples:4});v29.rtB=new Lo(4,4);v29.rtC=new Lo(4,4);v29.qBr=mkMesh(mkMat("uniform sampler2D tD;varying vec2 vUv;void main(){vec3 c=texture2D(tD,vUv).rgb;float l=dot(c,vec3(0.299,0.587,0.114));float s=smoothstep(0.68,1.05,l);gl_FragColor=vec4(c*s,1.0);}",{tD:{value:null}}));v29.qBl=mkMesh(mkMat("uniform sampler2D tD;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(tD,vUv).rgb*0.227027;vec2 o1=uDir*1.3846153;vec2 o2=uDir*3.2307692;c+=texture2D(tD,vUv+o1).rgb*0.3162162;c+=texture2D(tD,vUv-o1).rgb*0.3162162;c+=texture2D(tD,vUv+o2).rgb*0.0702703;c+=texture2D(tD,vUv-o2).rgb*0.0702703;gl_FragColor=vec4(c,1.0);}",{tD:{value:null},uDir:{value:new pt(0,0)}}));v29.qCo=mkMesh(mkMat("uniform sampler2D tB;uniform sampler2D tBl;uniform float uT;uniform float uCA;uniform float uGr;uniform float uScan;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 dd=vUv-0.5;float r2=dot(dd,dd);vec2 off=dd*r2*uCA;vec3 c;c.r=texture2D(tB,vUv+off).r;c.g=texture2D(tB,vUv).g;c.b=texture2D(tB,vUv-off).b;c+=texture2D(tBl,vUv).rgb*0.85;c=aces(c*1.12);c=pow(c,vec3(0.4545));c*=1.0-0.42*smoothstep(0.32,0.95,r2*1.9);if(uScan>0.0)c*=1.0-0.13*(0.5+0.5*sin(vUv.y*900.0));c+=(hash(vUv*vec2(1920.0,1080.0)+fract(uT)*7.13)-0.5)*uGr;gl_FragColor=vec4(c,1.0);}",{tB:{value:null},tBl:{value:null},uT:{value:0},uCA:{value:0.002},uGr:{value:0.03},uScan:{value:0}}));v29.size=(w2,h2)=>{if(v29.rtA.width===w2&&v29.rtA.height===h2)return;v29.rtA.setSize(w2,h2);v29.rtB.setSize(Math.max(2,w2>>1),Math.max(2,h2>>1)),v29.rtC.setSize(Math.max(2,w2>>1),Math.max(2,h2>>1))};v29.render=(now)=>{let pr=d.getPixelRatio(),w2=Math.max(2,Math.round((p.clientWidth||360)*pr)),h2=Math.max(2,Math.round((p.clientHeight||420)*pr));v29.size(w2,h2);let tm=d.toneMapping;d.toneMapping=0,d.setRenderTarget(v29.rtA),d.render(y,g),d.toneMapping=tm;v29.qBr.visible=!0,v29.qBr.material.uniforms.tD.value=v29.rtA.texture,d.setRenderTarget(v29.rtB),d.render(v29.fsS,v29.fsC),v29.qBr.visible=!1;let sR=v29.rtB,dR=v29.rtC;v29.qBl.visible=!0;for(let q2=0;q2<2;q2++){v29.qBl.material.uniforms.tD.value=sR.texture,v29.qBl.material.uniforms.uDir.value.set(1/sR.width,0),d.setRenderTarget(dR),d.render(v29.fsS,v29.fsC);let sw=sR;sR=dR,dR=sw;v29.qBl.material.uniforms.tD.value=sR.texture,v29.qBl.material.uniforms.uDir.value.set(0,1/sR.height),d.setRenderTarget(dR),d.render(v29.fsS,v29.fsC);sw=sR,sR=dR,dR=sw}v29.qBl.visible=!1;let cm=v29.qCo.material.uniforms;cm.tB.value=v29.rtA.texture,cm.tBl.value=sR.texture,cm.uT.value=h.current.animOff?3.7:now/1000,cm.uCA.value=0.0016+v29.impact*0.011,cm.uGr.value=h.current.animOff?0.012:(jt.current==="ultra"?0.05:0.032)+(h.current.director?0.05:0),cm.uScan.value=h.current.director?1:0,v29.qCo.visible=!0,d.setRenderTarget(null),d.render(v29.fsS,v29.fsC),v29.qCo.visible=!1,v29.frames++};v29.ok=!0;window.__v29post=v29}catch(v29e){v29.ok=!1}let v29Frame=(now)=>{let ox=0,oy=0,oz=0;if(v29.shake>0.003&&!h.current.animOff){let am=v29.shake*0.55;ox=(Math.random()-0.5)*am,oy=(Math.random()-0.5)*am,oz=(Math.random()-0.5)*am,g.position.x+=ox,g.position.y+=oy,g.position.z+=oz}let used=!1;if(v29.ok&&!v29.postOff&&(jt.current==="high"||jt.current==="ultra")){try{v29.render(now),used=!0}catch(v29e2){v29.ok=!1;try{d.setRenderTarget(null)}catch(v29e3){}}}if(!used)d.render(y,g);if(ox||oy||oz)g.position.x-=ox,g.position.y-=oy,g.position.z-=oz;v29.impact*=0.9,v29.shake*=0.86};let v29ImpactF=(s)=>{v29.impact=Math.min(1,v29.impact+s),v29.shake=Math.min(1,v29.shake+s),v29.fr=performance.now()+70};let v29SlowF=()=>{v29.sl=performance.now()+480};',
  'c0-post-setup');

// フレーム描画を v29Frame 経由に
rep(1237, 'd.render(y,g)}catch{}}', 'v29Frame(pe)}catch{}}', 'c0-frame-render');

// 戦闘発生フック（インパクト＋カメラバリエーション回転）
rep(1237,
  'if(we&&we.key!==be){be=we.key,ee();',
  'if(we&&we.key!==be){be=we.key,ee(),v29ImpactF(0.9),v29.camN=(v29.camN+1)%3;',
  'c0-fx-hook');
rep(1237,
  'oe.normalize(),Ne.copy(K).add(oe.multiplyScalar(30)).add(new F(0,17,12))',
  'oe.normalize(),Ne.copy(K).add(oe.multiplyScalar([30,23,38][v29.camN])).add(new F(0,[17,9,24][v29.camN],[12,21,5][v29.camN]))',
  'c0-cam-variety');

// 陥落時はスローモーション
rep(1237, 'Ht=(pe,De)=>{if(!re)return;', 'Ht=(pe,De)=>{if(!re)return;v29SlowF();', 'c0-capture-slowmo');

// ヒットストップ／スローモーション（⊿t スケール）
rep(1237,
  'er+=1,Vn(),',
  'er+=1,(pe<v29.fr?De=0:pe<v29.sl&&(De*=0.32)),Vn(),',
  'c0-hitstop');

// 自動劣化の2段階化（ポストOFF＋解像度→従来の全体劣化）
rep(1237,
  '!da&&pe-el>3500&&er>30&&Oa/er>0.034)da=!0,d.setPixelRatio(1),Ye.visible=!1,Ye2.visible=!1,v28Night.visible=!1,E.castShadow=!1,jt.current="low";',
  'pe-el>3500&&er>30&&Oa/er>0.034&&da<2){if(!da){da=1,v29.postOff=!0,d.setPixelRatio(Math.min(window.devicePixelRatio,1.25))}else{da=2,d.setPixelRatio(1),Ye.visible=!1,Ye2.visible=!1,v28Night.visible=!1,E.castShadow=!1,jt.current="low"}el=pe,er=0,Oa=0}',
  'c0-degrade-2stage');

// 画質 ultra の解像度・影
rep(1237,
  'd.setPixelRatio(De==="high"?Math.min(window.devicePixelRatio,2):De==="mid"?Math.min(window.devicePixelRatio,1.5):1)',
  'd.setPixelRatio(De==="high"||De==="ultra"?Math.min(window.devicePixelRatio,2):De==="mid"?Math.min(window.devicePixelRatio,1.5):1)',
  'c0-ultra-pixelratio');
rep(1237, 'let we=De==="high"?2048:1024', 'let we=De==="mid"||De==="low"?1024:2048', 'c0-ultra-shadow');

// パーティクル量（ultra）
rep(1237, 'jt.current==="low"?130:jt.current==="mid"?260:420', 'jt.current==="low"?130:jt.current==="mid"?260:jt.current==="ultra"?560:420', 'c0-ultra-explosion');
rep(1237, 'jt.current==="low"?90:300', 'jt.current==="low"?90:jt.current==="ultra"?430:300', 'c0-ultra-haze');

// MS造形の精細化（タイプ別: 0=ライフル/指揮官フィン, 1=シールド, 2=狙撃）
rep(1237,
  'for(let ue=0;ue<6;ue++){let ke=new ji,tt=new Ei({color:new _t(ue<3?K:oe),roughness:0.4,metalness:0.6,emissive:new _t(ue<3?K:oe),emissiveIntensity:0.35}),st=new it(new oa(0.55,0.85,0.4),tt);ke.add(st);let bt=new it(new oa(0.34,0.34,0.34),tt);bt.position.y=0.68,ke.add(bt);for(let un of[-0.45,0.45]){let vt=new it(new oa(0.2,0.85,0.2),tt);vt.position.set(un,-0.05,0),vt.rotation.z=un>0?-0.5:0.5,ke.add(vt);let Qe=new it(new oa(0.24,0.9,0.24),tt);Qe.position.set(un*0.55,-0.9,0),ke.add(Qe)}let P=new it(new Go(0.09,0.55,4),tt);P.position.y=1.05,ke.add(P);let rt=ue/6*Math.PI*2;ke.position.copy(we).add(new F(Math.cos(rt)*3.4,Math.sin(ue*2.1)*1.4,Math.sin(rt)*3.4)),ke.lookAt(we),ke.userData.spin=0.4+Math.random()*0.6,V.add(ke)}',
  'for(let ue=0;ue<6;ue++){let ke=new ji,tt=new Ei({color:new _t(ue<3?K:oe),roughness:0.4,metalness:0.6,emissive:new _t(ue<3?K:oe),emissiveIntensity:0.35}),dk=new Ei({color:3355443,roughness:0.55,metalness:0.65}),gl=new Ei({color:16763904,emissive:16763904,emissiveIntensity:2.6}),st=new it(new oa(0.55,0.85,0.4),tt);ke.add(st);let hatch=new it(new oa(0.3,0.06,0.42),dk);hatch.position.set(0,0.12,0),ke.add(hatch);let bt=new it(new oa(0.34,0.34,0.34),tt);bt.position.y=0.68,ke.add(bt);let eye=new it(new oa(0.2,0.045,0.05),gl);eye.position.set(0,0.7,0.18),ke.add(eye);if(ue===0){let fin=new it(new oa(0.05,0.3,0.22),tt);fin.position.set(0,0.98,0),ke.add(fin)}else if(ue===3){let dome=new it(new ui(0.13,10,8),dk);dome.position.y=0.88,ke.add(dome)}for(let un of[-0.45,0.45]){let sh=new it(new oa(0.36,0.3,0.44),tt);sh.position.set(un*1.15,0.52,0),sh.rotation.z=un>0?-0.18:0.18,ke.add(sh);let vt=new it(new oa(0.2,0.85,0.2),tt);vt.position.set(un,-0.05,0),vt.rotation.z=un>0?-0.5:0.5,ke.add(vt);let Qe=new it(new oa(0.24,0.9,0.24),tt);Qe.position.set(un*0.55,-0.9,0),ke.add(Qe)}let skirt=new it(new oa(0.6,0.3,0.46),dk);skirt.position.y=-0.52,ke.add(skirt);let bp=new it(new oa(0.44,0.6,0.18),dk);bp.position.set(0,0.15,-0.3),ke.add(bp);for(let un of[-0.13,0.13]){let th=new it(new Go(0.07,0.3,6),dk);th.position.set(un,-0.22,-0.34),th.rotation.x=Math.PI/2.4,ke.add(th);let tg=new it(new ui(0.045,8,6),gl);tg.position.set(un,-0.34,-0.42),ke.add(tg)}let P=new it(new Go(0.09,0.55,4),tt);P.position.y=1.05,ke.add(P);if(ue%3===0){let rf=new it(new oa(0.09,0.62,0.09),dk);rf.position.set(0.62,0.1,0.1),rf.rotation.z=0.5,rf.rotation.x=-0.5,ke.add(rf);let br=new it(new yr(0.028,0.028,0.5,5),dk);br.position.set(0.78,0.32,0.22),br.rotation.z=1.1,ke.add(br)}else if(ue%3===1){let sh2=new it(new oa(0.07,0.85,0.55),dk);sh2.position.set(-0.62,-0.1,0.05),sh2.rotation.z=0.5,ke.add(sh2);let se=new it(new oa(0.09,0.7,0.4),tt);se.position.set(-0.66,-0.1,0.05),se.rotation.z=0.5,ke.add(se)}else{let br2=new it(new yr(0.03,0.03,1.35,5),dk);br2.position.set(0.66,0.28,0.12),br2.rotation.z=1.25,ke.add(br2);let sc=new it(new oa(0.12,0.12,0.2),dk);sc.position.set(0.5,0.42,0.12),ke.add(sc)}let rt=ue/6*Math.PI*2;ke.position.copy(we).add(new F(Math.cos(rt)*3.4,Math.sin(ue*2.1)*1.4,Math.sin(rt)*3.4)),ke.lookAt(we),ke.userData.spin=0.4+Math.random()*0.6,V.add(ke)}',
  'c0-ms-detail');

// ビームの発射口・着弾グロー
rep(1237,
  'bt.userData.beamPhase=Math.random()*Math.PI*2,V.add(bt)}',
  'bt.userData.beamPhase=Math.random()*Math.PI*2,V.add(bt)}for(let ue=0;ue<2;ue++){let gs=v28Glow(ue?3.2:4.6);gs.position.copy(ue?De:we),gs.userData.beamPhase=Math.random()*Math.PI*2,V.add(gs)}',
  'c0-beam-glow');

// 爆発シェーダ（火球→残光→煙）
rep(1237,
  'let ye=new it(new ui(1.6,18,14),new $n({color:16771504,transparent:!0,opacity:0.85,depthWrite:!1}));if(ye.position.copy(we),ye.userData.flash=!0,V.add(ye),',
  'let ye=new it(new ui(1.6,18,14),new gr({uniforms:{uAge:{value:0}},vertexShader:"varying vec3 vNv;varying vec3 vMv;varying vec3 vLp;void main(){vNv=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vMv=mv.xyz;vLp=position;gl_Position=projectionMatrix*mv;}",fragmentShader:"uniform float uAge;varying vec3 vNv;varying vec3 vMv;varying vec3 vLp;float noi(vec3 q){return sin(q.x*3.4+uAge*2.2)*sin(q.y*3.0-uAge*1.9)*sin(q.z*3.7+uAge*1.4);}void main(){float n=noi(vLp*1.6)*0.5+0.5;float life=clamp(1.0-uAge/1.7,0.0,1.0);vec3 vd=normalize(-vMv);float fr=pow(1.0-abs(dot(normalize(vNv),vd)),1.5);vec3 c1=vec3(1.0,0.95,0.8);vec3 c2=vec3(1.0,0.52,0.13);vec3 c3=vec3(0.4,0.07,0.04);vec3 col=mix(c3,mix(c2,c1,smoothstep(0.3,0.9,n+life*0.35)),smoothstep(0.02,0.5,life));col=mix(col,vec3(0.13,0.12,0.12),smoothstep(0.28,0.0,life)*0.7);float a=(0.35+0.65*n)*(0.4+0.6*life);a*=1.0-fr*0.35;if(uAge>0.85)a*=1.0-smoothstep(0.85,1.7,uAge)*step(0.62,n)*0.85;gl_FragColor=vec4(col*(1.1+life*1.8),a);}",transparent:!0,depthWrite:!1}));if(ye.position.copy(we),ye.userData.flash=!0,V.add(ye),',
  'c0-fireball-shader');
rep(1237,
  'if(oe.userData.flash){let Ue=1+K*2.6;oe.scale.setScalar(Ue),oe.material.opacity=Math.max(0,0.85-K*0.42)}',
  'if(oe.userData.flash){let Ue=1+K*2.6;oe.scale.setScalar(Ue);if(oe.material.uniforms)oe.material.uniforms.uAge.value=K;else oe.material.opacity=Math.max(0,0.85-K*0.42)}',
  'c0-fireball-age');

// ---------- 1241: 戦闘カットイン ----------
rep(1241,
  'className:"fixed inset-0 z-[70] overflow-hidden bg-black/72"',
  'className:"fixed inset-0 z-[70] overflow-hidden bg-black/72 cutin-cam-"+((e.attacker.length+e.defender.length)%3)',
  'cutin-cam-variant');
rep(1241,
  'b("div",{className:"cutin-boom pointer-events-none absolute left-1/2 top-[34%] h-44 w-44 -translate-x-1/2 rounded-full"',
  'b("div",{className:"cutin-hitflash pointer-events-none absolute inset-0","aria-hidden":"true"}),b("div",{className:"cutin-boom pointer-events-none absolute left-1/2 top-[34%] h-44 w-44 -translate-x-1/2 rounded-full"',
  'cutin-hitflash');

// ---------- 1337: シネマティックのグレイン ----------
rep(1337,
  '"wipe-"+(n?.key??0)),',
  '"wipe-"+(n?.key??0)),b("div",{className:"v29-grain pointer-events-none absolute inset-0 z-20","aria-hidden":"true"}),',
  'cine-grain');

// ---------- 1361 / 1472: パネル質感 ----------
rep(1361,
  'className:"border border-[var(--border)] bg-[var(--surface)] p-4 v28-glass"',
  'className:"border border-[var(--border)] bg-[var(--surface)] p-4 v28-glass v29-panel"',
  'report-panel');
rep(1472,
  'border-2 border-[var(--amber)] bg-[var(--surface)] p-4 v28-glass v28-hero',
  'border-2 border-[var(--amber)] bg-[var(--surface)] p-4 v28-glass v28-hero v29-panel',
  'life-hero-panel');

// ---------- 1477: 画質「最高」／ロゴ／レポート ----------
rep(1477,
  '[["auto","自動"],["high","高"],["mid","中"],["low","低"]]',
  '[["auto","自動"],["ultra","最高"],["high","高"],["mid","中"],["low","低"]]',
  'qa-quality-ultra');
rep(1477,
  'className:"logo-in mt-2 text-3xl font-bold leading-tight"',
  'className:"logo-in v29-logo mt-2 text-3xl font-bold leading-tight"',
  'qa-logo-glitch');
rep(1477,
  '潜入・暗殺（前提スキル必須・準備制）。',
  '潜入・暗殺（前提スキル必須・準備制）。 ビジュアル強化第3弾（v29）：Three.jsコアのみで組んだカスタムポストプロセス（ブルーム／色収差／ビネット／フィルムグレイン＋スキャンライン／ACES＋露出補正、使えない環境では通常描画へ自動フォールバック）／艦船・MS・要塞・コロニーのプロシージャル精細化と地球・惑星・雲テクスチャの高精細化／爆発シェーダ（火球→残光→煙の段階表現）／戦闘時のヒットストップ・画面シェイク・陥落スローモーションとカットインのカメラバリエーション3種／画質に「最高」を追加し、自動劣化はポスト処理→解像度→全体の順に段階化。',
  'qa-report-v29');

writeFileSync(path, texts.join('\n'));
console.log('edit-ui-v29 applied');
