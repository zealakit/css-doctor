# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ネイティブ `css-doctor` エンジンを使用した CSS ファイル向けコマンドライン診断ツールです。

> **Note**
> `@zealakit/css-doctor-cli` は、ターミナル診断、Health Score、ベースライン／リグレッションゲート、最適化プレビュー用の `css-doctor` 実行ファイルを提供します。本番バンドル向けのビルド時 CSS チャンク出力はフレームワークアダプタ（`@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-nuxt`、`@zealakit/css-doctor-remix`、`@zealakit/css-doctor-rsbuild`）が担当します。

## What it does

`css-doctor check` は 1 つ以上の CSS ファイルを読み込み、ネイティブの LightningCSS エンジンで解析してターミナルレポート（または CI 向け JSON）を出力します。

これは**診断**ツールです。ファイルの書き換え、CSS の最小化、ページ単位のスタイルシート分割は**行いません**。ビルド時の最適化には Vite / Next / Nuxt / Rsbuild / Remix アダプタを使用してください。

CLI は以下を報告します:

| Kind | Meaning |
| --- | --- |
| `syntax` | LightningCSS からのパーサー／構文警告 |
| `empty-rule` | 宣言もネストされたルールも持たないルール（デッドコード候補） |
| `duplicate-selector` | 同じセレクタ文字列が複数のルールに出現 |
| `threshold` | ファイル内のセレクタ数が `--threshold` を超過 |

## Requirements

- Node.js **≥ 18**
- 対応する `@zealakit/css-doctor-binding` ネイティブバイナリ（macOS / Linux / Windows x64 ターゲット向けにパッケージと一緒にダウンロードされます）

## Installation

### One-off run (no install)

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Project dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
yarn add -D @zealakit/css-doctor-cli
```

インストール後、`css-doctor` バイナリは次のように利用できます:

```bash
pnpm exec css-doctor --help
# npm
npx css-doctor --help
```

### package.json script

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

```bash
pnpm css:check
```

## Quick start

```bash
# Help / version
css-doctor --help
css-doctor --version
css-doctor check --help
css-doctor health --help

# Single file
css-doctor check src/styles/app.css

# Multiple files
css-doctor check src/a.css src/b.css

# Glob — quote the pattern so the shell does not expand it first
css-doctor check "src/**/*.css"

# Mix paths and globs
css-doctor check styles/global.css "components/**/*.css"

# CSS Health Score (polished report)
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression

# Optimization intelligence
css-doctor optimize "src/**/*.css" --dry-run --explain --json
css-doctor split "src/**/*.css" --dry-run
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule

# Local report viewer (optional package)
pnpm add -D @zealakit/css-doctor-gui
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --desktop
```

## Command: `gui`

任意の **css-doctor-gui** レポートビューアを開きます。CLI はこのコマンドでは CSS を解析せず、生成済みのレポートを読み込みます（または UI 上で開けるようにします）。

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` は `@zealakit/css-doctor-cli` の**任意**の peer 依存関係です。既存コマンド（`check`、`health` など）はこれなしでも動作します。

### Usage

```bash
css-doctor gui
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop
```

| Option | Behavior |
| --- | --- |
| `-p, --port <number>` | リッスンポートを指定（デフォルト `4193`、フォールバックあり） |
| `--host <host>` | バインドホスト（デフォルト `127.0.0.1`） |
| `--no-open` | ブラウザを開かない |
| `--strict-port` | 指定ポートが使用中なら失敗させる |
| `-r, --report <path>` | CLI JSON レポートを事前読み込み（Web モード） |
| `--desktop` | 任意の Desktop アプリを起動（Web へのフォールバックなし） |

**Web** がデフォルトのランタイムであり、Tauri や Rust は不要です。**Desktop** には事前のデスクトップビルド（または `CSS_DOCTOR_GUI_DESKTOP`）が必要です。

ビューア用に解析結果を保存するには CLI の `--save` / `--out` を使用してください（[`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) を参照）。

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | 1 つ以上の CSS ファイルパスまたは glob パターン。**必須。** |
| `-j, --json` | 構造化された `CheckReport` JSON ドキュメントを stdout に出力 |
| `--threshold <n>` | ファイルのセレクタ数が `<n>` を超えた場合に警告（`n` は 0 以上の整数） |
| `--fail-under <n>` | 全体の Health Score が `<n>`（0–100）未満の場合に終了コード `1` で終了 |
| `-v, --version` | CLI バージョンを表示（グローバルフラグ） |
| `-h, --help` | ヘルプを表示 |

### Glob tips

- glob はクォートで囲んでください: `"src/**/*.css"`。クォートなしの `*` は `css-doctor` に渡る前にシェルによって展開される場合があります。
- `node_modules` と `.git` は自動的に除外されます。
- glob 文字を含むリテラルパス（例: `src/[slug].css`）も、実在するファイルパスとして渡せばそのまま動作します。

### Class helpers and unknown evidence

ソーススキャンは `clsx`、`cn`、`cx`、`classnames`、`classNames`、`twMerge`、`twJoin`、`cva`、`tv` の呼び出しを解決します。独自の名前を使うには `.css-doctor/config.json` で `classHelpers` を設定します:

```json
{ "classHelpers": ["cn", "tw"] }
```

文字列リテラル、静的テンプレート部分、配列は確定使用として扱われます。オブジェクトキー（`{ "is-active": on }`）は使用可能性ありとしてカウントされます。識別子、関数呼び出し、補間された名前は解決できないためファイルごとに *unknown evidence*（`classUsage.unknownEvidenceByFile`）として報告されます。動的な CSS Modules アクセス（`styles[x]`）も同様に報告されます。

### Runtime coverage (`coverage import`)

ブラウザの CSS カバレッジを実行時エビデンスとして取り込みます:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

対応入力: Chrome DevTools Coverage エクスポート、Puppeteer/Playwright の `page.coverage.stopCSSCoverage()` 出力（スタイルシートの `text` が必須）、Playwright ヘルパー自身のファイル、および `styleSheets` を含む CDP rule usage。`routes.json` は URL パターンをアプリルートにマップします（`*`、`:id`、`[id]` は 1 セグメントに一致、`**` は残りに一致）: `{ "/blog/*": "/blog/[id]" }`。

結果はルート + build id ごとに `.css-doctor/coverage.json` へマージされます。取り込まれた実行のいずれかで使用されたセレクタは *used*、カバーされたすべての実行で見逃された場合のみ *never used* と判定されます。別 build id のエントリやスタイルシートが変更されたエントリは古い警告として報告され、黙って適用されることはありません。範囲はビルド済み CSS テキスト内でルールを検索して対応付けます（ソースマップ不要）。

`.css-doctor/config.json` で有効化します（`"coverage": true` またはカスタムパス）。`css-doctor gui` は Core の判定ルールを通じて実行時エビデンスと静的マッチングを統合します。実行時ヒットがあるとセレクタは `used`（高信頼度）になり、カバーされたどのルートにも一致しなかったセレクタは `unused`（中ではなく高信頼度）になり、各セレクタ行に `sources`（`static`、`runtime`）が表示されます。`check`、`health`、`optimize` はまだカバレッジを使用しません。

Playwright テストからカバレッジを記録する:

```ts
import { collectCssCoverage } from "@zealakit/css-doctor-cli/playwright";

await collectCssCoverage(page, async () => {
  await page.goto("http://localhost:3000/blog/42");
});
```

### Example terminal output

```text
css-doctor v1.0.0 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
    …

 WARNING  src/legacy.css · 48.1 KB
  selectors 612 · rules 540 · declarations 1 204
  Diagnostics
    • empty-rule — Rule ".unused" has no declarations…
    • duplicate-selector — Selector ".btn" is defined in multiple rules…
────────────────────────────────────────────────────────────────
 files 2 · analyzed 2 · issues 2 · …
```

ステータスバッジ:

| Status | When |
| --- | --- |
| `SUCCESS` | ファイル解析完了；問題なし |
| `WARNING` | ファイル解析完了；syntax / empty-rule / duplicate / threshold の問題あり |
| `ERROR` | ファイルの読み込みまたは解析に失敗、あるいはセットアップ失敗 |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` は次の項目を含む安定した `CheckReport`（`schemaVersion: 1`）を出力します:

- `success` — セットアップが成功し、一致したすべてのファイルが解析された場合のみ `true`
- `errors` — 致命的なセットアップエラーメッセージ（パターンなし、一致なし、binding 読み込み失敗など）
- `files[]` — ファイルごとのパス、サイズ、計測時間、`issues`、および `ok` 時のネイティブ `result`
- `summary` — 集計カウンタ（ファイル数、セレクタ数、警告数、計測時間など）

レポートをパイプまたは保存する:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | セットアップ成功かつ一致した全ファイルの読み込み・解析が完了（警告は許容） |
| `1` | 致命的セットアップエラー、一致なし、ネイティブバインディング読み込み不可、ファイル読み込み／解析失敗、または `--fail-under` 未達 |

`--fail-under` を併用しない限り、警告やヒントでプロセスが失敗することは**ありません**。警告に対して CI ゲートを設ける場合は `--json` を使用し、`summary.issues` / `files[].issues` を検査してください。

`check --json` には集計された `health` フィールド（CSS Health Score）も含まれます。

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

5 つの軸で決定論的な **CSS Health Score**（0–100）を評価します:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | 高い詳細度、深いコンビネータ／ネスト、長いチェーン |
| Duplicate Rules | 20% | 重複セレクタ／ルール内の重複宣言 |
| CSS Size Efficiency | 20% | 大規模シート、重いルール、セレクタ数の圧迫 |
| Dead CSS | 25% | 空ルール、回復可能な構文ドロップ |
| Variable Consistency | 15% | 重複／`var()` 使用漏れ、命名混在（ヒューリスティック） |

グレード: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59。

| Option | Description |
| --- | --- |
| `-j, --json` | 安定したヘルス JSON（`schemaVersion: 1`） |
| `--threshold <n>` | ネイティブの `manySelectors` サイズ圧迫しきい値に対応 |
| `--fail-under <n>` | 総合スコアが `< n` の場合に終了コード `1` で終了（CI ゲート） |

スコアは見た目の正しさを保証するものでは**ありません**。静的根拠が不完全な場合、未使用変数やファイル横断/`var()` の検出結果は `heuristic` としてマークされます。ページ使用状況に基づくデッド CSS 検出には引き続きアダプタ / `pageUsage` が必要です。

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

リグレッションゲートを有効化する前に、デフォルトブランチで `.css-doctor/baseline.json` を初期化してコミットしてください。共有する場合は `.css-doctor/config.json` をコミット可能に保ち、`.css-doctor/reports/` はコミット**しない**でください（`--save` / `css-doctor gui` で生成され、リポジトリの `.gitignore` で既に除外されています）。

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

バージョン管理された JSON ベースライン（デフォルト `.css-doctor/baseline.json`）を次の内容で作成します:

- スキーマ／ツールバージョンおよび作成タイムスタンプ；
- 全体および各軸の Health Score；
- 合計サイズ／ルール／宣言カウンタ；
- ファイルごとのコンテンツフィンガープリント（CSS ソースは保存しません）；
- 行番号のずれを無視する診断フィンガープリント。

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | CSS を解析してベースラインを書き出す（`-o/--output` でカスタムパス指定） |
| `show` | ベースラインのメタデータとスコアを表示 |
| `validate` | スキーマ互換性を検査（ハード失敗 vs ソフトなツールバージョン警告） |
| `remove` | ベースラインファイルを削除 |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

現在の解析結果を保存済みベースラインと比較し、ステータスを `healthy` | `improved` | `regressed` | `mixed` | `inconclusive` に分類します。

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | ベースラインパス（デフォルト `.css-doctor/baseline.json`） |
| `--fail-on-regression` | ステータスが `regressed` または `mixed` の場合に `1` で終了 |
| `--fail-on-new-errors` | 新しい error 診断が現れた場合に `1` で終了 |
| `--fail-on-new-diagnostics` | 新しい診断が 1 件でも現れた場合に `1` で終了 |
| `--max-size-increase <n%>` | 合計 CSS バイト数が指定パーセントを超えて増加した場合に失敗 |
| `--max-new-errors <n>` | 新規 error 数が `<n>` を超えた場合に失敗 |
| `--max-new-warnings <n>` | 新規 warning 数が `<n>` を超えた場合に失敗 |
| `--min-score <n>` | 現在の総合スコアが `<n>` 未満の場合に失敗 |
| `--score-tolerance <n>` | 絶対許容範囲内のスコア差分を無視 |
| `-v, --verbose` | より詳細なファイル／診断リストを表示 |
| `-j, --json` | 安定したリグレッション JSON（`schemaVersion: 1`） |

診断の照合には `code|path|selector|severity` フィンガープリントを使用するため、ファイル先頭に行を挿入しても後続の検出結果がすべて新規扱いになることはありません。

### Project config

任意の `.css-doctor/config.json`:

```json
{
  "baseline": ".css-doctor/baseline.json",
  "patterns": ["src/**/*.css"],
  "regression": {
    "enabled": true,
    "scoreTolerance": 1,
    "sizeIncreasePercent": 10,
    "maxNewErrors": 0,
    "maxNewWarnings": 5
  },
  "qualityGates": {
    "minScore": 85,
    "maxSizeIncreasePercent": 10,
    "failOnRegression": true
  }
}
```

**優先順位:** CLI フラグ > 設定ファイル > 組み込みデフォルト。

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | コマンドが成功し、設定された品質ゲートを通過 |
| `1` | ベースラインの欠落／無効、解析失敗、または品質ゲート失敗 |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

ネイティブの 2 段階パイプライン（ページカバレッジ → サイズバジェット）を実行し、構造化された判断を含む**最適化レポート**を出力します。

| Option | Description |
| --- | --- |
| `--dry-run` | プレビューのみ（`--write` を指定しない限りデフォルト） |
| `--write --out-dir <dir>` | `<dir>` 配下にチャンク CSS ファイルを出力 |
| `--explain` / `-v` | 判断の詳細をより多く表示 |
| `--diff` | ソースと出力 CSS の簡潔な unified diff |
| `--page-usage <json>` | カバレッジ／DCE 用の Route → class マップ |
| `--min-page-ratio <n>` | 共通化しきい値（0–1） |
| `--max-chunk-size <bytes>` | サイズバジェット |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | 各ステージを無効化 |
| `-j, --json` / `--report <path>` | 安定した JSON（`schemaVersion: 1`） |

**指標:** `bytesEliminated` は基準ペイロード（共通／最小化相当）に対して計測されます。`redistributedBytes` は分割による重複を考慮した値であり、チャンク合計と入力の差分を削減量として主張することは**ありません**。

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | 安全性レベル付きの修正カタログを表示 |
| `--dry-run` | プレビュー（`--write` を指定しない限りデフォルト） |
| `--write` | Safe 修正をソースファイルへアトミックに適用 |
| `--rule <id>` | 指定したルール ID のみに制限（複数回指定可） |
| `--backup` | 変更前に `.bak` を書き出す |
| `--diff` | unified diff プレビュー |
| `-j, --json` | 安定した JSON |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | `--write` 指定時に適用 | `dead.empty-rule`, `duplicate.declaration` |
| Review | 黙って適用されることはない | `duplicate.selector` |
| Unsafe | 適用されない | `variable.unused-definition` |

Safe 変換は LightningCSS AST の書き換えを使用し、文書化された条件下でカスケードを保持します。

## Safety and limitations

- バイナリ名: `css-doctor`（パッケージの `bin` フィールド）。
- CLI は CSS を**解析**および**スコア化**します。本番バンドル向けのページカバレッジ分割、サイズバジェット、変数分離はフレームワークアダプタの役割です。
- CSS Modules や動的なクラス使用は静的チェックの対象外であり、ビルドプラグインで扱います。
- ネイティブバインディングがご使用のプラットフォームで解決できる必要があります。ビルド済みバイナリが利用可能な場合、Rust ツールチェーンは不要です。

## Full documentation

[プロジェクトドキュメント](https://github.com/zealakit/css-doctor/blob/main/README.md)および[詳細概要](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)を参照してください。
