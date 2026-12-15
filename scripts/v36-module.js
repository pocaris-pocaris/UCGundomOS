// v36 visual module: sun cycle, damage smoke/fire, fleets, orbital traffic, weather,
// replay buttons, attract mode, photo mode host, life vitals, faction history graph,
// camera director AI. UI/render layer only: no engine, save-format or audit changes.
function v36AnimOff(){try{return !!document.querySelector(".anim-off")}catch(_){return !1}}
function v36Quality(){return window.__V36Q||"high"}
function v36Tex(draw){let cv=document.createElement("canvas");cv.width=64;cv.height=64;let c=cv.getContext("2d");draw(c);return new Bo(cv)}
function v36SoftTex(rgba){return v36Tex((c)=>{let g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,rgba[0]);g.addColorStop(1,rgba[1]);c.fillStyle=g;c.fillRect(0,0,64,64)})}
let v36SmokeTex=null,v36FlameTex=null,v36DotTex=null;
function v36Textures(){if(!v36SmokeTex){v36SmokeTex=v36SoftTex(["rgba(200,200,205,0.85)","rgba(200,200,205,0)"]);v36FlameTex=v36SoftTex(["rgba(255,190,80,0.95)","rgba(255,80,20,0)"]);v36DotTex=v36SoftTex(["rgba(255,255,255,0.9)","rgba(255,255,255,0)"])}}
// ---------- board registry (called from Board3D rebuild) ----------
let v36Boards=[];window.__V36BS=v36Boards;
window.__V36BR=function(reg){try{
  let old=v36Boards.find((x)=>x.grp===reg.grp);
  if(!old){v36Boards.push({grp:reg.grp,pos:reg.pos,scene:reg.scene,fleets:null,traffic:null,weather:null,damage:null,lastSig:""});if(v36Boards.length>4)v36Boards.splice(0,v36Boards.length-4)}
}catch(_){}};
// ---------- perf governor ----------
let v36Perf={ema:16,level:0,frames:0,goodFrames:0};window.__V36PERF=v36Perf;
function v36PerfLevel(){let q=v36Quality();let base=q==="low"?2:q==="medium"?1:0;return Math.max(base,v36Perf.level)}
function v36PerfTick(dt){let p=v36Perf;p.ema=p.ema*0.95+dt*0.05;p.frames++;
  if(p.frames%240===0){if(p.ema>27&&p.level<2){p.level++;p.goodFrames=0}else if(p.ema<13){p.goodFrames+=240;if(p.goodFrames>=720&&p.level>0){p.level--;p.goodFrames=0}}else p.goodFrames=0}
  if(document.hidden)p.ema=16}
// ---------- sun cycle ----------
let v36SunAngle=0,v36LastT=0;
function v36SunTick(now){
  requestAnimationFrame(v36SunTick);
  let dt=v36LastT?Math.min(100,now-v36LastT):16;v36LastT=now;v36PerfTick(dt);
  let S=window.__V36SUN;
  if(S&&S.A&&S.E&&!v36AnimOff()&&!document.hidden){
    v36SunAngle+=dt/1000*(Math.PI*2/360); // one full terminator sweep per ~6 minutes
    let a=S.A;let x=a.x,z=a.z;let c=Math.cos(dt/1000*(Math.PI*2/360)),s=Math.sin(dt/1000*(Math.PI*2/360));
    let nx=x*c-z*s,nz=x*s+z*c;a.x=nx;a.z=nz;a.normalize();
    S.E.position.copy(a).multiplyScalar(S.dist||300);
    if(S.D)S.D.position.copy(a).multiplyScalar(430);
  }
  v36BoardsTick(now);
}
requestAnimationFrame(v36SunTick);
// ---------- board effects ----------
function v36Sprite(tex,color,size,op){let m=new Au({map:tex,color:color,transparent:!0,opacity:op,depthWrite:!1,blending:Us});let s=new Vh(m);s.scale.set(size,size,1);return s}
function v36Ship(color,scale){let g=new ji();let mat=new Ei({color:color,roughness:.5,metalness:.6,emissive:color,emissiveIntensity:.25});
  let hull=new it(new oa(2.6*scale,.7*scale,.8*scale),mat);g.add(hull);
  let bow=new it(new Go(.45*scale,1.1*scale,4),mat);bow.rotation.z=-Math.PI/2;bow.position.x=1.8*scale;g.add(bow);
  let mast=new it(new yr(.09*scale,.09*scale,1.1*scale,6),mat);mast.position.y=.8*scale;g.add(mast);
  let eng=v36Sprite(v36DotTex,0x9fd8ff,1.1*scale,.9);eng.position.x=-1.6*scale;g.add(eng);return g}
function v36BuildFleets(bd,g){let grp=new ji();bd.grp.add(grp);let fleets=[];
  try{let fids=Object.keys(g.factions).filter((f)=>f!=="neutral"&&g.factions[f]&&g.factions[f].alive);
    fids.sort((a,c)=>Jt(g,c).length-Jt(g,a).length);fids=fids.slice(0,6);
    for(let fid of fids){let terr=Jt(g,fid);if(!terr.length)continue;
      terr.sort((a,c)=>((g.territories[c]&&g.territories[c].garrison)||0)-((g.territories[a]&&g.territories[a].garrison)||0));
      let home=terr[0],hp=bd.pos[home];if(!hp)continue;let col=new _t(Y(fid).color).getHex();
      let fg=new ji();let flag=v36Ship(col,1.15);fg.add(flag);let escorts=[];
      for(let k=0;k<3;k++){let es=v36Ship(col,.62);fg.add(es);escorts.push(es)}
      let trailGeo=new Gn();let seedPts=[];for(let sp=0;sp<24;sp++)seedPts.push(hp.clone());trailGeo.setFromPoints(seedPts);
      let trail=new Ps(trailGeo,new Ls({color:col,transparent:!0,opacity:.55}));bd.grp.add(trail);
      grp.add(fg);fleets.push({fid,home,grp:fg,flag,escorts,trail,phase:Math.random()*6.28,center:hp.clone()});}
  }catch(_){}
  return {grp,fleets}}
function v36BuildTraffic(bd,g){let grp=new ji();bd.grp.add(grp);let ships=[];
  try{let ids=Object.keys(bd.pos).filter((id)=>{let z=(ft(id)||{}).zone;return z==="space"||z==="moon"||z==="asteroid"});
    let pairs=[];for(let i=0;i<ids.length&&pairs.length<10;i++)for(let j=i+1;j<ids.length&&pairs.length<10;j++){let a=bd.pos[ids[i]],c=bd.pos[ids[j]];let d=a.distanceTo(c);if(d>18&&d<95)pairs.push([a,c])}
    for(let k=0;k<Math.min(12,pairs.length*2);k++){let pr=pairs[k%pairs.length];let a=pr[0],c=pr[1];
      let mid=a.clone().add(c).multiplyScalar(.5);let away=mid.clone().normalize().multiplyScalar(10+((k*7)%14));mid.add(away);
      let ship=v36Ship(k%3===0?0xffd23f:0xbfd9ff,.4);grp.add(ship);
      ships.push({a,c,mid,ship,t:(k*0.173)%1,sp:.008+((k*13)%10)*.0012,dir:k%2?1:-1});}
  }catch(_){}
  return {grp,ships}}
const V36WEATHER={northam:"snow",lhasa:"snow",europe:"snow",jaburo:"rain",asia:"rain",japan:"rain",oceania:"rain",newguinea:"rain",belfast:"rain",hickory:"rain",africa:"sand",dakar:"sand",kilimanjaro:"sand",odessa:"sand",trinton:"sand"};
function v36BuildWeather(bd){let grp=new ji();bd.grp.add(grp);let fields=[];
  try{for(let id of Object.keys(V36WEATHER)){let p=bd.pos[id];if(!p)continue;let kind=V36WEATHER[id];
      let col=kind==="snow"?0xffffff:kind==="rain"?0x7fb2ff:0xd8a860;let parts=[];
      for(let k=0;k<4;k++){let s=v36Sprite(v36DotTex,col,kind==="rain"?.55:.8,kind==="rain"?.5:.65);s.position.copy(p).add(new F((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5));grp.add(s);parts.push({s,seed:Math.random()*10,base:p})}
      fields.push({kind,parts});}
  }catch(_){}
  return {grp,fields}}
function v36DamageSig(g){try{let s=g.year*12+g.month;let d=0;for(let id of Object.keys(g.territories||{}))d+=(g.territories[id].damage||0);let bc=0;try{let m=v34BattleCounts(g);for(let k of Object.keys(m))bc+=m[k]}catch(_){}
    return s+"|"+Math.round(d)+"|"+bc}catch(_){return ""}}
function v36BuildDamage(bd,g){let grp=new ji();bd.grp.add(grp);let sites=[];
  try{let counts={};try{counts=v34BattleCounts(g)}catch(_){}
    let scored=Object.keys(bd.pos).map((id)=>({id,dmg:(g.territories[id]&&g.territories[id].damage)||0,bt:counts[id]||0})).filter((x)=>x.dmg>=20||x.bt>=2);
    scored.sort((a,c)=>(c.dmg+c.bt*14)-(a.dmg+a.bt*14));scored=scored.slice(0,12);
    for(let sc of scored){let p=bd.pos[sc.id];let inten=Math.min(1,.3+sc.dmg/110+sc.bt*.12);let parts=[];
      for(let k=0;k<4;k++){let sm=v36Sprite(v36SmokeTex,0x555a60,2.6+inten*2.6,.34*inten);sm.position.copy(p).add(new F((Math.random()-.5)*2.4,1+Math.random()*2,(Math.random()-.5)*2.4));grp.add(sm);parts.push({s:sm,seed:Math.random()*10,base:p,flame:!1})}
      for(let k=0;k<2;k++){let fl=v36Sprite(v36FlameTex,0xffa040,1.5+inten*1.6,.8*inten);fl.position.copy(p).add(new F((Math.random()-.5)*1.6,.6+Math.random(),(Math.random()-.5)*1.6));grp.add(fl);parts.push({s:fl,seed:Math.random()*10,base:p,flame:!0})}
      sites.push({parts,inten});}
  }catch(_){}
  return {grp,sites}}
function v36DisposeGrp(o){try{o.traverse((c)=>{if(c.geometry)c.geometry.dispose();if(c.material){(Array.isArray(c.material)?c.material:[c.material]).forEach((m)=>m.dispose())}})}catch(_){}}
function v36BoardsTick(now){
  let g=window.__WG;if(!g)return;let lvl=v36PerfLevel();let off=v36AnimOff()||document.hidden;let t=now/1000;
  for(let bd of v36Boards){
    try{
      let sig=v36DamageSig(g);
      if(sig!==bd.lastSig){bd.lastSig=sig;
        if(bd.fleets){bd.grp.remove(bd.fleets.grp);v36DisposeGrp(bd.fleets.grp);for(let f of bd.fleets.fleets){bd.grp.remove(f.trail);v36DisposeGrp(f.trail)}bd.fleets=null}
        if(bd.traffic){bd.grp.remove(bd.traffic.grp);v36DisposeGrp(bd.traffic.grp);bd.traffic=null}
        if(bd.damage){bd.grp.remove(bd.damage.grp);v36DisposeGrp(bd.damage.grp);bd.damage=null}
        v36Textures();
        if(lvl<2)bd.fleets=v36BuildFleets(bd,g);
        if(lvl<1)bd.traffic=v36BuildTraffic(bd,g);
        if(!bd.weather)bd.weather=v36BuildWeather(bd);
        bd.damage=v36BuildDamage(bd,g);
      }
      if(off)continue;
      if(bd.fleets&&lvl<2){for(let f of bd.fleets.fleets){let ang=t*.12+f.phase;let R=6.5;
          f.grp.position.copy(f.center).add(new F(Math.cos(ang)*R,1.6+Math.sin(t*.7+f.phase)*.5,Math.sin(ang)*R));
          f.grp.rotation.y=-ang;f.flag.position.set(0,0,0);
          f.escorts.forEach((es,k)=>{let back=(k+1)*1.9;es.position.set(-back,(k%2?.35:-.35),(k===1?1.5:-1.5)*(k===2?1.4:1))});
          let pos=f.trail.geometry.attributes.position;for(let i=23;i>0;i--){pos.setXYZ(i,pos.getX(i-1),pos.getY(i-1),pos.getZ(i-1))}
          let wp=new F();f.grp.getWorldPosition(wp);bd.grp.worldToLocal(wp);pos.setXYZ(0,wp.x,wp.y,wp.z);pos.needsUpdate=!0;}}
      if(bd.traffic&&lvl<1){for(let sh of bd.traffic.ships){sh.t+=sh.sp*sh.dir*.016;if(sh.t>1){sh.t=1;sh.dir=-1}if(sh.t<0){sh.t=0;sh.dir=1}
          let u=sh.t,v=1-u;let p=new F(v*v*sh.a.x+2*v*u*sh.mid.x+u*u*sh.c.x,v*v*sh.a.y+2*v*u*sh.mid.y+u*u*sh.c.y,v*v*sh.a.z+2*v*u*sh.mid.z+u*u*sh.c.z);
          sh.ship.position.copy(p);let nxt=sh.dir>0?sh.c:sh.a;sh.ship.lookAt(nxt)}}
      if(bd.weather&&lvl<1){for(let fd of bd.weather.fields)for(let pt of fd.parts){let sp=fd.kind==="rain"?7:fd.kind==="snow"?1.6:3.2;
          pt.s.position.y-=sp*.016;pt.s.position.x+=Math.sin(t*1.3+pt.seed)*(fd.kind==="sand"?.05:.012);
          if(pt.s.position.y<pt.base.y-1){pt.s.position.y=pt.base.y+3.6;pt.s.position.x=pt.base.x+(Math.random()-.5)*5;pt.s.position.z=pt.base.z+(Math.random()-.5)*5}}}
      if(bd.damage){for(let st of bd.damage.sites)for(let pt of st.parts){if(pt.flame){pt.s.material.opacity=(.45+.4*Math.sin(t*9+pt.seed*7))*st.inten;let sc=1.3+Math.sin(t*11+pt.seed)*0.3;pt.s.scale.set(sc*1.4,sc*1.4,1)}
          else{pt.s.position.y+=.014;pt.s.material.opacity=.3*st.inten*(1-((pt.s.position.y-pt.base.y)%3)/3.4);if(pt.s.position.y>pt.base.y+4.4)pt.s.position.y=pt.base.y+.8}}}
    }catch(_){}
  }
}
// ---------- character status icons ----------
function v36Icons(g,pid,def,compact){
  let out=[];try{let ps=g.pilots&&g.pilots[pid];let rd=g.pilotRides&&g.pilotRides[pid];
    if(rd&&rd.wounded)out.push(["✚負傷","#ff5d73"]);
    if(ps&&ps.status==="療養中")out.push(["療養","#ffd23f"]);
    if(ps&&typeof ps.fatigue==="number"){if(ps.fatigue>=85)out.push(["疲労限界","#ff5d73"]);else if(ps.fatigue>=60)out.push(["疲労","#ffd23f"])}
    if(rd&&typeof rd.ntAwakening==="number"){if(rd.ntAwakening>=60)out.push(["NT覚醒","#7ee0ff"]);else if(rd.ntAwakening>=35)out.push(["NT","#7ee0ff"])}
    if(ps&&ps.status==="離反")out.push(["離反","#ff9d5c"]);
    if(rd&&typeof rd.morale==="number"&&rd.morale<=25)out.push(["士気低下","#ff9d5c"]);
  }catch(_){}
  if(!out.length)return null;
  return b("span",{className:"inline-flex flex-wrap gap-1 align-middle",children:out.slice(0,3).map(([label,col])=>b("span",{className:"mono border px-1 text-[9px] leading-4",style:{color:col,borderColor:col},children:label},label))},"v36icons");
}
// ---------- battle replay ----------
function v36BattleLogs(g,en){try{let kw=/攻撃|侵攻|陥落|防衛|交戦|戦闘|撃破|進撃/;
    let logs=(g.log||[]).filter((l)=>l.date===en.date&&kw.test(l.text||""));
    if(!logs.length&&kw.test((en.title||"")+" "+(en.narration||"")))logs=[{date:en.date,text:(en.title||"")+" ― "+(en.narration||"")}];
    return logs}catch(_){return[]}}
function v36FactionIn(g,text,exclude){let ids=Object.keys(g.factions).filter((f)=>f!=="neutral"&&f!==exclude);
  let best=null,bestLen=0;for(let f of ids){for(let nm of [Y(f).name,Y(f).short]){if(nm&&text.includes(nm)&&nm.length>bestLen){best=f;bestLen=nm.length}}}
  return best}
function v36ComputeReplay(g,en){let logs=v36BattleLogs(g,en);if(!logs.length)return null;
  let text=logs.map((l)=>l.text).join(" ");
  let to=null;try{to=v34ChronicleBase(en)}catch(_){}
  if(!to){try{to=v34FindBase(text)}catch(_){}}
  if(!to)return null;
  let atk=v36FactionIn(g,text,null);let def=null;
  let owner=g.territories&&g.territories[to]&&g.territories[to].faction;
  if(owner&&owner!==atk)def=owner;if(!def)def=v36FactionIn(g,text,atk);
  let from=null;if(atk){let cands=Jt(g,atk).filter((x)=>x!==to);if(cands.length)from=cands[0]}
  if(!from){let others=Object.keys(g.territories||{}).filter((x)=>x!==to&&g.territories[x].faction&&g.territories[x].faction!=="neutral");from=others[0]||null}
  if(!from)return null;
  let an=atk?Y(atk).short:"攻撃側",dn=def?Y(def).short:"防衛側",bn=(ft(to)||{}).name||to;
  let lines=[{speaker:an+" 指揮官",text:bn+"方面、全機突撃！ 目標を制圧する！"},{speaker:dn+" 守備隊",text:"敵襲！ "+bn+"を死守せよ、迎撃開始！"},{speaker:"戦況",text:logs[logs.length-1].text}];
  return {fx:{from,to,key:Date.now(),label:an+" vs "+dn+" ― "+bn},lines,attacker:an,defender:dn,place:bn,result:logs[logs.length-1].text,colorA:atk?Y(atk).color:"#9db1c7",colorD:def?Y(def).color:"#9db1c7"}}
function v36ReplayBtn(g,en){
  let logs=v36BattleLogs(g,en);if(!logs.length)return null;
  return b("button",{type:"button",className:"mono mt-1 ml-2 border border-[var(--red)] px-2 py-0.5 text-[11px] text-[var(--red)]",onClick:()=>{try{
      let rp=v36ComputeReplay(g,en);if(!rp)return;
      if(window.__V36UI&&window.__V36UI.startReplay)window.__V36UI.startReplay(rp);
      try{let tab=document.querySelector('[aria-label="タブ 作戦盤"]');if(tab&&!document.querySelector(".v36-boardwrap canvas"))tab.click()}catch(_){}
      setTimeout(()=>{try{window.__V34HL&&window.__V34HL(rp.fx.to)}catch(_){}} ,60);
    }catch(_){}} ,children:"▶ リプレイ"},"replaybtn");
}
// ---------- faction history recording ----------
function v36HistKey(g){return "uc-worldos-v36-hist-"+(g.scenarioId||"?")+"-"+(g.seed||0)+"-"+(g.player||"?")+"-"+(g.worldline||"main")}
function v36RecordHist(g){try{let key=v36HistKey(g);let turn=g.year*12+g.month;
    let raw=localStorage.getItem(key);let arr=raw?JSON.parse(raw):[];
    if(arr.length&&arr[arr.length-1].turn===turn)return;
    let snap={turn,date:ct(g.year,g.month),f:{}};
    for(let fid of Object.keys(g.factions)){if(fid==="neutral")continue;let fa=g.factions[fid];snap.f[fid]=[Jt(g,fid).length,Math.round(gi(g,fid)),Math.round(fa.funds||0)]}
    arr.push(snap);if(arr.length>300)arr=arr.slice(arr.length-300);
    localStorage.setItem(key,JSON.stringify(arr));
  }catch(_){}}
setInterval(()=>{let g=window.__WG;if(g)v36RecordHist(g)},1500);
// ---------- camera director AI ----------
let v36ManualUntil=0,v36LastTurnSeen=-1,v36JumpSeq=0;
try{document.addEventListener("pointerdown",()=>{v36ManualUntil=Date.now()+20000},{passive:!0})}catch(_){}
setInterval(()=>{try{
  if(localStorage.getItem("uc-worldos-v36-director")==="off")return;
  if(document.hidden)return;
  let root=document.querySelector(".screen-in");if(!root)return;
  let mode=root.getAttribute("data-mode");if(mode!=="watch"&&mode!=="proxy")return;
  if(document.querySelector('[aria-label="AI観戦シネマティック画面"]'))return;
  if(Date.now()<v36ManualUntil)return;
  let g=window.__WG;if(!g)return;
  let turn=g.year*12+g.month;if(turn===v36LastTurnSeen)return;v36LastTurnSeen=turn;
  let bid=null;let ch=g.chronicle&&g.chronicle[g.chronicle.length-1];
  if(ch&&ch.date===ct(g.year,g.month)){try{bid=v34ChronicleBase(ch)}catch(_){}}
  if(!bid){let logs=(g.log||[]).filter((l)=>l.date===ct(g.year,g.month)&&/攻撃|侵攻|陥落|防衛|交戦|戦闘/.test(l.text||""));
    for(let l of logs){try{bid=v34FindBase(l.text)}catch(_){}if(bid)break}}
  if(bid){window.__V36JUMP={key:++v36JumpSeq,focus:bid};let mine=bid;setTimeout(()=>{if(window.__V36JUMP&&window.__V36JUMP.focus===mine)window.__V36JUMP=null},5200)}
}catch(_){}},1000);
// ---------- graph panel ----------
function V36GraphBtn(e){return b("button",{type:"button",onClick:()=>{try{window.__V36UI&&window.__V36UI.openGraph()}catch(_){}},className:"mono mt-3 w-full border border-[var(--accent)] px-3 py-2 text-sm text-[var(--accent)]",children:"勢力盛衰グラフを開く（領地・戦力・資金の推移）"})}
function V36GraphPanel(e){let g=e.game,[metric,setMetric]=Te(0),[hidden,setHidden]=Te({});
  let arr=[];try{arr=JSON.parse(localStorage.getItem(v36HistKey(g))||"[]")}catch(_){}
  if(g&&(!arr.length||arr[arr.length-1].turn!==g.year*12+g.month)){let snap={turn:g.year*12+g.month,date:ct(g.year,g.month),f:{}};for(let fid of Object.keys(g.factions)){if(fid==="neutral")continue;snap.f[fid]=[Jt(g,fid).length,Math.round(gi(g,fid)),Math.round(g.factions[fid].funds||0)]}arr=[...arr,snap]}
  let fids=Object.keys(g.factions).filter((f)=>f!=="neutral");
  fids.sort((a,c)=>((arr.length?arr[arr.length-1].f[c]?.[metric]||0:0))-((arr.length?arr[arr.length-1].f[a]?.[metric]||0:0)));
  let W=640,H=280,PL=8,PR=8,PT=10,PB=18;
  let t0=arr.length?arr[0].turn:0,t1=arr.length?arr[arr.length-1].turn:1;if(t1<=t0)t1=t0+1;
  let vmax=1;for(let s of arr)for(let f of fids)vmax=Math.max(vmax,(s.f[f]&&s.f[f][metric])||0);
  let X=(t)=>PL+(W-PL-PR)*(t-t0)/(t1-t0),Yv=(v)=>PT+(H-PT-PB)*(1-v/vmax);
  let metricNames=["領地","戦力","資金"];
  return w("div",{className:"fixed inset-0 z-[65] flex items-center justify-center bg-black/70 p-3",role:"dialog","aria-label":"勢力盛衰グラフ",children:
    w("div",{className:"v29-panel max-h-[92dvh] w-full max-w-3xl overflow-y-auto border border-[var(--border)] bg-[var(--surface)] p-4",children:[
      w("div",{className:"flex flex-wrap items-center gap-2",children:[
        b("h3",{className:"mono text-sm font-bold text-[var(--amber)]",children:"勢力盛衰グラフ"}),
        b("span",{className:"mono text-[11px] text-[var(--dim)]",children:arr.length?arr[0].date+" 〜 "+arr[arr.length-1].date+"（"+arr.length+"か月分・この端末に記録）":"記録なし"}),
        b("span",{className:"ml-auto flex gap-1",children:metricNames.map((nm,mi)=>b("button",{type:"button",onClick:()=>setMetric(mi),className:"mono border px-2 py-1 text-[11px] "+(metric===mi?"border-[var(--accent)] text-[var(--accent)]":"border-[var(--border)] text-[var(--dim)]"),children:nm},nm))}),
        b("button",{type:"button","aria-label":"勢力盛衰グラフを閉じる",onClick:e.onClose,className:"mono border border-[var(--border)] px-3 py-1 text-sm",children:"閉じる"})]}),
      arr.length<2?b("p",{className:"mt-3 text-sm text-[var(--dim)]",children:"推移データは月が進むごとに記録されます。少し進行してから開くと折れ線が伸びていきます。"}):
      b("svg",{viewBox:"0 0 "+W+" "+H,className:"mt-3 w-full border border-[#16202e] bg-black/40",children:[
        ...[0,.25,.5,.75,1].map((r)=>b("line",{x1:PL,x2:W-PR,y1:Yv(vmax*r),y2:Yv(vmax*r),stroke:"#1d2c40","strokeWidth":1},r)),
        ...fids.filter((f)=>!hidden[f]).map((fid)=>{let pts=arr.filter((s)=>s.f[fid]).map((s)=>X(s.turn)+","+Yv(s.f[fid][metric])).join(" ");
          return b("polyline",{points:pts,fill:"none",stroke:Y(fid).color,"strokeWidth":fid===g.player?2.6:1.4,opacity:fid===g.player?1:.75},fid)}),
        b("text",{x:W-PR,y:H-4,fill:"#5b7186","fontSize":10,"textAnchor":"end",children:arr[arr.length-1].date}),
        b("text",{x:PL,y:H-4,fill:"#5b7186","fontSize":10,children:arr[0].date})]}),
      w("div",{className:"mt-2 flex flex-wrap gap-1.5",children:fids.map((fid)=>b("button",{type:"button",onClick:()=>setHidden((h)=>({...h,[fid]:!h[fid]})),className:"mono border px-2 py-1 text-[11px]",style:{color:hidden[fid]?"#5b7186":Y(fid).color,borderColor:Y(fid).color,opacity:hidden[fid]?.45:1},children:[Y(fid).short," ",arr.length?(arr[arr.length-1].f[fid]?.[metric]??0):0]},fid))}),
      b("p",{className:"mt-2 text-[11px] leading-5 text-[var(--dim)]",children:"凡例タップで表示／非表示。記録はこの端末のローカル保存（セーブデータには含まれません）。"})
    ]})});
}
// ---------- attract mode ----------
function V36Attract(){
  let [active,setActive]=Te(!1),[beat,setBeat]=Te(0),[fx,setFx]=Te(null),[jump,setJump]=Te(null);
  let demoRef=Ln(null);if(!demoRef.current){try{demoRef.current=Ql("side7","fed",20261215)}catch(_){demoRef.current=null}}
  Dn(()=>{let idle=null;let arm=()=>{clearTimeout(idle);idle=setTimeout(()=>setActive(!0),45000)};
    let onAct=()=>{setActive(!1);arm()};
    arm();window.addEventListener("pointerdown",onAct);window.addEventListener("keydown",onAct);
    return ()=>{clearTimeout(idle);window.removeEventListener("pointerdown",onAct);window.removeEventListener("keydown",onAct)}},[]);
  Dn(()=>{if(!active)return;let g=demoRef.current;if(!g)return;
    let bases=Object.keys(g.territories||{});
    let id=setInterval(()=>{setBeat((v)=>v+1);
      if(bases.length>2){let to=bases[Math.floor(Math.random()*bases.length)];setJump({key:Date.now(),focus:to});
        if(Math.random()<.7){let from=bases[Math.floor(Math.random()*bases.length)];if(from!==to)setFx({from,to,key:Date.now()+1,label:"デモ交戦"})}}
    },6000);
    return ()=>clearInterval(id)},[active]);
  if(!active||!demoRef.current)return null;
  let g=demoRef.current;let works=[];try{works=zt.map((x)=>x.title)}catch(_){}
  let fidList=Object.keys(g.factions).filter((f)=>f!=="neutral"&&g.factions[f].alive);
  let line=beat%2===0?(works.length?works[beat%works.length]:"宇宙世紀"):(fidList.length?Y(fidList[beat%fidList.length]).name+" ― その興亡を見よ":"宇宙世紀 WorldOS");
  return w("div",{className:"fixed inset-0 z-[70] bg-black",role:"dialog","aria-label":"アトラクトモード（観戦デモ）",children:[
    b(C0,{game:g,selected:jump?jump.focus:"side7",onSelect:()=>{},battleFx:fx,jump:jump,displayMode:"3d",quality:v36Quality(),animOff:!1},"attractboard"),
    w("div",{className:"pointer-events-none absolute inset-x-0 bottom-[10%] px-4 text-center",children:[
      b("p",{className:"mono text-lg font-bold text-white sm:text-2xl",children:"宇宙世紀 WorldOS"}),
      b("p",{className:"mono mt-2 text-sm text-[var(--amber)]",children:line})]}),
    b("p",{className:"mono absolute bottom-3 right-3 text-[11px] text-[var(--dim)]",children:"操作するとタイトルへ戻ります"})]});
}
// ---------- photo save ----------
function v36SavePhoto(){
  let g=window.__WG;let cv=document.querySelector(".v36-boardwrap canvas");
  if(!cv){window.__V36NOTE="作戦盤が表示されていないため保存できませんでした";return}
  requestAnimationFrame(()=>{try{
    let W=cv.width,H=cv.height;let scale=Math.min(1,1280/W);let bw=Math.round(W*scale),bh=Math.round(H*scale);
    let out=document.createElement("canvas");out.width=bw;out.height=bh+68;let ctx=out.getContext("2d");
    ctx.fillStyle="#000";ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(cv,0,0,bw,bh);
    ctx.fillStyle="#050a12";ctx.fillRect(0,bh,out.width,68);
    let ch=g&&g.chronicle&&g.chronicle.length?g.chronicle[g.chronicle.length-1]:null;
    ctx.fillStyle="#ffd23f";ctx.font="bold 22px sans-serif";ctx.fillText(ch?ch.title:"宇宙世紀 WorldOS",16,bh+30);
    ctx.fillStyle="#cfe3ff";ctx.font="16px sans-serif";
    ctx.fillText((ch?ch.date:(g?ct(g.year,g.month):""))+"  "+((g&&g.worldlineLabel)||""),16,bh+56);
    let a=document.createElement("a");a.download="uc-worldos-photo.png";a.href=out.toDataURL("image/png");a.click();
    window.__V36NOTE="フォトを保存しました";
  }catch(err){window.__V36NOTE="保存に失敗しました: "+((err&&err.message)||err)}});
}
// ---------- host: toolbar / vitals / replay overlay / graph / photo ----------
function V36Host(e){
  let [tick,setTick]=Te(0),[replay,setReplay]=Te(null),[graph,setGraph]=Te(!1),[photo,setPhoto]=Te(!1),
      [dirOn,setDirOn]=Te(()=>{try{return localStorage.getItem("uc-worldos-v36-director")!=="off"}catch(_){return !0}});
  Dn(()=>{let id=setInterval(()=>setTick((t)=>t+1),900);return ()=>clearInterval(id)},[]);
  Dn(()=>{window.__V36UI={openGraph:()=>setGraph(!0),startReplay:(rp)=>{window.__V36FX=rp.fx;setReplay(rp);setTimeout(()=>{if(window.__V36FX===rp.fx)window.__V36FX=null},6500)}};
    return ()=>{window.__V36UI=null}},[]);
  Dn(()=>{try{document.body.classList.toggle("v36-photo",photo)}catch(_){}
    return ()=>{try{document.body.classList.remove("v36-photo")}catch(_){}}},[photo]);
  let g=window.__WG||e.game;let view="",mode="";
  try{let el=document.querySelector(".screen-in");if(el){view=el.getAttribute("data-view")||"";mode=el.getAttribute("data-mode")||""}}catch(_){}
  let showVitals=view==="life"&&g&&g.life&&g.life.pilotId;
  let kids=[];
  // toolbar
  kids.push(w("div",{className:"v36-toolbar"+(showVitals?" v36-toolbar-lift":""),children:[
    b("button",{type:"button",onClick:()=>setGraph(!0),className:"v36-tbtn",children:"盛衰グラフ"},"tb1"),
    b("button",{type:"button",onClick:()=>{if(photo){setPhoto(!1)}else{setPhoto(!0);setTimeout(v36SavePhoto,450)}},className:"v36-tbtn"+(photo?" v36-tbtn-on":""),children:photo?"フォト終了":"フォト保存"},"tb2"),
    b("button",{type:"button",onClick:()=>{let nx=!dirOn;setDirOn(nx);try{localStorage.setItem("uc-worldos-v36-director",nx?"on":"off")}catch(_){}},className:"v36-tbtn"+(dirOn?" v36-tbtn-on":""),children:"監督AI "+(dirOn?"ON":"OFF")},"tb3"),
    window.__V36NOTE?b("span",{className:"v36-note",children:window.__V36NOTE},"tbn"):null]}),"toolbar");
  // life vitals bar
  if(showVitals){
    let L=g.life,pd=en(g),ps=g.pilots&&g.pilots[L.pilotId],rd=g.pilotRides&&g.pilotRides[L.pilotId];
    let dir=(L.directives||[]).find((d)=>d.status==="active");
    let chips=[];
    chips.push([pd?pd.name:"主人公",null]);
    if(L.rank)chips.push([L.rank,null]);
    if(typeof L.actionsLeft==="number")chips.push(["行動 "+L.actionsLeft,null]);
    if(ps&&typeof ps.fatigue==="number")chips.push(["疲労 "+Math.round(ps.fatigue),ps.fatigue>=85?"#ff5d73":ps.fatigue>=60?"#ffd23f":null]);
    if(rd&&rd.wounded)chips.push(["✚負傷","#ff5d73"]);
    if(typeof L.reputation==="number")chips.push(["評価 "+Math.round(L.reputation),null]);
    if(typeof L.money==="number")chips.push(["金 "+L.money,null]);
    if(dir)chips.push(["司令："+dir.title+"（残"+dir.monthsLeft+"）","#ffd23f"]);
    kids.push(w("div",{className:"v36-vitals","aria-label":"主人公バイタル（常時表示）",children:chips.map(([tx,col],ix)=>b("span",{className:"v36-vchip",style:col?{color:col,borderColor:col}:void 0,children:tx},ix))}),"vitals");
  }
  if(photo&&g){let ch=g.chronicle&&g.chronicle.length?g.chronicle[g.chronicle.length-1]:null;
    kids.push(w("div",{className:"v36-caption",children:[
      b("p",{className:"v36-caption-title",children:ch?ch.title:"宇宙世紀 WorldOS"}),
      b("p",{className:"v36-caption-sub",children:(ch?ch.date:ct(g.year,g.month))+"  "+(g.worldlineLabel||"")})]}),"caption")}
  if(graph&&g)kids.push(b(V36GraphPanel,{game:g,onClose:()=>setGraph(!1)},"graph"));
  if(replay)kids.push(b(I0,{attacker:replay.attacker,defender:replay.defender,place:replay.place,result:replay.result,colorA:replay.colorA,colorD:replay.colorD,sound:!0,onDone:()=>setReplay(null)},"replay"));
  return w(Xn,{children:kids});
}
