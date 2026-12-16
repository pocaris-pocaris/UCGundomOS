// 宇宙世紀WorldOS 主要エンティティ型定義。
// data/ 配下のJSON（v21バンドルから機械抽出）とセーブ形式の契約を型で表す。

/** 人物（パイロット/指揮官）。stats は [指揮,射撃,格闘,反応,耐久,魅力,政治,諜報,技術,NT] の10要素。 */
export interface PersonAlias {
  name: string;
  from?: number;    // 名義の有効開始年（省略時は名前解決専用で時代表示には使わない）
  to?: number;      // 名義の有効終了年
  faction?: string; // その時代の所属（Ql初期所属とW4の時代所属ドリフトに使う）
  role?: string;
  suit?: string;
}

export interface Person {
  id: string;
  name: string;
  faction: string; // Faction.id
  from: number;    // 登場年 (UCの下2桁ではなく絶対年: 79 = UC0079)
  to: number;      // 退場/死亡年
  role: string;
  aliases?: PersonAlias[]; // v40: 名義（時代で切り替わる表示名・所属）。旧ID統合の受け皿
  suit: string;    // 代表搭乗機の表示名チェーン（例 "ガンダム→νガンダム"）
  stats: [number, number, number, number, number, number, number, number, number, number];
  loyalty: number;
  ambition: number;
  note: string;
  branch?: string;  // 別枝（別設定）専用人物の枝名
  gqOnly?: boolean; // ジークアクス世界専用人物
  gqTo?: number;    // ジークアクス世界での退場年（to の差し替え）
}

/** モビルスーツ等の機体。 */
export interface MobileSuit {
  id: string;
  name: string;
  faction: string; // Faction.id または "neutral"
  year: number;
  cost: number;
  months: number;  // 生産期間（月）
  armor: number;
  mobility: number;
  firepower: number;
  range: number;
  sensor: number;
  space: number;
  ground: number;
  water: number;
  transform: boolean;
  psycommu: number;
  special: string;
  upkeep: number;
  reliability: number;
  massProd: number; // 量産適性（0-100）
  techReq: string; // Tech.id
  gq?: boolean;           // ジークアクス世界専用機
}

export interface FactionBaseStats {
  funds: number; resources: number; support: number; order: number;
  tech: number; nt: number; intel: number; corruption: number;
}

export interface Faction {
  id: string;
  name: string;
  short: string;
  color: string;
  ideology: string;
  leader: string;
  desc: string;
  base: FactionBaseStats;
}

/** 拠点（コロニー/要塞/都市など）。 */
export interface Base {
  id: string;
  name: string;
  x: number; y: number; z?: number;
  zone: string;
  region?: string;
  pop: number; ind: number; res: number; food: number; energy: number;
  gravity: string; fort: number;
  desc: string;
}

export interface EventChoice {
  id: string;
  label: string;
  desc: string;
}

export interface GameEvent {
  id: string;
  title: string;
  year: number;
  month: number;
  prio?: number;
  work: string;
  worldline?: string;
  branch?: boolean; // 分岐イベントか
  desc: string;
  choices: EventChoice[];
}

/** 作品索引（411項目）の1件。 */
export interface WorkIndexEntry {
  id: string;
  title: string;
  category: string;
  era: string;
  uc: number;
  worldline: string;
  depth: string; // シナリオ / 人物・機体組み込み / 年表のみ / 未組み込み
  core: string;  // 中核作品名（"" = なし）
  note: string;
}

/** 作品詳細（組み込み済み作品の分岐情報）。 */
export interface WorkDetail {
  title: string;
  year: string;
  uc: number;
  medium: string;
  factions: string;
  chars: string;
  ms: string;
  condition: string;
  note: string;
  branch: boolean;
}

export interface Tech {
  id: string; name: string; year: number; cost: number;
  prereq: string; // Tech.id（"" = 前提なし）
  field: string; desc: string;
}

export interface Scenario {
  id: string; name: string; year: number; month: number;
  desc: string; factions: string[]; owners: Record<string, string>;
  worldline: string; endYear: number; canonWork: string;
}

/** AI観戦カットシーン定義。ev は対象イベントの埋め込みコピー。 */
export interface Cutscene {
  ev: GameEvent;
  pilots: string[]; // Person.id[]
  focus: string;
  dialogue: unknown[];
  effects: unknown;
  decider: string;
}

/** 人物の搭乗履歴1件。 */
export interface RideEntry {
  name: string; year: number; month: number;
  msId?: string; // MobileSuit.id（機体未特定の記録では欠落する）
  factions: string[];
  worldline?: string;
  flag?: string;
}

/** セーブJSONの外形（エクスポート形式）。インポートは version を検査しない
 *  （state.year が数値で state.pilots / state.factions を持てば受理する）ため、
 *  v21⇔v22 で相互に読み込める。 */
export interface SaveFile {
  app: "uc-worldos";
  version: string;
  exportedAt: string;
  label: string;
  state: SaveState;
}

/** ゲーム状態内の人物状態（Ql が生成し Ka が遅延初期化する）。 */
export interface PilotState {
  alive: boolean;
  faction: string; // Faction.id または "neutral"
  fatigue: number;
  loyalty: number;
  status: string; // 現役 / 未登場 / 故人／引退 / ジークアクス世界のみ / 別枝のみ 等
  [key: string]: any;
}

/** ゲーム状態内の勢力状態。 */
export interface FactionState {
  funds: number; resources: number; support: number; order: number;
  techBasic: number; techMs: number; techMa: number;
  nt: number; psy: number; research: number; intel: number;
  propaganda: number; diplomacy: number; corruption: number;
  condemnation: number; env: number; ai: number; supply: number; tax: number;
  alive: boolean;
  researched: string[]; // Tech.id[]
  produced: Record<string, number>; // MobileSuit.id -> 機数
  [key: string]: any;
}

/** ゲーム状態内の拠点状態。 */
export interface TerritoryState {
  owner: string; // Faction.id または "neutral"
  garrison: number; dev: number; order: number; support: number;
  damage: number; minovsky: number; fortBonus: number;
  [key: string]: any;
}

export interface SaveState {
  year: number;
  month: number;
  turn: number;
  scenarioId: string;
  player: string;
  pilots: Record<string, PilotState>;
  factions: Record<string, FactionState>;
  territories?: Record<string, TerritoryState>;
  pilotRides?: Record<string, any>; // 人物ID -> {current, history}
  pilotTimeline?: Record<string, any[]>; // 人物ID -> 人物年表エントリ
  factionLeaders?: Record<string, string>; // 勢力ID -> 指導者の人物名
  chronicle?: any[];
  log?: any[];
  flags: Record<string, any>; // 分岐フラグ（stealProb, bondMachuNyaan 等）
  firedEvents: string[]; // 発火済みイベントID
  pendingEvent: string | null;
  queue?: any[];
  aiQueues: Record<string, any[]>; // 勢力ID -> AI生産キュー
  life?: any; // 人生モード状態（人生モード開始後に生成）
  [key: string]: any;
}
