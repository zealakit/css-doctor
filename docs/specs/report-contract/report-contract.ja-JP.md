# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

CLI の解析実行と GUI ビューア間の共有コントラクト。第 2 のスキーマを新設するのではなく、既存の CLI JSON エンベロープの再利用を優先します。

## 1. Architecture (audited + implemented)

### Pipeline

```
Adapters (Vite/Next/…)  →  pageUsage / CSS assets  →  Core via binding
CLI `check` / other     →  Core via binding         →  JSON/terminal stdout
                                                  →  optional --save / --out
CLI `gui`               →  runCheck once            →  check-gui-startup.json
                        →  startGuiServer(reportPath)
GUI                     →  GET /api/report (session) →  normalize → GuiReport
```

| Layer | Role |
| --- | --- |
| Adapters | ビルド時の最適化・分割；GUI/CLI レポートファイルは**書き込まない** |
| Core | CSS 解析・ヘルス・最適化・リグレッションの唯一のエンジン |
| Binding | Core の結果を NAPI 経由で公開 |
| CLI | 実行のオーケストレーション（`gui` 自動チェックを含む）；任意の原子永続化 |
| GUI | CLI が事前読み込みしたレポートの読み取り専用ビューア；再解析は行わない |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | はい | リグレッションゲート用にコミット |
| CLI config | `.css-doctor/config.json` | ユーザー / ツール | N/A | 任意でコミット |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | 成功時の CLI `--save` | はい | 無視 (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui`（毎回実行） | はい | 無視 |
| Explicit run envelope | `--out` / optimize `--report` で指定したパス | CLI | はい | パスに依存 |
| GuiReport session | インメモリ HTTP セッション | GUI サーバーのプリロード | N/A | N/A |

`.css-doctor/` ディレクトリ全体を `.gitignore` に**入れないでください**：ベースラインと設定は意図されたプロジェクト入力です。生成された `reports/`（および一時ファイル・バックアップファイル）のみを `.gitignore` の対象にします。

## 2. Shared contract (reuse)

**GUI の正規ソース：** 以下を含む CLI JSON エンベロープ：

- `schemaVersion`（数値；現在は `1`）
- `command`（`check` | `health` | `optimize` | `split` | `diff`）
- それらのエンベロープ上にすでに存在する Core 由来のペイロード

**プレゼンテーション射影：** `packages/css-doctor-gui/shared/` の `normalizeUnknownReport` を介した `GuiReport`（`GUI_REPORT_SCHEMA_VERSION = 1`）。これは射影であり、第 2 の解析スキーマではありません。

コマンドの形状は異なります（単一のメガレポートではありません）：

- `check` — ファイル + `analyzeCss` 結果 + 任意の集約 `health`
- `health` — ヘルスエンベロープ（+ 任意の fail-under）
- `optimize` / `split` — ファイルごとの最適化レポート + チャンク
- `diff` — ベースラインに対するリグレッションペイロード
- `baseline` / `fix` — 現在のところ GUI normalize では読み込まれません

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| このコマンドに含まれないセクション | `GuiReport` フィールドが `null` |
| 存在するが空のリスト | Core/CLI からの `[]` / 空オブジェクト |
| 未サポートの CLI スキーマ | 読み込みエラー `incompatible_schema` / `unsupported_format` |
| 不完全 / 読み取り不能なファイル | 読み込みエラー；前のセッションを保持 |

### Compatibility policy

- GUI は CLI の `schemaVersion === 1` のみを受け入れます。
- 未知の将来バージョンはフェイルクローズします（暗黙的なマイグレーションは行いません）。
- 任意セクションが欠けている古いエンベロープは、該当セクションを `null` として閲覧できます。
- CLI の `schemaVersion` と GUI プレゼンテーションの `schemaVersion` は別々の名前空間です（現在どちらも `1`）。

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. エンベロープ JSON をシリアライズする。
2. 同じファイルシステム上に一時ファイルを書き込む。
3. 所定の位置にリネームする。
4. `--out` は成功**または**失敗のエンベロープを書き込む。
5. `--save` は `success === true` の**場合のみ** `<command>-latest.json` を更新する（失敗した実行では直近の正常な最新結果を上書きしない）。

`--json` が指定されない限り stdout の動作は変わりません。永続化はオプトインです。

## 4. GUI startup & read

- `css-doctor gui` は他のプロジェクト認識型 CLI コマンドと同様に CSS パターンを解決し（CLI 引数 → `.css-doctor/config.json` の `patterns` → ベースラインの `config.patterns`）、実際のスタイルシートに一致する場合のみ `resolveCssFiles` でドキュメント化された候補を探索します。
- CLI は `runCheck` を 1 回実行し、`check-gui-startup.json` を書き込み、成功時のみ `check-latest.json` を更新してから、そのパスで GUI を起動します。
- GUI は事前読み込みされたセッション専用に `GET /api/report` を公開します。
- 手動の読み込み・アップロード・生成・探索ルートはビューア API には含まれません。
- ブラウザの再読み込みはセッションを再取得するだけで、`check` を再実行しません。

## 5. CLI ↔ GUI package integration (Phase 8)

- 実行ファイル：`@zealakit/css-doctor-cli` の `css-doctor`。
- オプションパッケージ：`@zealakit/css-doctor-gui`（CLI のオプショナル peerDependency）。
- `css-doctor gui` は**プロジェクト**の `node_modules`（次に親ディレクトリ / CLI の配置場所）から `@zealakit/css-doctor-gui/server` を解決します。ハードコードされたモノレポパスはありません。
- パッケージが見つからない場合 → インストールヒントを表示（`pnpm add -D @zealakit/css-doctor-gui`、パッケージマネージャに合わせて調整）。
- GUI は `gui` コマンドが実行されたときのみ読み込まれます。

## 6. Selector analysis contract (Phase 4)

`check` エンベロープ配下に `selectorAnalysis` としてネストされます（CLI の `schemaVersion` とは独立）：

| Field | Notes |
| --- | --- |
| `schemaVersion` | 現在は `1`（`SELECTOR_ANALYSIS_SCHEMA_VERSION`） |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Core の一致行からの集約カウント（下記参照） |
| `selectors[]` | セレクタごとの定義 + 使用記録（独立） |
| `symbols` | GUI カラム用の任意の class/id/tag/attribute バッグ |
| `scannedFiles` / `elementsScanned` / `notes` | スキャンコンテキスト |

### Metric counting rules

- **totalSelectors** — 重複を除いたセレクタ文字列数。
- **totalDefinitions** — 定義の出現回数の合計（使用回数ではない）。
- **confirmedUsages** / **confirmedMatchedElements** — `confidence === "confirmed"` のみ；partial/unresolved/unused は 0 を寄与。
- **distinctUsageFiles** — `usageByFile` からの一意のパス；ファイル別パスが利用できない場合は `null`。
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — `status` ごとのセレクタ数。
- 定義は使用回数としてカウントされません。部分一致は確定済み使用としてカウントされません。1 つのソース出現箇所が重複する抽出器によって二重カウントされることはありません。

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| `selectorAnalysis` v1 あり | `GuiCssAnalysis.selectorAnalysis` に正規化 |
| `classUsage.byClass` のみあり | `completeness: "legacy-class-only"`；`selectors[]` は空 |
| 両方とも欠落 | `selectorAnalysis: null` |
| 将来の `selectorAnalysis.schemaVersion` | フェイルクローズ：`completeness: "absent"`、対処可能な注記、捏造行なし |

正規の TypeScript ヘルパーは `@zealakit/css-doctor-shared`（`buildSelectorAnalysisReport`、`parseSelectorAnalysis`）にあります。マッチングの信頼できる情報源は引き続き Rust Core であり、CLI/GUI で再マッチングしてはなりません。

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt は引き続きページカバレッジ分割のために **class token** の `pageUsage` を `optimizeCss` / `splitCssByPages` に渡します。この経路は意図的にクラスベースであり、CLI/GUI のセレクタレポートは**書き込みません**。Phase 4 ではアダプタ固有のセレクタマッチングは追加されていません。

## 7. GUI Selector Explorer (Phase 5)

GUI ダッシュボードは `selectorAnalysis` を Selector Explorer に射影します：

- 概要メトリクスは正規の `metrics` から取得（React での再計算なし）。
- 1 つの統合テーブル：Selector、Type、Status、Usages、Files、Created In、Used In。
- partial/unresolved の注記と制限事項を確認できる展開可能な行詳細。
- クライアント側の検索 / カテゴリ / ステータスフィルタおよびソート可能なカラム。
- `classUsage` のみのレガシーレポートも `completeness: "legacy-class-only"` と明示的な限定カバレッジバナー付きで引き続き閲覧可能。
- 更新はセッションレポートを再取得するだけで、解析を再実行しません。

## 8. Validation notes (Phase 6)

- 集約 `selectorAnalysis.metrics` はセレクタごとの行と整合している必要があります（確定済み使用は `confidence === "confirmed"` の場合のみ）。
- Core は確定一致に対して `usageByFile` パスを出力し、集約 `distinctUsageFiles` はそれらのパスから導出されます（パスがない場合のみ `null`）。
- アダプタは `selectorAnalysis` の出力を必須としませんが、GUI 起動時は出力します。

カバレッジマトリックス：[`selector-analysis.ja-JP.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md)。

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- 新しい GUI ページ / エディタ / 自動修正の実行
- アダプタの GUI オプション（`gui.enabled`、hooks など）
- CLI JSON を新しいメガスキーマで置き換えること
- Web 版に Tauri を必須とすること
- データベースやバックグラウンドレポートサービス
- GUI を CLI の必須依存関係にすること
- このフェーズでページカバレッジ分割をクラストークンから移行すること
