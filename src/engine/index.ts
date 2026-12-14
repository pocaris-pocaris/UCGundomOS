// エンジン層（UI非依存）の境界モジュール。
//
// 移行ステージ1（v22）の状態:
//   シミュレーションエンジンの実行コードは当面 src/legacy/bundle.js
//   （v21単体HTMLから機械抽出した無改変バンドル）内にあり、本モジュールは
//   エンジンが扱うデータと契約（型）を型付きで公開する境界として機能する。
//   データ参照は必ず src/data と src/types を経由すること。
//   エンジン本体のTS手書き化はステージ2で行う（挙動等価の監査を通過してから差し替える）。
export { PEOPLE, MOBILE_SUITS, FACTIONS, BASES, EVENTS, TECHS, SCENARIOS, RIDES } from "../data";
export type { Person, MobileSuit, Faction, Base, GameEvent, Tech, Scenario, SaveState, SaveFile } from "../types";

/** バンドル内のバージョン定数に対応（ビルド時に scripts/build.mjs が差し替える）。 */
export const APP_VERSION = "v22";
export const BUILD_DATE = "2026-12-14";
