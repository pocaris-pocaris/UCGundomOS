// UI層の境界モジュール。
//
// 画面・3Dマップ（Three.js）・カットシーン・アニメーションの実行コードは
// 移行ステージ1では src/legacy/bundle.js 内にあり、スタイルは src/ui/styles.css
// （v21から機械抽出した無改変CSS）に分離済み。
// ビルド（scripts/build.mjs）は styles.css と bundle.js を単体HTMLへ再合成する。
// UIのTS手書き化はステージ2でコンポーネント単位に進める。
export const STYLES_PATH = "src/ui/styles.css";
