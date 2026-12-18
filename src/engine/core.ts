// エンジン中核: 乱数・日付・状態正規化・ゲーム生成(Ql)・月進行(Jl)・世界線/時代ヘルパー
// 元バンドル (src/legacy/bundle.js) のトップレベル文を文単位で移送したもの。
// 文面は等価性維持のため無改変。型は globals.d.ts と src/types.ts が担う。
// このファイルはスクリプト形式（import/exportなし）で、ビルド時に他モジュールと
// 同一スコープへ連結される。

// --- bundle stmt #1251 ---
function G4(e,t,n){if(!nf)return n();let i=O4.get(e);if(!i)i=new Map,O4.set(e,i);let a=e.year*12+e.month,r=i.get(t);if(r&&r.ym===a)return r.val;let o=n();return i.set(t,{ym:a,val:o}),o}

// --- bundle stmt #1252 ---
function Kt(e){return U(e.flags.bondMachuNyaan??55)}

// --- bundle stmt #1253 ---
function mi(e){return U(e.flags.machuKirakira??35)}

// --- bundle stmt #1254 ---
function ai(e,t){e.flags.bondMachuNyaan=U(Kt(e)+t)}

// --- bundle stmt #1255 ---
function Ti(e,t){e.flags.machuKirakira=U(mi(e)+t);let n=e.pilotRides?.machu;if(n)n.ntAwakening=U(n.ntAwakening+t*0.6)}

// --- bundle stmt #1256 ---
var H4={branchTomino:"富野小説版",branchZMovie:"Ζ劇場版",branchBelt:"ベルトーチカ・チルドレン",branchHi:"ハイ・ストリーマー",branchNovelHath:"小説版ハサウェイ",branchCda:"C.D.A.／Ζ Define",branchDefine:"Ζ Define",branchBouken:"冒険王版（ネタ）",branchThunder:"サンダーボルト（Another U.C.）",branchRing:"リング・オブ・ガンダム（ガイア・センチュリー）",branchAssassinate:"ギレン暗殺成功（ワルキューレ）",branchValpurgis:"ヴァルプルギス（転生・再臨）",branchGaia:"ガイア・ギア（UC0203）",...YM,...y3,...P3,...s4};

// --- bundle stmt #1257 ---
function sU(e){return Object.keys(H4).filter((t)=>e.flags[t])}

// --- bundle stmt #1258 ---
function qs(e){if(e.worldline==="gquuuuuux")return"ジークアクス世界";let t=sU(e).map((n)=>H4[n]);return t.length?`正史軸＋${t.join("・")}分岐`:"正史軸"}

// --- bundle stmt #1259 ---
var ct=(e,t)=>`UC${String(e).padStart(4,"0")}.${String(t).padStart(2,"0")}`,U=(e,t=0,n=100)=>Math.max(t,Math.min(n,e)),Zt=(e)=>nf?String(Math.round(e)):Math.round(e).toLocaleString("ja-JP");

// --- bundle stmt #1260 ---
function lU(e){e.rng=e.rng+1831565813>>>0;let t=e.rng;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}

// --- bundle stmt #1261 ---
var nt=lU;

// --- bundle stmt #1262 ---
function Gu(e){return Vo.find((t)=>t.id===e)??Vo[0]}

// --- bundle stmt #1263 ---
function Bu(e){let t=I4[e.id];if(t)return t;return e.suit.split("→").map((n,i)=>{let a=oU.get(n.trim());return{name:n.trim(),year:Math.max(e.from+i*3,a?a.year:e.from),month:1}})}

// --- bundle stmt #1264 ---
function V4(e,t){let n=Jt(e,t);if(!n.length)return"地球圏";let i=n.sort((a,r)=>ft(r).ind+ft(r).fort-(ft(a).ind+ft(a).fort))[0];return ft(i).name.replace(/（.*?）/g,"")}

// --- bundle stmt #1265 ---
function q4(e,t){let n=e.pilots[t.id],i=n?.faction??t.faction,r=Bu(t).filter((s)=>(!s.worldline||s.worldline===e.worldline)&&(!s.flag||e.flags[s.flag])&&(s.year<e.year||s.year===e.year&&s.month<=e.month)&&(!s.factions||s.factions.includes(i)||i==="neutral")&&!(e.scenarioId==="side7"&&t.id==="amuro"&&s.msId==="gundam"&&!e.firedEvents.includes("side7")));return{current:r[r.length-1]?.name??"（未搭乗）",history:r.map((s)=>({name:s.name,date:ct(s.year,s.month),note:"正史搭乗"})),kills:0,location:V4(e,i),morale:U(52+(n?.loyalty??t.loyalty)*0.35),ntAwakening:U(t.stats[9]*0.65+(e.factions[i]?.nt??0)*1.5),wounded:!1}}

// --- bundle stmt #1266 ---
function W4(e){for(let t of at){let n=e.worldline==="gquuuuuux"&&t.gqTo?t.gqTo:t.to;if(!e.pilots[t.id]){e.pilots[t.id]={alive:e.year<=n,faction:t.faction,fatigue:10,loyalty:t.loyalty,status:t.gqOnly&&e.worldline!=="gquuuuuux"?"ジークアクス世界のみ":t.branch&&!e.flags[t.branch]?"別枝のみ":e.year<t.from?"未登場":e.year>n?"故人／引退":"現役"};continue}let i=e.pilots[t.id];if(t.gqOnly&&e.worldline!=="gquuuuuux"){if(i.status==="現役"||i.status==="未登場")i.status="ジークアクス世界のみ"}else if(t.gqOnly&&e.year>=t.from&&e.year<=n&&(i.status==="未登場"||i.status==="ジークアクス世界のみ"))i.alive=!0,i.status="現役",i.faction=t.faction;if(t.branch&&!e.flags[t.branch]){if(i.status==="現役"||i.status==="未登場")i.status="別枝のみ"}else if((i.status==="未登場"||i.status==="別枝のみ")&&e.year>=t.from&&e.year<=n&&i.alive){if(i.status="現役",e.factions[t.faction]?.alive)i.faction=t.faction;else if(e.factions[i.faction]&&!e.factions[i.faction].alive)i.faction="neutral"}if(e.worldline==="gquuuuuux"&&(t.id==="kycilia"||t.id==="challia")&&e.year<=n&&!(e.pilotTimeline?.[t.id]??[]).some((a)=>a.kind==="戦死"||a.kind==="死亡")){if(i.alive=!0,i.status==="故人／引退"||i.status==="未登場"||i.status==="離反")i.status="現役";i.loyalty=Math.max(i.loyalty,58),i.faction="zeon"}}if(e.worldline==="canon"&&!e.life)for(let p of at){let sg=pSeg(e,p);if(!sg?.faction)continue;let s=e.pilots[p.id];if(!s||!s.alive||s.status!=="現役"||s.faction===sg.faction)continue;let ok=[p.faction,...(p.aliases??[]).map((a)=>a.faction),"neutral"];if(ok.includes(s.faction)&&e.factions[sg.faction]?.alive)s.faction=sg.faction}}

// --- bundle stmt #1267 ---
function k0(e){if(e.worldline!=="gquuuuuux")return;if(e.flags.bondMachuNyaan===void 0)e.flags.bondMachuNyaan=55;if(e.flags.machuKirakira===void 0)e.flags.machuKirakira=35;if(e.year>=85){if(!e.factions.clan){let i=Y("clan");e.factions.clan={funds:i.base.funds,resources:i.base.resources,support:i.base.support,order:i.base.order,techBasic:8,techMs:8,techMa:5,nt:i.base.nt,psy:6,research:300,intel:i.base.intel,propaganda:55,diplomacy:40,corruption:i.base.corruption,condemnation:10,env:25,ai:12,supply:62,tax:12,alive:!0,researched:["minovsky","beam","psycommu"],produced:{gquuuuuux:1,gelgoog_gq:2,rickdom_gq:1}};let a=e.territories.side6;if(a&&a.owner==="neutral")a.owner="clan",a.garrison=Math.max(a.garrison,48);mn(e,"ジークアクス世界","イズマ・コロニーでクランバトルが熱を帯びる。ポメラニアンズ——マチュ、ニャアン、シュウジ達の時代が始まった。")}else if(!e.factions.clan.alive)e.factions.clan.alive=!0;if(W4(e),!e.flags.gqEmerged){e.flags.gqEmerged=1;let i={machu:"イズマ・コロニー",nyaa:"イズマ・コロニー",shuji:"イズマ・コロニー",ankee:"イズマ・コロニー",haro:"イズマ・コロニー",challia:"ソドン",exabe:"ソドン",komori:"ソドン",kycilia:"グラナダ"};for(let[a,r]of Object.entries(i)){let o=e.pilotRides?.[a];if(o)o.location=r}}}if(e.year>=80&&!e.flags.zeknovaControlled&&!e.flags.charReturned&&e.life?.pilotId!=="char"){let i=e.pilots.char;if(i&&i.status==="現役")i.status="行方不明";let a=e.pilotRides?.char;if(a&&a.current!=="赤いガンダム"){if(a.history=a.history.filter((r)=>r.name!=="シャア専用ゲルググ"),!a.history.some((r)=>r.name==="赤いガンダム"))a.history.push({name:"赤いガンダム",date:ct(79,9),note:"サイド7で奪取→ゼクノヴァで行方不明"});a.current="赤いガンダム",a.location="行方不明（ゼクノヴァ）"}}let t=e.pilots.amuro;if(t&&e.year>=80&&t.status==="現役"&&e.life?.pilotId!=="amuro")t.status="行方不明";let n=e.pilotRides?.amuro;if(n&&e.life?.pilotId!=="amuro"&&e.scenarioId==="gquuuuuux"&&n.current==="RX-78-2 ガンダム")n.history=n.history.filter((i)=>i.name!=="RX-78-2 ガンダム"),n.current="（未搭乗）",n.location="行方不明"}

// --- bundle stmt #1283 ---
function fU(e){if(!e.territories)e.territories={};for(let t of Jn){if(e.territories[t.id])continue;let n=b1[t.id]??"neutral";e.territories[t.id]={owner:n,garrison:n==="neutral"?25:55+Math.round(t.fort/2),dev:50,order:65,support:60,damage:0,minovsky:t.zone==="earth"?20:t.zone==="jupiter"?55:45,fortBonus:0}}}

// --- bundle stmt #1284 ---
// ===== v40: 人物ID統合（名義・セーブ移行） =====
// 名義セグメント: その年の表示名・所属を決める。from/to省略の名義は名前解決専用。
function pSeg(e,p){if(!p?.aliases)return void 0;let y=e?.year??p.from;return p.aliases.find((a)=>a.from!=null&&a.to!=null&&y>=a.from&&y<=a.to)}
function dName(e,p){let s=pSeg(e,p);return s?.name??p?.name??""}
function pNames(p){let o=[p?.name];for(let a of p?.aliases??[])if(a?.name&&!o.includes(a.name))o.push(a.name);return o.filter(Boolean)}
// 旧セーブ移行（v39以前）: 廃止ID（quattro→char, weller_colonel→bosch）の状態を安全に統合する。
// 統合ルール: 生存はOR（生存優先）／statusは現役側を優先／factionとloyaltyは現在年が旧名義の活動期間内なら旧側／
// fatigueは大きい方／搭乗履歴・年表は連結＋重複除去＋時系列ソート、撃墜数は合算、currentは最新の履歴に合わせる。
// 人生モードの pilotId/superiorId/partnerId/assumedId/ops.targetId は付け替え、relations は大きい方を残す。
function v40Migrate(e){let pairs=[["quattro","char"],["weller_colonel","bosch"],["gerrat_schmeiser","garrett"]],touched=!1;for(let[oid,nid]of pairs){let oS=e.pilots?.[oid],oR=e.pilotRides?.[oid],oT=e.pilotTimeline?.[oid];if(!oS&&!oR&&oT===void 0)continue;touched=!0;let oD=at.find((p)=>p.id===oid),inOld=oD?e.year>=oD.from&&e.year<=oD.to:!1;if(oS){let nS=e.pilots[nid];if(!nS)e.pilots[nid]={...oS};else{if(nS.alive=nS.alive||oS.alive,oS.status==="現役"&&nS.status!=="現役")nS.status=oS.status;if(inOld&&oS.alive&&oS.status==="現役")nS.status=oS.status;if(inOld)nS.faction=oS.faction;if(nS.fatigue=Math.max(nS.fatigue??0,oS.fatigue??0),inOld)nS.loyalty=oS.loyalty}delete e.pilots[oid]}if(oR){let nR=e.pilotRides[nid];if(!nR)e.pilotRides[nid]=oR;else{let seen=new Set(),hist=[...(nR.history??[]),...(oR.history??[])].filter((h)=>{let k=`${h.name}|${h.date}`;return seen.has(k)?!1:(seen.add(k),!0)}).sort((a,b)=>{let x=/(\d+)\.(\d+)/.exec(a.date)??[0,0,0],y=/(\d+)\.(\d+)/.exec(b.date)??[0,0,0];return +x[1]-+y[1]||+x[2]-+y[2]});nR.history=hist,nR.kills=(nR.kills??0)+(oR.kills??0);let last=hist[hist.length-1];if(last)nR.current=last.name;if(nR.morale=Math.max(nR.morale??50,oR.morale??50),nR.ntAwakening=Math.max(nR.ntAwakening??0,oR.ntAwakening??0),oR.wounded)nR.wounded=!0}delete e.pilotRides[oid]}if(oT!==void 0){let nT=e.pilotTimeline[nid]??=[],seen=new Set(nT.map((t)=>`${t.year}|${t.month}|${t.kind}|${t.title}`));for(let t of oT){let k=`${t.year}|${t.month}|${t.kind}|${t.title}`;if(!seen.has(k))nT.push(t),seen.add(k)}nT.sort((a,b)=>a.year-b.year||a.month-b.month),e.pilotTimeline[nid]=nT,delete e.pilotTimeline[oid]}let L=e.life;if(L){if(L.pilotId===oid)L.pilotId=nid;if(L.superiorId===oid)L.superiorId=nid;if(L.partnerId===oid)L.partnerId=nid;if(L.assumedId===oid)L.assumedId=nid;if(L.ops&&L.ops.targetId===oid)L.ops.targetId=nid;if(L.relations&&L.relations[oid]!==void 0){let v=L.relations[oid];L.relations[nid]=Math.max(L.relations[nid]??-100,v),delete L.relations[oid]}}}if(touched)e.flags.v40Migrated=1}
function Ka(e){if(v40Migrate(e),Q4(e),fU(e),ki(e),W4(e),!e.pilotRides)e.pilotRides={};for(let t of at)if(!e.pilotRides[t.id])e.pilotRides[t.id]=q4(e,t);return k0(e),e.pilotRides}

// --- bundle stmt #1286 ---
function Q4(e){if(!e.pilotTimeline)e.pilotTimeline={};if(!e.pilotTimelineSince)e.pilotTimelineSince=ct(e.year,e.month);return e.pilotTimeline}

// --- bundle stmt #1300 ---
function Ql(e: string, t: string, n = 79): SaveState {let i=Gu(e),a={...b1,...i.owners},r: Record<string, FactionState> = {};for(let c of i.factions){let u=Y(c),h=Math.max(u.base.tech,Math.floor((i.year-79)/6)+4);r[c]={funds:u.base.funds,resources:u.base.resources,support:u.base.support,order:u.base.order,techBasic:h,techMs:h,techMa:Math.max(1,h-2),nt:u.base.nt,psy:Math.max(0,u.base.nt-1),research:200,intel:u.base.intel,propaganda:50,diplomacy:55,corruption:u.base.corruption,condemnation:c==="zeon"&&i.year===79?35:5,env:30,ai:i.year>=96?30:8,supply:70,tax:20,alive:!0,researched:_r.filter((f)=>f.year<=i.year-2&&f.id!=="zeknova").map((f)=>f.id),produced:{}}}if(i.worldline==="gquuuuuux"&&r.zeon)r.zeon.researched.push("zeknova"),r.zeon.support=78,r.zeon.produced.kikeroga=1,r.zeon.produced.gyan_gq=1,r.zeon.produced.gelgoog_gq=4,r.zeon.produced.rickdom_gq=2;if(i.worldline==="gquuuuuux"&&r.clan)r.clan.produced.gquuuuuux=1,r.clan.produced.gelgoog_gq=2,r.clan.produced.rickdom_gq=1;if(i.worldline==="gquuuuuux"&&r.fed)r.fed.produced.police_zaku=3,r.fed.produced.light_cannon=2;let o: Record<string, TerritoryState> = {};for(let c of Jn){let u=a[c.id]??"neutral";o[c.id]={owner:u,garrison:u==="neutral"?25:55+Math.round(c.fort/2),dev:50,order:65,support:60,damage:0,minovsky:c.zone==="earth"?20:45,fortBonus:0}}let s: Record<string, PilotState> = {};for(let c of at){let u=i.worldline==="gquuuuuux"&&c.gqTo?c.gqTo:c.to,h=c.faction;if(i.worldline==="gquuuuuux"){if(c.id==="amuro")h="fed";if(c.id==="char")h="zeon"}if(i.worldline!=="gquuuuuux"){let sg=pSeg(i,c);if(sg?.faction)h=sg.faction;else if(c.id==="char")h=i.factions.includes("zeon")?"zeon":i.factions.includes("axis")?"axis":"neutral"}else if(c.id==="char")h=i.factions.includes("zeon")?"zeon":i.factions.includes("axis")?"axis":"neutral";if(c.id==="hathaway"&&i.factions.includes("mafty")&&i.year>=100)h="mafty";if(c.id==="mineva"&&!i.factions.includes("sleeves"))h=i.factions.includes("axis")?"axis":"neutral";if(!i.factions.includes(h))if(h==="aeug"&&i.factions.includes("fed"))h="fed";else if(h==="axis"&&i.factions.includes("sleeves"))h="sleeves";else if(h==="zeon"&&i.factions.includes("axis"))h="axis";else if(h==="zeon"&&i.factions.includes("delaz"))h="delaz";else if(h==="fed"&&i.factions.includes("league"))h="league";else if(w1.some((f)=>f.id===h))h=h;else h="neutral";s[c.id]={alive:i.year<=u,faction:h,fatigue:10,loyalty:c.loyalty,status:c.gqOnly&&i.worldline!=="gquuuuuux"?"ジークアクス世界のみ":c.branch?"別枝のみ":i.year<c.from?"未登場":i.year>u?"故人／引退":"現役"}}let l: SaveState = {version:1,scenarioId:e,player:t,year:i.year,month:i.month,turn:1,rng:n*2654435761>>>0,ap:6,worldline:i.worldline,canon:i.worldline==="gquuuuuux"?18:92,divergence:i.worldline==="gquuuuuux"?88:8,stability:i.worldline==="gquuuuuux"?64:88,convergence:72,factions:r,territories:o,pilots:s,log:[{date:ct(i.year,i.month),kind:"開始",text:`${i.name}開始。あなたは${Y(t).name}を指揮する。原作軸：${i.canonWork}。長期キャンペーン：時代は止まらず、${i.worldline==="gquuuuuux"?"UC0106":"UC0153（Vガンダム）その先UC0175"}まで連続する。時代ごとに新勢力が出現し、自勢力が滅亡しても後継勢力へ引き継いで続けられる。`}],pendingEvent:null,firedEvents:[],flags:{},queue:[],deaths:0,battles:0,coloniesDropped:0,history:[],ending:null,branchNote:i.worldline==="gquuuuuux"?"シャアがガンダムを奪取し、ジオンが勝利した分岐世界。":"正史軸。サイド7の結果次第で分岐する。",seed:n,aiQueues:{},chronicle:[],successionPending:null,playerHistory:[t],eraNotices:[]};if(i.worldline==="gquuuuuux")l.flags.bondMachuNyaan=55,l.flags.machuKirakira=42,l.log.push({date:ct(i.year,i.month),kind:"ジークアクス世界",text:"イズマ・コロニー。マチュとニャアン、シュウジの赤いガンダム、シャリア・ブルとキシリアのジオン——クランバトルの季節が始まる。"});for(let c of Di)if(c.year<i.year||c.year===i.year&&c.month<i.month)l.firedEvents.push(c.id);Ka(l);for(let c of at){let u=l.pilots[c.id];if(!u||!u.alive||u.status!=="現役")continue;let h=l.pilotRides?.[c.id];Gt(l,c.id,"登場","登場（シナリオ開始時点）",{detail:`${Y(u.faction).name}／${c.role}`,place:h&&h.location!=="地球圏"?h.location:void 0})}if(X4(l),e==="side7")l.flags.stealProb=45,l.log.push({date:ct(i.year,i.month),kind:"分岐警告",text:"シャア襲撃部隊接近中。現在のガンダム奪取確率 45%。警備・諜報・配置で確率を動かしてから襲撃イベントを解決せよ。"});return M1(l),J4(l),l}

// --- bundle stmt #1301 ---
function Jt(e,t){return Jn.filter((n)=>e.territories[n.id]?.owner===t).map((n)=>n.id)}

// --- bundle stmt #1303 ---
function Qa(e,t){return G4(e,`cmd:${t}`,()=>vU(e,t))}

// --- bundle stmt #1305 ---
function Yl(e,t){return G4(e,`msq:${t}`,()=>_U(e,t))}

// --- bundle stmt #1309 ---
function J4(e){let t=e.factions[e.player];if(e.history.push({date:ct(e.year,e.month),funds:t?.funds??0,support:t?.support??0,canon:e.canon,divergence:e.divergence,territories:Jt(e,e.player).length}),e.history.length>240)e.history.shift()}

// --- bundle stmt #1313 ---
function pi(e,t,n){if(e.divergence=U(e.divergence+t),e.canon=U(e.canon-t*0.9),e.stability=U(e.stability-t*0.35),e.convergence=U(e.convergence-t*0.2),n)e.branchNote=n}

// --- bundle stmt #1314 ---
function P4(e,t){e.canon=U(e.canon+t),e.divergence=U(e.divergence-t*0.6),e.stability=U(e.stability+t*0.3)}

// --- bundle stmt #1315 ---
function $s(e){return U(Math.round(e.flags.stealProb??45),2,97)}

// --- bundle stmt #1317 ---
var xU={mars:108,jupiter:118,venus:118,asteroid:84};

// --- bundle stmt #1318 ---
function O0(e,t){let n=ft(t);if(n.region==="frontier"&&e.year<112)return!1;let i=xU[n.zone];return i===void 0||e.year>=i}

// --- bundle stmt #1319 ---
function B4(e: SaveState) {for(let t of Object.values(e.pilots))if(t.alive&&t.status==="現役"&&t.faction!=="neutral"&&e.factions[t.faction]&&!e.factions[t.faction].alive)t.faction="neutral"}

// --- bundle stmt #1320 ---
function Jl(e: SaveState, t?: any) {let n=[];Ka(e);for(let s of Object.values(e.factions))s.support=U(s.support),s.order=U(s.order),s.corruption=U(s.corruption),s.intel=U(s.intel),s.nt=U(s.nt,0,20),s.condemnation=U(s.condemnation);B4(e);let i=D0(e);for(let s of Object.keys(e.factions)){let l=e.factions[s];if(!l.alive)continue;let c=rf(e,s);if(l.funds+=c.funds-c.upkeep,l.funds>150000)l.funds-=Math.round((l.funds-150000)*0.03);if(l.resources+=c.resources,l.research+=c.research,l.funds<0){if(l.support=U(l.support-2),l.order=U(l.order-1.5),l.funds=Math.max(l.funds,-2500),s===e.player)n.push("財政赤字！支持率と治安が低下した。税率・緊縮で立て直そう。")}let u=Jt(e,s);if(u.length===0){if(s==="clan"&&e.worldline==="gquuuuuux")continue;if(w1.some((m)=>m.id===s)&&s!==e.player){let m=`noTerr_${s}`;if(e.flags[m]=(e.flags[m]??0)+1,(e.flags[m]??0)>=48)Pu(e,s,"neutral","拠点を失って久しく、組織は自然消滅した。",n,!0);continue}Pu(e,s,"neutral","全拠点を失い滅亡した。所属人物は中立へ散った。",n,!0),mn(e,"滅亡",`${Y(s).name}は全拠点を失い滅亡した。`);continue}e.flags[`noTerr_${s}`]=0;let h=u.reduce((m,_)=>m+(e.territories[_]?.support??50),0)/u.length,f=Math.max(0,u.length-16)*0.09;l.support=U(l.support+(h-l.support)*0.08-l.condemnation*0.015-Math.max(0,l.tax-24)*0.12+(l.propaganda-50)*0.02-f),l.condemnation=U(l.condemnation-0.7),l.env=U(l.env+u.filter((m)=>ft(m).zone==="earth").length*0.15-l.ai*0.01);for(let m of u){let _=e.territories[m],x=40+ft(m).fort;if(_.garrison<x&&l.resources>200)_.garrison+=Math.min(6,x-_.garrison),l.resources-=30;if(_.garrison>x+45)_.garrison-=Math.ceil((_.garrison-(x+45))*0.14);_.damage=U(_.damage-1.2),_.minovsky=U(_.minovsky-4+(_.garrison>80?2:0)),_.order=U(_.order+(l.order-_.order)*0.05);let p=l.support-Math.max(0,u.length-14)*1.6;_.support=U(_.support+(p-_.support)*0.035)}if(u.length>13&&s!=="neutral"){let _=u.filter((x)=>(e.territories[x]?.support??50)<40).find(()=>nt(e)<0.09);if(_){let x=e.territories[_];x.owner="neutral",x.garrison=Math.max(22,Math.round(x.garrison*0.55)),x.support=52;let p=`${ft(_).name}で反乱！${Y(s).short}の支配を脱し自治を宣言した。`;if(mn(e,"反乱",p),s===e.player)n.push(p)}}if(!t?.skipAi&&s!==e.player&&l.research>700)if(l.research-=700,nt(e)<0.5)l.techMs=Math.min(20,l.techMs+1);else l.techBasic=Math.min(20,l.techBasic+1)}let a=e.factions[e.player];if(a){let s=[];for(let l of e.queue)if(l.monthsLeft-=1,l.monthsLeft<=0){a.produced[l.msId]=(a.produced[l.msId]??0)+1;let c=Ki.find((m)=>m.id===l.msId);s.push(c?.name??l.msId);let h=Jt(e,e.player).sort((m,_)=>(e.territories[m]?.garrison??0)-(e.territories[_]?.garrison??0))[0];if(h&&c)e.territories[h].garrison+=Math.round(Za(c)/4);let f=L4(e,e.player,l.msId);if(f)n.push(`${f.pilotName}、${f.to}に乗り換え`)}if(e.queue=e.queue.filter((l)=>l.monthsLeft>0),s.length){let l=`生産完了：${s.join("、")}。最前線へ配備した。`;n.push(l),mn(e,"生産",l)}}if(e.aiQueues)for(let[s,l]of Object.entries(e.aiQueues)){let c=e.factions[s];if(!c)continue;for(let u of l)if(u.monthsLeft-=1,u.monthsLeft<=0){c.produced[u.msId]=(c.produced[u.msId]??0)+1;let h=Ki.find((x)=>x.id===u.msId),m=Jt(e,s).sort((x,p)=>(e.territories[x]?.garrison??0)-(e.territories[p]?.garrison??0))[0];if(m&&h)e.territories[m].garrison+=Math.round(Za(h)/4);if(h){let x=`${Y(s).short}：${h.name}配備完了。`;n.push(x),mn(e,"生産",x)}let _=L4(e,s,u.msId);if(_)n.push(`${_.pilotName}、${_.to}に乗り換え`)}e.aiQueues[s]=l.filter((u)=>u.monthsLeft>0)}for(let s of t?.skipAi?[]:Object.keys(e.factions)){if(s===e.player||s==="neutral")continue;if(!e.factions[s].alive||nt(e)>0.42)continue;let c=Jt(e,s),u=null;for(let h of c)for(let f of vr(h)){let m=e.territories[f];if(m.owner===s)continue;if(!O0(e,f))continue;if(m.owner==="neutral"&&nt(e)<0.5)continue;let _=Ws(e,h,f,0.65);if(!u||_.winProb>u.prob)u={from:h,to:f,prob:_.winProb}}if(u&&u.prob>=52+Math.max(0,c.length-14)*1.1){let h=Kl(e,u.from,u.to,0.65);n.push(h)}}for(let s of at){let l=e.pilots[s.id];if(!l||!l.alive)continue;l.fatigue=U(l.fatigue-9);let c=e.pilotRides?.[s.id];if(c){if(c.morale=U(c.morale+(66-c.morale)*0.08),c.wounded&&nt(e)<0.55)c.wounded=!1,mn(e,"人物",`${dName(e,s)}が負傷から回復した。`)}let u=e.factions[l.faction];if(u)l.loyalty=U(l.loyalty+(u.support-55)*0.02-s.ambition*0.008);if(l.loyalty<18&&l.status==="現役"&&nt(e)<0.25)l.status="離反",mn(e,"人物",`${dName(e,s)}が${Y(l.faction).short}から離反した（忠誠${Math.round(l.loyalty)}）。`),n.push(`${s.name}が離反した！`)}if(U0(e,i,{}),e.month+=1,e.month>12)e.month=1,e.year+=1;e.turn+=1,e.ap=6,i=D0(e);for(let s of at){let l=e.pilots[s.id];if(!l||!l.alive||l.status!=="未登場"||e.year<s.from)continue;if(s.gqOnly&&e.worldline!=="gquuuuuux"){l.status="ジークアクス世界のみ";continue}if(s.branch&&!e.flags[s.branch]){l.status="別枝のみ";continue}if(l.status="現役",s.gqOnly)l.faction=s.faction;else if(l.faction==="neutral"&&e.factions[s.faction]?.alive)l.faction=s.faction;let c=e.pilotRides?.[s.id];if(c&&c.location==="地球圏")c.location=V4(e,l.faction);mn(e,"人物",`${dName(e,s)}が${Y(l.faction).short}に登場した。`)}if(e.worldline==="canon"){let s=e.flags.branchTomino?[["kycilia",80,1]]:[["challia",79,12],["kycilia",80,1]];for(let[l,c,u]of s as [string, number, number][]){let h=e.pilots[l];if(!h||!h.alive||h.status!=="現役")continue;if(e.year>c||e.year===c&&e.month>=u){h.alive=!1,h.status="故人／引退";let f=at.find((m)=>m.id===l);mn(e,"人物",`${f?dName(e,f):l}が戦死した（正史）。`)}}}if(e.worldline==="gquuuuuux"&&e.year>=85){if(k0(e),e.pilots.machu?.status==="現役")Ti(e,0.4)}for(let s of bU(e))n.push(s);X4(e,n),U0(e,i,{cause:"正史通りの最期"}),e.convergence=U(e.convergence+(e.worldline==="canon"?0.4:-0.2)),e.stability=U(e.stability+(e.convergence-60)*0.02),B4(e),M1(e),J4(e);let r=Jt(e,e.player).length,o=Gu(e.scenarioId);if(r===0&&!e.ending){if(!e.successionPending){let s=j4(e);if(s.length){e.successionPending={from:e.player,reason:`${Y(e.player).name}は全拠点を失い滅亡した。`,candidates:s};let l=`${Y(e.player).name}は滅亡した。後継・残党勢力へ指揮を引き継いで歴史を続けられる。`;xr(e,"自勢力滅亡——後継選択",l),n.push(l)}else e.ending="敗北——全拠点を失い、引き継ぐ後継勢力も残っていなかった。あなたの勢力は歴史の闇に消えた。"}}else if(r>=Math.ceil(Jn.length*0.96)||r>=Math.ceil(Jn.length*0.72)&&e.year>=150)e.ending="地球圏統一——圧倒的勝利。新たな宇宙世紀の秩序があなたの手で築かれた。";else if(r>=Math.ceil(Jn.length*0.72)&&!e.flags.hegemony){e.flags.hegemony=1;let s=`${Y(e.player).name}が地球圏の覇権を確立した。しかし歴史は終わらない——後継勢力の蜂起と反乱が、時代を次へ進めていく。`;xr(e,"地球圏の覇権",s),n.push(s)}else if(e.year>(e.worldline==="gquuuuuux"?Math.min(o.endYear,106):o.endYear))e.ending=`長期キャンペーン到達（${ct(e.year,e.month)}）。${ct(o.year,o.month)}から${ct(e.year,e.month)}まで、時代は途切れず連続した。世界線レポートで到達した歴史を確認せよ。`;return mn(e,"ターン",`${ct(e.year,e.month)}開始。行動ポイント回復。`),n}

// --- bundle stmt #1321 ---
function of(e){return Object.keys(e.factions).filter((t)=>t!=="neutral"&&e.factions[t]?.alive).map((t)=>({fid:t,terr:Jt(e,t).length})).filter((t)=>t.terr>0).sort((t,n)=>n.terr-t.terr)}

// --- bundle stmt #1322 ---
function F0(e){return Object.keys(e.factions).filter((t)=>t!=="neutral"&&e.factions[t]?.alive&&Jt(e,t).length===0)}

// --- bundle stmt #1323 ---
function gi(e,t){let n=e.factions[t];if(!n)return 0;let i=Jt(e,t),a=i.reduce((r,o)=>r+(e.territories[o]?.garrison??0),0);return Math.round(a*Yl(e,t)+i.length*120+n.funds/40+n.techMs*60+n.nt*45)}

// --- bundle stmt #1324 ---
function Xs(e){if(e.worldline==="gquuuuuux")return"機動戦士Gundam GQuuuuuuX（分岐世界）";if(e.flags.branchThunder&&e.year<82)return"サンダーボルト（Another U.C.）";if(e.flags.branchTomino&&e.year<83)return"富野小説版（同盟世界）";if(e.flags.branchBelt&&e.year>=93&&e.year<105)return"ベルトーチカ・チルドレン";if(e.flags.branchZMovie&&e.year>=88&&e.year<93)return"Ζ劇場版（ΖΖ不発の世界）";if(e.flags.branchUCE&&e.year>=88&&e.year<93)return"クロスオーバーUCE（ヌーベル・ジオン）";if(e.flags.branchTyrant&&e.year>=86&&e.year<88)return"タイラント・ソード（パラレル）";if(e.flags.branchZNovel&&e.year>=88&&e.year<93)return"Ζ小説・富野版（ΖΖ非接続）";if(e.flags.branchZZEndo&&e.year>=88&&e.year<93)return"ΖΖ遠藤版（ベルトーチカ接続）";if(e.flags.branchVNovel&&e.year>=153&&e.year<154)return"V小説・富野版（セカンドV）";if(e.flags.branchMadWang&&e.year>=173)return"MAD WANG 1160（骨子・遠未来）";let t=e.year;if(t<80)return"機動戦士ガンダム（一年戦争）";if(t<83)return"0080／08MS小隊の時代（戦後の残党狩り）";if(t<84)return"0083 STARDUST MEMORY（デラーズ紛争）";if(t<85)return"ティターンズ結成・戦後再編の時代";if(t<87)return"エゥーゴ蜂起・グリプス戦役前夜（30バンチ事件）";if(t<88)return"Ζガンダム（グリプス戦役）";if(t<89)return"ΖΖガンダム（第一次ネオ・ジオン抗争）";if(t<94)return"逆襲のシャア";if(t<96)return"シャアの反乱後・袖付き台頭の時代";if(t<97)return"ガンダムUC（ラプラス事変）";if(t<98)return"ガンダムNT";if(t<105)return"ラプラス事変後・マフティー前史の時代";if(t<123)return"閃光のハサウェイ";if(t<133)return"F91";if(t<136)return"クロスボーン・ガンダム（スカルハート）";if(t<153)return"クロスボーン・ガンダム 鋼鉄の7人";if(t<154)return"Vガンダム／クロスボーン・ゴースト";if(t<170)return"クロスボーン・ガンダム DUST";if(t<171)return"クロスボーン・ガンダム X-11";if(t<172)return"LOVE&PIECE／ゼーロイバー／ガイア・ギア";return"リング・オブ・ガンダム（ガイア・センチュリー）"}
