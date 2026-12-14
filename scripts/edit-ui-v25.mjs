// v25 UI編集: バンドル内のUI文（1472 人生画面 / 1477 ルート・作成フォーム / 1331 人物カード）へ
// 完全委任トグル、スキル・所持品・特務パネル、キーワード選択、異名表示、用語の軍制化を適用する。
// 文の総数・順序は変えない（置換と文内挿入のみ）。
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';

const path = 'src/legacy/bundle.js';
const src = readFileSync(path, 'utf8');
const sf = ts.createSourceFile('b.js', src, ts.ScriptTarget.ESNext, true);
if (sf.statements.length !== 1496) throw new Error(`statement count ${sf.statements.length}`);
const texts = sf.statements.map((st) => st.getText());

function rep(idx, oldS, newS, label) {
  const t = texts[idx];
  if (!t.includes(oldS)) throw new Error(`anchor not found [${label}] in stmt ${idx}: ${oldS.slice(0, 80)}`);
  texts[idx] = t.replace(oldS, newS);
}
function repAll(idx, oldS, newS) {
  texts[idx] = texts[idx].split(oldS).join(newS);
}

// ---------- 文1331: 人物カード（両サイドパネル）に異名 ----------
rep(1331, 'children:n.name}),e.rideChanged&&',
  'children:n.name}),v25DisplayAlias(t,n.id)&&b("span",{className:"mono shrink-0 text-[10px] font-bold text-[var(--amber)]",children:["「",v25DisplayAlias(t,n.id),"」"]}),e.rideChanged&&',
  'alias-in-pilot-card');

// ---------- 文1472: 人生画面 ----------
// 用語の軍制化
repAll(1472, '主君', '指揮官');
repAll(1472, '仕官', '任官');
repAll(1472, '浪人', '除隊者');
repAll(1472, '弟子格', '後継者候補');
repAll(1472, '弟子', '部下');

// 完全委任フック
rep(1472, '[aiNote,setAiNote]=Te("")',
  '[aiNote,setAiNote]=Te(""),[aiFullS,setAiFullS]=Te(()=>!!r.aiFull),[aiCoreS,setAiCoreS]=Te(()=>!!r.aiCore)',
  'full-delegation-hooks');

// AIパネルの説明文
rep(1472, 'AI代行は方針に従って自動で行動する。重大分岐（運命の選択・帰還の進路・個人的な出来事・歴史イベントの決断・後継者選択）では必ず自動停止し、選択をあなたに返す。',
  'AI代行は方針に従って自動で行動する。停止条件は下の委任範囲で切り替えられる（初期設定では重大分岐で自動停止し、選択をあなたに返す）。',
  'ai-panel-desc');

// 完全委任トグル（aiNote表示の直後）
rep(1472, 'aiNote&&b("p",{role:"status",className:"mt-2 border border-[var(--amber)] bg-[#241a08] px-3 py-2 text-sm text-[var(--amber)]",children:aiNote}),',
  'aiNote&&b("p",{role:"status",className:"mt-2 border border-[var(--amber)] bg-[#241a08] px-3 py-2 text-sm text-[var(--amber)]",children:aiNote}),' +
  'w("div",{className:"mt-2 flex flex-wrap gap-2",children:[' +
  'b("button",{type:"button","aria-label":"完全委任（個人的な出来事もAIに任せる）の切り替え",onClick:()=>t((v)=>{if(v.life){v.life.aiFull=!v.life.aiFull;setAiFullS(v.life.aiFull)}return""}),className:`mono border px-3 py-1.5 text-[11px] font-bold ${aiFullS?"border-[var(--amber)] text-[var(--amber)]":"border-[var(--border)] text-[var(--dim)]"}`,children:aiFullS?"完全委任：ON（個人的な出来事も任せる）":"完全委任：OFF（個人的な出来事は自分で選ぶ）"}),' +
  'b("button",{type:"button","aria-label":"根幹分岐も任せるの切り替え",onClick:()=>t((v)=>{if(v.life){v.life.aiCore=!v.life.aiCore;setAiCoreS(v.life.aiCore)}return""}),className:`mono border px-3 py-1.5 text-[11px] font-bold ${aiCoreS?"border-[var(--red)] text-[var(--red)]":"border-[var(--border)] text-[var(--dim)]"}`,children:aiCoreS?"根幹分岐も任せる：ON（運命の選択・後継も自動）":"根幹分岐も任せる：OFF（運命の選択・後継は自分で決める）"})]}),',
  'full-delegation-toggles');

// 主人公カード: 異名＋キーワード能力
rep(1472, '"／指揮官との関係 ",w("span",{className:"mono",children:[m>0?"+":"",m]})]}),',
  '"／指揮官との関係 ",w("span",{className:"mono",children:[m>0?"+":"",m]})]}),' +
  'w("p",{className:"mt-1 flex flex-wrap items-center gap-1.5 text-xs",children:[v25DisplayAlias(e,o.id)&&b("span",{className:"border border-[var(--red)] px-2 py-0.5 font-bold text-[var(--red)]",children:["異名「",v25DisplayAlias(e,o.id),"」"]}),...v25TagsOf(e,o.id).map((tg)=>b("span",{className:"border border-[var(--border)] px-2 py-0.5 text-[var(--dim)]",children:tg.label},tg.id))]}),',
  'protagonist-alias-tags');

// スキル・所持品・特務パネル（政務室パネルの直前）
const panel =
  'w("div",{className:og,children:[' +
  'b("h4",{className:nd,children:"◆ スキル・所持品・特務"}),' +
  'b("p",{className:"mt-1 text-[11px] leading-4 text-[var(--dim)]",children:"キーワード能力・解放スキル・所持アイテムの補正は各判定に効く。経験点は功績・出撃・司令達成・撃墜で貯まる。"}),' +
  'w("div",{className:"mt-2 flex flex-wrap gap-1.5 text-xs",children:v25TagsOf(e,r.pilotId).map((tg)=>b("span",{className:"border border-[var(--blue)] px-2 py-0.5 text-[var(--blue)]",children:[tg.label,"：",tg.desc]},tg.id))}),' +
  'b("p",{className:"mono mt-2 text-xs",children:["経験点 ",v25Xp(e).avail,"（累計",v25Xp(e).total,"／使用済",v25Xp(e).spent,"）／補正合計：",["sortie","train","social","trust","intel","escape","research","survival"].map((k)=>`${V25_BONUS_LABEL[k]}+${v25SkillBonus(e,k)}`).join("／")]}),' +
  '...V25_TREE.map((br)=>w("div",{className:"mt-2",children:[b("p",{className:"mono text-[11px] font-bold text-[var(--dim)]",children:["系統：",br.label]}),w("div",{className:"mt-1 flex flex-wrap gap-1.5",children:br.skills.map((sk,ix)=>{let un=(r.skills??[]).includes(sk.id),prevOk=ix===0||(r.skills??[]).includes(br.skills[ix-1].id);return b("button",{type:"button",disabled:un||!prevOk||v25Xp(e).avail<sk.cost,"aria-label":`スキル ${sk.name} を解放する`,onClick:()=>t((k)=>v25UnlockSkill(k,sk.id)),className:`mono border px-2 py-1 text-[11px] ${un?"border-[var(--accent)] text-[var(--accent)]":"border-[var(--border)]"}`,children:[un?"✓ ":"",sk.name,"（",sk.cost,"点） ",sk.desc]},sk.id)})})]},br.id)),' +
  'b("p",{className:"mono mt-3 text-[11px] font-bold text-[var(--dim)]",children:"所持品（インベントリ）"}),' +
  '(r.items??[]).length?w("ul",{className:"mt-1 space-y-1 text-sm",children:(r.items??[]).map((iid,ix)=>{let it=V25_ITEM_BY_ID[iid];return w("li",{className:"flex items-center justify-between gap-2 border border-[var(--border)] px-2 py-1",children:[b("span",{children:[it?it.name:iid,it&&b("span",{className:"ml-2 text-[11px] text-[var(--dim)]",children:it.desc})]}),b("button",{type:"button","aria-label":`${it?it.name:iid}を売却する`,onClick:()=>t((k)=>v25SellItem(k,iid)),className:"mono border border-[var(--border)] px-2 py-0.5 text-[11px]",children:["売却 +",it?Math.round(it.price*0.5):0]})]},ix)})}):b("p",{className:"mt-1 text-sm text-[var(--dim)]",children:"所持品はない。"}),' +
  'b("p",{className:"mono mt-3 text-[11px] font-bold text-[var(--dim)]",children:"入手（購入）"}),' +
  'w("div",{className:"mt-1 flex flex-wrap gap-1.5",children:v25ShopItems(e).map((it)=>b("button",{type:"button",disabled:it.owned||(r.money??0)<it.price,"aria-label":`${it.name}を購入する`,onClick:()=>t((k)=>v25BuyItem(k,it.id)),className:"mono border border-[var(--border)] px-2 py-1 text-[11px]",children:[it.name," ",it.price,it.owned?"（所持中）":""]},it.id))}),' +
  'b("p",{className:"mt-1 text-[11px] leading-4 text-[var(--dim)]",children:"一点物は本来の所有者が存命のうちは市場に出ない。譲渡（関係85以上で交流時）・戦場での鹵獲・暗殺の副産物・形見（後継者へ継承）でのみ手に移る。"}),' +
  'b("p",{className:"mono mt-3 text-[11px] font-bold text-[var(--amber)]",children:"特務（潜入・暗殺）"}),' +
  'b("p",{className:"mt-1 text-[11px] leading-4 text-[var(--dim)]",children:["前提：実効諜報70以上＋潜入の心得（特性「潜入工作員」か諜報スキル「潜入基礎」）。現在：実効諜報 ",Math.round(v25AssassPrereq(e).intelEff),"／心得",v25AssassPrereq(e).hasEntry?"あり":"なし","。諜報の補正内訳：",v25BonusBreakdown(e,"intel").map((z)=>`${z.label}+${z.value}`).join("、")||"なし"]}),' +
  'r.ops?w("div",{className:"mt-2 border border-[var(--amber)] bg-[#241a08] px-3 py-2 text-sm",children:[b("p",{children:["作戦進行中：標的 ",en(e,r.ops.targetId)?.name??r.ops.targetId,"／",r.ops.stage==="prep"?`準備中（残り${r.ops.monthsLeft}か月）`:"実行可能"]}),r.ops.stage==="ready"&&b("button",{type:"button","aria-label":"暗殺を実行する",onClick:()=>t((k)=>v25ExecuteAssass(k)),className:`${Xo} mt-2`,children:"暗殺を実行する"})]}):' +
  'w("div",{className:"mt-2 space-y-1.5",children:v25AssassTargets(e).slice(0,6).map((info)=>w("div",{className:"flex flex-wrap items-center justify-between gap-2 border border-[var(--border)] px-2 py-1.5 text-sm",children:[b("span",{children:[info.name,"（",Y(info.factionId).short,"・",info.role,"）成功率 約",info.chance,"%"]}),b("button",{type:"button",disabled:!info.ok,"aria-label":`${info.name}への潜入準備を開始する`,onClick:()=>t((k)=>v25StartPrep(k,info.targetId)),className:"mono border border-[var(--amber)] px-2 py-0.5 text-[11px] text-[var(--amber)]",children:info.ok?"潜入準備（費用120／2か月）":`不可：${info.reason}`})]},info.targetId))})' +
  ']}),';
rep(1472, 'w("div",{className:og,children:[b("h4",{className:nd,children:"⚑ 政務室（去就）"})',
  panel + 'w("div",{className:og,children:[b("h4",{className:nd,children:"⚑ 政務室（去就）"})',
  'skill-item-ops-panel');

// ---------- 文1477: ルート・作成フォーム ----------
// 用語の軍制化
repAll(1477, '主君', '指揮官');
repAll(1477, '仕官', '任官');
repAll(1477, '浪人', '除隊者');
repAll(1477, '弟子', '部下');
// v25説明の追記
rep(1477, '／同僚AI（昇進・転属・戦死・ライバル化を検知し、同期ランキングと共に月次レポートへ掲載）。',
  '／同僚AI（昇進・転属・戦死・ライバル化を検知し、同期ランキングと共に月次レポートへ掲載）。 人生モード拡張（v25）：完全委任（個人的な出来事・根幹分岐もAIに任せられる）／キーワード能力と系統別スキルツリー／戦績で付く異名／固有アイテム（購入・褒章・譲渡・鹵獲・形見）／潜入・暗殺（前提スキル必須・準備制）。',
  'v25-feature-note');
// キーワード選択フック
rep(1477, '[Se,He]=Te([55,55,55,55,55,55,55,55,55,55])',
  '[Se,He]=Te([55,55,55,55,55,55,55,55,55,55]),[gtag,setGtag]=Te([])',
  'tag-picker-hook');
// 作成時にタグを引き渡す
rep(1477, 'def:{name:V.trim(),role:$e,suit:"",stats:Se,ambition:ve}',
  'def:{name:V.trim(),role:$e,suit:"",stats:Se,ambition:ve,tags:gtag}',
  'tag-picker-def');
// キーワード選択UI（能力配分の直前）
rep(1477, 'w("p",{className:"mono mt-3 text-xs text-[var(--dim)]",children:["能力配分：合計 ',
  'w("div",{className:"mt-3",children:[b("p",{className:"mono text-xs text-[var(--dim)]",children:["キーワード能力（2つまで選択。能力値から自動で付くものもある）：",gtag.length,"/2"]}),w("div",{className:"mt-1 flex flex-wrap gap-1.5",children:V25_SELECTABLE_TAGS.map((tid)=>{let tg=V25_TAG_BY_ID[tid],on=gtag.includes(tid);return b("button",{type:"button","aria-label":`キーワード能力 ${tg.label}`,disabled:!on&&gtag.length>=2,onClick:()=>setGtag(on?gtag.filter((z)=>z!==tid):[...gtag,tid]),className:`border px-2 py-1 text-[11px] ${on?"border-[var(--amber)] text-[var(--amber)]":"border-[var(--border)] text-[var(--dim)]"}`,children:tg.label},tid)})})]}),' +
  'w("p",{className:"mono mt-3 text-xs text-[var(--dim)]",children:["能力配分：合計 ',
  'tag-picker-ui');

writeFileSync(path, texts.join('\n'));
console.log('UI edits applied. stmt1472 terms left:', ['浪人', '仕官', '主君'].map((w) => texts[1472].split(w).length - 1).join('/'),
  'stmt1477:', ['浪人', '仕官', '主君'].map((w) => texts[1477].split(w).length - 1).join('/'));
