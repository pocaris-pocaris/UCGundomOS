// v37 UI patches: fixed window layout (no page scroll at desktop sizes).
// Panes via CSS grid; long lists via pagination (V37Pager); long texts via
// folds (V37Fold); tab groups via V37TabBar + state added to components.
// Run AFTER v36 is in place. Appends scripts/v37-module.js to the bundle and
// scripts/v37-styles.css to src/ui/styles.css. Engine/save/audit untouched.
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v37-module.js";
const CSS = "src/ui/styles.css";
const CSSADD = "scripts/v37-styles.css";

const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
console.log("input statements:", stmts.length);
if (stmts.some((s) => s.includes("V37Pager"))) { console.error("v37 already applied"); process.exit(1); }

function patch(idx, pairs) {
  let s = stmts[idx];
  for (const [from, to, count] of pairs) {
    const found = s.split(from).length - 1;
    if (found !== count) { console.error(`stmt ${idx}: expected ${count} of ${JSON.stringify(from.slice(0, 80))}, found ${found}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  stmts[idx] = s;
  console.log("patched stmt", idx, `(${pairs.length} pairs)`);
}

// ---------- stmt 1361: CampaignReport -> fold ----------
patch(1361, [
  ['return w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v28-glass v29-panel",children:[',
   'return b(V37Fold,{v37title:"長期キャンペーン検証レポート（UC0079→UC0153）",children:[', 1],
]);

// ---------- stmt 1356: WorksPanel -> pagination ----------
patch(1356, [
  ['[y,g]=Te(100),', '[y,g]=Te(100),[v37wp,v37SetWp]=Te(0),', 1],
  [',Dt=ta(()=>{let H={"高":0,"中":1,"低":2}',
   ',v37wpR=(Dn(()=>{v37SetWp(0)},[Nt,a,o,l,u,f,_,p]),0),Dt=ta(()=>{let H={"高":0,"中":1,"低":2}', 1],
  ['return w("section",{className:"mt-3",children:[',
   'return w("section",{className:"mt-3 v37-works",children:[', 1],
  ['children:["表示中 ",Math.min(y,It.length)," / 該当",It.length,"件（全",Ui.length,"項目）"]',
   'children:["表示中 ",v37wp*12+1,"〜",Math.min((v37wp+1)*12,It.length)," / 該当",It.length,"件（全",Ui.length,"項目）"]', 1],
  ['b("div",{className:"mt-2 grid gap-1.5 lg:grid-cols-2",children:It.slice(0,y).map(L)})',
   'b("div",{className:"mt-2 grid gap-1.5 lg:grid-cols-2 v37-worksgrid",children:It.slice(v37wp*12,(v37wp+1)*12).map(L)})', 1],
  ['It.length>y&&w("button",{type:"button","aria-label":"作品をもっと表示",onClick:()=>g((H)=>H+150),className:"mono mt-3 w-full border border-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent)]",children:["もっと表示（残り",It.length-y,"件）"]})',
   'b(V37Pager,{page:v37wp,setPage:v37SetWp,total:It.length,pageSize:12})', 1],
  ['className:"mt-2 max-h-[72vh] overflow-auto border border-[var(--border)] bg-[#0a0f0c]"',
   'className:"mt-2 v37-treebox border border-[var(--border)] bg-[#0a0f0c]"', 1],
]);

// ---------- stmt 1335: SidePanels -> compact v37 mode ----------
patch(1335, [
  ['function T(N,E,A=!1){let D=Y(N),j=C1(t,N,A?5:6);',
   'function T(N,E,A=!1,D37=!1){let D=Y(N),j=C1(t,N,A?5:(D37?4:6));', 1],
  ['className:A?"flex gap-1.5 overflow-x-auto pb-1":"min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5"',
   'className:A?"flex gap-1.5 overflow-x-auto pb-1":D37?"space-y-1":"min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5"', 1],
  ['compact:A,highlighted:I(Z)', 'compact:A||D37,highlighted:I(Z)', 1],
  ['children:T(_,"left")}),b("div",{className:c==="right"?"":"hidden md:block",children:T(x,"right")})',
   'children:T(_,"left",!1,!0)}),b("div",{className:c==="right"?"":"hidden md:block",children:T(x,"right",!1,!0)})', 1],
  [',T(_,"left")]})', ',T(_,"left",!1,!0)]})', 1],
  [',T(x,"right")]})', ',T(x,"right",!1,!0)]})', 1],
  ['"aria-label":"主要キャラ・搭乗機体",className:"mt-3 border border-[var(--border)] bg-[var(--surface)] p-3"',
   '"aria-label":"主要キャラ・搭乗機体",className:"mt-3 v37-side border border-[var(--border)] bg-[var(--surface)] p-3"', 1],
]);

// ---------- stmt 1472: LifePanel -> tab groups ----------
patch(1472, [
  ['function jA({game:e,mutate:t,onOpenPilot:n,onToFactionMode:i,onExitToTitle:a}){let r=e.life,',
   'function jA({game:e,mutate:t,onOpenPilot:n,onToFactionMode:i,onExitToTitle:a}){let[v37lt,v37SetLt]=Te(0),[v37ft,v37SetFt]=Te(0),[v37st,v37SetSt]=Te(0);let r=e.life,', 1],
  ['return w("section",{className:"mt-3 space-y-3 v36-life",children:[',
   'return w("section",{className:"mt-3 space-y-3 v36-life v37-life",children:[b(V37TabBar,{v:v37lt,set:v37SetLt,items:[["司令・上司",0],["拠点施設",1],["AI参謀",2],["関係・スキル",3]],label:"人生表示タブ",cls:"v37-lifetabs"}),', 1],
  ['b("div",{className:"border-2 border-[var(--blue)] bg-[#0a1420] p-4","aria-label":"AI参謀・AI代行パネル"',
   '(v37lt===2)&&b("div",{className:"border-2 border-[var(--blue)] bg-[#0a1420] p-4 v37-aipanel","aria-label":"AI参謀・AI代行パネル"', 1],
  ['!y&&!g&&w("div",{className:"grid gap-3 lg:grid-cols-3",children:[',
   '!y&&!g&&v37lt===0&&w("div",{className:"grid gap-3 lg:grid-cols-3 v37-cmdgrid",children:[', 1],
  ['!y&&!g&&!S&&w(Xn,{children:[w("h3",{className:"mono pt-1 text-sm font-bold text-[var(--dim)]",children:["拠点施設 // "',
   '!y&&!g&&!S&&v37lt===1&&w(Xn,{children:[b(V37TabBar,{v:v37ft,set:v37SetFt,items:[["作戦・訓練",0],["酒場・工廠",1],["移動",2],["スキル・特務",3],["政務室",4]],label:"施設タブ",cls:"v37-factabs"}),w("h3",{className:"mono pt-1 text-sm font-bold text-[var(--dim)]",children:["拠点施設 // "', 1],
  ['w("div",{className:"grid gap-3 md:grid-cols-2",children:[w("div",{className:og,children:[b("h4",{className:nd,children:"⚔ 作戦室（出撃）"})',
   'w("div",{className:"grid gap-3 md:grid-cols-2 v37-facgrid",children:[(v37ft===0)&&w("div",{className:og,children:[b("h4",{className:nd,children:"⚔ 作戦室（出撃）"})', 1],
  ['w("div",{className:og,children:[b("h4",{className:nd,children:"\\uD83C\\uDF76 酒場・応接（人脈）"})',
   '(v37ft===1)&&w("div",{className:og,children:[b("h4",{className:nd,children:"\\uD83C\\uDF76 酒場・応接（人脈）"})', 1],
  ['w("div",{className:og,children:[b("h4",{className:nd,children:"\\uD83D\\uDE80 港・移動"})',
   '(v37ft===2)&&w("div",{className:og,children:[b("h4",{className:nd,children:"\\uD83D\\uDE80 港・移動"})', 1],
  ['w("div",{className:og,children:[b("h4",{className:nd,children:"◆ スキル・所持品・特務"})',
   '(v37ft===3)&&w("div",{className:og,children:[b("h4",{className:nd,children:"◆ スキル・所持品・特務"})', 1],
  ['w("div",{className:og,children:[b("h4",{className:nd,children:"⚑ 政務室（去就）"})',
   '(v37ft===4)&&w("div",{className:og,children:[b("h4",{className:nd,children:"⚑ 政務室（去就）"})', 1],
  ['...V25_TREE.map((br)=>w("div",{className:"mt-2",children:[b("p",{className:"mono text-[11px] font-bold text-[var(--dim)]",children:["系統："',
   'b(V37TabBar,{v:v37st,set:v37SetSt,items:V25_TREE.map((br,v37bi)=>[br.label,v37bi]),label:"スキル系統タブ"}),...V25_TREE.filter((br,v37bi)=>v37bi===v37st).map((br)=>w("div",{className:"mt-2",children:[b("p",{className:"mono text-[11px] font-bold text-[var(--dim)]",children:["系統："', 1],
  ['w("div",{className:"grid gap-3 lg:grid-cols-2",children:[w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"人間関係"})',
   '(v37lt===3)&&w("div",{className:"grid gap-3 lg:grid-cols-2",children:[w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"人間関係"})', 1],
]);

// ---------- stmt 1477: App (QA) ----------
patch(1477, [
  // hooks + dex list locals
  ['[m,_]=Te("pilots"),',
   '[m,_]=Te("pilots"),[v37dp,v37SetDp]=Te(0),[v37gt,v37SetGt]=Te(0),[v37wt,v37SetWt]=Te(0),[v37mp,v37SetMp]=Te(0),[v37tp,v37SetTp]=Te(0),', 1],
  ['let ex=d.trim().toLowerCase(),Sf=(v)=>!ex||v.toLowerCase().includes(ex);',
   'let ex=d.trim().toLowerCase(),Sf=(v)=>!ex||v.toLowerCase().includes(ex);let v37DexLists={pilots:at.filter((v)=>Sf(`${v.name}${v.role}${v.suit}`)),ms:Ki.filter((v)=>Sf(`${v.name}${v.special}`)).sort((v,O)=>v.year-O.year),tech:_r.filter((v)=>Sf(`${v.name}${v.field}${v.desc}`)),factions:Ho.filter((v)=>Sf(`${v.name}${v.ideology}${v.leader}`))},v37DexPS=m==="pilots"?6:m==="ms"?6:m==="tech"?8:6,v37DexTotal=v37DexLists[m].length;', 1],
  // title screen
  ['className:`v36-title bg-[var(--bg)]', 'className:`v36-title v37-title bg-[var(--bg)]', 1],
  ['className:"mx-auto max-w-5xl px-4 pb-32 pt-6"', 'className:"mx-auto max-w-6xl px-4 pt-4 v37-tmain"', 1],
  ['w("div",{className:"mt-5 border border-[var(--accent)] bg-[#0d2138] p-4",children:[',
   'b(V37Fold,{v37title:"長期キャンペーン：UC0079 → UC0153 → UC0175",children:[', 1],
  ['w("div",{className:"mt-10 border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--dim)]",children:[',
   'b(V37Fold,{v37title:"遊び方",children:[', 1],
  // game shell
  ['className:`v36-shell bg-[var(--bg)]', 'className:`v36-shell v37-shell bg-[var(--bg)]', 1],
  ['className:"v36-main mx-auto w-full max-w-6xl px-3 pb-28 pt-3"',
   'className:"v36-main v37-main mx-auto w-full max-w-6xl px-3 pt-2"', 1],
  ['className:"fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[#0a0f0cf2] pb-safe backdrop-blur"',
   'className:"v37-nav relative z-30 border-t border-[var(--border)] bg-[#0a0f0cf2] pb-safe"', 1],
  ['w("p",{className:"border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm",children:[b("span",{className:"mono text-[var(--amber)]",children:"次アクション："})',
   'w("p",{className:"border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm v37-hint",children:[b("span",{className:"mono text-[var(--amber)]",children:"次アクション："})', 1],
  // map tab
  ['i==="map"&&w("section",{className:"mt-3",children:[w("div",{className:"flex flex-wrap items-center gap-2",children:',
   'i==="map"&&w("section",{className:"mt-3 v37-map",children:[w("div",{className:"flex flex-wrap items-center gap-2 v37-mrow",children:', 1],
  ['className:"mt-2 flex flex-wrap gap-1",role:"group","aria-label":"マップ切替"',
   'className:"mt-2 flex flex-wrap gap-1 v37-mrow",role:"group","aria-label":"マップ切替"', 1],
  ['className:"mt-1 flex flex-wrap items-center gap-1",role:"group","aria-label":"表示モード"',
   'className:"mt-1 flex flex-wrap items-center gap-1 v37-mrow",role:"group","aria-label":"表示モード"', 1],
  ['className:"v28-glass mt-2 p-3","aria-label":"情勢グラフ（領地推移）"',
   'className:"v28-glass v37-mchart mt-2 p-3","aria-label":"情勢グラフ（領地推移）"', 1],
  ['className:"v36-boardwrap relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black"',
   'className:"v36-boardwrap v37-board relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black"', 1],
  ['"aria-label":"分岐イベント",className:"mt-3 border-2 border-[var(--amber)] bg-[#1d1608] p-4"',
   '"aria-label":"分岐イベント",className:"mt-3 v37-event border-2 border-[var(--amber)] bg-[#1d1608] p-4"', 1],
  ['className:"mt-3 grid gap-3 lg:grid-cols-2",children:[w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[w("h3",{className:"text-lg font-b',
   'className:"v37-msggrid",children:[w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-basedet",children:[w("h3",{className:"text-lg font-b', 1],
  ['className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"作戦ログ"',
   'className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-log",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"作戦ログ"', 1],
  // gov tab
  ['i==="gov"&&w("section",{className:"mt-3 grid gap-3 lg:grid-cols-2",children:[',
   'i==="gov"&&w("section",{className:"mt-3 v37-gov",children:[b(V37TabBar,{v:v37gt,set:v37SetGt,items:[["内政",0],["開発・生産",1],["技術研究",2]],label:"内政・開発タブ"}),', 1],
  [',w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[w("h4",{className:"mono mt-0 text-sm text-[var(--amber)]",children:["内政コマンド（選択中：",Tt.name,"）"]})',
   ',(v37gt===0)&&w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-govb0",children:[w("h4",{className:"mono mt-0 text-sm text-[var(--amber)]",children:["内政コマンド（選択中：",Tt.name,"）"]})', 1],
  [',w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[w("h3",{className:"mono text-sm text-[var(--amber)]",children:["勢力パラメータ考察 — ",Y(P.player).name]})',
   ',(v37gt===0)&&w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-govb1",children:[w("h3",{className:"mono text-sm text-[var(--amber)]",children:["勢力パラメータ考察 — ",Y(P.player).name]})', 1],
  ['w("div",{className:"space-y-3",children:[w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"MS開発・生産"})',
   'w("div",{className:"space-y-3 v37-govwrap",children:[(v37gt===1)&&w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-mspanel",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"MS開発・生産"})', 1],
  [',b("div",{className:"mt-2 max-h-80 space-y-1 overflow-y-auto",children:Ki.filter',
   ',b(V37Pager,{page:v37mp,setPage:v37SetMp,total:Ki.filter((v)=>(!v.gq||P.worldline==="gquuuuuux")&&(v.faction===P.player||rt.researched.includes(v.techReq))&&v.year<=P.year+2).length,pageSize:6}),b("div",{className:"v37-mslist mt-2 space-y-1",children:Ki.filter', 1],
  [').sort((v,O)=>Za(O)-Za(v)).map((v)=>{let O=!rt.researched.includes(v.techReq)',
   ').sort((v,O)=>Za(O)-Za(v)).slice(v37mp*6,(v37mp+1)*6).map((v)=>{let O=!rt.researched.includes(v.techReq)', 1],
  [',w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[w("h3",{className:"mono text-sm text-[var(--amber)]",children:["技術ツリー（研究P ",Zt(rt.research),"）"]})',
   ',(v37gt===2)&&w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-techpanel",children:[w("h3",{className:"mono text-sm text-[var(--amber)]",children:["技術ツリー（研究P ",Zt(rt.research),"）"]})', 1],
  [',b("div",{className:"mt-2 max-h-72 space-y-1 overflow-y-auto",children:_r.map((v)=>{let O=rt.researched.includes(v.id)',
   ',b(V37Pager,{page:v37tp,setPage:v37SetTp,total:_r.length,pageSize:6}),b("div",{className:"v37-techlist mt-2 space-y-1",children:_r.slice(v37tp*6,(v37tp+1)*6).map((v)=>{let O=rt.researched.includes(v.id)', 1],
  // dex tab
  ['children:at.filter((v)=>Sf(`${v.name}${v.role}${v.suit}`)).map((v)=>{',
   'children:v37DexLists.pilots.slice(v37dp*v37DexPS,(v37dp+1)*v37DexPS).map((v)=>{', 1],
  ['children:Ki.filter((v)=>Sf(`${v.name}${v.special}`)).sort((v,O)=>v.year-O.year).map((v)=>',
   'children:v37DexLists.ms.slice(v37dp*v37DexPS,(v37dp+1)*v37DexPS).map((v)=>', 1],
  ['children:_r.filter((v)=>Sf(`${v.name}${v.field}${v.desc}`)).map((v)=>',
   'children:v37DexLists.tech.slice(v37dp*v37DexPS,(v37dp+1)*v37DexPS).map((v)=>', 1],
  ['children:Ho.filter((v)=>Sf(`${v.name}${v.ideology}${v.leader}`)).map((v)=>{',
   'children:v37DexLists.factions.slice(v37dp*v37DexPS,(v37dp+1)*v37DexPS).map((v)=>{', 1],
  ['className:"mt-3 grid gap-2 sm:grid-cols-2",children:v37DexLists',
   'className:"mt-3 v37-dexgrid grid gap-2",children:v37DexLists', 4],
  ['i==="works"&&b(pA,{game:P,query:d})',
   'i==="dex"&&b(V37Pager,{page:v37dp,setPage:v37SetDp,total:v37DexTotal,pageSize:v37DexPS}),i==="works"&&b(pA,{game:P,query:d})', 1],
  ['onClick:()=>_(v),className:`mono border px-3 py-2 text-sm ${m===v?',
   'onClick:()=>{_(v);v37SetDp(0)},className:`mono border px-3 py-2 text-sm ${m===v?', 1],
  ['onChange:(v)=>y(v.target.value)', 'onChange:(v)=>{y(v.target.value);v37SetDp(0)}', 1],
  // world tab
  ['i==="world"&&w("section",{className:"mt-3 grid gap-3 lg:grid-cols-2",children:[',
   'i==="world"&&w("section",{className:"mt-3 v37-world",children:[', 1],
  ['w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"世界線レポート"})',
   'w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4 v37-wrep","data-v37wt":v37wt,children:[b(V37TabBar,{v:v37wt,set:v37SetWt,items:[["レポート",0],["順位・推移",1],["年代記",2]],label:"世界線表示タブ"}),b("h3",{className:"mono text-sm text-[var(--amber)]",children:"世界線レポート"})', 1],
  ['b("pre",{className:"mt-2 whitespace-pre-wrap text-sm leading-6",children:J1()})',
   'b("pre",{className:"mt-2 whitespace-pre-wrap text-sm leading-6 v37-report v37-wg0",children:J1()})', 1],
  ['w("div",{className:"mt-3 flex flex-wrap gap-2",children:[b("button",{type:"button","aria-label":"レポートをテキストコピー"',
   'w("div",{className:"mt-3 flex flex-wrap gap-2 v37-wg0",children:[b("button",{type:"button","aria-label":"レポートをテキストコピー"', 1],
  ['b("h4",{className:"mono mt-5 text-sm text-[var(--amber)]",children:"勢力順位（国力）"})',
   'b("h4",{className:"mono mt-5 text-sm text-[var(--amber)] v37-wg1",children:"勢力順位（国力）"})', 1],
  ['b("ol",{className:"mt-2 space-y-1 text-sm",children:Fr.map(',
   'b("ol",{className:"mt-2 space-y-1 text-sm v37-wg1",children:Fr.map(', 1],
  ['className:"mono mt-5 text-sm text-[var(--amber)]",children:"推移（資金・支持・正史再現度）"',
   'className:"mono mt-5 text-sm text-[var(--amber)] v37-wg1",children:"推移（資金・支持・正史再現度）"', 1],
  ['className:"mt-2 h-28 w-full border border-[var(--border)] bg-black/40",role:"img","aria-label":"推移グラフ"',
   'className:"mt-2 h-28 w-full border border-[var(--border)] bg-black/40 v37-wg1",role:"img","aria-label":"推移グラフ"', 1],
  ['className:"mono text-[11px] text-[var(--dim)]",children:"緑：正史再現度／黄：支持率／青：資金"',
   'className:"mono text-[11px] text-[var(--dim)] v37-wg1",children:"緑：正史再現度／黄：支持率／青：資金"', 1],
  ['className:"mt-1 text-sm text-[var(--dim)]",children:"ターンを進めると推移が記録される。"',
   'className:"mt-1 text-sm text-[var(--dim)] v37-wg1",children:"ターンを進めると推移が記録される。"', 1],
  ['w("h4",{className:"mono mt-5 text-sm text-[var(--amber)]",children:["AI観戦 年代記（"',
   'w("h4",{className:"mono mt-5 text-sm text-[var(--amber)] v37-wg2",children:["AI観戦 年代記（"', 1],
  ['b("p",{className:"mt-1 text-sm text-[var(--dim)]",children:"まだ記録がない。作戦盤上部の「AI観戦」から観ると、話数ごとにここへ蓄積される。"})',
   'b("p",{className:"mt-1 text-sm text-[var(--dim)] v37-wg2",children:"まだ記録がない。作戦盤上部の「AI観戦」から観ると、話数ごとにここへ蓄積される。"})', 1],
  ['b("div",{className:"mt-2 max-h-96 space-y-3 overflow-y-auto",children:',
   'b("div",{className:"mt-2 v37-chron v37-wg2 space-y-3",children:', 1],
  ['w("div",{className:"space-y-3",children:[b(O1,{game:P})',
   'w("div",{className:"space-y-3 v37-wside",children:[b(O1,{game:P})', 1],
]);

// ---- append module statements ----
const modSrc = fs.readFileSync(MODULE, "utf8");
const modSf = ts.createSourceFile("v37-module.js", modSrc, ts.ScriptTarget.Latest, true);
const modStmts = modSf.statements.map((s) => modSrc.slice(s.getStart(), s.getEnd()));
console.log("module statements:", modStmts.length);
stmts.push(...modStmts);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("total statements:", stmts.length);

// ---- append CSS ----
const cssAdd = fs.readFileSync(CSSADD, "utf8");
fs.appendFileSync(CSS, cssAdd);
console.log("css appended:", cssAdd.length, "chars");
