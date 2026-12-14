// 人生モード拡張（v25）: キーワード能力（タグ）／スキルツリー／異名／固有アイテム／潜入・暗殺。
// 仕組みレベルの借用（スパロボの特殊技能、太閤立志伝の技能、信長・FEの特性系）に留め、
// 固有名詞の丸写しはしない。補正はすべて v25SkillBonus(e,key) に集約され、
// 出撃・訓練・交流・脱出・研究・暗殺の各判定へ明示的に効く。
// 追加状態は life 配下の任意フィールド（skills/items/ops/alias）で遅延初期化し、
// v24以前のセーブでもそのまま読み込める。

type V25BonusKey = "sortie" | "train" | "social" | "trust" | "intel" | "escape" | "research" | "survival";

interface V25Tag { id: string; label: string; cat: string; bonus: Partial<Record<V25BonusKey, number>>; desc: string }
interface V25Skill { id: string; name: string; cost: number; bonus: Partial<Record<V25BonusKey, number>>; desc: string }
interface V25Item { id: string; name: string; desc: string; bonus: Partial<Record<V25BonusKey, number>>; price: number; ownerId?: string; unique: boolean }

// ---------------- キーワード能力（タグ） ----------------
// cat: combat=戦闘系 / command=指揮系 / intel=諜報系 / tech=技術系 / social=交渉系 / survival=生存系 / infamy=悪名系
const V25_TAGS: V25Tag[] = [
  { id: "newtype", label: "ニュータイプ", cat: "combat", bonus: { sortie: 3 }, desc: "感応能力。出撃時の戦闘判定に補正。" },
  { id: "ace", label: "エース", cat: "combat", bonus: { sortie: 4 }, desc: "撃墜に長けた操縦者。出撃補正。" },
  { id: "sniper", label: "狙撃手", cat: "combat", bonus: { sortie: 3 }, desc: "長距離射撃の名手。出撃補正。" },
  { id: "brawler", label: "格闘家", cat: "combat", bonus: { survival: 3 }, desc: "接近戦と乱戦に強い。生存補正。" },
  { id: "veteran", label: "歴戦", cat: "combat", bonus: { survival: 4 }, desc: "戦場をくぐり抜けてきた経験。生存補正。" },
  { id: "commander", label: "指揮官", cat: "command", bonus: { trust: 3 }, desc: "部隊を率いる器。上司・部下関係の補正。" },
  { id: "charisma", label: "カリスマ", cat: "command", bonus: { social: 3, trust: 2 }, desc: "人を惹きつける魅力。交流・信頼補正。" },
  { id: "strategist", label: "策士", cat: "command", bonus: { intel: 3, trust: 2 }, desc: "謀略と政務に長ける。諜報・信頼補正。" },
  { id: "instructor", label: "教官", cat: "command", bonus: { train: 3 }, desc: "人を育てるのが上手い。訓練補正。" },
  { id: "infiltrator", label: "潜入工作員", cat: "intel", bonus: { intel: 10, escape: 5 }, desc: "潜入工作の専門家。暗殺・潜入の前提を満たす。" },
  { id: "informant", label: "情報屋", cat: "intel", bonus: { intel: 5 }, desc: "情報網を持つ。諜報補正。" },
  { id: "analyst", label: "分析官", cat: "intel", bonus: { intel: 4, research: 2 }, desc: "情報分析の専門家。諜報・研究補正。" },
  { id: "saboteur", label: "破壊工作員", cat: "intel", bonus: { intel: 6 }, desc: "破壊工作の心得。諜報補正。" },
  { id: "engineer", label: "技術者", cat: "tech", bonus: { research: 5 }, desc: "開発・設計の専門家。研究補正。" },
  { id: "mechanic", label: "整備士", cat: "tech", bonus: { research: 3 }, desc: "機体の整備に長ける。研究補正。" },
  { id: "researcher", label: "研究者", cat: "tech", bonus: { research: 4 }, desc: "学究肌。研究補正。" },
  { id: "ew", label: "電子戦", cat: "tech", bonus: { intel: 3, research: 2 }, desc: "電子戦・通信妨害。諜報・研究補正。" },
  { id: "negotiator", label: "交渉人", cat: "social", bonus: { social: 5 }, desc: "交渉の達人。交流補正。" },
  { id: "noble", label: "名家の出", cat: "social", bonus: { social: 3, trust: 2 }, desc: "家柄がものを言う。交流・信頼補正。" },
  { id: "merchant", label: "商才", cat: "social", bonus: { social: 2 }, desc: "金の流れを読む。交流補正。" },
  { id: "beloved", label: "人望", cat: "social", bonus: { social: 3 }, desc: "周囲に慕われる。交流補正。" },
  { id: "survivor", label: "生き残り", cat: "survival", bonus: { survival: 5, escape: 3 }, desc: "死線を越えてきた強さ。生存・脱出補正。" },
  { id: "tough", label: "頑健", cat: "survival", bonus: { survival: 3 }, desc: "打たれ強い体。生存補正。" },
  { id: "lucky", label: "強運", cat: "survival", bonus: { survival: 2, escape: 2 }, desc: "運が味方する。生存・脱出補正。" },
  { id: "cautious", label: "用心深さ", cat: "survival", bonus: { escape: 3 }, desc: "危機を察知する。脱出補正。" },
  { id: "ruthless", label: "冷徹", cat: "infamy", bonus: { intel: 2 }, desc: "目的のためには手段を選ばない。諜報補正。" },
  { id: "assassin", label: "暗殺者", cat: "infamy", bonus: { intel: 4 }, desc: "正体が割れた暗殺者にのみ付く悪名。諜報補正。" },
];
const V25_TAG_BY_ID: Record<string, V25Tag> = Object.fromEntries(V25_TAGS.map((t) => [t.id, t]));
/** オリジナル作成時に選べるタグ（悪名系の暗殺者は選択不可）。 */
const V25_SELECTABLE_TAGS: string[] = V25_TAGS.filter((t) => t.id !== "assassin").map((t) => t.id);

/** 人物定義からキーワード能力を決定的に導出する（能力値・経歴ベース）。 */
function v25DerivedTags(def: any): string[] {
  if (!def) return [];
  const s = def.stats ?? [];
  const out: string[] = [];
  const has = (id: string, cond: boolean) => { if (cond) out.push(id); };
  has("newtype", (s[9] ?? 0) >= 75);
  has("ace", (s[1] ?? 0) >= 78 || (s[2] ?? 0) >= 78);
  has("sniper", (s[1] ?? 0) >= 72 && (s[3] ?? 0) >= 60);
  has("brawler", (s[2] ?? 0) >= 75);
  has("veteran", (s[4] ?? 0) >= 72 && (s[3] ?? 0) >= 60);
  has("commander", (s[0] ?? 0) >= 72);
  has("charisma", (s[5] ?? 0) >= 75);
  has("strategist", (s[0] ?? 0) >= 65 && (s[6] ?? 0) >= 65);
  has("instructor", (s[0] ?? 0) >= 60 && (s[5] ?? 0) >= 60);
  has("infiltrator", (s[7] ?? 0) >= 72);
  has("informant", (s[7] ?? 0) >= 60 && (s[5] ?? 0) >= 55);
  has("analyst", (s[7] ?? 0) >= 62 && (s[8] ?? 0) >= 55);
  has("saboteur", (s[7] ?? 0) >= 65 && (s[2] ?? 0) >= 55);
  has("engineer", (s[8] ?? 0) >= 72);
  has("mechanic", (s[8] ?? 0) >= 58 && (s[8] ?? 0) < 72);
  has("researcher", (s[8] ?? 0) >= 65 && (s[6] ?? 0) >= 50);
  has("ew", (s[8] ?? 0) >= 62 && (s[7] ?? 0) >= 55);
  has("negotiator", (s[5] ?? 0) >= 65 && (s[6] ?? 0) >= 60);
  has("noble", (ba[def.id] ?? 50) >= 88);
  has("merchant", (s[6] ?? 0) >= 58 && (s[5] ?? 0) >= 58);
  has("beloved", (def.loyalty ?? 70) >= 85 && (s[5] ?? 0) >= 60);
  has("survivor", (s[4] ?? 0) >= 75);
  has("tough", (s[4] ?? 0) >= 62 && (s[4] ?? 0) < 75);
  has("lucky", (s[3] ?? 0) >= 70 && (s[4] ?? 0) >= 55);
  has("cautious", (s[3] ?? 0) >= 68 && (s[7] ?? 0) >= 50);
  has("ruthless", (def.ambition ?? 50) >= 80 && (s[7] ?? 0) >= 55);
  return out;
}

/** その人物のキーワード能力一覧（選択分＋導出分＋悪名）。 */
function v25TagsOf(e: any, pilotId: string): V25Tag[] {
  const L = e.life;
  const def = pilotId === L?.pilotId ? en(e) : (at.find((p: any) => p.id === pilotId) ?? en(e, pilotId));
  const ids = new Set<string>();
  for (const t of (def as any)?.tags ?? []) if (V25_TAG_BY_ID[t]) ids.add(t);
  for (const t of v25DerivedTags(def)) ids.add(t);
  if (pilotId === L?.pilotId && L?.infamyRevealed) ids.add("assassin");
  return [...ids].map((id) => V25_TAG_BY_ID[id]);
}

// ---------------- スキルツリー ----------------
const V25_TREE: { id: string; label: string; skills: V25Skill[] }[] = [
  { id: "pilot", label: "操縦", skills: [
    { id: "p1", name: "機動センス", cost: 10, bonus: { sortie: 3 }, desc: "出撃補正+3" },
    { id: "p2", name: "撃墜王の勘", cost: 25, bonus: { sortie: 4 }, desc: "出撃補正+4" },
    { id: "p3", name: "感応戦闘", cost: 50, bonus: { sortie: 5 }, desc: "出撃補正+5" },
  ]},
  { id: "command", label: "指揮", skills: [
    { id: "c1", name: "演説術", cost: 10, bonus: { trust: 3 }, desc: "信頼補正+3" },
    { id: "c2", name: "組織運営", cost: 25, bonus: { trust: 3, social: 2 }, desc: "信頼+3／交流+2" },
    { id: "c3", name: "統率のカリスマ", cost: 50, bonus: { social: 4, trust: 2 }, desc: "交流+4／信頼+2" },
  ]},
  { id: "intel", label: "諜報", skills: [
    { id: "i1", name: "潜入基礎", cost: 10, bonus: { intel: 6 }, desc: "諜報+6。暗殺・潜入の前提になる" },
    { id: "i2", name: "変装・潜行", cost: 25, bonus: { intel: 6, escape: 6 }, desc: "諜報+6／脱出+6" },
    { id: "i3", name: "影の仕事人", cost: 50, bonus: { intel: 8 }, desc: "諜報+8" },
  ]},
  { id: "tech", label: "技術", skills: [
    { id: "t1", name: "整備知識", cost: 10, bonus: { research: 4 }, desc: "研究補正+4" },
    { id: "t2", name: "開発センス", cost: 25, bonus: { research: 5 }, desc: "研究補正+5" },
    { id: "t3", name: "サイコミュ適性", cost: 50, bonus: { research: 5, sortie: 2 }, desc: "研究+5／出撃+2" },
  ]},
  { id: "social", label: "交渉", skills: [
    { id: "s1", name: "話術", cost: 10, bonus: { social: 4 }, desc: "交流補正+4" },
    { id: "s2", name: "人脈構築", cost: 25, bonus: { social: 4 }, desc: "交流補正+4" },
    { id: "s3", name: "交渉の達人", cost: 50, bonus: { social: 5, trust: 2 }, desc: "交流+5／信頼+2" },
  ]},
  { id: "survival", label: "生存", skills: [
    { id: "v1", name: "戦場勘", cost: 10, bonus: { survival: 5 }, desc: "生存補正+5" },
    { id: "v2", name: "不屈", cost: 25, bonus: { survival: 5, escape: 4 }, desc: "生存+5／脱出+4" },
    { id: "v3", name: "不死身", cost: 50, bonus: { survival: 6 }, desc: "生存補正+6" },
  ]},
];
const V25_SKILL_BY_ID: Record<string, V25Skill & { branch: string; tier: number }> = {};
for (const b of V25_TREE) b.skills.forEach((s, i) => { V25_SKILL_BY_ID[s.id] = { ...s, branch: b.id, tier: i }; });

/** v25の遅延初期化（各v25関数の入口で呼ぶ）。 */
function v25Init(e: any): void {
  const L = e.life; if (!L) return;
  if (L.skills === void 0) L.skills = [];
  if (L.xpSpent === void 0) L.xpSpent = 0;
  if (L.items === void 0) L.items = [];
  if (L.ops === void 0) L.ops = null;
  if (L.alias === void 0) L.alias = null;
  if (L.infamyRevealed === void 0) L.infamyRevealed = false;
}

/** 経験点：功績・出撃・司令達成・撃墜・訓練蓄積から算出する。 */
function v25Xp(e: any): { total: number; spent: number; avail: number } {
  const L = e.life; v25Init(e);
  const bonusSum = (L.statBonus ?? []).reduce((a: number, b: number) => a + (b ?? 0), 0);
  const total = Math.floor((L.merit ?? 0) / 6) + (L.sorties ?? 0) * 3 + (L.directivesDone ?? 0) * 6 + Math.floor(bonusSum / 2) + ff(e);
  const spent = L.xpSpent ?? 0;
  return { total, spent, avail: Math.max(0, total - spent) };
}

/** スキルを解放する（系統内は下位から順にのみ解放可）。 */
function v25UnlockSkill(e: any, skillId: string): string {
  const L = e.life; v25Init(e);
  const sk = V25_SKILL_BY_ID[skillId];
  if (!sk) return "そのスキルは存在しない。";
  if (L.skills.includes(skillId)) return `「${sk.name}」は解放済みだ。`;
  const branch = V25_TREE.find((b) => b.id === sk.branch)!;
  if (sk.tier > 0 && !L.skills.includes(branch.skills[sk.tier - 1].id)) return `先に「${branch.skills[sk.tier - 1].name}」を解放する必要がある。`;
  const xp = v25Xp(e);
  if (xp.avail < sk.cost) return `経験点が足りない（必要${sk.cost}／所持${xp.avail}）。功績・出撃・司令達成で貯まる。`;
  L.skills.push(skillId); L.xpSpent += sk.cost;
  const msg = `スキル「${sk.name}」を解放した（${sk.desc}）。`;
  return wt(e, msg), msg;
}

// ---------------- 固有アイテム ----------------
const V25_ITEMS: V25Item[] = [
  { id: "tem_circuit", name: "テム・レイの回路", desc: "伝説の技術者が遺した回路基板。MS性能と研究に効く。", bonus: { research: 6, sortie: 3 }, price: 900, ownerId: "tem_ray", unique: true },
  { id: "char_mask", name: "シャアの仮面", desc: "赤い彗星の象徴。着用者の威圧と存在感を高める。", bonus: { social: 4, trust: 4 }, price: 800, ownerId: "char", unique: true },
  { id: "revil_watch", name: "レビルの懐中時計", desc: "連邦の名将が愛用した時計。信頼と交渉に効く。", bonus: { trust: 4, social: 2 }, price: 650, ownerId: "revil", unique: true },
  { id: "kycilia_ring", name: "キシリアの指輪", desc: "ザビ家の女傑の指輪。諜報と交渉に効く。", bonus: { intel: 5, social: 2 }, price: 700, ownerId: "kycilia", unique: true },
  { id: "red_notebook", name: "赤い手帳", desc: "工作員の暗号手帳。諜報補正。", bonus: { intel: 6 }, price: 420, unique: false },
  { id: "data_chip", name: "極秘データチップ", desc: "軍の極秘データ。諜報補正。売却もできる。", bonus: { intel: 8 }, price: 500, unique: false },
  { id: "ace_saber", name: "名のあるサーベル", desc: "名工の銘が入った私物のサーベル。出撃補正。", bonus: { sortie: 4 }, price: 480, unique: false },
  { id: "nt_device", name: "サイコミュ試作デバイス", desc: "試作の感応デバイス。出撃と研究に効く。", bonus: { sortie: 4, research: 3 }, price: 760, unique: false },
  { id: "lucky_charm", name: "戦友のお守り", desc: "戦友から託されたお守り。生存補正。", bonus: { survival: 6 }, price: 260, unique: false },
  { id: "medal_honor", name: "殊勲勲章", desc: "司令達成の褒章として授与される勲章。信頼補正。", bonus: { trust: 3 }, price: 300, unique: false },
];
const V25_ITEM_BY_ID: Record<string, V25Item> = Object.fromEntries(V25_ITEMS.map((i) => [i.id, i]));

/** アイテムを入手する（一点物は重複所持不可）。 */
function v25GainItem(e: any, itemId: string, how: string): string | null {
  const L = e.life; v25Init(e);
  const it = V25_ITEM_BY_ID[itemId];
  if (!it) return null;
  if (it.unique && L.items.includes(itemId)) return null;
  L.items.push(itemId);
  const msg = `アイテム「${it.name}」を入手した（${how}）。効果：${Object.entries(it.bonus).map(([k, v]) => `${k}+${v}`).join("／")}。`;
  wt(e, msg); eo(e, msg);
  return msg;
}

/** 購入可能なアイテム一覧（一点物は本来の所有者が存命なら市場に出ない）。 */
function v25ShopItems(e: any): (V25Item & { owned: boolean })[] {
  const L = e.life; v25Init(e);
  return V25_ITEMS.filter((it) => {
    if (it.ownerId && it.ownerId !== L.pilotId) {
      const owner = e.pilots[it.ownerId];
      if (owner?.alive) return false; // 所有者が存命の一点物は買えない（譲渡・鹵獲・形見でのみ動く）
    }
    return true;
  }).map((it) => ({ ...it, owned: L.items.includes(it.id) }));
}

function v25BuyItem(e: any, itemId: string): string {
  const L = e.life; v25Init(e);
  const it = V25_ITEM_BY_ID[itemId];
  if (!it) return "そのアイテムは存在しない。";
  if (L.items.includes(itemId)) return `「${it.name}」は既に持っている。`;
  if (it.ownerId && it.ownerId !== L.pilotId && e.pilots[it.ownerId]?.alive) return `「${it.name}」は${en(e, it.ownerId).name}の私物だ。本人が存命のうちは市場に出ない。`;
  if (!Qu(e, it.price)) return `所持金が足りない（${it.name}には${it.price}必要）。`;
  v25GainItem(e, itemId, "購入");
  return `「${it.name}」を購入した（-${it.price}）。`;
}

function v25SellItem(e: any, itemId: string): string {
  const L = e.life; v25Init(e);
  const it = V25_ITEM_BY_ID[itemId];
  const ix = L.items.indexOf(itemId);
  if (!it || ix < 0) return "そのアイテムは持っていない。";
  L.items.splice(ix, 1);
  const gain = Math.round(it.price * 0.5);
  B1(e, gain);
  const msg = `「${it.name}」を手放した（+${gain}）。`;
  return wt(e, msg), msg;
}

// ---------------- 補正の集約 ----------------
const V25_BONUS_LABEL: Record<V25BonusKey, string> = { sortie: "出撃", train: "訓練", social: "交流", trust: "信頼", intel: "諜報", escape: "脱出", research: "研究", survival: "生存" };

/** タグ＋解放スキル＋所持アイテム＋異名の補正合計を返す。判定側はこれだけを見る。 */
function v25SkillBonus(e: any, key: V25BonusKey): number {
  const L = e.life; if (!L) return 0;
  v25Init(e);
  let sum = 0;
  for (const t of v25TagsOf(e, L.pilotId)) sum += t.bonus[key] ?? 0;
  for (const sid of L.skills ?? []) sum += V25_SKILL_BY_ID[sid]?.bonus[key] ?? 0;
  for (const iid of L.items ?? []) sum += V25_ITEM_BY_ID[iid]?.bonus[key] ?? 0;
  if (key === "social" && L.alias) sum += L.aliasTier >= 2 ? 3 : 1; // 異名の威圧・知名度
  return sum;
}

/** 補正内訳（UI表示用）。 */
function v25BonusBreakdown(e: any, key: V25BonusKey): { label: string; value: number }[] {
  const L = e.life; v25Init(e);
  const out: { label: string; value: number }[] = [];
  for (const t of v25TagsOf(e, L.pilotId)) if (t.bonus[key]) out.push({ label: `特性「${t.label}」`, value: t.bonus[key]! });
  for (const sid of L.skills ?? []) { const s = V25_SKILL_BY_ID[sid]; if (s?.bonus[key]) out.push({ label: `スキル「${s.name}」`, value: s.bonus[key]! }); }
  for (const iid of L.items ?? []) { const it = V25_ITEM_BY_ID[iid]; if (it?.bonus[key]) out.push({ label: `アイテム「${it.name}」`, value: it.bonus[key]! }); }
  if (key === "social" && L.alias) out.push({ label: `異名「${L.alias}」`, value: L.aliasTier >= 2 ? 3 : 1 });
  return out;
}

// ---------------- 異名 ----------------
const V25_CANON_ALIAS: Record<string, string> = { amuro: "白い悪魔", char: "赤い彗星", ramba: "青い巨星", gato: "ソロモンの悪夢" };

/** 戦績から主人公の異名を生成・昇格させる（JUから毎月呼ばれる）。既存キャラの固有異名は流用しない。 */
function v25AliasMonthly(e: any): void {
  const L = e.life; if (!L || L.status === "dead" || L.status === "ended") return;
  v25Init(e);
  const kills = ff(e);
  let tier = 0; let alias: string | null = null;
  if (L.infamyRevealed) { tier = 2; alias = "影の処刑人"; }
  else if (kills >= 40) { tier = 2; alias = `${Y(Nn(e)).short}の亡霊`; }
  else if (kills >= 25) { tier = 1; alias = "戦場の修羅"; }
  else if (kills >= 12) { tier = 1; alias = (Or(e)[9] ?? 0) >= 70 ? "感応の狩人" : "駆け抜ける稲妻"; }
  if (alias && (L.alias !== alias)) {
    L.alias = alias; L.aliasTier = tier;
    const msg = `異名が付いた——「${alias}」。敵味方の噂話に、あなたの名が載り始めた。`;
    wt(e, msg); eo(e, msg);
  }
}

/** 表示用異名（主人公は生成異名、実在キャラは固有異名のみ）。 */
function v25DisplayAlias(e: any, pilotId: string): string | null {
  const L = e.life;
  if (L && pilotId === L.pilotId) { v25Init(e); return L.alias ?? null; }
  return V25_CANON_ALIAS[pilotId] ?? null;
}

// ---------------- 月次処理（JUから呼ばれる） ----------------
function v25Monthly(e: any, notes: string[]): void {
  const L = e.life; if (!L) return;
  v25Init(e);
  // 潜入準備の進行
  if (L.ops?.stage === "prep") {
    L.ops.monthsLeft -= 1;
    if (L.ops.monthsLeft <= 0) {
      L.ops.stage = "ready";
      const tname = en(e, L.ops.targetId).name;
      const msg = `潜入準備が整った。標的は${tname}——実行は特務パネルから。`;
      wt(e, msg); notes.push(msg);
    }
  }
  // 司令達成の褒章（勲章）
  const seen = L._v25DirSeen ?? 0;
  if ((L.directivesDone ?? 0) > seen) {
    L._v25DirSeen = L.directivesDone;
    if (!L.items.includes("medal_honor") && nt(e) < 0.35) v25GainItem(e, "medal_honor", "司令達成の褒章");
  }
  v25AliasMonthly(e);
}

// ---------------- 潜入・暗殺 ----------------
interface V25AssassInfo {
  targetId: string; name: string; factionId: string; role: string; guard: number;
  intelEff: number; chance: number; ok: boolean; reason: string;
  breakdown: { label: string; value: number }[];
}

/** 暗殺の前提：実効諜報（能力+補正）が70以上、かつ潜入工作員タグか諜報スキルi1解放。 */
function v25AssassPrereq(e: any): { intelEff: number; hasEntry: boolean } {
  const L = e.life; v25Init(e);
  const intelEff = (Or(e)[7] ?? 0) + v25SkillBonus(e, "intel");
  const tags = v25TagsOf(e, L.pilotId).map((t) => t.id);
  const hasEntry = tags.includes("infiltrator") || (L.skills ?? []).includes("i1");
  return { intelEff, hasEntry };
}

let v25CadreCache: Record<string, any[]> | null = null;
/** 暗殺対象候補（敵勢力の指導者・幹部）と成功率の事前計算。 */
function v25AssassTargets(e: any): V25AssassInfo[] {
  const L = e.life; v25Init(e);
  const myFid = Nn(e);
  const out: V25AssassInfo[] = [];
  const seen = new Set<string>();
  for (const fid of Object.keys(e.factions)) {
    if (fid === "neutral" || fid === myFid || !e.factions[fid]?.alive) continue;
    const cands: { id: string; role: string; guard: number }[] = [];
    const leader = Jr(e, fid);
    if (leader) cands.push({ id: leader.id, role: "指導者", guard: 30 });
    const cadres = (v25CadreCache ??= (() => { const m: Record<string, any[]> = {}; for (const p of at) { if (bA(p) >= 240) (m[p.faction] ??= []).push(p); } for (const k of Object.keys(m)) m[k].sort((a: any, b: any) => bA(b) - bA(a)); return m; })())[fid]?.filter((p: any) => { const s = e.pilots[p.id]; return s?.alive && s.status === "現役"; }).slice(0, 2) ?? [];
    for (const c of cadres) if (!cands.some((x) => x.id === c.id)) cands.push({ id: c.id, role: "幹部", guard: 15 });
    for (const c of cands) {
      if (seen.has(c.id)) continue; seen.add(c.id);
      const s = e.pilots[c.id];
      if (!s?.alive || s.status !== "現役") continue;
      out.push(v25AssassInfo(e, c.id, c.role, c.guard));
    }
  }
  return out;
}

function v25AssassInfo(e: any, targetId: string, role?: string, guard?: number): V25AssassInfo {
  const L = e.life; v25Init(e);
  const def = at.find((p: any) => p.id === targetId);
  const s = e.pilots[targetId];
  const fid = s?.faction ?? def?.faction ?? "neutral";
  let r = role; let g = guard;
  if (r === void 0 || g === void 0) {
    const leader = Jr(e, fid);
    const isLeader = leader?.id === targetId;
    r = isLeader ? "指導者" : "幹部"; g = isLeader ? 30 : 15;
  }
  const { intelEff, hasEntry } = v25AssassPrereq(e);
  const breakdown: { label: string; value: number }[] = [
    { label: "基礎成功率", value: 18 },
    { label: `実効諜報 ${Math.round(intelEff)}（70超で加点）`, value: Math.max(0, Math.round((intelEff - 70) * 0.8)) },
    { label: `標的の警護（${r}）`, value: -g },
  ];
  const chance = Math.max(3, Math.min(60, breakdown.reduce((a, b) => a + b.value, 0)));
  let ok = true; let reason = "";
  if (L.confinement || L.status === "missing") { ok = false; reason = "行方不明・捕虜・入院中は実行できない。"; }
  else if (L.status !== "active" && L.status !== "leader") { ok = false; reason = "現在の状態では実行できない。"; }
  else if (!hasEntry) { ok = false; reason = "潜入の心得がない（特性「潜入工作員」か、諜報スキル「潜入基礎」の解放が必要）。"; }
  else if (intelEff < 70) { ok = false; reason = `実効諜報が足りない（現在${Math.round(intelEff)}／必要70）。諜報能力・スキル・アイテムで底上げせよ。`; }
  else if (L.ops) { ok = false; reason = "既に進行中の特務作戦がある。"; }
  else if (!s?.alive) { ok = false; reason = "標的は既に死亡している。"; }
  return { targetId, name: def?.name ?? targetId, factionId: fid, role: r!, guard: g!, intelEff, chance, ok, reason, breakdown };
}

/** 潜入準備を開始する（費用と2か月の準備期間）。 */
function v25StartPrep(e: any, targetId: string): string {
  const L = e.life; v25Init(e);
  const gate = ua(e); if (gate) return gate;
  const info = v25AssassInfo(e, targetId);
  if (!info.ok) return `実行不可：${info.reason}`;
  const COST = 120;
  if (!Qu(e, COST)) return `潜入経路の確保には${COST}必要だ（所持金不足）。`;
  L.actionsLeft -= 1;
  L.ops = { targetId, stage: "prep", monthsLeft: 2, role: info.role, factionId: info.factionId };
  const msg = `${info.name}への潜入準備を開始した（-${COST}）。経路が整うまで2か月。成功率の見込みは約${info.chance}%。`;
  return wt(e, msg), msg;
}

/** 暗殺を実行する（準備完了後のみ）。成功は世界線イベントとして処理される。 */
function v25ExecuteAssass(e: any): string {
  const L = e.life; v25Init(e);
  const gate = ua(e); if (gate) return gate;
  const ops = L.ops;
  if (!ops || ops.stage !== "ready") return "まだ準備が整っていない。";
  const info = v25AssassInfo(e, ops.targetId, ops.role, ops.role === "指導者" ? 30 : 15);
  // 前提を満たさない実行は決して起きない（監査対象）
  const { intelEff, hasEntry } = v25AssassPrereq(e);
  if (!hasEntry || intelEff < 70) { L.ops = null; return "前提条件を失ったため作戦は中止された。"; }
  L.actionsLeft -= 1;
  const targetId = ops.targetId; const tDef = at.find((p: any) => p.id === targetId);
  const tName = tDef?.name ?? targetId; const tFid = info.factionId;
  L.ops = null;
  const roll = nt(e) * 100;
  if (roll < info.chance) {
    // 成功：標的の死亡を世界線へ接続
    const tp = e.pilots[targetId];
    if (tp) { tp.alive = false; tp.status = "戦死"; }
    e.deaths = (e.deaths ?? 0) + 1;
    Gt(e, targetId, "戦死", "暗殺", { cause: "何者かによる暗殺", place: cn(L.locationId) });
    if (e.factions[tFid]) { e.factions[tFid].support = U(e.factions[tFid].support - 12); e.factions[tFid].order = U(e.factions[tFid].order - 10); }
    mn(e, "暗殺", `${Y(tFid).name}の${info.role}、${tName}が暗殺された。犯人は不明。${Y(tFid).short}は後継と混乱の渦中にある。`);
    tc(e, 4); L.merit += 6;
    let loot = "";
    const sig = V25_ITEMS.find((i) => i.ownerId === targetId);
    if (sig && nt(e) < 0.5) loot = v25GainItem(e, sig.id, "暗殺の副産物として鹵獲") ?? "";
    // 正体判定
    if (nt(e) < 0.35 - v25SkillBonus(e, "intel") * 0.004) {
      L.infamyRevealed = true; L.alias = "影の処刑人"; L.aliasTier = 2;
      tc(e, -15);
      const msg = `${tName}の暗殺は成功した。だが痕跡が残った——あなたの正体は割れた。異名「影の処刑人」が裏社会に流れ、評価-15。${loot}`;
      wt(e, msg); eo(e, msg);
      if (nt(e) < 0.45) { Yu(e, "captive", `${tName}暗殺の容疑で拘束`); return msg + " そのまま拘束され、捕虜となった。"; }
      L.rank = Math.max(0, L.rank - 1);
      return msg + " 所属内でも疑いの目が向き、左遷された。";
    }
    const msg = `${tName}の暗殺に成功した。正体は割れていない。${Y(tFid).short}は混乱に陥った。功績+6。${loot}`;
    return wt(e, msg), eo(e, msg), msg;
  }
  // 失敗
  if (nt(e) < 0.5) {
    // 発覚
    if (nt(e) < 0.22) { yf(e, `${tName}暗殺の失敗で死亡`, cn(L.locationId)); return `${tName}の暗殺は失敗し、あなたはその場で命を落とした。`; }
    Yu(e, "captive", `${tName}暗殺未遂で拘束`);
    const msg = `${tName}の暗殺は未遂に終わり、正体が割れて拘束された。捕虜として、脱出の機を窺うしかない。`;
    return wt(e, msg), msg;
  }
  const msg = `${tName}への暗殺は未遂に終わった。だが正体は割れていない。痕跡だけが闇に残った。`;
  return wt(e, msg), eo(e, msg), msg;
}
