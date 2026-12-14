// 監査層の境界モジュール。
//
// 矛盾監査（死者再登場・重複記録・時代ラベル・イベント年代外・数値破綻・
// イベント二重発火）と人生モードのソフトロック検査（プレイヤーの有効行動数が
// 0の月を検出）のエンジン側実行コードは、移行ステージ2（v23）で
// src/engine/audit.ts が正になった。監査パネル（UI）は引き続きバンドル由来で、
// ローカル版/スペース版の「監査モード」パネルから 100 / 1,000 / 10,000 回を選んで実行し、
// 結果は集計サマリJSON（{version, runs, monthsPerRun, secPerRun, counts, examples}）で書き出す。
//
// 等価性の担保（v23）: scripts/equivalence.mjs による機械検証で、
//   - データグローバル全17種の正規化ハッシュが v22 と完全一致
//   - シード79(canon)/42(manual)/7(gq)/123(canon) × 240か月のシミュレーションで
//     全月の状態ハッシュ列が v22 と完全一致、違反カウント 0/0
//   - v23 のアプリ内監査100ラン: 違反0件、ソフトロック検査 6ラン/1,440か月で違反0件
// を確認済み。データ側の静的検査は tools/validate_data.py が担う。
export interface AuditSummary {
  version: string;
  buildDate: string;
  fast: boolean;
  requestedRuns: number;
  runs: number;
  monthsPerRun: number;
  elapsedMs: number;
  secPerRun: number;
  stopped: boolean;
  counts: Record<string, number>;
  examples: unknown[];
  text: string;
}
