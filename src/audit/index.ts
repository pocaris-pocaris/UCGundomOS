// 監査層の境界モジュール。
//
// 矛盾監査（死者再登場・重複記録・時代ラベル・イベント年代外・数値破綻・
// イベント二重発火）と人生モードのソフトロック検査（プレイヤーの有効行動数が
// 0の月を検出）の実行コードは、現行では src/legacy/bundle.js 内の監査パネルが担う。
// ローカル版/スペース版の「監査モード」パネルから 100 / 1,000 / 10,000 回を選んで実行し、
// 結果は集計サマリJSON（{version, runs, monthsPerRun, secPerRun, counts, examples}）で書き出す。
//
// 等価性の担保: v22ビルドのJSペイロードは v21 と「バージョン定数1文字」以外同一であり、
// 監査ロジック・エンジン・乱数経路は無改変。したがって v21 の監査結果
// （10,000ラン違反0件 / 0.39秒/ラン、ユーザー実施）がそのまま v22 にも適用できる。
// データ側の静的検査は tools/validate_data.py が担う。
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
