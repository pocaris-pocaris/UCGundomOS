// エンジン層（UI非依存）の境界モジュール。
//
// 移行ステージ2（v23）で完了した状態:
//   シミュレーションエンジンの実行コードは src/engine/ 配下のTSモジュール群が正。
//     core.ts     ゲーム生成・月次進行・戦闘基盤・リソース/外交/研究
//     factions.ts 領地所有・勢力スナップショット・順位
//     battle.ts   MS生産キュー
//     pilots.ts   パイロット行列・人物年表
//     events.ts   イベント解決・選択肢・分岐
//     works.ts    作品接近度・年代記タイトル
//     life.ts     人生モード（行動・司令・昇進・結婚・後継）
//     life/ai.ts  人生モードAI（v24: AI代行・AI参謀・上司/同僚NPCのAI強化／v25: 完全委任）
//     life/skills.ts 人生モード拡張（v25: キーワード能力・スキルツリー・異名・固有アイテム・潜入/暗殺）
//     audit.ts    監査ドライバ（矛盾監査・ソフトロック検査・AI代行検査）
//   各モジュールはバンドルから文単位で機械切り出ししたコードに、型注釈と
//   推論補正キャストだけを scripts/signature-patches.json 経由で加えたもの。
//   再切り出しは `npm run carve`（パッチは再適用される）。
//   型チェック: `npm run typecheck:engine`（tsconfig.engine.json、緩和設定）
//   データは data/ のJSONが正で、ビルド時に __UC_DATA__ として注入される
//   （scripts/build2.mjs）。ゲーム本体はバンドル内蔵データを持たない。
//   等価性は scripts/equivalence.mjs で機械検証する（全月状態ハッシュ比較）。
export { PEOPLE, MOBILE_SUITS, FACTIONS, BASES, EVENTS, TECHS, SCENARIOS, RIDES } from "../data";
export type { Person, MobileSuit, Faction, Base, GameEvent, Tech, Scenario, SaveState, SaveFile } from "../types";

/** バンドル内のバージョン定数に対応（ビルド時に scripts/build2.mjs が差し替える）。 */
export const APP_VERSION = "v25";
export const BUILD_DATE = "2026-12-14";
