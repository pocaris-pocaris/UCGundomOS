// 人生モード: 行動・上司/司令・昇進・所持金/評価・捕虜/行方不明フェイルセーフ・後継
// 元バンドル (src/legacy/bundle.js) のトップレベル文を文単位で移送したもの。
// 文面は等価性維持のため無改変。型は globals.d.ts と src/types.ts が担う。
// このファイルはスクリプト形式（import/exportなし）で、ビルド時に他モジュールと
// 同一スコープへ連結される。

// --- bundle stmt #1376 ---
var zi=["兵","上等兵","士官（少尉）","佐官（少佐）","艦長（大佐）","提督（少将）","方面軍司令","指導者"],P1=[0,15,35,60,90,130,180,Number.POSITIVE_INFINITY],Ks=2,VU=["walkure","slave","aggressor","fss","remnant","muteki","zeerover","newdesides","moonclan","nanyang"],yA=["カイ","ミライ","ハヤト","フラウ","シン","ユウ","レイ","ナオ","ミオ","ソラ","ハル","レン","アキラ","ユキ","タクミ","ヒカリ","リク","サキ","コウ","アオイ"];

// --- bundle stmt #1377 ---
function en(e,t?){let n=e.life,i=t??n.pilotId,r=n.customDefs?.[i];if(r){let o=e.pilots[i];return{id:i,name:r.name??"名無し",faction:o?.faction??"neutral",from:n.startYear,to:999,role:r.role??"除隊者",suit:r.suit??"量産型MS",stats:r.stats??[50,50,50,50,50,50,50,50,50,50],loyalty:70,ambition:r.ambition??50,tags:r.tags??[],note:"オリジナル人物"}}let a=at.find((s)=>s.id===i);if(a)return a.aliases?{...a,name:dName(e,a)}:a;let o=e.pilots[i];return{id:i,name:"名無し",faction:o?.faction??"neutral",from:n.startYear,to:999,role:"除隊者",suit:"量産型MS",stats:[50,50,50,50,50,50,50,50,50,50],loyalty:70,ambition:50,tags:[],note:"オリジナル人物"}}

// --- bundle stmt #1378 ---
function Or(e){let t=e.life;return en(e).stats.map((i,a)=>U(i+(t.statBonus[a]??0),1,99))}

// --- bundle stmt #1379 ---
function ff(e){let t=e.life,n=e.pilotRides?.[t.pilotId];return Math.max(0,(n?.kills??0)-t.killsAtStart)+t.sortieKills}

// --- bundle stmt #1380 ---
function Nn(e){let t=e.life;return e.pilots[t.pilotId]?.faction??"neutral"}

// --- bundle stmt #1381 ---
function Jr(e,t){let n=V0(t,e).persona;return at.find((i)=>pNames(i).some((nm)=>n===nm||n.startsWith(nm)||nm.startsWith(n)))??null}

// --- bundle stmt #1382 ---
function Y0(e){let t=e.life,n=Nn(e);if(t.ronin||n==="neutral")return 0;let i=Jr(e,n);if(!i||i.id===t.pilotId)return 100;return Math.round(t.relations[i.id]??35)}

// --- bundle stmt #1383 ---
var Z0=[40,55,80,120,180,260,380,600],Wu=20,$u=12,pf=10,hf=150,X0=[{id:"small",label:"ささやかな贈り物",cost:30,trust:4,rep:0},{id:"mid",label:"心のこもった贈り物",cost:80,trust:9,rep:1},{id:"grand",label:"豪華な贈り物",cost:200,trust:18,rep:2}],gf=[{level:0,label:"制式装備",cost:0,bonus:0},{level:1,label:"個人カスタム",cost:120,bonus:4},{level:2,label:"専用機",cost:300,bonus:9},{level:3,label:"最新鋭専用機",cost:700,bonus:15}];

// --- bundle stmt #1384 ---
function za(e){let t=e.life;if(t.money===void 0)t.money=120;if(t.reputation===void 0)t.reputation=30;if(t.superiorTrust===void 0)t.superiorTrust=30;if(t.directives===void 0)t.directives=[];if(t.directiveStreak===void 0)t.directiveStreak=0;if(t.directivesDone===void 0)t.directivesDone=0;if(t.directivesFailed===void 0)t.directivesFailed=0;if(t.equipLevel===void 0)t.equipLevel=0;if(t.reportLog===void 0)t.reportLog=[];if(t.monthIncome===void 0)t.monthIncome=0;if(t.monthExpenses===void 0)t.monthExpenses=0;if(t.reportNotes===void 0)t.reportNotes=[];v24InitFields(t)}

// --- bundle stmt #1385 ---
function _A(e){return e.life.money??120}

// --- bundle stmt #1386 ---
function Xu(e){return e.life.reputation??30}

// --- bundle stmt #1387 ---
function xA(e){return e.life.superiorTrust??30}

// --- bundle stmt #1388 ---
function B1(e,t){let n=e.life;if(za(e),n.money=Math.max(0,Math.round((n.money??0)+t)),t>0)n.monthIncome=(n.monthIncome??0)+t;else n.monthExpenses=(n.monthExpenses??0)-t}

// --- bundle stmt #1389 ---
function Qu(e,t){if(za(e),(e.life.money??0)<t)return!1;return B1(e,-t),!0}

// --- bundle stmt #1390 ---
function tc(e,t){let n=e.life;za(e),n.reputation=U((n.reputation??30)+t,0,100)}

// --- bundle stmt #1391 ---
function Qs(e,t){let n=e.life;if(za(e),n.superiorTrust=U((n.superiorTrust??30)+t,-100,100),n.superiorId)n.relations[n.superiorId]=n.superiorTrust}

// --- bundle stmt #1392 ---
function eo(e,t){za(e),e.life.reportNotes.push(t)}

// --- bundle stmt #1393 ---
function bA(e){return(ba[e.id]??50)*2+(e.stats[0]??50)+(e.stats[6]??50)}

// --- bundle stmt #1394 ---
function qU(e){let t=e.life;if(t.ronin)return null;let n=Nn(e),i=Jr(e,n),a=at.filter((r)=>{if(r.id===t.pilotId)return!1;let o=e.pilots[r.id];return o&&o.alive&&o.status==="現役"&&o.faction===n}).sort((r,o)=>bA(o)-bA(r));return a.find((r)=>!i||r.id!==i.id)??a[0]??i}

// --- bundle stmt #1395 ---
function Ku(e){let t=e.life;if(za(e),t.ronin||t.status==="leader")return null;let n=Nn(e),i=t.superiorId?at.find((o)=>o.id===t.superiorId):void 0,a=i?e.pilots[i.id]:void 0;if(i&&a&&a.alive&&a.status==="現役"&&a.faction===n)return i;let r=qU(e);return t.superiorId=r?.id??null,r}

// --- bundle stmt #1396 ---
function WU(e,t){let n=e.life,i=n.superiorId,a=Ku(e);if(a&&i&&i!==a.id){n.superiorTrust=20,n.relations[a.id]=20;let r=`上司が${a.name}に交代した（前任者は戦死・異動）。信頼は仕切り直しだ。`;wt(e,r),eo(e,r),t.push(`上司が${a.name}に交代した。`)}else if(a&&!i)n.superiorTrust=n.superiorTrust??30,n.relations[a.id]=n.superiorTrust;else if(!a&&i)n.superiorId=null}

// --- bundle stmt #1397 ---
var $U=0;

// --- bundle stmt #1398 ---
function SA(e){return za(e),e.life.directives??[]}

// --- bundle stmt #1399 ---
function XU(e,t?){let n=e.life;za(e);let i=Ku(e);if(!i||n.ronin||n.status!=="active")return null;if((n.directives??[]).length>=2)return null;let a=Xu(e),r=a>=65?2:a>=40?1:0,o=Nn(e),s=["sortie","station","escort","recon","train"];if(r>=1)s.push("ace","test");if(r>=2)s.push("ace","test");let l=X1(e),c=t??s[Math.floor(nt(e)*s.length)];if(!t&&v24BossTraitOf(i)==="ambitious"&&l.length>0&&nt(e)<0.5)c=nt(e)<0.6?"sortie":"ace";if(c==="sortie"&&l.length===0)c="recon";if(c==="ace"&&l.length===0)c="escort";let u={issuerId:i.id,status:"offered",progress:0,issuedDate:ct(e.year,e.month)},h=[0.8,1,1.45][r],f=(_)=>({id:`dir_${e.year}_${e.month}_${$U++}`,monthsLeft:2+Math.floor(nt(e)*2),reward:Math.round((70+n.rank*25+nt(e)*50)*h),meritReward:4+r*2,repReward:7+r*3,...u,..._}),m;switch(c){case"sortie":{let _=l[Math.floor(nt(e)*Math.min(3,l.length))];m=f({kind:c,targetId:_.toId,title:`${cn(_.toId)}方面へ出撃せよ`,detail:`${i.name}からの司令。${cn(_.toId)}方面の戦闘に参加し、戦果を挙げよ。`});break}case"ace":m=f({kind:c,title:"敵エースを撃墜せよ",detail:`${i.name}からの司令。敵エース級パイロットを仕留めよ（司令中に累計5機撃墜で達成）。`,meritReward:7+r*2,repReward:10+r*3});break;case"station":{let _=Jt(e,o).filter((p)=>p!==n.locationId),x=_[Math.floor(nt(e)*_.length)]??n.locationId;m=f({kind:c,targetId:x,title:`${cn(x)}へ移動・駐留せよ`,detail:`${i.name}からの司令。${cn(x)}へ移動し、駐留任務に就け。`});break}case"escort":m=f({kind:c,title:"物資輸送を護衛せよ",detail:`${i.name}からの司令。補給船団の護衛任務に出よ（司令パネルから「任務に出る」）。`});break;case"test":m=f({kind:c,title:"新兵器のテストに参加せよ",detail:`${i.name}からの司令。試作兵器のテストパイロットを務めよ（司令パネルから「任務に出る」）。技術も磨かれる。`,meritReward:5+r*2});break;case"recon":m=f({kind:c,title:"諜報・偵察任務",detail:`${i.name}からの司令。敵情の偵察と諜報活動を行え（司令パネルから「任務に出る」）。`});break;default:{let _=Zu[Math.floor(nt(e)*Zu.length)];m=f({kind:"train",trainGroup:_.id,title:`訓練で${_.label}を鍛えよ`,detail:`${i.name}からの司令。${_.label}に励み、能力を高めよ（訓練メニューから実施）。`,meritReward:3+r,repReward:6+r*2});break}}return v24ApplyBossToDirective(e,i,m),n.directives=[...n.directives??[],m],wt(e,`上司${i.name}から司令が下った：「${m.title}」（期限${m.monthsLeft}か月）。受諾・辞退・放置を選べる。`),eo(e,`司令を受領：「${m.title}」`),m}

// --- bundle stmt #1400 ---
function G1(e,t){let n=e.life;n.directives=(n.directives??[]).filter((a)=>a.id!==t.id),n.directiveStreak=(n.directiveStreak??0)+1,n.directivesDone=(n.directivesDone??0)+1,B1(e,t.reward),n.merit+=t.meritReward,tc(e,t.repReward),Qs(e,(n.directiveStreak>=3?8:5)+v24BossSuccessTrust(e));let i=`司令達成：「${t.title}」。報奨金+${t.reward}／功績+${t.meritReward}／評価+${t.repReward}。連続達成${n.directiveStreak}回。`;if(wt(e,i),eo(e,i),n.directiveStreak>=3)Ja(e,"上司の覚えめでたし")}

// --- bundle stmt #1401 ---
function jU(e,t,n){let i=e.life;i.directives=(i.directives??[]).filter((r)=>r.id!==t.id),i.directiveStreak=0,i.directivesFailed=(i.directivesFailed??0)+1;let bp=v24BossPenalty(e);tc(e,bp.rep),Qs(e,bp.trust);let a=`司令「${t.title}」は期限切れとなった。評価${bp.rep}／信頼${bp.trust}（それ以上の咎めはない）。`;wt(e,a),eo(e,a),n.push(`司令「${t.title}」が期限切れ。評価と信頼が少し下がった。`)}

// --- bundle stmt #1402 ---
function j0(e,t,n){let i=e.life;for(let a of[...i.directives??[]]){if(a.status!=="active"||a.kind!==t)continue;if(t==="sortie"&&a.targetId&&n.territoryId!==a.targetId)continue;if(t==="station"&&a.targetId&&n.territoryId!==a.targetId)continue;if(t==="train"&&a.trainGroup&&n.trainGroup!==a.trainGroup)continue;if(t==="ace"){if(a.progress+=n.kills??0,a.progress<5){wt(e,`司令「${a.title}」：撃墜累計${a.progress}/5。`);continue}}G1(e,a)}}

// --- bundle stmt #1403 ---
function H1(e,t,n){let i=e.life;za(e);let a=(i.directives??[]).find((o)=>o.id===t);if(!a)return"その司令はもうない。";if(a.status!=="offered")return"その司令は既に受諾済みだ。";if(n){a.status="active";let o=`司令「${a.title}」を受諾した。期限は${a.monthsLeft}か月。`;return wt(e,o),o}i.directives=(i.directives??[]).filter((o)=>o.id!==a.id),tc(e,-1),Qs(e,-2);let r=`司令「${a.title}」を辞退した。評価-1／信頼-2。`;return wt(e,r),eo(e,r),r}

// --- bundle stmt #1404 ---
function wA(e,t){let n=ua(e);if(n)return n;let i=e.life;za(e);let a=(i.directives??[]).find((c)=>c.id===t);if(!a)return"その司令はもうない。";if(a.status!=="active")return"まず司令を受諾しよう。";if(a.kind!=="escort"&&a.kind!=="test"&&a.kind!=="recon")return"この司令は現場での行動（出撃・移動・訓練）で達成するものだ。";i.actionsLeft-=1;let r=Or(e),o=e.pilots[i.pilotId];if(o)o.fatigue=U(o.fatigue+8);let s=a.kind==="escort"?((r[1]??50)+(r[3]??50))/2:a.kind==="test"?r[8]??50:((r[7]??50)+(r[5]??50))/2;if(nt(e)*100<45+s*0.55){if(a.kind==="test")i.statBonus[8]=Math.min(30,(i.statBonus[8]??0)+1);return G1(e,a),`任務は成功した。司令「${a.title}」を達成した。`}let l=`任務は不首尾に終わった。司令「${a.title}」は継続中（期限${a.monthsLeft}か月）。再挑戦できる。`;return wt(e,l),l}

// --- bundle stmt #1405 ---
function EA(e){let t=ua(e);if(t)return t;let n=e.life,i=Ku(e);if(!i)return"上司がいない（除隊者・指導者、または直属の上官不在）。";if(n.actionsLeft-=1,Qs(e,3+v25SkillBonus(e,"trust")),nt(e)<0.3)tc(e,1);let a=`${i.name}と面会し、報告と雑談を交わした。信頼+${3+v25SkillBonus(e,"trust")}。`;return wt(e,a),a}

// --- bundle stmt #1406 ---
function TA(e,t){let n=ua(e);if(n)return n;let i=e.life,a=Ku(e);if(!a)return"上司がいない。";let r=X0.find((s)=>s.id===t)??X0[0];if(!Qu(e,r.cost))return`所持金が足りない（${r.label}には${r.cost}必要）。`;i.actionsLeft-=1,Qs(e,v24GiftTrust(e,r)),tc(e,r.rep);let o=`${a.name}へ${r.label}を贈った（-${r.cost}）。信頼+${v24GiftTrust(e,r)}。`;return wt(e,o),o}

// --- bundle stmt #1407 ---
function MA(e){let t=ua(e);if(t)return t;let n=e.life;if(n.ronin)return"除隊者に賄賂を渡す相手はいない。";if(!Qu(e,hf))return`所持金が足りない（賄賂には${hf}必要）。`;if(n.actionsLeft-=1,nt(e)<0.2){tc(e,-10),Qs(e,-8);let a="賄賂が露見した！評価-10／信頼-8。金は戻らない。";return wt(e,a),eo(e,"賄賂が露見し、評価が下がった。"),a}n.merit+=5,tc(e,2),Qs(e,4);let i=`裏工作が実を結んだ（-${hf}）。功績+5／評価+2／信頼+4。`;return wt(e,i),i}

// --- bundle stmt #1408 ---
function AA(e){let t=ua(e);if(t)return t;let n=e.life;za(e);let i=n.equipLevel??0,a=gf[i+1];if(!a)return"既に最高の装備だ。";if(!Qu(e,a.cost))return`所持金が足りない（${a.label}には${a.cost}必要）。`;n.actionsLeft-=1,n.equipLevel=a.level;let r=`個人装備を「${a.label}」へ更新した（-${a.cost}）。出撃時の戦闘補正+${a.bonus}。`;return wt(e,r),eo(e,r),r}

// --- bundle stmt #1409 ---
function wt(e,t){let n=e.life;if(n.log.unshift({date:ct(e.year,e.month),text:t}),n.log.length>140)n.log.length=140;mn(e,"人生",t)}

// --- bundle stmt #1410 ---
function ju(e,t){return e.life.relations[t]??0}

// --- bundle stmt #1411 ---
function ca(e,t,n){let i=e.life;i.relations[t]=U((i.relations[t]??0)+n,-100,100)}

// --- bundle stmt #1412 ---
function Ja(e,t){let n=e.life;if(!n.achievements.includes(t))n.achievements.push(t),wt(e,`実績達成：${t}`)}

// --- bundle stmt #1413 ---
function mf(e,t){return Jt(e,t).sort((i,a)=>ft(a).ind+ft(a).fort-(ft(i).ind+ft(i).fort))[0]??Jn[0].id}

// --- bundle stmt #1414 ---
function cn(e){return ft(e).name.replace(/（.*?）/g,"")}

// --- bundle stmt #1415 ---
function RA(e,t){if(t.aliases){let sg=pSeg(e,t);if(sg?.faction&&e.factions.includes(sg.faction))return sg.faction}if(t.id==="char")return e.factions.includes("zeon")?"zeon":e.factions.includes("axis")?"axis":"neutral";if(t.id==="hathaway"&&e.factions.includes("mafty")&&e.year>=100)return"mafty";if(t.id==="mineva"&&!e.factions.includes("sleeves"))return e.factions.includes("axis")?"axis":"neutral";let n=t.faction;if(e.worldline==="gquuuuuux"&&t.id==="amuro")n="fed";if(e.worldline==="gquuuuuux"&&t.id==="char")n="zeon";if(!e.factions.includes(n))if(n==="aeug"&&e.factions.includes("fed"))n="fed";else if(n==="axis"&&e.factions.includes("sleeves"))n="sleeves";else if(n==="zeon"&&e.factions.includes("axis"))n="axis";else if(n==="zeon"&&e.factions.includes("delaz"))n="delaz";else if(n==="fed"&&e.factions.includes("league"))n="league";else n="neutral";return n}

// --- bundle stmt #1416 ---
function CA(e){let t=Gu(e);return at.filter((n)=>{if(n.branch)return!1;if(n.gqOnly&&t.worldline!=="gquuuuuux")return!1;if(!n.gqOnly&&t.worldline==="gquuuuuux"&&n.from<79){}return(t.worldline==="gquuuuuux"&&n.gqTo?n.gqTo:n.to)>=t.year&&n.from<=t.endYear}).map((n)=>({def:n,startFaction:RA(t,n),early:n.from>t.year})).sort((n,i)=>(ba[i.def.id]??50)-(ba[n.def.id]??50))}

// --- bundle stmt #1417 ---
function vA(e,t){return{pilotId:t,customDefs:{},rank:0,merit:0,fame:0,health:88,statBonus:[0,0,0,0,0,0,0,0,0,0],ageKnown:!1,startAge:20,startYear:e.year,startMonth:e.month,locationId:"side7",partnerId:null,children:[],relations:{},log:[],achievements:[],pendingPersonal:null,status:"active",confinement:null,pendingFate:null,pendingReturn:null,generation:1,monthsLived:0,sorties:0,sortieKills:0,killsAtStart:0,actionsLeft:Ks,ronin:!1,rebelled:!1,money:120,reputation:30,superiorId:null,superiorTrust:30,directives:[],directiveStreak:0,directivesDone:0,directivesFailed:0,equipLevel:0,lastReport:null,reportLog:[],monthIncome:0,monthExpenses:0,reportNotes:[]}}

// --- bundle stmt #1418 ---
function YU(e){let t=e.life;Ka(e);let n=en(e),i=e.pilots[t.pilotId];if(i.status==="未登場"||i.status==="別枝のみ"||i.status==="ジークアクス世界のみ")i.status="現役",i.alive=!0,Gt(e,t.pilotId,"登場","登場（人生モード開始）",{detail:`${Y(i.faction).name}／${n.role}`});t.ronin=i.faction==="neutral"||!e.factions[i.faction]?.alive,t.locationId=t.ronin?mf(e,e.player):mf(e,i.faction);let a=e.pilotRides?.[t.pilotId];if(a)a.location=cn(t.locationId),t.killsAtStart=a.kills;if(!t.ronin&&e.factions[i.faction])e.player=i.faction;let r=Jr(e,i.faction);if(t.customDefs[t.pilotId]){if(r&&r.id!==t.pilotId)t.relations[r.id]=12;let acq=at.filter((q)=>{if(q.id===t.pilotId||(r&&q.id===r.id))return!1;let qs=e.pilots[q.id];return qs&&qs.alive&&qs.status==="現役"&&qs.faction===i.faction&&bA(q)<=150}).sort((q,w)=>bA(q)-bA(w)).slice(0,3);acq.forEach((q,ix)=>{t.relations[q.id]=[24,19,15][ix]??15})}else if(r&&r.id!==t.pilotId)t.relations[r.id]=35;wt(e,t.ronin?`${n.name}の人生が始まった。所属を持たない除隊者として、${cn(t.locationId)}から時代を見つめる。`:`${n.name}の人生が始まった。${Y(i.faction).name}の一員として、${cn(t.locationId)}に配属された。階級は${zi[0]}から。`)}

// --- bundle stmt #1419 ---
function Ju(e,t,n){let i=Gu(e),a=i.factions[0]??"fed";if(n.kind==="canon"){let o=at.find((s)=>s.id===n.pilotId);if(o){let s=RA(i,o);if(s!=="neutral"&&i.factions.includes(s))a=s}}else if(n.factionId&&i.factions.includes(n.factionId))a=n.factionId;let r=Ql(e,a,t);if(n.kind==="canon")r.life=vA(r,n.pilotId);else{let s=n.def.suit||IA(r,n.factionId??"neutral");r.life=vA(r,"life_pc"),r.life.customStart=!0,r.life.customDefs.life_pc={...n.def,suit:s},r.life.ageKnown=!0,r.life.startAge=20,r.pilots.life_pc={alive:!0,faction:n.factionId??"neutral",fatigue:10,loyalty:70,status:"現役"},r.pilotRides=r.pilotRides??{},r.pilotRides.life_pc={current:s,history:[{name:s,date:ct(r.year,r.month),note:"初期搭乗機"}],kills:0,location:"地球圏",morale:60,ntAwakening:U((n.def.stats[9]??0)*0.65),wounded:!1},Gt(r,"life_pc","登場","登場（オリジナル人物）",{detail:n.def.role})}return YU(r),r}

// --- bundle stmt #1420 ---
function IA(e,t){return Ki.filter((i)=>i.year<=e.year&&(t==="neutral"||i.faction===t)).sort((i,a)=>i.cost-a.cost)[0]?.name??"量産型MS"}

// --- bundle stmt #1421 ---
function yf(e,t,n){let i=e.life,a=e.pilots[i.pilotId];if(a)a.alive=!1;i.status="dead",i.deathCause=t,i.deathPlace=n,i.deathDate=ct(e.year,e.month),Gt(e,i.pilotId,"戦死","戦死",{cause:t,place:n}),wt(e,`${en(e).name}は${n?`${n}で`:""}命を落とした。原因：${t}。`),i.chronicle=bf(e)}

// --- bundle stmt #1422 ---
function NA(e,t){let n=e.life;n.status="retired",n.deathCause=t,n.deathDate=ct(e.year,e.month),Gt(e,n.pilotId,"引退","引退",{cause:t,place:cn(n.locationId)}),wt(e,`${en(e).name}は表舞台から退いた。理由：${t}。`),n.chronicle=bf(e)}

// --- bundle stmt #1423 ---
function V1(e,t){let n=e.life,i=Nn(e);if(n.status="leader",n.rank=7,e.factionLeaders=e.factionLeaders??{},e.factionLeaders[i]=en(e).name,e.factions[i])e.player=i;Ja(e,"指導者到達"),Gt(e,n.pilotId,"状態",`${Y(i).short}の指導者に就任`,{detail:t}),wt(e,`${en(e).name}は${Y(i).name}の指導者となった（${t}）。ここから先は、勢力モードでこの勢力を直接指揮することもできる。`),xr(e,"人生モード：指導者就任",`${en(e).name}が${Y(i).short}の頂点に立った。`)}

// --- bundle stmt #1424 ---
function bf(e){let t=e.life,n=en(e),i=ff(e),a=(t.monthsLived/12).toFixed(1),r=t.status==="dead"?`${t.deathDate??""}、${t.deathPlace??""}にて死去。原因：${t.deathCause??"不明"}。`:t.status==="retired"?`${t.deathDate??""}、引退（${t.deathCause??""}）。`:`${ct(e.year,e.month)}現在、生存。`,o=[t.partnerId?`伴侶：${en(e,t.partnerId).name}`:"伴侶なし",t.children.length?`子：${t.children.map((s)=>s.name).join("、")}`:"子なし"].join("／");return[`【年代記】${n.name}（第${t.generation}代）の生涯`,`${ct(t.startYear,t.startMonth)}に始まり、${a}年（${t.monthsLived}か月）を生きた。`,`最終階級：${zi[t.rank]}／功績${Math.round(t.merit)}／名声${Math.round(t.fame)}／評価${Math.round(t.reputation??30)}／撃墜${i}／出撃${t.sorties}回／司令達成${t.directivesDone??0}回／所持金${Math.round(t.money??0)}。`,o,t.achievements.length?`実績：${t.achievements.join("、")}。`:"目立った実績はなかった。",r,"——この人生の記録は人物年表にも残されている。"].join(`
`)}

// --- bundle stmt #1425 ---
var $o=3,Q0={missing:"行方不明",captive:"捕虜",hospital:"入院中"};

// --- bundle stmt #1426 ---
function Yu(e,t,n,i=null){let a=e.life,r=e.pilots[a.pilotId];if(!r||!r.alive)return;if(a.status==="dead"||a.status==="retired"||a.status==="ended")return;if(a.confinement)return;a.confinement={kind:t,monthsLeft:$o,elapsed:0,cause:n,captorFaction:i,bonus:0,intel:0},a.status="missing",a.actionsLeft=Ks;let o=en(e);Gt(e,a.pilotId,t==="hospital"?"負傷":"行方不明",t==="hospital"?"入院（療養）":t==="captive"?"捕虜になる":"行方不明になる",{cause:n,place:cn(a.locationId)}),wt(e,t==="hospital"?`${o.name}は入院した（${n}）。治療に専念すれば、長くても${$o}か月以内に退院できる。`:t==="captive"?`${o.name}は捕らえられた（${n}）。捕虜にも、脱出という行動がある。`:`${o.name}の消息が途絶えた（${n}）。だが、ここで終わりではない。`)}

// --- bundle stmt #1427 ---
function q1(e,t){let n=e.life;if(!n.pendingFate&&!n.pendingReturn)n.pendingFate={cause:t}}

// --- bundle stmt #1428 ---
function ZU(e){let t=e.life,n=Nn(e),i=e.territories[t.locationId]?.owner;if(i&&i!==n&&i!=="neutral"&&e.factions[i]?.alive)return i;return Object.keys(e.factions).filter((r)=>r!==n&&r!=="neutral"&&e.factions[r]?.alive).sort((r,o)=>gi(e,o)-gi(e,r))[0]??"neutral"}

// --- bundle stmt #1429 ---
function Zs(e,t,n){let i=e.life,a=e.pilots[i.pilotId],r=i.confinement,o=en(e),s=r?.intel??0,l=r?.captorFaction??i.pendingReturn?.captorFaction??null;if(i.confinement=null,i.pendingFate=null,i.pendingReturn=null,i.directives=[],i.superiorId=null,a.status="現役",i.status="active",t==="defect"&&l&&l!=="neutral"&&e.factions[l]?.alive)a.faction=l,i.ronin=!1,i.rank=Math.max(0,i.rank-1),i.locationId=mf(e,l),e.player=l;else if(t==="ronin"||a.faction==="neutral"||!e.factions[a.faction]?.alive)a.faction="neutral",i.ronin=!0;else i.ronin=!1,i.locationId=mf(e,a.faction),e.player=a.faction;let c=e.pilotRides?.[i.pilotId];if(c)c.location=cn(i.locationId);if(s>0)i.merit+=s*3,i.fame=U(i.fame+s);i.actionsLeft=Ks,Gt(e,i.pilotId,"復帰",n,{place:cn(i.locationId)});let u=t==="defect"?`${o.name}は${l?Y(l).short:"敵勢力"}へ亡命した。階級は下がったが、人生は続く。`:t==="ronin"?`${o.name}は表舞台から姿を消し、除隊者として生き延びた。任官し直すこともできる。`:`${o.name}は帰還した。${Y(a.faction).short}の一員として、再び行動できる。${s>0?`集めた情報が評価され、功績+${s*3}。`:""}`;return wt(e,u),u}

// --- bundle stmt #1430 ---
function W1(e){let n=e.life.pilotId==="amuro"&&e.worldline==="gquuuuuux",i=Y(Nn(e)).short;return[{id:"rejoin",label:n?"ホワイトベースと共に脱出する":"味方と合流し、戦線へ戻る",desc:n?"連邦軍のまま、別機体で戦い続ける。ガンダムは失ったが、人生は続く。":`${i}の一員として復帰する。階級も所属もそのままだ。`},{id:"captured",label:"敵に捕らえられる（捕虜になる）",desc:"捕虜生活が始まる。脱出を試みる／様子を見る／情報を集める——専用行動が選べ、長くても3か月以内に脱出・釈放・亡命のいずれかで必ず決着がつく。"},{id:"hide",label:"民間人として潜伏する",desc:"軍を離れ、除隊者として生きる。落ち着いたら任官し直すこともできる。"}]}

// --- bundle stmt #1431 ---
function K0(e,t){let n=e.life,i=n.pendingFate;if(!i)return"対応すべき運命の選択はない。";let a=en(e);if(t==="captured"){let r=ZU(e);n.pendingFate=null,n.confinement={kind:"captive",monthsLeft:$o,elapsed:0,cause:i.cause,captorFaction:r,bonus:0,intel:0},n.status="missing",n.actionsLeft=Ks,Gt(e,n.pilotId,"行方不明","捕虜になる",{cause:i.cause,place:cn(n.locationId),detail:r!=="neutral"?`${Y(r).name}の捕虜となった`:void 0});let o=`${a.name}は${r!=="neutral"?Y(r).name:"敵"}に捕らえられた。捕虜生活が始まる——脱出の機を窺え。長くても${$o}か月以内に、必ず決着がつく。`;if((n.items??[]).length&&nt(e)<0.35){let li=n.items.splice(Math.floor(nt(e)*n.items.length),1)[0];o+=` 捕縛の際に「${V25_ITEM_BY_ID[li]?.name??li}」を奪われた。`}return wt(e,o),o}if(t==="hide")return n.pendingFate=null,Zs(e,"ronin","民間人として潜伏");if(n.pilotId==="amuro"&&e.worldline==="gquuuuuux"){let r=e.pilotRides?.amuro;if(r&&(r.current.includes("ガンダム")||r.current.startsWith("（")))r.history.push({name:"ガンキャノン",date:ct(e.year,e.month),note:"ガンダムを失い、別機体で継続"}),r.current="ガンキャノン"}return n.pendingFate=null,Zs(e,"faction","味方と合流して復帰")}

// --- bundle stmt #1432 ---
function $1(e){let t=e.life,n=t.pendingReturn,i=[{id:"rejoin",label:"古巣へ復帰する",desc:"元の所属に戻り、階級そのままに行動を再開する。"},{id:"ronin",label:"除隊者として再出発する",desc:"所属を離れ、一人の人間として生き直す。任官し直せる。"}],a=n?.captorFaction??t.confinement?.captorFaction??null;if(n?.kind==="captive"&&a&&a!=="neutral"&&e.factions[a]?.alive)i.push({id:"defect",label:`${Y(a).short}へ亡命する`,desc:"捕らえた側に身を寄せる。階級は1つ下がるが、新天地で人生が続く。"});return i}

// --- bundle stmt #1433 ---
function J0(e,t){if(!e.life.pendingReturn)return"対応すべき帰還イベントはない。";if(t==="defect")return Zs(e,"defect","捕らえた勢力へ亡命");if(t==="ronin")return Zs(e,"ronin","除隊者として再出発");return Zs(e,"faction","古巣へ復帰")}

// --- bundle stmt #1434 ---
function vf(e){let t=e.life?.confinement;if(!t)return[];switch(t.kind){case"captive":return[{id:"escape",label:"脱出を試みる",desc:"成功すれば古巣へ帰還。失敗すると体力を消耗するが、次回の成功率は上がる。"},{id:"observe",label:"様子を見る",desc:"捕らえた側の出方を窺う。脱出・釈放の成功率が上がる。"},{id:"intel",label:"情報を集める",desc:"帰還後に活きる情報を集める（功績・名声に）。脱出の成功率も少し上がる。"}];case"hospital":return[{id:"treat",label:"治療に専念する",desc:"健康が大きく回復する。"},{id:"rehab",label:"リハビリに励む",desc:"健康が回復し、疲労が抜ける。"},{id:"visitors",label:"見舞いを受け、情勢を聞く",desc:"人脈が広がり、復帰への備えになる。"}];default:return[{id:"return",label:"帰還を試みる",desc:"自力で味方の圏域を目指す。失敗しても次回の成功率は上がる。"},{id:"lielow",label:"身を潜めて回復する",desc:"健康が回復し、帰還の成功率が上がる。"},{id:"signal",label:"救難信号を出す",desc:"味方に発見されれば、そのまま救出される。"}]}}

// --- bundle stmt #1435 ---
function eg(e,t){let n=e.life,i=n.confinement;if(!i)return"今はその行動は取れない。";if(n.pendingFate)return"まず運命の選択を決めよう。";if(n.pendingReturn)return"帰還の進路を選ぼう。";if(n.actionsLeft<=0)return"今月の行動は使い切った。「翌月へ」で時間を進めよう（上限まであと"+i.monthsLeft+"か月）。";n.actionsLeft-=1;let a=en(e),r=e.pilots[n.pilotId],o=Or(e),s=((o[3]??50)+(o[7]??50))/2,l="";if(i.kind==="captive")if(t==="escape"){let c=0.3+Math.max(0,(s-50)*0.004)+i.bonus+i.elapsed*0.05+v25SkillBonus(e,"escape")/100;if(nt(e)<c)return wt(e,`${a.name}は捕虜収容を脱出した。`),Zs(e,"faction","捕虜収容から脱出して帰還");i.bonus+=0.06,n.health=U(n.health-7,10,100),l="脱出は失敗した。体力を消耗したが、収容の隙は見えてきた（次回の成功率上昇）。"}else if(t==="observe")i.bonus+=0.1,l="様子を見た。看守の交代と巡回の癖が見えてきた（脱出・釈放の成功率上昇）。";else i.intel+=1,i.bonus+=0.04,l=`情報を集めた（蓄積${i.intel}）。帰還後に活きるはずだ。`;else if(i.kind==="hospital")if(t==="treat")n.health=U(n.health+14),l=`治療に専念した。健康${Math.round(n.health)}。`;else if(t==="rehab")n.health=U(n.health+7),r.fatigue=0,l="リハビリに励んだ。体が軽くなった。";else{let c=ng(e),u=c[Math.floor(nt(e)*Math.min(3,c.length))];if(u)ca(e,u.id,6),l=`${u.name}が見舞いに来た。関係+6。戦況も耳に入った。`;else l="見舞いはなかったが、新聞で戦況を追った。"}else if(t==="return"){let c=0.42+i.bonus+i.elapsed*0.08+v25SkillBonus(e,"escape")/100;if(nt(e)<c)return wt(e,`${a.name}は自力で味方の圏域へ辿り着いた。`),Zs(e,"faction","自力で帰還");i.bonus+=0.06,n.health=U(n.health-4,10,100),l="帰還はならなかった。だが道は見えてきた（次回の成功率上昇）。"}else if(t==="lielow")i.bonus+=0.12,n.health=U(n.health+6),l="身を潜め、体力を回復した（帰還の成功率上昇）。";else{let c=0.35+i.bonus+v25SkillBonus(e,"escape")/100;if(nt(e)<c)return wt(e,`${a.name}の救難信号が味方に届いた。`),Zs(e,"faction","救出されて帰還");l="信号は届かなかった。もう一度試すか、別の手を考えよう。"}return wt(e,l),l}

// --- bundle stmt #1436 ---
function kA(e){let t=e.life;if(!t)return 0;if(t.status==="dead"||t.status==="retired"||t.status==="ended")return-1;if(t.pendingFate)return W1(e).length;if(t.pendingReturn)return $1(e).length;if(t.pendingPersonal)return t.pendingPersonal.choices.length;let n=to(e);if(n&&n.level!=="news"){if(n.level==="participant")return 3;let i=Di.find((a)=>a.id===n.eventId);return Math.max(1,i?.choices.length??2)}if(t.confinement)return t.actionsLeft>0?vf(e).length:0;if(t.status==="missing")return 0;return t.actionsLeft>0?4:0}

// --- bundle stmt #1437 ---
function tg(e){let t=e.life;if(!t)return;let n=e.pilots[t.pilotId];if(!n||!n.alive)return;if(t.status==="dead"||t.status==="retired"||t.status==="ended")return;if(za(e),n.status==="行方不明"&&!t.confinement)Yu(e,"missing","行方不明のまま時が止まっていた（旧セーブ救済）"),q1(e,"行方不明のまま時が止まっていた（旧セーブ救済）");else if(n.status==="療養中"&&!t.confinement)Yu(e,"hospital","療養中（旧セーブ救済）");else if(t.status==="missing"&&!t.confinement&&n.status==="現役")t.status="active";let i=t.confinement;if(i){if(typeof i.monthsLeft!=="number"||Number.isNaN(i.monthsLeft))i.monthsLeft=$o;if(i.monthsLeft=Math.min($o,Math.max(0,i.monthsLeft)),i.monthsLeft<=0&&!t.pendingReturn&&!t.pendingFate)t.pendingReturn={kind:i.kind,cause:i.cause,captorFaction:i.captorFaction};if(t.actionsLeft<=0&&!t.pendingFate&&!t.pendingReturn)t.actionsLeft=Ks}}

// --- bundle stmt #1438 ---
function $0(e,t){let n=e.life;za(e),eo(e,t);let i={date:ct(e.year,e.month),salary:0,income:n.monthIncome??0,expenses:n.monthExpenses??0,balance:n.money??0,notes:[...n.reportNotes??[]]};n.lastReport=i,n.reportLog=[i,...n.reportLog??[]].slice(0,6),n.monthIncome=0,n.monthExpenses=0,n.reportNotes=[]}

// --- bundle stmt #1439 ---
function QU(e,t){let n=e.life,i=n.confinement,a=en(e);if(n.actionsLeft=Ks,n.monthsLived+=1,n.pendingFate){t.push(`${a.name}の消息は知れない——だが生き延びる道はある。運命の選択が待っている。`),$0(e,"消息不明。運命の選択を待っている。");return}if(n.pendingReturn){t.push(`帰還の機会が訪れている。${a.name}の進路を選ぼう。`),$0(e,"帰還の機会が訪れている。");return}if(i.elapsed+=1,i.monthsLeft-=1,i.kind==="hospital")n.health=U(n.health+5);if(i.monthsLeft<=0){i.monthsLeft=0,n.pendingReturn={kind:i.kind,cause:i.cause,captorFaction:i.captorFaction};let o=i.kind==="captive"?`捕虜生活は${i.elapsed}か月に及んだ。捕虜交換・釈放の話がまとまり、${a.name}の進路を選ぶ時が来た。`:i.kind==="hospital"?`療養は長引いたが、退院の日が来た。${a.name}の進路を選ぼう。`:`行方不明から${i.elapsed}か月。ついに帰還の機会が訪れた。${a.name}の進路を選ぼう。`;wt(e,o),t.unshift(o),$0(e,o);return}let r=Q0[i.kind];t.push(i.kind==="hospital"?`${a.name}は入院中（あと${i.monthsLeft}か月以内に退院できる）。治療・リハビリ・見舞いの行動が選べる。`:`${a.name}は${r}（あと${i.monthsLeft}か月以内に必ず帰還の機会が訪れる）。専用行動が選べる。`),$0(e,`${r}のため給与は止まっている。あと${i.monthsLeft}か月以内に必ず決着がつく。`)}

// --- bundle stmt #1440 ---
function ua(e){let t=e.life;if(t.status==="dead"||t.status==="retired"||t.status==="ended")return"この人生は終わっている。";if(t.confinement||t.status==="missing")return"行方不明・捕虜・入院中は通常の行動はできない。専用行動（帰還・脱出・治療など）を使おう。";if(t.actionsLeft<=0)return"今月の行動は使い切った。「翌月へ」で世界を進めよう。";return null}

// --- bundle stmt #1441 ---
function X1(e){let t=e.life;if(t.ronin)return[];let n=Nn(e),i=[];for(let a of Jt(e,n))for(let r of vr(a)){let o=e.territories[r];if(!o||o.owner===n)continue;let s=Ws(e,a,r,0.7);i.push({fromId:a,toId:r,winProb:s.winProb})}return i.sort((a,r)=>(a.fromId===t.locationId?0:1)-(r.fromId===t.locationId?0:1)||r.winProb-a.winProb).slice(0,10)}

// --- bundle stmt #1442 ---
function DA(e,t){let n=ua(e);if(n)return n;let i=e.life,a=en(e),r=e.pilots[i.pilotId],o=e.pilotRides?.[i.pilotId];if(o?.wounded)return"負傷中は出撃できない。休養で回復しよう。";i.actionsLeft-=1,i.sorties+=1;let s=cn(t.toId),l=Kl(e,t.fromId,t.toId,0.7),c=e.territories[t.toId]?.owner===Nn(e),u=Or(e),h=gf[i.equipLevel??0]?.bonus??0,f=((u[1]??50)+(u[2]??50)+(u[3]??50))/3+(u[9]??0)*0.3+i.rank*2+h+v25SkillBonus(e,"sortie"),m=nt(e)*100,_=c?Math.max(1,Math.round(1+nt(e)*3+f/45)):Math.max(0,Math.round(nt(e)*2+f/70));if(i.sortieKills+=_,o)o.location=s,o.morale=U(o.morale+(c?8:-6)),o.ntAwakening=U(o.ntAwakening+((u[9]??0)>=70?2:0.7));r.fatigue=U(r.fatigue+16),i.locationId=t.toId;let x=c?9+Math.round(nt(e)*6):3;i.merit+=x,i.fame=U(i.fame+(c?3:1)),Gt(e,i.pilotId,"戦闘",`${s}の戦闘（${c?"勝利":"敗北"}）`,{detail:`個人撃墜+${_}／功績+${x}`,place:s}),j0(e,"sortie",{territoryId:t.toId}),j0(e,"ace",{kills:_});if(c&&nt(e)<0.08){let pool=["data_chip","red_notebook","ace_saber"];v25GainItem(e,pool[Math.floor(nt(e)*pool.length)],"戦場での鹵獲")}let p=(c?1.6:6.5)+Math.max(0,(55-f)*0.06)-v25SkillBonus(e,"survival")*0.12+((i.aliasTier??0)>=2?0.5:0);if(m<p)return yf(e,`${s}の戦闘で戦死`,s),`${l} しかし${a.name}は${s}で戦死した。撃墜${_}、最後の功績+${x}。`;if(m<p+15){if(o)o.wounded=!0;return i.health=U(i.health-12),Gt(e,i.pilotId,"負傷","負傷",{place:s,cause:`${s}の戦闘`}),wt(e,`${s}の戦闘で負傷した（撃墜${_}・功績+${x}）。`),`${l} ${a.name}は負傷しながらも生還した（撃墜${_}・功績+${x}）。`}return wt(e,`${s}へ出撃。${c?"勝利":"敗北"}（撃墜${_}・功績+${x}）。`),`${l} ${a.name}個人の戦果：撃墜${_}・功績+${x}。`}

// --- bundle stmt #1443 ---
var Zu=[{id:"shoot",label:"射撃・格闘訓練",stats:[[1,2],[2,2]]},{id:"command",label:"指揮・政治学習",stats:[[0,2],[6,1]]},{id:"tech",label:"技術・諜報学習",stats:[[8,2],[7,1]]},{id:"nt",label:"NT感応訓練",stats:[[9,2],[3,1]]},{id:"all",label:"総合鍛錬",stats:[[3,1],[4,1],[5,1]]}];

// --- bundle stmt #1444 ---
function UA(e,t){let n=ua(e);if(n)return n;let i=e.life,a=Zu.find((l)=>l.id===t)??Zu[0];if(!Qu(e,Wu))return`訓練費が足りない（${Wu}必要）。司令の報奨や月給で貯めよう。`;i.actionsLeft-=1;let r=[];for(let[l,c]of a.stats){let u=i.statBonus[l]??0,h=Math.max(0,Math.min(c,30-u));if(i.statBonus[l]=u+h,h>0)r.push(`${Ya[l]??"能力"}+${h}`)}let tb=v25SkillBonus(e,"train");if(tb>=3&&a.stats.length){let li=a.stats[0][0],u2=i.statBonus[li]??0;if(u2<30)i.statBonus[li]=u2+1,r.push(`${Ya[li]??"能力"}+1（スキル補正）`)}let o=e.pilots[i.pilotId];if(o)o.fatigue=U(o.fatigue+10);if(i.health=U(i.health-1),nt(e)<0.3)i.merit+=1;let s=r.length?`${a.label}に励んだ（訓練費-${Wu}）。${r.join("、")}（訓練上限+30まで）。`:`${a.label}の成果は頭打ちだ（訓練ボーナス上限）。別の訓練を試そう。`;return wt(e,s),j0(e,"train",{trainGroup:a.id}),s}

// --- bundle stmt #1445 ---
function ng(e){let t=e.life,n=Nn(e),i=e.pilotRides?.[t.pilotId],a=[];for(let r of at){if(r.id===t.pilotId)continue;let o=e.pilots[r.id];if(!o||!o.alive||o.status!=="現役")continue;let s=e.pilotRides?.[r.id],l=!t.ronin&&o.faction===n,c=s&&i&&s.location===i.location&&s.location!=="地球圏";if(l||c)a.push(r)}return a.sort((r,o)=>ju(e,o.id)-ju(e,r.id)||(ba[o.id]??50)-(ba[r.id]??50)).slice(0,18)}

// --- bundle stmt #1446 ---
function zA(e,t){let n=ua(e);if(n)return n;let i=e.life,a=at.find((h)=>h.id===t);if(!a)return"その人物には会えない。";if(!Qu(e,pf))return`酒場代が足りない（${pf}必要）。`;i.actionsLeft-=1;let r=Or(e),o=Math.round(6+(r[5]??50)/12+nt(e)*6)+v25SkillBonus(e,"social");if(ca(e,t,o),t===i.superiorId)Qs(e,3);let s=ju(e,t),l="",c=e.pilots[t];{let sig=V25_ITEMS.find((h)=>h.ownerId===t);if(sig&&s>=85&&!(i.items??[]).includes(sig.id)&&nt(e)<0.3)v25GainItem(e,sig.id,`${a.name}からの譲渡`),l+=` ${a.name}から「${sig.name}」を譲り受けた。`}if(s>=70&&c.faction!==Nn(e)&&!i.ronin&&c.loyalty<=42&&i.rank>=2&&nt(e)<0.55){let h=c.faction;c.faction=Nn(e),Gt(e,t,"所属",`${Y(h).short} → ${Y(Nn(e)).short}（引き抜き）`,{detail:`${en(e).name}の勧誘による`,place:cn(i.locationId)}),l=` ${a.name}は${en(e).name}の言葉に応じ、${Y(Nn(e)).short}へ身を寄せた（引き抜き成功）。`,i.merit+=4}let u=`${a.name}と交流した。関係 ${s>0?"+":""}${Math.round(s)}。${l}`;return wt(e,u),u}

// --- bundle stmt #1447 ---
function OA(e,t){let n=ua(e);if(n)return n;let i=e.life;if(i.partnerId)return"既に伴侶がいる。";let a=at.find((o)=>o.id===t);if(!a)return"その人物には会えない。";if(ju(e,t)<75)return"関係がまだ浅い（75以上で求婚できる）。";if((ba[t]??50)>=80&&Xu(e)<40)return`${a.name}は名家の出だ。こちらの評価が伴わない（評価40以上が必要、今${Math.round(Xu(e))}）。司令をこなして評価を上げよう。`;i.actionsLeft-=1;let r=35+ju(e,t)/2+Xu(e)*0.15;if(nt(e)*100<r){i.partnerId=t,Ja(e,"結婚"),Gt(e,i.pilotId,"イベント",`${a.name}と結婚`,{place:cn(i.locationId),related:a.name});let o=`${a.name}と結婚した。戦乱の世にも、帰る場所ができた。`;return wt(e,o),o}return ca(e,t,-10),`${a.name}への求婚は実らなかった。関係は少し冷めた。`}

// --- bundle stmt #1448 ---
function FA(e,t){let n=ua(e);if(n)return n;let i=e.life;if(!e.territories[t])return"その拠点は存在しない。";if(!Qu(e,$u))return`移動費が足りない（${$u}必要）。`;i.actionsLeft-=1,i.locationId=t;let a=e.pilotRides?.[i.pilotId];if(a)a.location=cn(t);let r=e.territories[t].owner,o=`${cn(t)}へ移動した（${Y(r).short}支配下／移動費-${$u}）。`;return wt(e,o),j0(e,"station",{territoryId:t}),o}

// --- bundle stmt #1449 ---
function LA(e){let t=ua(e);if(t)return t;let n=e.life,i=ft(n.locationId);if(i.ind<45)return`${i.name}には研究・整備の設備が乏しい（工業45以上が必要）。工業都市へ移動しよう。`;n.actionsLeft-=1;let a=n.statBonus[8]??0;n.statBonus[8]=Math.min(30,a+1+(v25SkillBonus(e,"research")>=5?1:0));let r=Nn(e),o=e.factions[r];if(o&&!n.ronin)o.research+=50;n.merit+=2;let s=e.pilots[n.pilotId];if(s)s.fatigue=U(s.fatigue+6);let l=`${i.name}で研究・整備に携わった。技術+1／${n.ronin?"":"勢力の研究P+50／"}功績+2。`;return wt(e,l),l}

// --- bundle stmt #1450 ---
function ig(e){let t=ua(e);if(t)return t;let n=e.life;n.actionsLeft-=1,n.health=U(n.health+14);let i=e.pilots[n.pilotId];if(i)i.fatigue=0;let a=e.pilotRides?.[n.pilotId],r="";if(a){if(a.morale=U(a.morale+8),a.wounded&&nt(e)<0.45)a.wounded=!1,Gt(e,n.pilotId,"回復","負傷から回復",{place:cn(n.locationId)}),r="負傷も癒えた。"}let o=`休養した。健康${Math.round(n.health)}／疲労回復。${r}`;return wt(e,o),o}

// --- bundle stmt #1451 ---
function PA(e,t){let n=ua(e);if(n)return n;let i=e.life;if(!i.ronin)return"既に所属がある。離れるなら「除隊者になる」を選ぼう。";let a=e.factions[t];if(!a||!a.alive||t==="neutral")return"その勢力には任官できない。";i.actionsLeft-=1;let r=e.pilots[i.pilotId];r.faction=t,i.ronin=!1,i.superiorId=null,i.superiorTrust=30,i.rank=Math.max(0,i.rank-1),e.player=t;let o=Jr(e,t);if(o&&o.id!==i.pilotId&&i.relations[o.id]===void 0)i.relations[o.id]=30;Gt(e,i.pilotId,"所属",`${Y(t).short}に任官`,{detail:`階級は${zi[i.rank]}から`,place:cn(i.locationId)});let s=`${Y(t).name}に任官した。階級は${zi[i.rank]}から仕切り直しだ。`;return wt(e,s),s}

// --- bundle stmt #1452 ---
function BA(e){let t=ua(e);if(t)return t;let n=e.life;if(n.ronin)return"既に除隊者だ。";n.actionsLeft-=1;let i=e.pilots[n.pilotId],a=i.faction;if(i.faction="neutral",n.ronin=!0,n.superiorId=null,n.status==="leader")n.status="active";n.merit=Math.floor(n.merit/2),Gt(e,n.pilotId,"離反",`${Y(a).short}を離れ除隊者になる`,{place:cn(n.locationId)});let r=`${Y(a).name}を離れ、除隊者となった。功績は半減したが、縛るものは何もない。`;return wt(e,r),r}

// --- bundle stmt #1453 ---
function GA(e){let t=e.life;if(t.status==="dead"||t.status==="ended")return"この人生は終わっている。";if(t.confinement)return"行方不明・捕虜・入院中の身で引退は選べない。まず帰還を目指そう。";return NA(e,"自らの引退"),`${en(e).name}は引退した。年代記が残された。後継者で続けるか、ここで終えるか選べる。`}

// --- bundle stmt #1454 ---
function HA(e){let t=ua(e);if(t)return t;let n=e.life;if(n.ronin)return"所属がなければクーデターは起こせない。";if(n.status==="leader")return"既に指導者だ。";if(n.rank<5)return`クーデターには${zi[5]}以上の階級が必要だ。`;let i=en(e).ambition,a=Y0(e);if(i<50&&a>20)return"野心も不満も足りない（野心50以上、または指揮官との関係20以下が必要）。";n.actionsLeft-=1,n.rebelled=!0;let r=Nn(e),o=e.factions[r],s=30+n.merit/4+(100-a)/3-(o?.support??50)/4;if(nt(e)*100<s)return Ja(e,"謀反・独立成功"),V1(e,"クーデターによる権力掌握"),`クーデター成功（成功率約${Math.round(s)}%）。${en(e).name}は${Y(r).name}の指導者となった。`;let l=nt(e)*100;if(l<25)return yf(e,"クーデター失敗による粛清",cn(n.locationId)),`クーデターは失敗し、${en(e).name}は粛清された。`;if(l<70){let u=e.pilots[n.pilotId];return u.faction="neutral",n.ronin=!0,n.rank=Math.max(0,n.rank-2),wt(e,"クーデター失敗。辛くも逃れ、除隊者となった。"),"クーデター失敗。粛清の手を逃れ、除隊者として落ち延びた。"}n.rank=Math.max(0,n.rank-1);let c=Jr(e,r);if(c)n.relations[c.id]=0;return wt(e,"クーデター失敗。左遷され、指揮官との関係は決定的に悪化した。"),"クーデター失敗。左遷され、指揮官の信頼を失った。"}

// --- bundle stmt #1456 ---
function qA(e,t){let n=ua(e);if(n)return n;let i=e.life;if(i.ronin)return"所属がなければ独立はできない。";if(i.rank<4)return`独立には${zi[4]}以上の階級が必要だ。`;if(e.factions[t])return"その旗は既に上がっている。別の旗を選ぼう。";let a=e.territories[i.locationId];if(!a||a.owner!==Nn(e))return"独立は、自勢力の拠点にいる時にのみ宣言できる（現在地の支配勢力が違う）。";i.actionsLeft-=1,i.rebelled=!0;let r=Nn(e);e.factions[t]=z0(e,t),a.owner=t;let o=e.pilots[i.pilotId];return o.faction=t,Ja(e,"謀反・独立成功"),Gt(e,i.pilotId,"離反",`${Y(r).short}から独立`,{detail:`${Y(t).name}を称した`,place:cn(i.locationId)}),V1(e,`${cn(i.locationId)}での独立宣言`),xr(e,"独立勢力の誕生",`${en(e).name}が${cn(i.locationId)}で${Y(t).name}の旗を上げた。`),`${cn(i.locationId)}で独立を宣言。${Y(t).name}の指導者となった。勢力モードへの接続も開かれた。`}

// --- bundle stmt #1457 ---
function to(e){let t=e.life;if(!t||!e.pendingEvent)return null;let n=Di.find((l)=>l.id===e.pendingEvent);if(!n)return null;let i=Vs[n.id]??[],a=Nn(e),r=q0[n.id]??null,o=new Set(i.map((l)=>e.pilots[l]?.faction).filter((l)=>!!l)),s=r?e.territories[r]?.owner:null;if(i.includes(t.pilotId))return{eventId:n.id,level:"decider",focusId:r};if(t.status==="leader"&&(o.has(a)||s===a))return{eventId:n.id,level:"decider",focusId:r};if(o.has(a)||s===a||r!==null&&r===t.locationId)return{eventId:n.id,level:"participant",focusId:r};return{eventId:n.id,level:"news",focusId:r}}

// --- bundle stmt #1458 ---
function j1(e,t,n){let i=e.life,a=e.pilots[i.pilotId];if(a&&!a.alive&&i.status!=="dead"){let o=[...e.pilotTimeline?.[i.pilotId]??[]].reverse().find((s)=>s.kind==="戦死"||s.kind==="死亡");return i.status="dead",i.deathCause=o?.cause??"歴史イベントに巻き込まれて死亡",i.deathPlace=o?.place,i.deathDate=ct(e.year,e.month),i.chronicle=bf(e),wt(e,`${en(e).name}は歴史のうねりに命を落とした。`),`${t} ——しかし${en(e).name}はこの出来事で命を落とした。`}if(a&&a.status==="行方不明"&&!i.confinement)return Yu(e,"missing",n??"歴史イベントに巻き込まれた"),q1(e,n??"歴史イベントに巻き込まれた"),`${t} ——${en(e).name}の消息が途絶えた。だが、ここで終わりではない。生き延びる道を選ぼう。`;if(a&&a.status==="療養中"&&!i.confinement)return Yu(e,"hospital",n??"歴史イベントで負傷・療養"),`${t} ——${en(e).name}は療養のため入院した。治療に専念すれば必ず復帰できる。`;return t}

// --- bundle stmt #1459 ---
function _f(e,t){let n=to(e);if(!n)return"対応すべき歴史イベントはない。";let i=Di.find((r)=>r.id===n.eventId),a=zr(e,n.eventId,t);return wt(e,`歴史イベントの当事者として決断した：${a}`),j1(e,a,i?.title)}

// --- bundle stmt #1460 ---
function ed(e,t){let n=e.life,i=to(e);if(!i)return"対応すべき歴史イベントはない。";let a=Di.find((c)=>c.id===i.eventId),r=Ys(e,a),o=zr(e,i.eventId,r.choiceId),s=i.focusId?cn(i.focusId):cn(n.locationId),l="";if(n.status!=="dead")if(t==="frontline"){n.merit+=6;let c=nt(e)*100;if(c<3)return yf(e,`${a.title}に巻き込まれて戦死`,s),`${o} 最前線に立った${en(e).name}は、${s}で命を落とした。`;if(c<17){let u=e.pilotRides?.[n.pilotId];if(u)u.wounded=!0;n.health=U(n.health-10),l="最前線で負傷したが、功績+6。"}else l="最前線で戦い抜き、功績+6。"}else if(t==="duty")if(n.merit+=3,nt(e)<0.05){let c=e.pilotRides?.[n.pilotId];if(c)c.wounded=!0;l="任務中に負傷。功績+3。"}else l="任務を全うし、功績+3。";else{n.merit=Math.max(0,n.merit-2);let c=Jr(e,Nn(e));if(c&&c.id!==n.pilotId)ca(e,c.id,-3);l="身を守ることを優先した。功績-2、指揮官の覚えは少し悪くなった。"}return wt(e,`歴史イベント「${a.title}」への個人的関与：${l}`),j1(e,`${o} ${l}`,a.title)}

// --- bundle stmt #1461 ---
function xf(e){let t=to(e);if(!t)return"対応すべき歴史イベントはない。";let n=Di.find((r)=>r.id===t.eventId),i=Ys(e,n),a=zr(e,t.eventId,i.choiceId);return wt(e,`「${n.title}」の報せが届いた。${a}`),j1(e,a,n.title)}

// --- bundle stmt #1462 ---
var KU=[{id:"old_friend",gen:(e)=>{let t=ng(e).filter((i)=>ju(e,i.id)>=25&&ju(e,i.id)<75),n=t[Math.floor(nt(e)*Math.min(3,t.length))];if(!n)return null;return{id:"old_friend",title:"旧友との再会",text:`${n.name}と再会した。戦乱の中で、昔を知る顔は貴重だ。`,choices:[{id:"drink",label:"酒を酌み交わす",desc:"関係が深まり、心身も休まる。"},{id:"train",label:"合同訓練に誘う",desc:"互いに鍛え合う。関係は少し事務的になる。"},{id:"avoid",label:"昔話を避ける",desc:"今の任務に集中する。関係は冷める。"}],data:{targetId:n.id}}}},{id:"scout",gen:(e)=>{let t=e.life;if(t.ronin||t.fame<25&&(t.reputation??30)<55||t.status==="leader")return null;let n=Nn(e),a=at.filter((o)=>{let s=e.pilots[o.id];return s&&s.alive&&s.status==="現役"&&s.faction!==n&&s.faction!=="neutral"}).sort((o,s)=>(ba[s.id]??50)-(ba[o.id]??50))[0];if(!a)return null;let r=e.pilots[a.id].faction;return{id:"scout",title:"敵勢力からの誘い",text:`${Y(r).name}の${a.name}から、密かに接触があった。「あなたの力は、こちらでこそ活きる」と。`,choices:[{id:"refuse",label:"断固として断る",desc:"忠誠を示し、功績になる。"},{id:"listen",label:"話だけ聞く",desc:"人脈は広がるが、噂になれば危ない。"},{id:"defect",label:"誘いに応じ寝返る",desc:"階級は下がるが、新天地が開ける。"}],data:{targetId:a.id,factionId:r}}}},{id:"mentor",gen:(e)=>{let t=e.life;if(t.ronin||t.status==="leader")return null;let n=Jr(e,Nn(e));if(!n||n.id===t.pilotId)return null;return{id:"mentor",title:"上官の目に留まる",text:`${n.name}の目に留まる機会が巡ってきた。どう振る舞うかで、今後の出世が変わる。`,choices:[{id:"propose",label:"大胆に献策する",desc:"政治・魅力が試される。成功すれば指揮官の覚えがめでたくなる。"},{id:"steady",label:"黙々と職務を果たす",desc:"派手さはないが、着実に功績が積み上がる。"}],data:{targetId:n.id}}}},{id:"rival",gen:(e)=>{let t=e.life,n=Nn(e);if(t.ronin)return null;let i=Or(e).reduce((o,s)=>o+s,0),a=at.filter((o)=>{let s=e.pilots[o.id];return s&&s.alive&&s.status==="現役"&&s.faction===n&&o.id!==t.pilotId&&o.stats.reduce((l,c)=>l+c,0)>i}),r=a[Math.floor(nt(e)*a.length)];if(!r)return null;return{id:"rival",title:"ライバルとの確執",text:`同輩の${r.name}が何かと張り合ってくる。部隊の空気は張り詰めている。`,choices:[{id:"compete",label:"正面から競い合う",desc:"鍛錬になるが、関係は悪化する。"},{id:"respect",label:"実力を認めて歩み寄る",desc:"関係が改善し、名声も上がる。"}],data:{targetId:r.id}}}},{id:"accident",gen:(e)=>{let t=e.pilots[e.life.pilotId];if(!t||t.fatigue<55)return null;return{id:"accident",title:"疲労の蓄積",text:"疲労が限界に近い。このままでは事故が起きる。",choices:[{id:"rest",label:"素直に静養する",desc:"健康と気力が戻る。"},{id:"push",label:"無理を押して任務を続ける",desc:"功績は上がるが、体が悲鳴を上げる。"}]}}},{id:"illness",gen:(e)=>{if(e.life.health>35)return null;return{id:"illness",title:"病に伏す",text:"体調が優れない。医務室からは静養を強く勧められている。",choices:[{id:"rest",label:"静養に専念する",desc:"健康は戻るが、功績は少し下がる。"},{id:"push",label:"無理をして働く",desc:"功績は上がるが、命に関わりかねない。"}]}}},{id:"rescue",gen:(e)=>{if(e.battles<=0)return null;let t=at.filter((i)=>{let a=e.pilots[i.id];return a&&a.alive&&a.status==="現役"&&i.id!==e.life.pilotId}),n=t[Math.floor(nt(e)*t.length)];if(!n)return null;return{id:"rescue",title:"戦場の救出",text:`戦場で、${n.name}の機体が航行不能に陥った。救出に向かえば危険だが、見捨てることもできる。`,choices:[{id:"save",label:"危険を冒して救出する",desc:"相手との絆が深まる。負傷の危険あり。"},{id:"leave",label:"任務を優先する",desc:"冷静な判断。何も起きない。"}],data:{targetId:n.id}}}},{id:"family",gen:(e)=>{let n=e.life.partnerId;if(!n)return null;return{id:"family",title:"家族との時間",text:`伴侶の${(at.find((a)=>a.id===n)??en(e,n)).name}と、久しぶりにまとまった時間が取れそうだ。`,choices:[{id:"together",label:"家族と過ごす",desc:"心身が癒え、絆が深まる。"},{id:"work",label:"仕事を優先する",desc:"功績は上がるが、少し寂しい。"}],data:{targetId:n}}}},{id:"honor",gen:(e)=>{if(e.life.fame<40||e.life.ronin)return null;return{id:"honor",title:"勲章授与式",text:"これまでの戦功に対し、勲章の授与が決まった。",choices:[{id:"accept",label:"栄誉を受け取る",desc:"功績と名声が上がる。"},{id:"decline",label:"戦友の名を挙げて辞退する",desc:"名声は上がるが、功績にはならない。"}]}}}];

// --- bundle stmt #1463 ---
function ag(e,t){let n=e.life,i=n.pendingPersonal;if(!i)return"対応すべき個人的な出来事はない。";n.pendingPersonal=null;let a=en(e),r=i.data?.targetId,o=r?at.find((l)=>l.id===r)??en(e,r):null,s="";switch(i.id){case"old_friend":{if(t==="drink")ca(e,r,12),n.health=U(n.health+3),s=`${o?.name}と旧交を温めた。関係+12、健康+3。`;else if(t==="train")n.statBonus[3]=Math.min(30,(n.statBonus[3]??0)+1),ca(e,r,5),s="合同訓練で汗を流した。反応+1、関係+5。";else ca(e,r,-5),n.merit+=2,s="昔話を避け、任務に集中した。功績+2、関係-5。";break}case"scout":{let l=i.data?.factionId??"neutral";if(t==="refuse")n.merit+=3,s="誘いを断り、上官へ報告した。忠誠が評価され功績+3。";else if(t==="listen")if(ca(e,r,10),nt(e)<0.12)n.merit=Math.max(0,n.merit-8),s="接触が噂になり、査問を受けた。功績-8。だが人脈は残った（関係+10）。";else s="話だけ聞いて、穏便に別れた。関係+10。";else{let c=e.pilots[n.pilotId];c.faction=l,n.rank=Math.max(0,n.rank-1),n.fame=U(n.fame-5),Gt(e,n.pilotId,"離反",`${Y(l).short}へ寝返る`,{detail:`${o?.name}の勧誘による`}),s=`${Y(l).name}へ身を投じた。階級は1つ下がったが、新天地での再起が始まる。`}break}case"mentor":{let l=Or(e);if(t==="propose")if(nt(e)*100<30+(l[6]??50)*0.4+(l[5]??50)*0.3)ca(e,r,12),n.merit+=4,s="献策は採用された。指揮官との関係+12、功績+4。";else ca(e,r,-4),s="献策は退けられた。指揮官との関係-4。";else n.merit+=3,ca(e,r,3),s="着実な職務が評価された。功績+3、関係+3。";break}case"rival":{if(t==="compete"){let l=Math.floor(nt(e)*4);n.statBonus[l]=Math.min(30,(n.statBonus[l]??0)+2),ca(e,r,-8),s=`競い合いの中で腕を磨いた。${Ya[l]??"能力"}+2、${o?.name}との関係-8。`}else ca(e,r,10),n.fame=U(n.fame+2),s=`${o?.name}と和解した。関係+10、名声+2。`;break}case"accident":{if(t==="rest"){n.health=U(n.health+10);let l=e.pilots[n.pilotId];if(l)l.fatigue=U(l.fatigue-30);s="静養し、疲労が抜けた。健康+10。"}else n.merit+=4,n.health=U(n.health-8),s="無理を押して任務を完遂した。功績+4、健康-8。";break}case"illness":{if(t==="rest")n.health=U(n.health+16),n.merit=Math.max(0,n.merit-3),s="静養に専念し、体調が戻った。健康+16、功績-3。";else{if(n.merit+=5,n.health=U(n.health-10),n.health<=0)return yf(e,"病死",cn(n.locationId)),`${a.name}は病を押して働き続け、ついに倒れた。`;s="病を押して働いた。功績+5、健康-10。"}break}case"rescue":{if(t==="save")if(ca(e,r,18),nt(e)<0.12){let l=e.pilotRides?.[n.pilotId];if(l)l.wounded=!0;n.health=U(n.health-8),s=`${o?.name}を救出したが、こちらも負傷した。関係+18。`}else s=`${o?.name}を救出した。関係+18。戦場の絆は固い。`;else s="任務を優先した。何も起きなかった。";break}case"family":{if(t==="together")n.health=U(n.health+6),ca(e,r,6),s="家族と穏やかな時間を過ごした。健康+6、絆+6。";else n.merit+=3,s="仕事を優先した。功績+3。";break}case"honor":{if(t==="accept")n.merit+=4,n.fame=U(n.fame+4),s="勲章を受け取った。功績+4、名声+4。";else n.fame=U(n.fame+6),s="戦友の名を挙げて辞退した。その姿勢が評判になり、名声+6。";break}case"purge":{let l=Or(e);if(t==="plead")if(nt(e)*100<35+(l[6]??50)*0.4)s="弁明は聞き入れられた。粛清の危機を脱した。";else n.rank=Math.max(0,n.rank-1),s="弁明は退けられ、左遷された。";else if(t==="flee"){let c=e.pilots[n.pilotId];c.faction="neutral",n.ronin=!0,s="粛清の手が及ぶ前に逃れ、除隊者となった。"}else{let c=nt(e);ca(e,r,c<0.5?15:-10),s=c<0.5?"直訴が実り、疑いは晴れた。指揮官との関係+15。":"直訴は逆効果だった。指揮官との関係-10。"}break}default:s="出来事は過ぎ去った。"}return wt(e,`${i.title}：${s}`),s}

// --- bundle stmt #1464 ---
function JU(e,t){let n=e.life,i=en(e),a=e.pilots[n.pilotId];if(!a)return;if(!a.alive){if(n.status!=="dead"){let p=[...e.pilotTimeline?.[n.pilotId]??[]].reverse().find((d)=>d.kind==="戦死"||d.kind==="死亡");n.status="dead",n.deathCause=p?.cause??"戦乱の中で死亡",n.deathPlace=p?.place,n.deathDate=ct(e.year,e.month),n.chronicle=bf(e),wt(e,`${i.name}は命を落とした（${n.deathCause}）。`),t.unshift(`${i.name}が死亡した。後継者を選ぶか、年代記を残して終えるか。`)}return}if(a.status==="隠遁"){NA(e,"隠遁");return}if(a.status==="行方不明"&&!n.confinement){let p=[...e.pilotTimeline?.[n.pilotId]??[]].reverse().find((d)=>d.kind==="行方不明");Yu(e,"missing",p?.cause??p?.title??"戦乱の中で連絡が途絶えた"),q1(e,p?.cause??p?.title??"戦乱の中で連絡が途絶えた")}if(a.status==="療養中"&&!n.confinement)Yu(e,"hospital","戦傷・病により入院");if(n.confinement&&a.status==="現役"&&!n.pendingFate&&!n.pendingReturn)n.confinement=null,n.status="active",wt(e,`${i.name}が帰還した。`),t.push(`${i.name}が帰還した！`);if(n.confinement){QU(e,t);return}if(n.status==="missing")n.status="active",wt(e,`${i.name}が帰還した。`),t.push(`${i.name}が帰還した！`);let r=Nn(e);if(!n.ronin&&(r==="neutral"||!e.factions[r]?.alive)){if(n.ronin=!0,n.status==="leader")n.status="active";wt(e,`所属勢力が滅亡し、${i.name}は除隊者となった。`),t.push("所属勢力が滅亡した。除隊者として生き延びるか、新たな指揮官の下へ任官しよう。")}if(e.successionPending){let x=Nn(e);e.player=!n.ronin&&e.factions[x]?x:e.successionPending.candidates[0]??e.player,e.successionPending=null,mn(e,"人生",`勢力の滅亡を乗り越え、${i.name}の人生は続く。`)}else if(e.ending&&e.ending.includes("敗北")){let x=Nn(e);if(!n.ronin&&e.factions[x])e.player=x;e.ending=null}n.actionsLeft=Ks,n.monthsLived+=1,za(e),WU(e,t);let o=n.ronin?15:Z0[n.rank]??40;B1(e,o),eo(e,n.ronin?`傭兵稼ぎとして${o}を得た。`:`月給${o}（${zi[n.rank]}）が支給された。`);for(let x of[...n.directives??[]])if(x.monthsLeft-=1,x.monthsLeft<=0)jU(e,x,t);for(let x of[...n.directives??[]])if(x.kind==="station"&&x.status==="active"&&x.targetId===n.locationId)G1(e,x);if(n.status==="active"&&!n.ronin&&(n.directives??[]).length===0&&nt(e)<0.6)XU(e);let s=n.monthsLived/12,l=n.ageKnown?n.startAge+s:0,c=n.startYear-i.from+s,u=n.ageKnown?l-52:c-42;if(u>0){if(n.health=U(n.health-u*0.09*(0.5+nt(e))),n.health<=0){yf(e,"老衰",cn(n.locationId)),t.unshift(`${i.name}は老衰で世を去った。`);return}}if(!n.ronin&&n.status!=="leader"){let x=Jr(e,r);if(x&&x.id!==n.pilotId){let p=30+a.loyalty*0.35,d=n.relations[x.id]??35;n.relations[x.id]=U(d+(p-d)*0.03,-100,100)}}if(n.status==="active"&&n.rank<6){let x=n.rank+1,p=P1[x]??Number.POSITIVE_INFINITY,d=n.merit+(n.reputation??30)*0.3+(n.directiveStreak??0)*2;if(d>=p){let y=Y0(e),g=(n.reputation??30)>=65?25:35;if(x>=4&&!n.ronin&&y<g&&d<p+30){if(nt(e)<0.3)t.push(`昇進の条件は満たしたが、指揮官の覚えが足りない（関係${y}）。人脈で関係を深めよう。`)}else n.rank=x,n.fame=U(n.fame+2),Gt(e,n.pilotId,"状態",`${zi[x]}へ昇進`,{detail:`功績${Math.round(n.merit)}／評価${Math.round(n.reputation??30)}`,place:cn(n.locationId)}),wt(e,`${zi[x]}へ昇進した。`),eo(e,`${zi[x]}へ昇進した。`),t.push(`${i.name}は${zi[x]}へ昇進した。`)}}if(n.status==="active"&&!n.ronin&&n.rank>=5){let x=Jr(e,r),p=x?e.pilots[x.id]:null;if(x&&x.id!==n.pilotId&&(!p||!p.alive||p.status==="行方不明"||p.status==="故人／引退")){let d=(Or(e)[0]??0)+(Or(e)[6]??0);if(!at.some((g)=>{let S=e.pilots[g.id];return S&&S.alive&&S.status==="現役"&&S.faction===r&&g.id!==n.pilotId&&g.stats[0]+g.stats[6]>d+10}))V1(e,"指導者の不在に伴う継承")}}let h=e.factions[r];if(!n.ronin&&h&&h.support<22&&n.rank>0&&nt(e)<0.18)n.rank-=1,Gt(e,n.pilotId,"状態",`${zi[n.rank]}へ左遷`,{detail:"勢力の支持率低下に伴う人事"}),wt(e,`勢力の混乱の煽りで${zi[n.rank]}へ左遷された。`),t.push("勢力の混乱で左遷された。");if(!n.ronin&&n.status==="active"&&!n.pendingPersonal){let x=Jr(e,r);if(x&&x.id!==n.pilotId&&(n.relations[x.id]??35)<=8&&i.ambition>=60&&nt(e)<0.1)n.pendingPersonal={id:"purge",title:"粛清の影",text:`${x.name}の周辺が、${i.name}の動向を探り始めた。野心と不信が、粛清の噂を呼んでいる。`,choices:[{id:"plead",label:"弁明する",desc:"政治力が試される。失敗すれば左遷。"},{id:"flee",label:"逃れて除隊者になる",desc:"全てを捨てて生き延びる。"},{id:"appeal",label:"指揮官に直訴する",desc:"賭け。疑いが晴れるか、決定的に悪化するか。"}],data:{targetId:x.id}},t.push("粛清の影が忍び寄っている。個人的な出来事への対応が必要だ。")}if(n.partnerId&&n.children.length<4){let x=e.pilots[n.partnerId],p=en(e,n.partnerId);if(x?.alive&&nt(e)<0.05){let d=i.name.split("・").pop()??i.name,y=yA[Math.floor(nt(e)*yA.length)],g=d!==i.name?`${y}・${d}`:y,S=i.stats.map((T,M)=>Math.round(U((T+(p.stats[M]??50))/2+(nt(e)*36-18),15,98))),I={id:`life_child_${n.generation}_${n.children.length+1}`,name:g,born:ct(e.year,e.month),stats:S};n.children.push(I),Ja(e,"子宝"),Gt(e,n.pilotId,"イベント",`子「${g}」が誕生`,{place:cn(n.locationId),related:p.name}),wt(e,`子「${g}」が誕生した。`),t.push(`子「${g}」が誕生した。`)}}if(!n.pendingPersonal&&nt(e)<0.3){let x=[...KU].sort(()=>nt(e)-0.5);for(let p of x){let d=p.gen(e);if(d){n.pendingPersonal=d;break}}}v25Monthly(e,t);if(ff(e)>=15)Ja(e,"エースパイロット");if(ff(e)>=50)Ja(e,"撃墜王");if(n.sorties>=25)Ja(e,"歴戦の勇士");if(n.monthsLived>=240)Ja(e,"長寿");if(n.partnerId)Ja(e,"結婚");if(n.children.length>=2)Ja(e,"子宝");let f=Gu(e.scenarioId),m=e.worldline==="gquuuuuux"?106:f.endYear;if(e.year>=m)Ja(e,"時代完走");let _={date:ct(e.year,e.month),salary:o,income:n.monthIncome??0,expenses:n.monthExpenses??0,balance:n.money??0,notes:[...n.reportNotes??[]]};n.lastReport=_,n.reportLog=[_,...n.reportLog??[]].slice(0,6),n.monthIncome=0,n.monthExpenses=0,n.reportNotes=[]}

// --- bundle stmt #1465 ---
function rg(e){let t=e.life;if(t.status==="dead"||t.status==="retired"||t.status==="ended")return["この人生は終わっている。後継者を選ぶか、年代記を残して終えよう。"];if(tg(e),t.pendingFate)return["運命の選択が先だ。合流か、捕虜か、潜伏か——生き延びる道を選ぼう。"];if(t.pendingReturn)return["帰還の進路を選ぼう。古巣へ戻るか、除隊者として再出発するか。"];if(t.pendingPersonal)return["個人的な出来事への対応が先だ。"];let n=to(e);if(n){if(n.level!=="news")return["歴史イベントへの対応が先だ。当事者として、自分の関わり方を決めよう。"];xf(e)}let i=Object.keys(e.factions).filter((r)=>r!=="neutral"&&e.factions[r]?.alive).sort((r,o)=>gi(e,o)-gi(e,r));for(let r of i)qu(e,r);let a=Jl(e,{skipAi:!0});return v24PeersMonthly(e),JU(e,a),a}

// --- bundle stmt #1466 ---
function WA(e){let t=e.life,n=[];for(let a of t.children)n.push({kind:"child",id:a.id,name:a.name,desc:`${a.born}生まれ。両親の血を引く第${t.generation+1}代として、新たな人生を始める。`});let i=at.filter((a)=>{let r=e.pilots[a.id];return r&&r.alive&&r.status==="現役"&&a.id!==t.pilotId&&(t.relations[a.id]??0)>=55}).sort((a,r)=>(t.relations[r.id]??0)-(t.relations[a.id]??0)).slice(0,5);for(let a of i){let dn=v26DiscipleName(e,a.id,t.generation+1);n.push({kind:"disciple",id:a.id,name:dn,desc:`${a.name}の弟子「${dn}」として人生を引き継ぐ。${a.name}本人ではなく、師の薫陶を受けた新たな人物だ（関係${Math.round(t.relations[a.id]??0)}）。師と前代の能力を半分ずつ受け継ぎ、所持品も引き継ぐ。`})}for(let a of i)n.push({kind:"assume",id:a.id,name:a.name,desc:`【本人として引き継ぐ】${a.name}その人として人生を引き継ぐ。世界の${a.name}と同一人物になり、元の${a.name}の人生と統合される。別人として続けるなら上の「弟子」を選ぶこと。`});return n}

// --- bundle stmt #1467 ---
function $A(e,t){let n=e.life,i=en(e).name,a=Nn(e);if(n.generation+=1,n.status="active",n.deathCause=void 0,n.deathPlace=void 0,n.deathDate=void 0,n.chronicle=void 0,n.pendingPersonal=null,n.confinement=null,n.pendingFate=null,n.pendingReturn=null,n.monthsLived=0,n.sorties=0,n.sortieKills=0,n.partnerId=null,n.actionsLeft=Ks,n.statBonus=[0,0,0,0,0,0,0,0,0,0],n.money=100,n.reputation=25,n.superiorId=null,n.superiorTrust=30,n.directives=[],n.directiveStreak=0,n.directivesDone=0,n.directivesFailed=0,n.equipLevel=0,n.lastReport=null,n.reportLog=[],n.monthIncome=0,n.monthExpenses=0,n.reportNotes=[],n.skills=[],n.xpSpent=0,n.ops=null,n.alias=null,n.aliasTier=0,n.infamyRevealed=!1,n.startYear=e.year,n.startMonth=e.month,t.kind==="child"){let l=n.children.find((h)=>h.id===t.id);if(!l)return"その後継者は見つからない。";let c=en(e);n.customDefs[l.id]={name:l.name,role:"後継者",suit:e.pilotRides?.[n.pilotId]?.current??IA(e,a),stats:l.stats,ambition:50};let u=a!=="neutral"&&e.factions[a]?.alive?a:"neutral";if(e.pilots[l.id]={alive:!0,faction:u,fatigue:10,loyalty:70,status:"現役"},e.pilotRides=e.pilotRides??{},e.pilotRides[l.id]={current:n.customDefs[l.id].suit,history:[{name:n.customDefs[l.id].suit,date:ct(e.year,e.month),note:"後継者として搭乗"}],kills:0,location:cn(n.locationId),morale:60,ntAwakening:U((l.stats[9]??0)*0.6),wounded:!1},n.children=n.children.filter((h)=>h.id!==l.id),n.pilotId=l.id,n.rank=0,n.merit=8,n.fame=Math.round(n.fame/3),n.health=92,n.ageKnown=!0,n.startAge=18,n.ronin=u==="neutral",n.killsAtStart=0,!n.ronin)e.player=u;return Gt(e,l.id,"登場",`${i}の後継者として登場`,{detail:`第${n.generation}代／${c.name}の子`,place:cn(n.locationId)}),wt(e,`${i}の子、${l.name}が後を継いだ。第${n.generation}代の人生が始まる。`),`${l.name}が${i}の後継者となった。新たな人生の始まりだ。`}let r=at.find((l)=>l.id===t.id);if(!r)return"その後継者は見つからない。";if(t.kind==="disciple"){let c=en(e),nid=`life_disciple_${n.generation}_${r.id}`,dn=v26DiscipleName(e,r.id,n.generation),S=r.stats.map((v,h)=>Math.round(U((v+(c.stats[h]??50))/2,15,98))),suit=e.pilotRides?.[n.pilotId]?.current??IA(e,a),mo=e.pilots[r.id],u=mo&&mo.faction!=="neutral"&&e.factions[mo.faction]?.alive?mo.faction:a!=="neutral"&&e.factions[a]?.alive?a:"neutral";n.customDefs[nid]={name:dn,role:`${r.name}の弟子`,suit,stats:S,ambition:r.ambition??50,tags:[]};e.pilots[nid]={alive:!0,faction:u,fatigue:10,loyalty:70,status:"現役"},e.pilotRides=e.pilotRides??{},e.pilotRides[nid]={current:suit,history:[{name:suit,date:ct(e.year,e.month),note:"弟子として継承"}],kills:0,location:cn(n.locationId),morale:60,ntAwakening:U((S[9]??0)*0.6),wounded:!1},n.pilotId=nid,n.rank=0,n.merit=Math.floor(n.merit/2)+10,n.fame=Math.round(n.fame/2),n.health=90,n.ageKnown=!0,n.startAge=20,n.children=[],n.relations[r.id]=Math.max(n.relations[r.id]??0,70),n.ronin=u==="neutral",n.killsAtStart=0,n.locationId=mf(e,u==="neutral"?e.player:u);if(!n.ronin)e.player=u;return Gt(e,nid,"登場",`${i}の後継者として登場`,{detail:`第${n.generation}代／${r.name}の弟子`,place:cn(n.locationId)}),wt(e,`${r.name}の弟子、${dn}が${i}の志を継いだ。第${n.generation}代の人生が始まる。`),`${dn}が${i}の後継者となった。新たな人生の始まりだ。`}n.pilotId=r.id,n.assumedId=r.id,n.rank=Math.max(1,n.rank-1),n.merit=Math.floor(n.merit/2)+10,n.fame=Math.round(n.fame/2),n.health=85,n.ageKnown=!1,n.startAge=20,n.children=[];let o=e.pilots[r.id];n.ronin=o.faction==="neutral"||!e.factions[o.faction]?.alive,n.locationId=mf(e,o.faction==="neutral"?e.player:o.faction);let s=e.pilotRides?.[r.id];if(n.killsAtStart=s?.kills??0,s)s.location=cn(n.locationId);if(!n.ronin)e.player=o.faction;return Gt(e,r.id,"登場",`${i}の後継者として登場`,{detail:`第${n.generation}代／${r.name}本人として継承`,place:cn(n.locationId)}),wt(e,`${r.name}が${i}の志を継いだ。第${n.generation}代の人生が始まる。`),`${r.name}が後継者となった。新たな人生の始まりだ。`}

// --- bundle stmt #1468 ---
function XA(e){let t=e.life;if(t.status="ended",!t.chronicle)t.chronicle=bf(e);return"年代記を残し、この人生を終えた。世界そのものは、勢力モードで続けることもできる。"}

// --- v26: 弟子の名前生成（決定的。WA表示と$A適用で同じ名前になる） ---
function v26DiscipleName(e,t,n){let s=`${t}:${e.life.pilotId}:${n}`,h=0;for(let c of s)h=(h*31+c.charCodeAt(0))>>>0;return `${yA[h%yA.length]}・${yA[Math.floor(h/yA.length)%yA.length]}`}

// --- v26: 被害セーブ（旧仕様の弟子継承で主人公が実在キャラ化したセーブ）の検出 ---
function v26RescueInfo(e){let t=e?.life;if(!t||t.rescueDone||t.rescueDismissed)return null;let defs=t.customDefs??{},orig=defs.life_pc;if(!orig||t.pilotId==="life_pc")return null;if(t.assumedId&&t.pilotId===t.assumedId)return null;let canon=at.find((s)=>s.id===t.pilotId);if(!canon)return null;return{origName:orig.name,canonName:canon.name}}

// --- v26: 被害セーブの復旧（世界の進行は保持し、主人公を第1代の弟子として作り直す） ---
function v26RescueApply(e){let t=e.life,info=v26RescueInfo(e);if(!info)return"復旧対象ではありません。";let defs=t.customDefs,nid=defs.life_rescue?`life_rescue_${t.generation}`:"life_rescue",dn=v26DiscipleName(e,"life_pc",t.generation),cur=e.pilots[t.pilotId],f=cur&&cur.faction!=="neutral"&&e.factions[cur.faction]?.alive?cur.faction:"neutral",suit=e.pilotRides?.[t.pilotId]?.current??defs.life_pc.suit??IA(e,f),stats=defs.life_pc.stats??[50,50,50,50,50,50,50,50,50,50];defs[nid]={name:dn,role:`${info.origName}の弟子`,suit,stats,ambition:defs.life_pc.ambition??50,tags:defs.life_pc.tags??[]};e.pilots[nid]={alive:!0,faction:f,fatigue:10,loyalty:70,status:"現役"},e.pilotRides=e.pilotRides??{},e.pilotRides[nid]={current:suit,history:[{name:suit,date:ct(e.year,e.month),note:"同一性復旧"}],kills:0,location:cn(t.locationId),morale:60,ntAwakening:U((stats[9]??0)*0.6),wounded:!1};t.pilotId=nid,t.rescueDone=!0,t.ronin=f==="neutral",t.status=t.status==="dead"||t.status==="ended"?"active":t.status;if(!t.ronin)e.player=f;t.repairNote=`主人公が実在キャラ「${info.canonName}」として引き継がれていたため、人生レイヤーを作り直しました。新しい主人公は第1代「${info.origName}」の弟子「${dn}」です。世界の進行（${ct(e.year,e.month)}時点）と現在の進行状況（世代・所持金・スキル・所持品）は保持していますが、第1代時点への完全な巻き戻しはできません。`;return wt(e,t.repairNote),t.repairNote}
