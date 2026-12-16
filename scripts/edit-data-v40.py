# v40 data edits: ple/ple_two split, char/quattro + bosch/weller merge, +22 people.
# Run: python3 scripts/edit-data-v40.py   (idempotent-guarded: refuses to run twice)
import json, sys

def load(p):
    with open(p, encoding='utf-8') as f: return json.load(f)
def save(p, obj):
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)

P = [f'data/people/people-0{i}.json' for i in range(1, 9)]
files = [load(p) for p in P]
allp = [p for arr in files for p in arr]
ids = {p['id'] for p in allp}
assert 'ple_two' not in ids and 'hayato' not in ids, 'already applied?'
assert 'quattro' in ids and 'weller_colonel' in ids

# ---------- 1. ple split (people-01) ----------
f1 = files[0]
ple = next(p for p in f1 if p['id'] == 'ple')
assert ple['name'] == 'プル／プルツー'
ple['name'] = 'エルピー・プル'
ple['role'] = '強化人間'
ple['note'] = 'ハマーンが育てた強化人間の少女。明るく天真爛漫だが、戦闘では苛烈。別人であるプルツー（クローン）とは混同しないこと（v40で複合エントリから分離）。'
ple_two = {
    'id': 'ple_two', 'name': 'プルツー', 'faction': 'axis', 'from': 88, 'to': 89,
    'role': '強化人間', 'suit': 'キュベレイMk-II→クィン・マンサ',
    'stats': [55, 90, 86, 94, 60, 55, 25, 35, 42, 97], 'loyalty': 80, 'ambition': 20,
    'note': 'エルピー・プルのクローン。冷徹な戦闘マシンとして育てられ、グレミーに付き従う。姉妹であるプルとは別人（v40で複合エントリから分離）。',
}
f1.insert(f1.index(ple) + 1, ple_two)

# ---------- 2. char/quattro merge (people-01) ----------
char = next(p for p in f1 if p['id'] == 'char')
char['aliases'] = [
    {'name': 'シャア・アズナブル', 'from': 79, 'to': 86, 'faction': 'zeon', 'role': '赤い彗星'},
    {'name': 'クワトロ・バジーナ', 'from': 87, 'to': 88, 'faction': 'aeug', 'role': 'エゥーゴ幹部', 'suit': '百式'},
    {'name': 'シャア・アズナブル', 'from': 89, 'to': 93, 'faction': 'axis', 'role': 'ネオ・ジオン総帥'},
    {'name': 'キャスバル・レム・ダイクン'},
    {'name': 'エドワゥ・マス'},
]
char['note'] = '本名キャスバル・レム・ダイクン。UC0087-88はクワトロ・バジーナと名乗りエゥーゴに身を置く（v40で名義を1IDに統合：能力・年表・搭乗履歴は名義を跨いで1人分として蓄積される）。'
f1[:] = [p for p in f1 if p['id'] != 'quattro']

# ---------- 3. bosch/weller merge ----------
bosch = next(p for p in f1 if p['id'] == 'bosch')
bosch['aliases'] = [{'name': 'ウェラー大佐'}]
bosch['note'] = bosch['note'] + ' SDクラブ編では「ウェラー大佐」名義で登場する同一人物（v40で統合。能力値はパイロットとしてのボッシュ側を正とする）。'
f7 = files[6]
f7[:] = [p for p in f7 if p['id'] != 'weller_colonel']

# ---------- 4. +22 people (append to people-08) ----------
# stats order: [指揮,射撃,格闘,反応,耐久,魅力,政治,諜報,技術,NT]
NEW = [
    # 同期のカイ・シデン[55,78,70,76,66,62,48,75,52,40]と同格。戦後はカラバ指導者として指揮・政治をやや上乗せ
    {'id': 'hayato', 'name': 'ハヤト・コバヤシ', 'faction': 'fed', 'from': 79, 'to': 88, 'role': 'パイロット／カラバ指導者', 'suit': 'ガンタンク→リック・ディアス', 'stats': [62, 76, 72, 74, 72, 58, 55, 50, 50, 35], 'loyalty': 80, 'ambition': 30, 'note': 'ホワイトベース隊員。戦後はカラバを率い、UC0088に戦死。'},
    # 正規軍人のベテラン。ハヤトと同格帯で耐久・経験寄り
    {'id': 'ryu', 'name': 'リュウ・ホセイ', 'faction': 'fed', 'from': 79, 'to': 79, 'role': 'パイロット', 'suit': 'コア・ファイター', 'stats': [58, 74, 68, 72, 78, 60, 40, 45, 55, 20], 'loyalty': 85, 'ambition': 20, 'note': 'ホワイトベースの正規パイロット。仲間を庇って戦死した古参兵。'},
    # 非戦闘員。ベルトーチカ[40,30,25,62,58,86,55,78,60,72]と同格帯、操舵手として指揮・技術を配分
    {'id': 'mirai', 'name': 'ミライ・ヤシマ', 'faction': 'fed', 'from': 79, 'to': 96, 'role': 'ホワイトベース操舵手', 'suit': 'ホワイトベース（操舵）', 'stats': [55, 35, 30, 60, 55, 70, 45, 40, 50, 55], 'loyalty': 90, 'ambition': 15, 'note': 'ホワイトベースの操舵手。ブライトの妻。かすかなNTの素質を持つ。'},
    # 少年パイロット枠。正規訓練前の数値として低め、NT素質のみ中程度
    {'id': 'katz', 'name': 'カツ・コバヤシ', 'faction': 'aeug', 'from': 87, 'to': 87, 'role': '少年パイロット', 'suit': 'Gディフェンサー', 'stats': [30, 62, 55, 68, 50, 55, 25, 30, 40, 55], 'loyalty': 70, 'ambition': 40, 'note': 'ハヤトとフラウの養子。UC0087、グリプス戦役で戦死。'},
    # 正規パイロット寄りの新人枠。カツより訓練分を上乗せ
    {'id': 'fa', 'name': 'ファ・ユイリィ', 'faction': 'aeug', 'from': 87, 'to': 88, 'role': 'パイロット', 'suit': 'メタス', 'stats': [45, 68, 60, 72, 58, 66, 35, 40, 48, 50], 'loyalty': 82, 'ambition': 25, 'note': 'カミーユの幼なじみ。メタスのパイロットとしてアーガマに配属。'},
    # エマ・シーン[72,84,80,84,70,80,50,55,55,42]と同格帯。諜報員として諜報を上げ、忠誠は離反歴から低め
    {'id': 'reccoa', 'name': 'レコア・ロンド', 'faction': 'titans', 'from': 87, 'to': 88, 'role': 'パイロット／諜報員', 'suit': 'パラス・アテネ', 'stats': [58, 80, 74, 82, 64, 74, 45, 78, 55, 48], 'loyalty': 40, 'ambition': 55, 'note': '元エゥーゴの諜報員。シロッコに魅入られティターンズへ離反した。'},
    # 強化人間枠。クェス[48,90,78,94,52,88,30,35,45,96]より一世代前の強化人間として全体に抑えめ
    {'id': 'four', 'name': 'フォウ・ムラサメ', 'faction': 'titans', 'from': 87, 'to': 87, 'role': '強化人間', 'suit': 'サイコガンダム', 'stats': [35, 85, 80, 92, 55, 70, 15, 25, 40, 88], 'loyalty': 55, 'ambition': 10, 'note': 'ムラサメ研究所の強化人間「4番目」。サイコガンダムのパイロット。'},
    # シロッコ麾下の士官枠。パイロット技能は中堅、諜報・NTをやや高め
    {'id': 'sarah', 'name': 'サラ・ザビアロフ', 'faction': 'titans', 'from': 87, 'to': 88, 'role': 'ティターンズ士官', 'suit': 'ボリノーク・サマーン', 'stats': [48, 76, 70, 80, 58, 72, 40, 70, 50, 62], 'loyalty': 75, 'ambition': 45, 'note': 'シロッコに心酔する若い士官。UC0088に戦死。'},
    # 強化人間枠。フォウと同格帯で格闘・耐久寄り
    {'id': 'rosamia', 'name': 'ロザミア・バダム', 'faction': 'titans', 'from': 87, 'to': 87, 'role': '強化人間', 'suit': 'ギャプラン→サイコガンダムMk-II', 'stats': [38, 82, 78, 88, 60, 60, 18, 30, 42, 80], 'loyalty': 60, 'ambition': 15, 'note': 'オーガスタ研究所の強化人間。記憶操作で「カミーユの妹」を演じさせられた。'},
    # 政治家枠。レビル[90,35,30,62,70,84,88,65,50,15]の下位互換として政治・魅力を配分
    {'id': 'blex', 'name': 'ブレックス・フォーラ', 'faction': 'aeug', 'from': 87, 'to': 87, 'role': 'エゥーゴ創設者／准将', 'suit': '—', 'stats': [70, 40, 35, 55, 60, 85, 92, 60, 45, 10], 'loyalty': 85, 'ambition': 60, 'note': 'エゥーゴの創設者。UC0087、ティターンズの手で暗殺された。'},
    # 脱走兵のベテラン枠。格闘（格闘技の達人）と耐久を高め、忠誠・野心は低い
    {'id': 'doan', 'name': 'ククルス・ドアン', 'faction': 'zeon', 'from': 79, 'to': 79, 'role': '元ジオン兵／脱走兵', 'suit': 'ザクII', 'stats': [52, 78, 84, 76, 80, 55, 25, 40, 58, 15], 'loyalty': 30, 'ambition': 10, 'note': '戦争に絶望して脱走し、孤島で戦災孤児たちと暮らす元ジオン兵。'},
    # 強化人間枠。訓練された正規兵としてクェスより指揮・格闘・耐久を上げ、NTは天然のクェス未満
    {'id': 'gyunei', 'name': 'ギュネイ・ガス', 'faction': 'axis', 'from': 93, 'to': 93, 'role': '強化人間', 'suit': 'ヤクト・ドーガ', 'stats': [55, 88, 84, 90, 62, 58, 30, 40, 50, 85], 'loyalty': 65, 'ambition': 55, 'note': 'ネオ・ジオンの強化人間。シャアへの対抗心からクェスと共に暴走した。'},
    # 中堅パイロット枠。チェーン／ケーラ共通の水準（リ・ガズィ乗り）
    {'id': 'chain', 'name': 'チェーン・アギ', 'faction': 'fed', 'from': 93, 'to': 93, 'role': 'パイロット', 'suit': 'リ・ガズィ', 'stats': [50, 80, 74, 84, 60, 68, 35, 45, 58, 40], 'loyalty': 78, 'ambition': 30, 'note': 'ロンド・ベル隊のパイロット。UC0093、クェスを撃墜し自身も戦死。'},
    {'id': 'kayra', 'name': 'ケーラ・スゥ', 'faction': 'fed', 'from': 93, 'to': 93, 'role': 'パイロット', 'suit': 'リ・ガズィ', 'stats': [48, 78, 72, 82, 58, 64, 32, 42, 55, 35], 'loyalty': 80, 'ambition': 25, 'note': 'ロンド・ベル隊のパイロット。アストナージの恋人。UC0093に戦死。'},
    # 参謀枠。非戦闘員として戦闘系を落とし、政治・諜報・技術（NT研究）とNT本人値を配分
    {'id': 'nanai', 'name': 'ナナイ・ミゲル', 'faction': 'axis', 'from': 93, 'to': 93, 'role': 'ネオ・ジオン参謀／NT研究所所長', 'suit': '—', 'stats': [72, 30, 25, 60, 55, 80, 85, 78, 70, 75], 'loyalty': 85, 'ambition': 50, 'note': 'シャアの参謀であり愛人。NT研究所の責任者でもあるNT。'},
    # 大佐・部隊司令枠。ブライト[92,55,40,70,75,78,72,60,55,45]の下位で、強硬派として諜報・政治を配分
    {'id': 'kenneth', 'name': 'ケネス・スレッグ', 'faction': 'fed', 'from': 105, 'to': 105, 'role': '連邦軍大佐／キルケー部隊司令', 'suit': 'ペーネロペー（指揮下）', 'stats': [78, 55, 50, 65, 68, 60, 72, 80, 55, 15], 'loyalty': 80, 'ambition': 65, 'note': 'マフティー掃討を担うキルケー部隊の司令。人狩りを厭わない強硬派。'},
    # 民間人枠。ベルトーチカと同格帯で魅力特化、勘の鋭さをNTに配分
    {'id': 'gigi', 'name': 'ギギ・アンダルシア', 'faction': 'fed', 'from': 105, 'to': 105, 'role': '民間人（連邦高官の娘）', 'suit': '—', 'stats': [25, 15, 12, 58, 50, 92, 55, 65, 40, 70], 'loyalty': 40, 'ambition': 35, 'note': '連邦政府高官の娘。ハサウェイの正体を見抜くほどの洞察力を持つ。'},
    # 民間人枠。キッカ[62,30,28,56,70,90,50,55,55,24]よりさらに非戦闘寄り、感応力をNTに配分
    {'id': 'shakti', 'name': 'シャクティ・カリン', 'faction': 'league', 'from': 153, 'to': 153, 'role': '民間人／ウッソの幼なじみ', 'suit': '—', 'stats': [20, 20, 18, 55, 52, 72, 30, 35, 35, 65], 'loyalty': 85, 'ambition': 10, 'note': 'ウッソの幼なじみ。ザンスカールの女王マリアの娘とされる少女。'},
    # 親衛隊長枠。袖付きのエースとしてマシュマー[72,80,84,78,70,76,50,55,55,36]より上、フロンタル未満
    {'id': 'angelo', 'name': 'アンジェロ・ザウパー', 'faction': 'sleeves', 'from': 96, 'to': 96, 'role': '袖付き親衛隊長', 'suit': 'ローゼン・ズール', 'stats': [62, 86, 82, 88, 66, 70, 45, 55, 60, 55], 'loyalty': 90, 'ambition': 40, 'note': 'フル・フロンタルに心酔する親衛隊長。ローゼン・ズールのパイロット。'},
    # 財界・策士枠。非戦闘員として政治・諜報・魅力を配分
    {'id': 'michelle', 'name': 'ミシェル・ルオ', 'faction': 'luo', 'from': 97, 'to': 97, 'role': 'ルオ商会特別顧問', 'suit': '—', 'stats': [55, 20, 18, 62, 55, 78, 80, 85, 60, 45], 'loyalty': 60, 'ambition': 70, 'note': 'ルオ商会の特別顧問。不死鳥狩りを主導した策士。ヨナの幼なじみ。'},
    # ベテラン小隊長枠。シーマ[76,88,84,86,70,78,62,88,52,40]より指揮・戦闘を抑えた実戦派
    {'id': 'iria', 'name': 'イリア・ソラリ', 'faction': 'zeon', 'from': 79, 'to': 79, 'role': 'ジオン軍大尉／ザク小隊長', 'suit': 'ザクII（ソラリ機）', 'stats': [68, 84, 80, 86, 72, 62, 45, 60, 58, 20], 'loyalty': 70, 'ambition': 30, 'note': '欧州戦線を戦うザク小隊の隊長。家族の待つコロニーへの帰還を願う。'},
    # 時代後期の主人公枠。シーブック[64,92,90,95,70,78,40,48,72,93]より全体に抑えた「錆びついたエース」
    {'id': 'mark', 'name': 'マーク・カラン', 'faction': 'fed', 'from': 223, 'to': 223, 'role': '元パイロット／教官', 'suit': 'Gセイバー', 'stats': [60, 84, 80, 86, 68, 66, 45, 55, 62, 30], 'loyalty': 75, 'ambition': 35, 'note': '元エースパイロットの教官。CONSENTの陰謀に巻き込まれGセイバーに乗る。'},
]
files[7].extend(NEW)
for i, p in enumerate(P): save(p, files[i])

# ---------- 5. rides.json ----------
rides = load('data/rides.json')
rides['ple'] = [{'name': 'キュベレイMk-II', 'year': 88, 'month': 8, 'msId': 'qubeley_mk2', 'factions': ['axis']}]
rides['ple_two'] = [
    {'name': 'キュベレイMk-II', 'year': 88, 'month': 11, 'msId': 'qubeley_mk2', 'factions': ['axis']},
    {'name': 'クィン・マンサ', 'year': 89, 'month': 2, 'factions': ['axis', 'glemy_axis']},
]
q = rides.pop('quattro')
assert [r['name'] for r in q] == ['リック・ディアス', '百式', '零式（MSZ-000）']
c = rides['char']
merged = sorted(c + q, key=lambda r: (r['year'], r['month']))
rides['char'] = merged
NEWRIDES = {
    'hayato': [
        {'name': 'ガンタンク', 'year': 79, 'month': 4, 'msId': 'guntank', 'factions': ['fed']},
        {'name': 'ガンキャノン', 'year': 79, 'month': 9, 'msId': 'guncannon', 'factions': ['fed']},
        {'name': 'リック・ディアス', 'year': 87, 'month': 3, 'msId': 'rick_dias', 'factions': ['aeug']},
    ],
    'ryu': [{'name': 'コア・ファイター', 'year': 79, 'month': 4, 'factions': ['fed']}],
    'katz': [{'name': 'Gディフェンサー', 'year': 87, 'month': 8, 'factions': ['aeug']}],
    'fa': [{'name': 'メタス', 'year': 87, 'month': 5, 'factions': ['aeug']}],
    'reccoa': [
        {'name': 'メタス', 'year': 87, 'month': 3, 'factions': ['aeug']},
        {'name': 'パラス・アテネ', 'year': 87, 'month': 9, 'factions': ['titans', 'scirocco_titans']},
    ],
    'four': [{'name': 'サイコガンダム', 'year': 87, 'month': 6, 'msId': 'psyco', 'factions': ['titans']}],
    'sarah': [{'name': 'ボリノーク・サマーン', 'year': 87, 'month': 8, 'factions': ['titans', 'scirocco_titans']}],
    'rosamia': [
        {'name': 'ギャプラン', 'year': 87, 'month': 4, 'factions': ['titans']},
        {'name': 'サイコガンダムMk-II', 'year': 87, 'month': 9, 'factions': ['titans']},
    ],
    'doan': [{'name': 'ザクII', 'year': 79, 'month': 6, 'msId': 'zaku2', 'factions': ['zeon']}],
    'gyunei': [{'name': 'ヤクト・ドーガ', 'year': 93, 'month': 1, 'factions': ['axis']}],
    'chain': [{'name': 'リ・ガズィ', 'year': 93, 'month': 1, 'factions': ['fed']}],
    'kayra': [{'name': 'リ・ガズィ', 'year': 93, 'month': 1, 'factions': ['fed']}],
    'angelo': [
        {'name': 'ギラ・ズール（親衛隊仕様）', 'year': 96, 'month': 4, 'factions': ['sleeves']},
        {'name': 'ローゼン・ズール', 'year': 96, 'month': 8, 'factions': ['sleeves']},
    ],
    'iria': [{'name': 'ザクII', 'year': 79, 'month': 10, 'msId': 'zaku2', 'factions': ['zeon']}],
    'mark': [{'name': 'Gセイバー', 'year': 223, 'month': 1, 'factions': ['fed']}],
}
rides.update(NEWRIDES)
save('data/rides.json', rides)

# ---------- 6. works.json chars full-name leftovers ----------
works = load('data/works.json')
REN = {'ギギ': 'ギギ・アンダルシア', 'ケネス': 'ケネス・スレッグ', 'ミシェル': 'ミシェル・ルオ',
       'シャクティ': 'シャクティ・カリン', 'ハヤト': 'ハヤト・コバヤシ', 'レコア': 'レコア・ロンド',
       'ギュネイ': 'ギュネイ・ガス', 'ナナイ': 'ナナイ・ミゲル', 'ドアン': 'ククルス・ドアン',
       'ファ': 'ファ・ユイリィ', 'チェーン': 'チェーン・アギ', 'ケーラ': 'ケーラ・スゥ',
       'ブレックス': 'ブレックス・フォーラ'}
hits = []
for w in works:
    ch = w.get('chars')
    if not ch: continue
    out = []
    for tok in ch:
        if tok == 'プル':
            out += ['エルピー・プル', 'プルツー']; hits.append((w['title'], 'プル'))
        elif tok in REN:
            out.append(REN[tok]); hits.append((w['title'], tok))
        else:
            out.append(tok)
    w['chars'] = out
save('data/works.json', works)
print('works renames:', hits)

# ---------- 7. cutscenes ----------
for path in ['data/cutscenes-parts.json', 'data/cutscenes.json']:
    cut = load(path)
    scenes = cut if isinstance(cut, list) else cut.get('scenes', cut)
    flat = scenes if isinstance(scenes, list) else [s for part in scenes.values() for s in part]
    for s in flat:
        sid = s.get('id')
        if sid == 'gb_z_choice':
            s['pilots'] = ['char' if x == 'quattro' else x for x in s.get('pilots', [])]
        if sid == 'f90_sdclub':
            s['pilots'] = ['bosch' if x == 'weller_colonel' else x for x in s.get('pilots', [])]
            for ef in s.get('effects', []):
                if ef.get('pilot') == 'weller_colonel': ef['pilot'] = 'bosch'
        if sid == 'glemy_axis_ev':
            if 'ple_two' not in s.get('pilots', []): s.setdefault('pilots', []).append('ple_two')
            for ef in s.get('effects', []):
                if ef.get('type') == 'activate' and ef.get('pilot') == 'ple' and ef.get('faction') == 'glemy_axis':
                    if not any(e.get('type') == 'activate' and e.get('pilot') == 'ple_two' for e in s['effects']):
                        s['effects'].append({'type': 'activate', 'pilot': 'ple_two', 'faction': 'glemy_axis'})
    save(path, cut)
    print('cutscenes updated:', path)

print('people total:', sum(len(a) for a in files))
