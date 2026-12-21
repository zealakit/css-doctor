# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

CSS Doctor **静态**选择器分析（Phases 1–5）的规范参考。这**不是**浏览器运行时匹配。诸如 `:hover` 的伪状态可能在结构上附着到某个元素，但仍报告为 **partial**，绝不会报告为 **confirmed**。

真实来源：Rust Core（`crates/core` → `analyze_css`、`match_selectors_against_markup`）。NAPI 绑定如实暴露结果。`css-doctor-shared` / CLI / GUI 组装并展示 Phase 4 `selectorAnalysis` 契约；它们**不**重新匹配选择器。

完整报告信封详情：[`report-contract.zh-CN.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md)。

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

框架适配器（Vite/Next/…）仍使用 **class-token `pageUsage`** 进行页面覆盖率拆分。它们不生成 GUI 选择器报告。

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | 唯一选择器文本数量 |
| Total definitions | 定义出现次数总和（非使用次数） |
| Confirmed usages | `confidence === "confirmed"` 时的 `usageOccurrences` 总和 |
| Confirmed matched elements | 已确认行的 `matchedElements` 总和 |
| Distinct usage files | 已确认 (`confidence === "confirmed"`) `usageByFile` 命中的唯一路径；仅当缺少路径时为 `0` / `null` |
| Partial matches | `status === "partial"` 的选择器计数 |
| Unresolved | `status === "unknown"` 的选择器计数 |
| Unused | `status === "unused"` 的选择器计数 |

规则：

- 定义绝不计入使用次数。
- 部分匹配绝不计为已确认使用。
- 组合器匹配不跨越源文件边界。
- PascalCase 组件不是原生 HTML 标签。

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | 是 | 是 | used / unused | 否 | 是 |
| ID | `#app` | 是 | 是 | used / unused | 否 | 是 |
| Element | `button`, `h1` | 是 | 是（原生标签） | used / unused / partial | 否 | 是 |
| Attribute | `[disabled]` | 是 | 是 | used / unused | 否 | 是 |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | 是 | 是（`=`, `~=`, `|=`, `^=`, `*=`, `$=`） | used / unused | 否 | 是 |
| Compound | `.card.active` | 是 | 是（所有部分） | used / 若不完整则为 **partial** | 否 | 是 |
| Descendant | `.card p` | 是 | 是（同一文件） | used / unused | 否 | 是 |
| Child | `.menu > li` | 是 | 是（同一文件） | used / unused | 否 | 是 |
| Adjacent sibling | `.item + .item` | 是 | 是（同一文件） | used / unused | 否 | 是 |
| General sibling | `.item ~ .item` | 是 | 是（同一文件） | used / unused | 否 | 是 |
| Pseudo-class | `:hover`, `:focus` | 是 | 仅结构层面 | **partial** | 确认需要 | 是 |
| Pseudo-element | `::before`, `::after` | 是（LightningCSS 可能输出 `:before`） | 无法单独确认（运行时/仅伪元素 → partial/不支持） | **partial** / unknown | 是 | 是 |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | 是 | 支持常见静态情况 | used / partial / unknown | 视情况而定 | 是 |

“Parsed” 表示 LightningCSS 可以解析该选择器。“Static match” 表示 Core 无需浏览器即可根据扫描的标记证据确认使用情况。

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | 是（CLI gui 扫描） | 找到 class token 时通过适配器处理 |
| JSX / TSX | 是 | Vite / Next / Rsbuild 类名扫描 |
| Vue SFC | 是（静态 + 未解析的动态表达式） | 通过 Nuxt → Vite 插件（classes） |
| Svelte | 是（静态 + 未解析的动态表达式） | 通过 Vite 类名扫描 |
| Astro | 是（模板属性） | 通过 Vite/Astro 插件（classes） |
| Vite adapter | 无选择器报告；class `pageUsage` | 是 |
| Next adapter | 无选择器报告；class `pageUsage` | 是 |
| Nuxt module | 封装 Vite 插件 | 是（class） |
| Remix middleware | 体积预算路径；无页面覆盖率 | 无页面覆盖率 |
| Rsbuild adapter | 无选择器报告；class `pageUsage` | 是 |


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

- `cn` / `clsx` / 动态表达式处于未解析状态，而非已确认。
- CSS Modules 局部名称未完全解析。
- 组合器不支持跨文件的 DOM 树。
- `classList.*` 字符串命中会更新符号袋，但不会为 Core 匹配创建元素树（符号袋可能与匹配行存在差异）。
- 源码扫描会跟随项目 `cwd` 下的符号链接；请将链接树视为在扫描范围内。
- 适配器不输出 `selectorAnalysis` JSON；请使用 `css-doctor gui` / CLI。
- 带内容哈希的文件名可能与重写后的 CSS 内容不匹配（见 `AGENTS.md`）。
