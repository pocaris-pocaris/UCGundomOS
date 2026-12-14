// 宇宙世紀WorldOS 主要エンティティ型定義。
// data/ 配下のJSON（v21バンドルから機械抽出）とセーブ形式の契約を型で表す。

/** 人物（パイロット/指揮官）。stats は [指揮,射撃,格闘,反応,耐久,魅力,政治,諜報,技術,NT] の10要素。 */
export interface Person {
  id: string;
  name: string;
  faction: string; // Faction.id
  from: number;    // 登場年 (UCの下2桁ではなく絶対年: 79 = UC0079)
  to: number;      // 退場/死亡年
  role: string;
  suit: string;    // 代表搭乗機の表示名チェーン（例 "ガンダム→νガンダム"）
  stats: [number, number, number, number, number, number, number, number, number, number];
  loyalty: number;
  ambition: number;
  note: string;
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
  gravity: number; fort: number;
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
  branch?: string;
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

export interface SaveState {
  year: number;
  month: number;
  turn: number;
  scenarioId: string;
  player: string;
  pilots: Record<string, unknown>;
  factions: Record<string, unknown>;
  life?: Record<string, unknown> | null;
  [key: string]: unknown;
}
