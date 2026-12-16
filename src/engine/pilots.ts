// 人物ロジック: 搭乗履歴・人物年表・状態遷移・戦死/行方不明ガード
// 元バンドル (src/legacy/bundle.js) のトップレベル文を文単位で移送したもの。
// 文面は等価性維持のため無改変。型は globals.d.ts と src/types.ts が担う。
// このファイルはスクリプト形式（import/exportなし）で、ビルド時に他モジュールと
// 同一スコープへ連結される。

// --- bundle stmt #1285 ---
function Kr(e,t){let n=e.pilotRides?.[t];if(n)return n;let i=at.find((a)=>a.id===t);if(!i)return{current:"—",history:[],kills:0,location:"地球圏",morale:50,ntAwakening:0,wounded:!1};return q4(e,i)}

// --- bundle stmt #1287 ---
var pU=90,mU=new Set(["戦闘","負傷","回復","行方不明","復帰","離反","戦死","死亡","引退","隠遁"]),gU=new Set(["戦死","死亡","引退","隠遁"]);

// --- bundle stmt #1288 ---
function Gt(e,t,n,i,a){let r=Q4(e),o=r[t]??(r[t]=[]),s=ct(e.year,e.month);if(o.some((c)=>c.date===s&&c.kind===n&&(mU.has(n)||c.title===i)))return;let l=(c)=>c&&c.trim()?c.trim().slice(0,140):void 0;o.push({date:s,year:e.year,month:e.month,kind:n,title:i,detail:l(a?.detail),place:l(a?.place),cause:l(a?.cause),related:l(a?.related),source:"actual"});while(o.length>pU){let c=o.findIndex((u)=>u.kind==="戦闘");if(c<0)c=o.findIndex((u)=>!gU.has(u.kind));if(c<0)break;o.splice(c,1)}}

// --- bundle stmt #1289 ---
function D0(e){let t={};for(let n of at){let i=e.pilots[n.id];if(!i)continue;let a=e.pilotRides?.[n.id];t[n.id]={alive:i.alive,status:i.status,faction:i.faction,wounded:a?.wounded??!1,location:a?.location??"地球圏"}}return t}

// --- bundle stmt #1290 ---
var x1=new Set(["未登場","別枝のみ","ジークアクス世界のみ"]),yU=["処刑","暗殺","狙撃","自爆","溶解","霧消","爆散","焼失","撃墜","戦死","死去","絶命","死亡"];

// --- bundle stmt #1291 ---
function U0(e,t,n){let i=(a)=>{if(!n?.msg)return;let r=a.split("（")[0].split("・")[0],o=n.msg.split("。").find((s)=>s.includes(a)||s.includes(r));return o?`${o.trim()}。`:void 0};for(let a of at){let r=t[a.id],o=e.pilots[a.id];if(!r||!o)continue;let s=e.pilotRides?.[a.id],l=n?.place??(r.location!=="地球圏"?r.location:void 0),c,u=!1,h=()=>{if(!u)u=!0,c=(n?.relatedNames??[]).filter((d)=>d!==dName(e,a)).join("、")||void 0;return c},f,m=!1,_=()=>{if(!m)m=!0,f=nf?n?.eventTitle:i(dName(e,a))??n?.eventTitle;return f};if(r.alive&&!o.alive){let d=yU.find((g)=>n?.msg?.includes(g)),y=d==="処刑"||d==="暗殺"?"死亡":"戦死";Gt(e,a.id,y,y,{detail:_(),place:l,related:h(),cause:n?.cause??d??n?.eventTitle??"詳細記録なし"});continue}if(!r.alive&&o.alive){Gt(e,a.id,"復帰","生存確認・復帰",{detail:_(),place:l,related:h()});continue}let x=!1;if(r.status!==o.status){if(o.status==="行方不明")Gt(e,a.id,"行方不明","行方不明になる",{detail:_(),place:l,related:h(),cause:n?.eventTitle});else if(r.status==="行方不明"&&o.status==="現役")Gt(e,a.id,"復帰","復帰・再登場",{detail:_(),place:l,related:h()});else if(o.status==="療養中"||o.status==="負傷")Gt(e,a.id,"負傷","負傷・療養",{detail:_(),place:l,related:h(),cause:n?.eventTitle});else if(o.status==="離反")Gt(e,a.id,"離反",`${Y(r.faction).short}から離反`,{detail:_(),place:l,related:h()});else if(o.status==="隠遁")Gt(e,a.id,"隠遁","隠遁",{detail:_(),place:l,related:h(),cause:n?.eventTitle});else if(o.status==="故人／引退"&&o.alive)Gt(e,a.id,"引退","引退・退役",{detail:_(),place:l,related:h(),cause:n?.eventTitle});else if(x1.has(r.status)&&o.status==="現役")x=!0,Gt(e,a.id,"登場","登場",{detail:`${Y(o.faction).name}／${a.role}`,place:l});else if(!x1.has(o.status)&&o.status!=="現役")Gt(e,a.id,"状態",o.status,{detail:_(),place:l,related:h(),cause:n?.eventTitle})}if(!x&&r.faction!==o.faction&&o.alive&&r.status==="現役"&&o.status==="現役")Gt(e,a.id,"所属",`${Y(r.faction).short} → ${Y(o.faction).short}`,{detail:n?.eventTitle??"所属変更",place:l});let p=s?.wounded??!1;if(!r.wounded&&p)Gt(e,a.id,"負傷","負傷",{detail:_(),place:l,related:h(),cause:n?.cause??n?.eventTitle});else if(r.wounded&&!p&&o.alive)Gt(e,a.id,"回復","負傷から回復",{place:l})}}

// --- bundle stmt #1292 ---
var F4={登場:0,所属:1,搭乗:2,イベント:3,戦闘:4,負傷:5,回復:6,行方不明:7,復帰:8,離反:9,状態:10,引退:11,隠遁:12,死亡:13,戦死:14};

// --- bundle stmt #1293 ---
function K4(e,t){let n=e.pilotTimeline?.[t]??[],i=[...n];for(let a of Kr(e,t).history){if(n.some((o)=>o.kind==="搭乗"&&o.date===a.date&&o.title.includes(a.name)))continue;let r=/^UC(\d+)\.(\d+)$/.exec(a.date);i.push({date:a.date,year:r?Number(r[1]):e.year,month:r?Number(r[2]):1,kind:"搭乗",title:`${a.name}に搭乗`,detail:a.note,source:a.note==="正史搭乗"?"canon":"actual"})}return i.sort((a,r)=>a.year-r.year||a.month-r.month||F4[a.kind]-F4[r.kind])}

// --- bundle stmt #1294 ---
function af(e,t){let n=at.find((u)=>u.id===t);if(!n)return{state:"notyet",headline:"",canonNote:""};let i=e.pilots[t],a=e.worldline==="gquuuuuux"&&n.gqTo?n.gqTo:n.to,r=`正史の活動期間 UC${n.from}–${a}`,o=e.pilotTimeline?.[t]??[],s=(u)=>[...o].reverse().find((h)=>u.includes(h.kind)),l=(u)=>{let h=[u.place,u.cause&&u.cause!=="詳細記録なし"?`原因：${u.cause}`:void 0,u.related?`関与：${u.related}`:void 0].filter(Boolean);return`${u.date} ${u.kind}${h.length?`（${h.join("／")}）`:"（場所・原因の記録なし）"}`};if(n.gqOnly&&e.worldline!=="gquuuuuux")return{state:"branch",headline:"ジークアクス世界のみ登場",canonNote:r};if(n.branch&&!e.flags[n.branch])return{state:"branch",headline:"別枝のみ（この世界線では未登場）",canonNote:r};if(!i||i.status==="未登場")return{state:"notyet",headline:`未登場（登場はUC${n.from}頃）`,canonNote:r};if(!i.alive){let u=s(["戦死","死亡"]);if(!u)return{state:"dead",headline:"戦死（日時・場所・原因の記録なし）",canonNote:`${r}。実際の最期は記録なし（記録開始前／旧セーブ）`};let h=u.year<a?`${r}——正史より早く${u.date}に${u.kind}（差分）`:u.year>a?`${r}を超えて生き延びた末の${u.kind}（差分）`:`${r}の範囲内`;return{state:"dead",entry:u,headline:l(u),canonNote:h}}if(i.status==="行方不明"){let u=s(["行方不明"]);return{state:"missing",entry:u,headline:u?l(u):"行方不明（日時・場所の記録なし）",canonNote:r}}if(i.status==="隠遁"||i.status==="故人／引退"){let u=s(["隠遁","引退"]);return{state:i.status==="隠遁"?"secluded":"retired",entry:u,headline:u?l(u):`${i.status}（日時の記録なし）`,canonNote:r}}let c=Math.max(1,e.year-n.from+1);return{state:"alive",headline:`生存中／登場UC${n.from}から活動${c}年目`,canonNote:e.year>a?`${r}を超えて生存中——正史と異なる（差分）`:r}}

// --- bundle stmt #1295 ---
function Ft(e,t,n,i){let a=at.find((c)=>c.id===t),r=e.pilots[t];if(!a||!r||!r.alive)return null;let s=Ka(e)[t];if(s.current===n)return null;let l=s.current;return s.current=n,s.history.push({name:n,date:ct(e.year,e.month),note:i}),Gt(e,t,"搭乗",`${n}に乗り換え`,{detail:i,place:s.location!=="地球圏"?s.location:void 0}),s.morale=U(s.morale+10),s.ntAwakening=U(s.ntAwakening+3),mn(e,"乗り換え",`${dName(e,a)}、${l==="（未搭乗）"?"":`${l}から`}${n}に乗り換え。${i??""}`),{pilotId:t,pilotName:dName(e,a),from:l,to:n,faction:r.faction}}

// --- bundle stmt #1296 ---
function Zl(e,t){let n=[];for(let i of at){let a=e.pilotRides?.[i.id]?.current,r=t.pilotRides?.[i.id]?.current;if(a&&r&&a!==r)n.push({pilotId:i.id,pilotName:dName(t,i),from:a,to:r,faction:t.pilots[i.id]?.faction??i.faction})}return n}

// --- bundle stmt #1297 ---
function L4(e,t,n){for(let i of at){let a=e.pilots[i.id];if(!a||!a.alive||a.faction!==t||a.status!=="現役")continue;if(i.gqOnly&&e.worldline!=="gquuuuuux")continue;let r=Bu(i).find((u)=>u.msId===n&&(!u.worldline||u.worldline===e.worldline)&&(!u.flag||e.flags[u.flag]));if(!r)continue;let o=Kr(e,i.id);if(o.current===r.name)continue;let s=Bu(i),l=s.findIndex((u)=>u.name===o.current),c=s.findIndex((u)=>u.name===r.name);if(l>=0&&c<=l)continue;return Ft(e,i.id,r.name,"生産完了・配備")}return null}

// --- bundle stmt #1298 ---
function bU(e){let t=[];for(let n of at){let i=e.pilots[n.id];if(!i||!i.alive||i.status!=="現役")continue;if(n.gqOnly&&e.worldline!=="gquuuuuux")continue;if(e.pendingEvent==="side7"&&(n.id==="amuro"||n.id==="char"))continue;let a=Kr(e,n.id),r=Bu(n),o=r.findIndex((c)=>c.name===a.current);if(o<0&&a.current!=="（未搭乗）")continue;let s=r[o+1];if(!s)continue;if(s.year>e.year||s.year===e.year&&s.month>e.month)continue;if(s.worldline&&s.worldline!==e.worldline)continue;if(s.flag&&!e.flags[s.flag])continue;if(n.id==="nyaa"&&s.msId==="gfred"&&e.flags.nyaaRefusedGfred)continue;if(s.factions&&!s.factions.includes(i.faction))continue;let l=Ft(e,n.id,s.name,"時代の新型機へ");if(l)t.push(`${l.pilotName}、${l.to}に乗り換え`)}return t}

// --- bundle stmt #1308 ---
function mn(e,t,n){if(nf)return;if(e.log.unshift({date:ct(e.year,e.month),kind:t,text:n}),e.log.length>220)e.log.length=220}

// --- bundle stmt #1326 ---
function R1(e){if(e.worldline==="gquuuuuux"&&e.year>=85&&e.factions.clan?.alive&&e.factions.zeon?.alive)return["clan","zeon"];let t=Object.keys(e.factions).filter((o)=>o!=="neutral"&&e.factions[o]?.alive).sort((o,s)=>gi(e,s)-gi(e,o)),n=e.flags.branchUCE&&e.year>=88&&e.year<93&&t.includes("fed")&&t.includes("nouvel")?["fed","nouvel"]:e.flags.branchTyrant&&e.year>=86&&e.year<88&&t.includes("fed")&&t.includes("neofalia")?["fed","neofalia"]:e.flags.branchKagenin&&e.year>=92&&e.year<94&&t.includes("fed")&&t.includes("kagenin")?["fed","kagenin"]:e.flags.branchMadWang&&e.year>=173&&t.includes("solarfed")&&t.includes("outerfed")?["solarfed","outerfed"]:e.year>=90&&e.year<91&&t.includes("fed")&&t.includes("colored")?["fed","colored"]:e.year>=121&&e.year<123&&t.includes("fed")&&t.includes("dansinein")?["fed","dansinein"]:e.flags.branchThunder&&e.year<82&&t.includes("fed")&&t.includes("nanyang")?["fed","nanyang"]:e.year>=88&&e.year<89&&t.includes("fed")&&t.includes("newdesides")?["fed","newdesides"]:e.year>=92&&e.year<93&&t.includes("moonclan")&&t.includes("axis")?["moonclan","axis"]:e.year>=90&&e.year<92&&t.includes("fed")&&t.includes("fss")?["fed","fss"]:e.year>=93&&e.year<97&&t.includes("fed")&&t.includes("remnant")?["fed","remnant"]:e.year>=120&&e.year<133&&t.includes("fed")&&t.includes("olds")?["fed","olds"]:e.year>=136&&e.year<149&&t.includes("crossbone")&&t.includes("jupiter")?["crossbone","jupiter"]:e.year>=169&&e.year<171&&t.includes("muteki")&&t.includes("jupiter")?["muteki","jupiter"]:e.year>=171&&e.year<172&&t.includes("zeerover")&&t.includes("muteki")?["zeerover","muteki"]:e.flags.branchGaia&&e.year>=172&&e.year<174&&t.includes("metatron")&&t.includes("maha")?["metatron","maha"]:e.year>=172&&t.includes("fed")&&t.includes("ex")?["fed","ex"]:null;if(n)return n;let i=SU[e.scenarioId];if(i&&i.every((o)=>t.includes(o)))return i;let[a="fed",r="zeon"]=t;return[a,r===a?"neutral":r]}

// --- bundle stmt #1327 ---
function C1(e,t,n=6){return at.filter((i)=>{let a=e.pilots[i.id];if(!a||a.faction!==t)return!1;if(i.gqOnly&&e.worldline!=="gquuuuuux")return!1;if(i.branch&&!e.flags[i.branch])return!1;if(a.status==="未登場"||a.status==="ジークアクス世界のみ"||a.status==="別枝のみ"||i.from>e.year)return!1;if(!a.alive&&e.year>i.to+2)return!1;if(!a.alive){let r=[...e.pilotTimeline?.[i.id]??[]].reverse().find((o)=>o.kind==="戦死"||o.kind==="死亡");if(r&&(e.year-r.year)*12+(e.month-r.month)>24)return!1}return!0}).sort((i,a)=>(ba[a.id]??50)-(ba[i.id]??50)).slice(0,n).map((p)=>p.aliases?{...p,name:dName(e,p)}:p)}

// --- bundle stmt #1328 ---
function tA(e,t){let n=e.pilots[t.id],i=Kr(e,t.id);if(!n||!n.alive)return{label:"戦死",dead:!0,missing:!1};if(n.status==="行方不明")return{label:"行方不明",dead:!1,missing:!0};if(i.wounded)return{label:"負傷",dead:!1,missing:!1};if(n.status==="療養中")return{label:"療養中",dead:!1,missing:!1};if(n.status==="離反")return{label:"離反",dead:!1,missing:!1};return{label:"健在",dead:!1,missing:!1}}
