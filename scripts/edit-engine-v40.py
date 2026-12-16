# v40 engine edits: aliases (display names / era factions), save migration, audit.
import sys

def patch(path, pairs):
    src = open(path, encoding='utf-8').read()
    for old, new, cnt in pairs:
        n = src.count(old)
        assert n == cnt, f'{path}: anchor count {n} != {cnt} for: {old[:70]}'
        src = src.replace(old, new)
    open(path, 'w', encoding='utf-8').write(src)
    print('patched', path)

# ---------------- types.ts ----------------
patch('src/types.ts', [(
    '  role: string;',
    '  role: string;\n  aliases?: PersonAlias[]; // v40: 名義（時代で切り替わる表示名・所属）。旧ID統合の受け皿',
    1,
), (
    'export interface Person {',
    '''export interface PersonAlias {
  name: string;
  from?: number;    // 名義の有効開始年（省略時は名前解決専用で時代表示には使わない）
  to?: number;      // 名義の有効終了年
  faction?: string; // その時代の所属（Ql初期所属とW4の時代所属ドリフトに使う）
  role?: string;
  suit?: string;
}

export interface Person {''',
    1,
)])

# ---------------- core.ts ----------------
patch('src/engine/core.ts', [
    # helpers + migration, inserted before Ka
    (
        'function Ka(e){if(Q4(e),fU(e),ki(e),W4(e),',
        '''// ===== v40: 人物ID統合（名義・セーブ移行） =====
// 名義セグメント: その年の表示名・所属を決める。from/to省略の名義は名前解決専用。
function pSeg(e,p){if(!p?.aliases)return void 0;let y=e?.year??p.from;return p.aliases.find((a)=>a.from!=null&&a.to!=null&&y>=a.from&&y<=a.to)}
function dName(e,p){let s=pSeg(e,p);return s?.name??p?.name??""}
function pNames(p){let o=[p?.name];for(let a of p?.aliases??[])if(a?.name&&!o.includes(a.name))o.push(a.name);return o.filter(Boolean)}
// 旧セーブ移行（v39以前）: 廃止ID（quattro→char, weller_colonel→bosch）の状態を安全に統合する。
// 統合ルール: 生存はOR（生存優先）／statusは現役側を優先／factionとloyaltyは現在年が旧名義の活動期間内なら旧側／
// fatigueは大きい方／搭乗履歴・年表は連結＋重複除去＋時系列ソート、撃墜数は合算、currentは最新の履歴に合わせる。
// 人生モードの pilotId/superiorId/partnerId/assumedId/ops.targetId は付け替え、relations は大きい方を残す。
function v40Migrate(e){let pairs=[["quattro","char"],["weller_colonel","bosch"]],touched=!1;for(let[oid,nid]of pairs){let oS=e.pilots?.[oid],oR=e.pilotRides?.[oid],oT=e.pilotTimeline?.[oid];if(!oS&&!oR&&oT===void 0)continue;touched=!0;let oD=at.find((p)=>p.id===oid),inOld=oD?e.year>=oD.from&&e.year<=oD.to:!1;if(oS){let nS=e.pilots[nid];if(!nS)e.pilots[nid]={...oS};else{if(nS.alive=nS.alive||oS.alive,oS.status==="現役"&&nS.status!=="現役")nS.status=oS.status;if(inOld&&oS.alive&&oS.status==="現役")nS.status=oS.status;if(inOld)nS.faction=oS.faction;if(nS.fatigue=Math.max(nS.fatigue??0,oS.fatigue??0),inOld)nS.loyalty=oS.loyalty}delete e.pilots[oid]}if(oR){let nR=e.pilotRides[nid];if(!nR)e.pilotRides[nid]=oR;else{let seen=new Set(),hist=[...(nR.history??[]),...(oR.history??[])].filter((h)=>{let k=`${h.ms}|${h.year}|${h.month}`;return seen.has(k)?!1:(seen.add(k),!0)}).sort((a,b)=>a.year-b.year||a.month-b.month);nR.history=hist,nR.kills=(nR.kills??0)+(oR.kills??0);let last=hist[hist.length-1];if(last)nR.current=last.ms;if(nR.morale=Math.max(nR.morale??50,oR.morale??50),nR.ntAwakening=Math.max(nR.ntAwakening??0,oR.ntAwakening??0),oR.wounded)nR.wounded=!0}delete e.pilotRides[oid]}if(oT!==void 0){let nT=e.pilotTimeline[nid]??=[],seen=new Set(nT.map((t)=>`${t.year}|${t.month}|${t.kind}|${t.title}`));for(let t of oT){let k=`${t.year}|${t.month}|${t.kind}|${t.title}`;if(!seen.has(k))nT.push(t),seen.add(k)}nT.sort((a,b)=>a.year-b.year||a.month-b.month),e.pilotTimeline[nid]=nT,delete e.pilotTimeline[oid]}let L=e.life;if(L){if(L.pilotId===oid)L.pilotId=nid;if(L.superiorId===oid)L.superiorId=nid;if(L.partnerId===oid)L.partnerId=nid;if(L.assumedId===oid)L.assumedId=nid;if(L.ops&&L.ops.targetId===oid)L.ops.targetId=nid;if(L.relations&&L.relations[oid]!==void 0){let v=L.relations[oid];L.relations[nid]=Math.max(L.relations[nid]??-100,v),delete L.relations[oid]}}}if(touched)e.flags.v40Migrated=1}
function Ka(e){if(v40Migrate(e),Q4(e),fU(e),ki(e),W4(e),''',
        1,
    ),
    # Ql: segment faction wins over the char special case (canon only)
    (
        'if(c.id==="char")h=i.factions.includes("zeon")?"zeon":i.factions.includes("axis")?"axis":"neutral";',
        'if(i.worldline!=="gquuuuuux"){let sg=pSeg(i,c);if(sg?.faction)h=sg.faction;else if(c.id==="char")h=i.factions.includes("zeon")?"zeon":i.factions.includes("axis")?"axis":"neutral"}else if(c.id==="char")h=i.factions.includes("zeon")?"zeon":i.factions.includes("axis")?"axis":"neutral";',
        1,
    ),
    # W4: era-faction drift along the person's own career path
    (
        'i.loyalty=Math.max(i.loyalty,58),i.faction="zeon"}}}',
        'i.loyalty=Math.max(i.loyalty,58),i.faction="zeon"}}if(e.worldline==="canon"&&!e.life)for(let p of at){let sg=pSeg(e,p);if(!sg?.faction)continue;let s=e.pilots[p.id];if(!s||!s.alive||s.status!=="現役"||s.faction===sg.faction)continue;let ok=[p.faction,...(p.aliases??[]).map((a)=>a.faction),"neutral"];if(ok.includes(s.faction)&&e.factions[sg.faction]?.alive)s.faction=sg.faction}}',
        1,
    ),
    # Jl messages: era display names
    ('${s.name}が負傷から回復した。', '${dName(e,s)}が負傷から回復した。', 1),
    ('${s.name}が${Y(l.faction).short}から離反した', '${dName(e,s)}が${Y(l.faction).short}から離反した', 1),
    ('${s.name}が${Y(l.faction).short}に登場した。', '${dName(e,s)}が${Y(l.faction).short}に登場した。', 1),
    ('${f?.name??l}が戦死した（正史）。', '${f?dName(e,f):l}が戦死した（正史）。', 1),
])

# ---------------- factions.ts: vU commander name ----------------
patch('src/engine/factions.ts', [(
    'n={name:i.name,factor:o', 'n={name:dName(e,i),factor:o', 1,
)])

# ---------------- pilots.ts: Ft / U0 era names ----------------
patch('src/engine/pilots.ts', [
    ('Gt(e,t,"搭乗",n,{detail:i,related:s.name})', 'Gt(e,t,"搭乗",n,{detail:i,related:dName(e,s)})', 1),
    ('c=(n?.relatedNames??[]).filter((d)=>d!==a.name).join("、")||void 0', 'c=(n?.relatedNames??[]).filter((d)=>d!==dName(e,a)).join("、")||void 0', 1),
    ('f=nf?n?.eventTitle:i(a.name)??n?.eventTitle', 'f=nf?n?.eventTitle:i(dName(e,a))??n?.eventTitle', 1),
])

# ---------------- events.ts: Vs / zr / df ----------------
patch('src/engine/events.ts', [
    ('bunch30:["kamille","quattro"]', 'bunch30:["kamille","char"]', 1),
    ('gryps2:["scirocco","kamille","quattro","haman"]', 'gryps2:["scirocco","kamille","char","haman"]', 1),
    ('haman:["haman","judau","ple"]', 'haman:["haman","judau","ple","ple_two"]', 1),
    ('define_zero:["quattro","sumire","kamille"]', 'define_zero:["char","sumire","kamille"]', 1),
    ('z_movie:["kamille","quattro","haman","scirocco"]', 'z_movie:["kamille","char","haman","scirocco"]', 1),
    ('Ft(e,"quattro","零式（MSZ-000）","Define再解釈")', 'Ft(e,"char","零式（MSZ-000）","Define再解釈")', 1),
    ('.map((S)=>at.find((I)=>I.id===S)?.name)', '.map((S)=>{let I=at.find((X)=>X.id===S);return I?dName(e,I):void 0})', 1),
    ('related:y.filter((M)=>M!==T.name).join("、")||void 0', 'related:y.filter((M)=>M!==dName(e,T)).join("、")||void 0', 1),
    ('at.find((p)=>p.name===t)', 'at.find((p)=>pNames(p).includes(t))', 1),
])

# ---------------- life.ts: en era name + RA segment faction ----------------
patch('src/engine/life.ts', [
    ('let a=at.find((s)=>s.id===i);if(a)return a;', 'let a=at.find((s)=>s.id===i);if(a)return a.aliases?{...a,name:dName(e,a)}:a;', 1),
    (
        'function RA(e,t){if(t.id==="char")',
        'function RA(e,t){if(t.aliases){let sg=pSeg(e,t);if(sg?.faction&&e.factions.includes(sg.faction))return sg.faction}if(t.id==="char")',
        1,
    ),
])

print('engine edits done')
