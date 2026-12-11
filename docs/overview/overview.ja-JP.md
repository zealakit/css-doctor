# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

モダン Web アプリケーション向けのネイティブ CSS 診断、インテリジェントな分割、本番グレードの最適化ツールキット。

ステータス: **`1.2.2` — 安定版リリース。**

> **Note**
> `css-doctor` は `@zealakit/css-doctor-cli` を通じて静的 CSS 診断、Health Score、ベースライン/リグレッションゲート、最適化プレビューを実行し、ビルド時の CSS チャンク出力はフレームワークアダプターが担当します。`@zealakit/css-doctor-binding` のビルド済みネイティブバイナリは macOS、Linux、Windows をカバーしており、Rust ツールチェーンは不要です。

## Overview

`css-doctor` は、**LightningCSS AST** を使用するネイティブ Rust コア上に構築され、**NAPI-RS** を介して Node.js に公開される CSS 解析・最適化ツールキットです。

単なる minify 以上の機能を求めるチーム向けに設計されており、フレームワークのスコープ付きスタイルを壊すことなく、問題のあるセレクターの検出、デッド CSS の発見、ページカバレッジの把握、変数の分離、肥大化したスタイルシートの分割を行えます。

このプロジェクトは、ゼロ設定の CLI、ネイティブバインディング、および Vite、Next.js、Nuxt、Remix、Rsbuild 向けのファーストクラスアダプターを提供します。

## Features

### Native Rust performance

CSS のパース、セレクター抽出、診断、分割はすべて Rust コアで実行されます。Node.js 側は薄い NAPI-RS ブリッジであるため、大規模なスタイルシートでも高速な解析を維持できます。

### Zero-config CLI

`npx` で `css-doctor` をすぐに実行するか、開発依存関係としてインストールします。公開されている CLI には JavaScript 依存関係（内部の `@zealakit/css-doctor-shared` ヘルパーを含む）がバンドルされており、ネイティブバインディングのみが実行時の動的 `require` として残ります。`css-doctor-shared` 自体は npm に公開されません。

### Comprehensive diagnostics + CSS Health Score

CLI は以下を報告します:

- 構文警告;
- 空またはデッドルール;
- 重複セレクター;
- 肥大化したスタイルシートとセレクター数のしきい値;
- セレクター数、ルール数、宣言数、および解析時間;
- 5 つの重み付き指標に基づく決定論的な **CSS Health Score**（0–100）;
- CI 品質ゲート向けの**ベースラインとリグレッション検出**（`baseline` / `diff`）;
- 説明、dry-run プレビュー、Safe 自動修正を備えた**最適化インテリジェンス**（`optimize` / `split` / `fix`）;
- CI パイプライン向けの構造化 JSON 出力（`check`、`health`、`baseline`、`diff`、`optimize`、`fix`）。

### Cross-platform native binaries

`@zealakit/css-doctor-binding` は以下の環境向けにビルド済み NAPI バイナリを解決します:

| プラットフォーム | アーキテクチャ | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

サポート対象プラットフォームでは Rust ツールチェーンは不要です。

### Framework-aware CSS optimization

統合パッケージは、ページカバレッジに基づく分割、サイズバジェット、CSS 変数の分離、デッドコード削除、および CSS Modules やフレームワークのスコープ付きスタイルの安全な処理をサポートします。

## Quick start — CLI

CLI は**静的診断**、Health Score、ベースライン/リグレッション、dry-run 最適化プレビュー、Safe 自動修正をカバーします。本番の**ビルド時** CSS 出力（HTML/JS へのチャンク注入）は引き続きフレームワークアダプターが担当します。

完全な CLI ガイド: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md)。

### Run without installing

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Install as a dev dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
```

任意の `package.json` スクリプト:

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

### Local report viewer (GUI)

```bash
# Optional package — not required for check/health/optimize/…
pnpm add -D @zealakit/css-doctor-gui @zealakit/css-doctor-cli

css-doctor check "src/**/*.css" --json --save
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop   # optional; requires desktop build
```

Web モード（デフォルト）は `127.0.0.1:4193`（ポートフォールバックあり）で React レポートコンソールを提供し、Tauri や Rust は**不要**です。Desktop モードは `--desktop` が指定された場合のみビルド済み Tauri シェルを起動します — [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md)、[Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md)、および [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md) を参照してください。

### Command cheat sheet

```bash
# Help and version
css-doctor --help
css-doctor --version
css-doctor check --help

# Local GUI (Web report viewer)
css-doctor gui
css-doctor gui --port 4200 --no-open
css-doctor gui --desktop   # requires prior desktop:build

# Single file or multiple paths
css-doctor check src/styles/app.css
css-doctor check src/a.css src/b.css

# Glob — always quote so the shell does not expand first
css-doctor check "src/**/*.css"

# Mix a file and a glob
css-doctor check styles/global.css "components/**/*.css"

# CI: machine-readable JSON (+ optional selector budget)
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500

# CSS Health Score
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression (commit the baseline on main)
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression --max-size-increase 10%

# Optimization intelligence (dry-run by default)
css-doctor optimize "src/**/*.css" --dry-run --explain
css-doctor split "src/**/*.css" --dry-run --page-usage '{"home":["btn"]}'
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule
```

| フラグ | 用途 |
| --- | --- |
| `-j, --json` | 安定した JSON ドキュメントを出力（`check`、`health`、`baseline`、`diff`） |
| `--threshold <n>` | ファイルのセレクター数が `<n>` を超えると警告 / サイズ圧迫を通知 |
| `--fail-under <n>` | （`check` / `health`）総合スコアが `<n>` 未満の場合に終了コード `1` で終了 |
| `--fail-on-regression` | （`diff`）ステータスが `regressed` または `mixed` の場合に終了コード `1` で終了 |
| `--max-size-increase <n%>` | （`diff`）CSS の合計サイズが上限を超えて増加した場合に失敗 |
| `-v, --version` | CLI バージョンを表示 |
| `-h, --help` | ヘルプを表示 |

`check` の報告内容: `syntax`、`empty-rule`、`duplicate-selector`、任意の `threshold` 問題、および集計された `health` スコア。一致するすべてのファイルが解析された場合（警告は許容）は終了コード `0`、セットアップ/読み込み/解析の失敗または `--fail-under` ゲート失敗時は `1` になります。

`health` はセレクターの複雑さ、重複、サイズ効率、デッド CSS、変数の一貫性を採点します。これは品質シグナルであり、ランタイムや視覚的な正しさを保証するものではありません。

### Baselines and regression

バージョン管理されたスナップショットを `.css-doctor/baseline.json`（CSS ソースは含まない）に保存し、`css-doctor diff` でプルリクエストを比較します:

1. `main` ブランチで `css-doctor baseline create "src/**/*.css"` を実行してファイルをコミット。
2. PR で `css-doctor diff --fail-on-regression --fail-on-new-errors` を実行。
3. 意図的な CSS 変更後: 更新したベースラインを再作成してコミット。

任意のプロジェクト設定: `.css-doctor/config.json`（CLI フラグは設定を上書きし、設定はデフォルトを上書きします）。フレームワークアダプターは共有ヘルスエンジンを引き続き使用し、ベースラインの永続化は CLI/CI の役割となります。

### Optimization intelligence

`optimize` / `split` は実測メタデータからパイプラインの判断（ページカバレッジ、サイズバジェット、変数分離、デッドコード削除、minify）を説明します — カバレッジを捏造することはありません。メトリクスは**削除された**バイト数と分割によって生じた**再配分された**バイト数を区別します。`fix` はデフォルトで **Safe** AST 変換のみを適用します（`dead.empty-rule`、`duplicate.declaration`）。Review/Unsafe ルールは一覧表示されますが、黙って適用されることはありません。Dry-run はソースやビルド成果物を一切書き込みません。

ターミナル出力例:

```text
css-doctor v1.2.2 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
```

## Framework integrations

| フレームワーク / ツール | パッケージ | インストール |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | 推移的にインストール |

各パッケージには `docs/packages/<pkg>/overview.<locale>.md` に 9 言語の完全なドキュメントがあり、`packages/<pkg>/README.md` に簡潔な npm カードがあります。

### Vite

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { cssDoctor } from "@zealakit/css-doctor-vite";

export default defineConfig({
  plugins: [
    cssDoctor({
      pageCoverage: {
        enabled: true,
        minPageRatio: 0.5,
        forceCommon: [".app-shell", ".nav-link"],
      },
      sizeBudget: {
        enabled: true,
        maxChunkSize: 40 * 1024,
        isolateVariables: true,
      },
      minify: true,
      report: true,
    }),
  ],
});
```

### Next.js

```js
// next.config.mjs
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  {
    reactStrictMode: true,
  },
  {
    pageCoverage: {
      enabled: true,
      minPageRatio: 0.5,
      forceCommon: [".app-shell", ".nav-link"],
    },
    sizeBudget: {
      enabled: true,
      maxChunkSize: 40 * 1024,
      isolateVariables: true,
    },
    minify: true,
    report: true,
  },
);
```

### Adapter capabilities

| アダプター | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | あり | あり | あり | あり |
| Next.js | あり | あり | あり | あり |
| Nuxt 4 | あり | あり | あり | あり |
| Rsbuild / Rspack | あり | あり | あり | あり |
| Remix 3 runtime | なし | あり | あり | なし |

Remix 3 にはビルド時の page-to-CSS 依存グラフがありません。ミドルウェアはランタイムのページカバレッジの代わりに `sizeBudget`、`isolateVariables`、`minify`、およびレスポンスキャッシュを使用します。

### Selector analysis (GUI)

`css-doctor gui` はチェックを 1 回実行し、バージョン付きの `selectorAnalysis` セクション（コアマッチング）を添付して Selector Explorer を開きます。これは**静的**解析です — カテゴリの網羅範囲、メトリクス定義、制限事項については [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) を参照してください。呼び出し側がセクションを添付しない限り、通常の `css-doctor check` JSON は変更されません。

### Known limitations

- クラスヘルパー（`cn`、`clsx`、`cva`、`tv`、`twMerge` など — 独自のものを追加するには `classHelpers` を設定）は、引数がリテラルの場合に解決されます。識別子や補間された名前は不明な証拠として報告されます。これらには `pageUsage` / `forceCommon` を指定してください。
- CSS Modules は、バンドラーがローカル -> 出力クラスのマップを公開する場合に Vite、Next、Rsbuild で使用状況に応じて分割されます（`cssModules: false` でオプトアウト可能）。スコープ付きクラスをすべてマッピングできないアセット（例: Rspack ネイティブ CSS Modules）は引き続きスキップされます。
- Next のパスエイリアスは `tsconfig`/`jsconfig` の `paths` とワークスペースの `exports` から取得されます。その他のカスタムエイリアスには明示的な `pageUsage` が必要です。
- `pageCoverage.removeUnusedMinConfidence: "high"` は、ランタイムカバレッジ（`runtimeUnused`）で未使用と確認されたセレクターのみを削除します。デフォルトの `"medium"` は従来の静的のみの削除を維持します。
- `pageCoverage.matching: "precise"` は、必要なクラスのいずれかが欠けているページで複合セレクター（`.btn.primary`）を削除します。デフォルトは `"conservative"` です。
- コンテンツハッシュ付き CSS アセットの書き換えでは、インプレースの CSS 更新後に元のファイル名のハッシュが古くなる場合があります（アダプターは分割出力用に追加のハッシュ付きチャンクファイルを出力します）。
- `minify: false` は css-doctor 内部の LightningCSS minify を無効にします。ホストバンドラー（Vite/Next/Rsbuild）の CSS ミニファイアーも無効にしない限り、minify が実行される場合があります。
- ビルド済みネイティブバインディングは上記の 5 つの公開トリプルで検証されています。CI は現在 Ubuntu ランナーのホストトリプルをビルド・テストしています。

リリース準備: [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md) を参照してください。

## Configuration reference

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | ルートベースのカバレッジ分類を有効にする。 |
| `pageCoverage.minPageRatio` | `number` | `0.5` | common CSS に含める最小ページ比率（`0.0`–`1.0`）。 |
| `pageCoverage.forceCommon` | `string[]` | `[]` | common チャンクに強制的に含めるセレクターまたはクラス。 |
| `sizeBudget.enabled` | `boolean` | `true` | バイトバジェットによる分割を有効にする。 |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | 出力チャンクあたりの最大バイト数。 |
| `sizeBudget.isolateVariables` | `boolean` | `true` | `:root` および Tailwind `@theme` 変数を最初に抽出する。 |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` は必須クラスが欠けている複合セレクターを削除。 |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | デッドコード削除の最小信頼度（`"high"` には `runtimeUnused` が必要）。 |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | クラスヘルパーとして解決される関数名。 |
| `cssModules` | `boolean` | `true` | 使用状況に応じて CSS Modules を分割（Vite、Next、Rsbuild）。 |
| `minify` | `boolean` | production/build value | 出力 CSS を LightningCSS で minify する。 |
| `report` | `boolean` | `true` | カバレッジと分割の診断を出力する。 |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | 一致するアセットをスキップする。 |

完全なオプション一覧については、各アダプターの概要ドキュメントを参照してください。

## License

MIT. [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE) を参照してください。
