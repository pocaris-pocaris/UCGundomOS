# 宇宙世紀 WorldOS シミュレータ — 開発リポジトリ

宇宙世紀の全作品・全勢力・全人物・全機体を収録した大戦略シミュレータ。
1ターン＝1か月、UC0079→UC0175まで連続進行。正史／IF分岐、勢力モード（ギレンの野望風）、
人生モード（太閤立志伝風）、AI観戦モードを搭載。

このリポジトリは **v22 から** の開発正本。v21 までは単体HTML（Bunビルドのminifyバンドル）で
配布されていたものを、TypeScript＋データJSON分割プロジェクトへ移行した（移行ステージ1）。

## 構成

```
src/
  types.ts        主要エンティティ（人物/機体/勢力/イベント/拠点/作品/技術/シナリオ/セーブ）の型
  data/index.ts   data/ のJSONを型付きで再公開するデータ層
  engine/         エンジン層の境界（データ参照は src/data 経由に統一）
  ui/             UI層の境界 + styles.css（v21から抽出した無改変CSS）
  audit/          監査層の境界（監査サマリの型と等価性方針）
  legacy/bundle.js  v21バンドル無改変の実行コア（エンジン/UI/監査の実装実体）
data/             ゲームデータのJSON分割（下記）
tools/
  validate_data.py  データ参照整合性チェック（Python）
scripts/
  build.mjs       単体HTMLビルド（styles.css + bundle.js を再合成）
  extract.mjs     v21 HTMLから bundle.js / styles.css を抽出
  extract-data.mjs  バンドルをNode vmで評価し data/ のJSONを生成
  eval-bundle.mjs   抽出用のバンドル評価器
  probe*.mjs      Headless Chrome による実画面プローブ
```

### データ分割（data/）

| ファイル | 内容 | 件数 |
|---|---|---|
| people/people-01..08.json | 人物 | 477 |
| ms/ms-01..06.json | 機体 | 304 |
| factions.json | 勢力 | 82 |
| events/events-*.json | イベント（年代別3分割） | 192 |
| bases.json | 拠点 | 50 |
| works-index.json | 作品索引 | 411 |
| works.json | 作品詳細 | 139 |
| techs.json | 技術 | 37 |
| scenarios.json | シナリオ | 10 |
| cutscenes.json | AI観戦カットシーン | 134 |
| rides.json | 人物の搭乗履歴（206人分） | — |
| ai-personas.json | 勢力AI性格（82勢力分） | — |
| worldline-tree.json | 世界線ツリー | 80 |
| era-factions.json | 時代別・勢力出現スケジュール | 68 |

## ビルド方法

```bash
npm install
npm run build        # dist/uc-worldos-v22-2026-12-14.html を生成
```

ビルドは `src/ui/styles.css` と `src/legacy/bundle.js` を単体HTMLへ再合成し、
バージョン定数（バンドル内の `Na` と `<title>`）だけを差し替える。
再現性チェック: `npm run build:check-v21` で生成したHTMLは v21 ローカル版と
**バイト単位で完全一致**する（分解・再合成が無損失であることの証明）。

## データの追加・変更手順

1. `data/` の該当JSONを編集する（IDは既存と重複させない）。
2. `npm run validate` で参照整合性を確認する（人物→勢力、イベント選択肢、
   カットシーン→イベント/人物、搭乗履歴→人物/機体、技術前提、等）。
3. `npm run typecheck` で型チェック。
4. 注意: 移行ステージ1では実行コア（legacy/bundle.js）は v21 のデータを内蔵したまま。
   JSON側の変更をゲームへ反映させるには、ステージ2（エンジンのTS化とデータ外部化）が要る。
   現時点でJSONは「正本データの管理・検証・将来の外部化」のためのものである。

## 監査の回し方

- ゲーム内: ローカル版/スペース版の右下「監査モード」パネルで 100 / 1,000 / 10,000 回を
  選んで実行。矛盾検出（死者再登場・重複記録・時代ラベル・イベント年代外・数値破綻・
  二重発火）と人生モードのソフトロック検査が走り、集計サマリJSONを書き出せる。
  高速モード実測 約0.4–0.8秒/ラン（240か月/ラン）。
- 静的検査: `npm run validate`（データ参照整合性）。
- 実績: v15 で 10,000ラン違反0件（ユーザー実施）。v22 はペイロードが v21 と
  バージョン定数以外同一のため、監査ロジックの等価性が保たれる。

## セーブ互換

セーブJSONの形式は `{app:"uc-worldos", version, exportedAt, label, state}`。
インポートは version を検査せず、`state.year`（数値）と `state.pilots` / `state.factions`
の存在だけを確認するため、v21⇔v22 で相互に読み込める。

## バージョン運用

- スペース版は当面 v21 のまま据え置く。**次回スペース更新時はこのリポジトリのソースから
  生成したビルドを使う**こと（スペース版とローカル版は同一ソース・同一バージョンで同時生成が原則）。
- ローカル版 v22 は本リポジトリのビルド成果物。

## 移行ステージ

- ステージ1（v22, 完了）: プロジェクト化、データJSON分割・型付け・検証、
  ビルド再合成（v21バイト再現を証明）、実画面プローブでの等価性確認。
- ステージ2（今後）: エンジン/UI/監査を legacy バンドルからTSへ段階的に手書き化し、
  データをJSON外部参照へ切り替える。差し替えのたびに監査とプローブで等価性を確認する。
