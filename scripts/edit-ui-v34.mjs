// v34 UI patch: 実体カード／戦火マップ／タイムライン帯／顔スロット／季節色調。
// bundle.js の文単位で文字列置換し、scripts/v34-module.js の文を末尾に追加する。
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v34-module.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));

function patch(idx, pairs) {
  let text = stmts[idx];
  for (const [from, to, count] of pairs) {
    const n = text.split(from).length - 1;
    if (n !== count) throw new Error(`stmt ${idx}: expected ${count} occurrence(s) of ${from.slice(0, 80)}..., got ${n}`);
    text = text.split(from).join(to);
  }
  stmts[idx] = text;
  console.log(`patched stmt ${idx}`);
}

// ---- C0 (Board3D, stmt 1237): 盤フック公開＋フォグ／環境光の参照公開 ----
patch(1237, [
  ["y.fog=new Hh(198153,0.0022);", "y.fog=new Hh(198153,0.0022);window.__V34FOG=y.fog;", 1],
  ["y.add(new b0(9418968,0.62))", "y.add((window.__V34Amb=new b0(9418968,0.62)))", 1],
  ["_.current=R,R();", "_.current=R,R();let v34E=null;try{v34E=window.__V34BR({grp,pos:Bi,ring,glow:v28Glow,line})}catch(_){}", 1],
  ["_.current=null,x.current=null", "_.current=null,x.current=null,(v34E&&(v34E.alive=!1))", 1],
]);

// ---- wU (パイロットカード, stmt 1331): 顔画像 ----
patch(1331, [
  ["children:b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})",
   "children:v34FaceImg(n.id)||b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})", 1],
]);

// ---- eA (年表行, stmt 1333): 実体リンク ----
patch(1333, [
  ['b("span",{className:n?"font-bold text-[var(--red)]":"",children:e.title})',
   'b("span",{className:n?"font-bold text-[var(--red)]":"",children:v34Ent(e.title)})', 1],
  ['children:[e.place?`場所（当時の位置記録）：${e.place}`:null,e.cause?`原因：${e.cause}`:null,e.related?`関与：${e.related}`:null].filter(Boolean).join("／")',
   'children:v34Ent([e.place?`場所（当時の位置記録）：${e.place}`:null,e.cause?`原因：${e.cause}`:null,e.related?`関与：${e.related}`:null].filter(Boolean).join("／"))', 1],
  ['b("span",{className:"block text-xs leading-5 text-[var(--dim)]",children:e.detail})',
   'b("span",{className:"block text-xs leading-5 text-[var(--dim)]",children:v34Ent(e.detail)})', 1],
]);

// ---- I1 (PilotDetail, stmt 1334): 顔／異名／搭乗機タップ／顔登録／帯 ----
patch(1334, [
  ['b("div",{className:"h-20 w-20 shrink-0",children:b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})})',
   'b("div",{className:"h-20 w-20 shrink-0 overflow-hidden",children:v34FaceImg(i.id)||b(nA,{suit:r.current,color:o.color,dead:s.dead,missing:s.missing})})', 1],
  ['b("h3",{className:"text-lg font-bold text-white",children:i.name})',
   'b("h3",{className:"text-lg font-bold text-white",children:[i.name,v25DisplayAlias(e,i.id)?b("span",{className:"mono ml-2 align-middle text-xs font-bold text-[var(--amber)]",children:"「"+v25DisplayAlias(e,i.id)+"」"},"alias"):null]})', 1],
  ['b("b",{style:{color:o.color},children:r.current})',
   'b("button",{type:"button",className:"v34-ent",style:{color:o.color},onClick:()=>{const mid=v34MsIdForRide(i.id,r.current);if(mid&&window.__V34OPEN)window.__V34OPEN("ms",mid)},children:r.current})', 1],
  ['b("p",{className:"mt-2 text-sm leading-6 text-[var(--dim)]",children:i.note})',
   'b("p",{className:"mt-2 text-sm leading-6 text-[var(--dim)]",children:i.note}),b(V34FaceCtl,{pilotId:i.id},"face")', 1],
  ['w("h4",{className:"mono mt-5 text-xs font-bold tracking-widest text-[var(--amber)]",children:["人物年表（搭乗履歴を含む全",u.length,"件）"]})',
   'b(V34Band,{game:e,pilotId:i.id},"band"),w("h4",{className:"mono mt-5 text-xs font-bold tracking-widest text-[var(--amber)]",children:["人物年表（搭乗履歴を含む全",u.length,"件）"]})', 1],
]);

// ---- サイドパネル(L0)はパイロットカード wU 経由で顔が表示されるため個別パッチ不要 ----

// ---- iA (Cinematic, stmt 1337): 年代記リンク／帯／盤で表示 ----
patch(1337, [
  ["children:m.narration", "children:v34Ent(m.narration)", 1],
  ['children:["・",_]', 'children:["・",...v34Ent(_)]', 1],
  ['children:m.montage.join("／")})]},m.episode)',
   'children:v34Ent(m.montage.join("／"))}),v34ChronicleBase(m)?b("button",{type:"button",className:"mono mt-1 border border-[var(--accent)] px-2 py-0.5 text-[11px] text-[var(--accent)]",onClick:()=>window.__V34HL&&window.__V34HL(v34ChronicleBase(m)),children:"盤で表示"},"hlbtn"):null]},m.episode)', 1],
  [',b("div",{className:"mt-3 space-y-4",children:[...u].reverse()',
   ',b(V34Band,{game:t},"band"),b("div",{className:"mt-3 space-y-4",children:[...u].reverse()', 1],
]);

// ---- QA (App, stmt 1477): 状態公開／ホスト／ログ・イベント・拠点リンク／凡例／2D線太さ ----
patch(1477, [
  ["Oa.current=t;", "Oa.current=t;window.__WG=t,window.__WS=c;", 1],
  ["x&&b(I1,{game:P,pilotId:x,onClose:()=>p(null)})",
   'x&&b(I1,{game:P,pilotId:x,onClose:()=>p(null)}),b(V34Host,{game:P},"v34host")', 1],
  ['," ",v.text]', '," ",...v34Ent(v.text)]', 2],
  ["children:vt.desc}", "children:v34Ent(vt.desc)}", 1],
  ['b("p",{className:"mt-1 text-sm text-[var(--dim)]",children:Tt.desc})',
   'b("p",{className:"mt-1 text-sm text-[var(--dim)]",children:v34Ent(Tt.desc)})', 1],
  ['w("span",{className:"ml-2 text-sm",style:{color:Y(Qe.owner).color},children:["● ",Y(Qe.owner).name]})',
   'w("button",{type:"button",className:"ml-2 v34-chipbtn text-sm","aria-label":Y(Qe.owner).name+"の勢力カード",onClick:()=>window.__V34OPEN&&window.__V34OPEN("faction",Qe.owner),style:{color:Y(Qe.owner).color},children:["● ",Y(Qe.owner).name]})', 1],
  ['Object.keys(P.factions).map((v)=>w("span",{className:"mono text-[11px]",style:{color:Y(v).color},children:["● ",Y(v).short," ",Jt(P,v).length]},v))',
   'Object.keys(P.factions).map((v)=>w("button",{type:"button",className:"mono v34-chipbtn text-[11px]","aria-label":Y(v).name+"の勢力カード",onClick:()=>window.__V34OPEN&&window.__V34OPEN("faction",v),style:{color:Y(v).color},children:["● ",Y(v).short," ",Jt(P,v).length]},v))', 1],
  ["strokeWidth:tx?0.35:0.18", "strokeWidth:(tx?0.35:0.18)+Math.min(1.6,v34LinkHeat(P,kt,wa)*0.12)", 1],
]);

// ---- モジュール文の追加 ----
const modSrc = fs.readFileSync(MODULE, "utf8");
const modSf = ts.createSourceFile("v34-module.js", modSrc, ts.ScriptTarget.Latest, true);
const modStmts = modSf.statements.map((s) => modSrc.slice(s.getStart(), s.getEnd()));
console.log("module statements:", modStmts.length);
stmts.push(...modStmts);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("total statements:", stmts.length);
