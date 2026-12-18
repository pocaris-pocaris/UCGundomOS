#!/usr/bin/env python3
"""宇宙世紀WorldOS データ参照整合性チェック。
data/ 配下のJSONを読み、ID一意性と相互参照（人物→勢力、イベント選択肢、
カットシーン→イベント/人物、搭乗履歴→人物/MS、技術前提、シナリオ勢力、
世界線ツリー親子）を検証する。終了コード 0=合格 / 1=違反あり。
使い方: python3 tools/validate_data.py
"""
import json, glob, sys, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f: return json.load(f)
def load_glob(pat):
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, pat))): out += load(os.path.relpath(f, ROOT))
    return out

errors, warnings = [], []
def check(cond, msg):
    if not cond: errors.append(msg)

people   = load_glob("people/*.json")
ms       = load_glob("ms/*.json")
factions = load("factions.json")
events   = load_glob("events/events-*.json")  # order.json（Di本来の配列順）は対象外
bases    = load("bases.json")
works_i  = load("works-index.json")
works    = load("works.json")
techs    = load("techs.json")
scenarios= load("scenarios.json")
cutscenes= load("cutscenes.json")
cutparts = load("cutscenes-parts.json")
ev_order = load("events/order.json")
tree     = load("worldline-tree.json")
rides    = load("rides.json")
era_f    = load("era-factions.json")

EXPECTED = {"people":497, "ms":304, "factions":82, "events":192, "bases":50, "works-index":411}  # people は v44 でゲラート重複登録を統合し 498→497
for name, arr, exp in [("people",people,497),("ms",ms,304),("factions",factions,82),
                       ("events",events,192),("bases",bases,50),("works-index",works_i,411)]:
    check(len(arr)==exp, f"{name}: 件数 {len(arr)} != 期待 {exp}")

def ids(arr, name):
    s = [x["id"] for x in arr]
    check(len(set(s))==len(s), f"{name}: ID重複あり")
    return set(s)
pids, msids, fids, evids, tids = ids(people,"people"), ids(ms,"ms"), ids(factions,"factions"), ids(events,"events"), ids(techs,"techs")
ids(works_i,"works-index"); ids(bases,"bases"); ids(tree,"worldline-tree")

for p in people:
    check(p["faction"] in fids, f"person {p['id']}: 所属勢力 {p['faction']} が存在しない")
    check(len(p["stats"])==10, f"person {p['id']}: stats が10要素でない")
for m in ms:
    check(m["faction"] in fids or m["faction"]=="neutral", f"ms {m['id']}: 勢力 {m['faction']} が存在しない")
for e in events:
    cids=[c["id"] for c in e.get("choices",[])]
    check(len(cids)>=1, f"event {e['id']}: 選択肢がない")
    check(len(set(cids))==len(cids), f"event {e['id']}: 選択肢ID重複")
for t in techs:
    if t.get("prereq"): check(t["prereq"] in tids, f"tech {t['id']}: 前提技術 {t['prereq']} が存在しない")
for s in scenarios:
    for f in s.get("factions",[]): check(f in fids, f"scenario {s['id']}: 勢力 {f} が存在しない")
for c in cutscenes:
    check(c["ev"]["id"] in evids, f"cutscene: イベント {c['ev'].get('id')} が存在しない")
    for q in c.get("pilots",[]): check(q in pids, f"cutscene {c['ev'].get('id')}: 人物 {q} が存在しない")
for pid, chain in rides.items():
    check(pid in pids, f"rides: 人物 {pid} が存在しない")
    for r in chain:
        if r.get("msId"): check(r["msId"] in msids, f"rides {pid}: 機体 {r['msId']} が存在しない")
for n in tree:
    if n.get("parent"): check(n["parent"] in {x['id'] for x in tree}, f"tree {n['id']}: 親 {n['parent']} が存在しない")
for e in era_f:
    check(e["id"] in fids, f"era-factions: 勢力 {e['id']} が存在しない")

# (i) events/order.json の重複・欠落（v45追加）: ビルドは order の順で Di を組み立てる
#     （scripts/build2.mjs）。order 外イベントの意図的除外は現行仕様では無し
#     （ORDER_EXEMPT がその明示集合。除外を作る場合はここへIDを列挙して理由を書く）。
ORDER_EXEMPT = set()
check(len(set(ev_order))==len(ev_order), "events/order: ID重複あり")
check(set(ev_order) <= evids, f"events/order: 実在しないイベントID {sorted(set(ev_order)-evids)}")
check(evids - set(ev_order) == ORDER_EXEMPT, f"events/order: order未収録のイベント {sorted(evids-set(ev_order)-ORDER_EXEMPT)}（意図的除外なら ORDER_EXEMPT へ）")
check(not (ORDER_EXEMPT & set(ev_order)), f"events/order: ORDER_EXEMPT と order の両方にあるID {sorted(ORDER_EXEMPT & set(ev_order))}")

# (ii) cutscenes-parts.json と cutscenes.json の整合（v45追加）: ビルドは parts の
#      Uu/zu/Ou/Fu をそのまま個別変数へ注入し（build2.mjs）、本体側で連結して使う。
#      連結結果が cutscenes.json と完全一致すること、件数と参照先イベントIDを照合する。
PART_KEYS = ["Uu", "zu", "Ou", "Fu"]
check(set(cutparts.keys())==set(PART_KEYS), f"cutscenes-parts: キー {sorted(cutparts.keys())} != 期待 {PART_KEYS}")
concat_parts = [c for k in PART_KEYS for c in cutparts.get(k, [])]
check(len(concat_parts)==len(cutscenes), f"cutscenes-parts: 連結件数 {len(concat_parts)} != cutscenes {len(cutscenes)}")
check(concat_parts==cutscenes, "cutscenes-parts: Uu+zu+Ou+Fu の連結が cutscenes.json と一致しない")
for k in PART_KEYS:
    for c in cutparts.get(k, []):
        check(c["ev"]["id"] in evids, f"cutscenes-parts {k}: イベント {c['ev'].get('id')} が存在しない")

print(f"people={len(people)} ms={len(ms)} factions={len(factions)} events={len(events)} bases={len(bases)} works-index={len(works_i)} works={len(works)} techs={len(techs)} scenarios={len(scenarios)} cutscenes={len(cutscenes)} cutparts(Uu/zu/Ou/Fu)={[len(cutparts.get(k,[])) for k in PART_KEYS]} order={len(ev_order)}")
if errors:
    print("NG:"); [print(" -", e) for e in errors]; sys.exit(1)
print("OK: 参照整合性チェック合格")
