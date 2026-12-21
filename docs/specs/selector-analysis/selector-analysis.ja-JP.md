# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

CSS Doctor の**静的**セレクタ解析（Phases 1–5）の正規リファレンス。これはブラウザのランタイムマッチングでは**ありません**。`:hover` などの擬似状態は構造的に要素へ結び付くことがあっても、常に **partial** として報告され、**confirmed** にはなりません。

信頼できる情報源：Rust Core（`crates/core` → `analyze_css`、`match_selectors_against_markup`）。NAPI バインディングは結果を忠実に公開します。`css-doctor-shared` / CLI / GUI は Phase 4 の `selectorAnalysis` コントラクトを組み立てて表示しますが、セレクタの再マッチングは**行いません**。

レポートエンベロープの詳細：[`report-contract.ja-JP.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md)。

## Pipeline

```text
CLI `css-doctor gui` / `check` (bounded file read + TS markup/helper scan, symlinks refused)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`, optional `deriveUsageVerdict`)
        ↓
Rust Core (LightningCSS parse, depth-bounded selector extraction, per-file markup match, metrics)
        ↓
Optional runtime coverage merge (`loadRuntimeEvidence` → `level` / `sources`) → JSON envelope
        ↓
GUI Selector Explorer (loopback-only HTTP server, presentation only)
```

フレームワークアダプタ（Vite/Next/…）は引き続きページカバレッジ分割のために **class-token `pageUsage`** を使用します。GUI セレクタレポートは生成しません。

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | 一意のセレクタ文字列数 |
| Total definitions | 定義の出現回数の合計（使用回数ではない） |
| Confirmed usages | `confidence === "confirmed"` における `usageOccurrences` の合計 |
| Confirmed matched elements | 確定行の `matchedElements` の合計 |
| Distinct usage files | 確定済み (`confidence === "confirmed"`) `usageByFile` ヒットからの一意のパス；パスがない場合のみ `0` / `null` |
| Partial matches | `status === "partial"` のセレクタ数 |
| Unresolved | `status === "unknown"` のセレクタ数 |
| Unused | `status === "unused"` のセレクタ数 |

ルール：

- 定義は決して使用回数としてカウントされません。
- 部分一致は決して確定済み使用になりません。
- コンビネータのマッチングはソースファイルをまたぎません。
- PascalCase コンポーネントはネイティブ HTML タグではありません。

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | はい | はい | used / unused | いいえ | はい |
| ID | `#app` | はい | はい | used / unused | いいえ | はい |
| Element | `button`, `h1` | はい | はい（ネイティブタグ） | used / unused / partial | いいえ | はい |
| Attribute | `[disabled]` | はい | はい | used / unused | いいえ | はい |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | はい | はい（`=`, `~=`, `|=`, `^=`, `*=`, `$=`） | used / unused | いいえ | はい |
| Compound | `.card.active` | はい | はい（すべての部分） | used / 不完全な場合は **partial** | いいえ | はい |
| Descendant | `.card p` | はい | はい（同一ファイル） | used / unused | いいえ | はい |
| Child | `.menu > li` | はい | はい（同一ファイル） | used / unused | いいえ | はい |
| Adjacent sibling | `.item + .item` | はい | はい（同一ファイル） | used / unused | いいえ | はい |
| General sibling | `.item ~ .item` | はい | はい（同一ファイル） | used / unused | いいえ | はい |
| Pseudo-class | `:hover`, `:focus` | はい | 構造のみ | **partial** | 確定には必要 | はい |
| Pseudo-element | `::before`, `::after` | はい（LightningCSS が `:before` を出力する場合あり） | 単独では未確定（ランタイム/擬似要素のみ → partial/非対応） | **partial** / unknown | はい | はい |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | はい | 一般的な静的ケースに対応 | used / partial / unknown | 場合による | はい |

「Parsed」は LightningCSS がセレクタを解析できることを意味します。「Static match」は Core がブラウザなしでスキャン済みマークアップの証拠から使用を確認できることを意味します。

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | はい（CLI gui スキャン） | クラストークン検出時にアダプタ経由 |
| JSX / TSX | はい | Vite / Next / Rsbuild クラススキャン |
| Vue SFC | はい（静的 + 未解決の動的式） | Nuxt → Vite プラグイン経由（classes） |
| Svelte | はい（静的 + 未解決の動的式） | Vite クラススキャン経由 |
| Astro | はい（テンプレート属性） | Vite/Astro プラグイン経由（classes） |
| Vite adapter | セレクタレポートなし；class `pageUsage` | はい |
| Next adapter | セレクタレポートなし；class `pageUsage` | はい |
| Nuxt module | Vite プラグインをラップ | はい（class） |
| Remix middleware | サイズ予算パス；ページカバレッジなし | ページカバレッジなし |
| Rsbuild adapter | セレクタレポートなし；class `pageUsage` | はい |


## Performance bounds, security & input safety

- **No symlink traversal:** `file.ts`, `collect-class-usage.ts`, and `load-file.ts` set `followSymbolicLinks: false` and enforce `lstat` checks.
- **File size & recursion caps:** `MAX_CSS_FILE_BYTES` (`20 MiB`), `MAX_SOURCE_FILE_BYTES` (`2 MiB`), `MAX_REPORT_FILE_BYTES` (`50 MiB`), `MAX_SELECTOR_RECURSION_DEPTH = 32`, `MAX_DEPTH = 24`, linear-time literal scanning.
- **Prototype-safe maps & loopback GUI:** `Object.create(null)` attribute/symbol maps and `req.socket.remoteAddress` loopback validation.

## Alternatives considered

| Rejected Alternative | Why Rejected |
| --- | --- |
| Headless browser / Playwright runtime-only matching | Kept optional via `loadRuntimeEvidence` + `deriveUsageVerdict` to keep default CLI checks fast. |
| Matching selectors inside each bundler adapter | Avoids duplicating matching logic across 5+ adapters. |
| Cross-file component/DOM tree reconstruction | High multi-framework maintenance cost and false-negative risk. |

## Known limitations

- `cn` / `clsx` / 動的式は未解決であり、確定にはなりません。
- CSS Modules のローカル名は完全には解決されません。
- コンビネータに対するファイル横断 DOM ツリーはありません。
- `classList.*` の文字列ヒットはシンボルバッグを更新しますが、Core マッチング用の要素ツリーは作成しません（バッグと一致行が乖離する場合があります）。
- ソーススキャンはプロジェクトの `cwd` 配下のシンボリックリンクを辿ります；リンクされたツリーも対象範囲として扱ってください。
- アダプタは `selectorAnalysis` JSON を出力しません；`css-doctor gui` / CLI を使用してください。
- コンテンツハッシュ付きファイル名は書き換え後の CSS 本体と一致しない場合があります（`AGENTS.md` を参照）。
