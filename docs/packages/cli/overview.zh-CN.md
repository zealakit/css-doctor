# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

基于原生 `css-doctor` 引擎的 CSS 文件命令行诊断工具。

> **Note**
> `@zealakit/css-doctor-cli` 提供 `css-doctor` 可执行文件，用于终端诊断、Health Score、基准/回归门禁以及优化预览。生产构建时的 CSS 分块输出由框架适配器负责（`@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-nuxt`、`@zealakit/css-doctor-remix`、`@zealakit/css-doctor-rsbuild`）。

## What it does

`css-doctor check` 读取一个或多个 CSS 文件，使用原生 LightningCSS 引擎进行解析，并输出终端报告（或用于 CI 的 JSON）。

它是一个**诊断**工具，**不会**改写源文件、压缩 CSS 或按页面拆分样式表。构建期优化请使用 Vite / Next / Nuxt / Rsbuild / Remix 适配器。

CLI 会报告以下类别：

| Kind | Meaning |
| --- | --- |
| `syntax` | 来自 LightningCSS 的解析器/语法警告 |
| `empty-rule` | 不含声明且不含嵌套规则的规则（死代码候选） |
| `duplicate-selector` | 同一选择器文本出现在多个规则中 |
| `threshold` | 文件中的选择器数量超过 `--threshold` |

## Requirements

- Node.js **≥ 18**
- 受支持的 `@zealakit/css-doctor-binding` 原生二进制文件（在 macOS / Linux / Windows x64 目标平台上随包自动下载）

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

安装完成后，可通过以下方式运行 `css-doctor` 二进制命令：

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

打开可选的 **css-doctor-gui** 报告查看器。CLI 在此命令下不会分析 CSS；它会加载已生成的报告（或允许你在界面中打开报告）。

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` 是 `@zealakit/css-doctor-cli` 的**可选** peer 依赖。现有命令（`check`、`health` 等）无需安装它即可正常运行。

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
| `-p, --port <number>` | 指定监听端口（默认 `4193`，支持回退） |
| `--host <host>` | 绑定主机地址（默认 `127.0.0.1`） |
| `--no-open` | 不自动打开浏览器 |
| `--strict-port` | 若指定端口被占用则直接失败 |
| `-r, --report <path>` | 预加载 CLI JSON 报告（Web 模式） |
| `--desktop` | 启动可选的 Desktop 应用（不回退到 Web 模式） |

**Web** 是默认运行时，不依赖 Tauri 或 Rust。**Desktop** 需要预先构建桌面端应用（或设置 `CSS_DOCTOR_GUI_DESKTOP`）。

使用 CLI `--save` / `--out` 持久化分析结果以供查看器读取（参见 [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md)）。

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | 一个或多个 CSS 文件路径或 glob 模式。**必填。** |
| `-j, --json` | 将结构化 `CheckReport` JSON 文档输出到 stdout |
| `--threshold <n>` | 当文件选择器数超过 `<n>` 时发出警告（`n` 为 ≥ 0 的整数） |
| `--fail-under <n>` | 当总体 Health Score 低于 `<n>`（0–100）时以退出码 `1` 退出 |
| `-v, --version` | 打印 CLI 版本（全局参数） |
| `-h, --help` | 打印帮助信息 |

### Glob tips

- 为 glob 加上引号：`"src/**/*.css"`。未加引号的 `*` 可能会在 `css-doctor` 看到模式之前被 shell 提前展开。
- `node_modules` 和 `.git` 会被自动忽略。
- 包含 glob 字符的字面量路径（例如 `src/[slug].css`）作为已存在的文件路径传入时仍可正常工作。

### Class helpers and unknown evidence

源码扫描会解析对 `clsx`、`cn`、`cx`、`classnames`、`classNames`、`twMerge`、`twJoin`、`cva` 和 `tv` 的调用。可在 `.css-doctor/config.json` 中设置 `classHelpers` 以使用自定义名称：

```json
{ "classHelpers": ["cn", "tw"] }
```

字符串字面量、静态模板片段和数组会被确认为已使用。对象键（`{ "is-active": on }`）计为可能使用。标识符、函数调用和插值名称无法解析，会按文件报告为 *unknown evidence*（`classUsage.unknownEvidenceByFile`）。动态 CSS Modules 访问（`styles[x]`）也会按同样方式报告。

### Runtime coverage (`coverage import`)

导入浏览器 CSS 覆盖率作为运行时证据：

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

支持输入：Chrome DevTools Coverage 导出文件、Puppeteer/Playwright `page.coverage.stopCSSCoverage()` 输出（必须包含样式表 `text`）、Playwright 辅助函数生成的文件以及带 `styleSheets` 的 CDP rule usage。`routes.json` 将 URL 模式映射到应用路由（`*`、`:id` 和 `[id]` 匹配单个路径段，`**` 匹配其余部分）：`{ "/blog/*": "/blog/[id]" }`。

结果按 route + build id 合并到 `.css-doctor/coverage.json`。只要任意一次导入运行使用了某个选择器，它就被判定为 *used*；仅当所有覆盖运行都未命中时才判定为 *never used*。来自其他 build id 或样式表已变更的条目会报为过期警告，绝不会静默应用。范围信息通过在构建后的 CSS 文本中定位规则来映射（无需 source map）。

可在 `.css-doctor/config.json` 中启用（`"coverage": true` 或自定义路径）。启用后，`css-doctor gui` 会通过 Core 的判定规则将运行时证据与静态匹配结合：运行时命中会使选择器变为 `used`（高置信度），未被任何覆盖路由匹配的选择器会变为 `unused`（高置信度而非中置信度），且每行选择器都会列出其 `sources`（`static`、`runtime`）。`check`、`health` 和 `optimize` 暂不消费覆盖率数据。

从 Playwright 测试中记录覆盖率：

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

状态徽章：

| Status | When |
| --- | --- |
| `SUCCESS` | 文件已分析；无问题 |
| `WARNING` | 文件已分析；存在 syntax / empty-rule / duplicate / threshold 问题 |
| `ERROR` | 文件无法读取或分析，或初始化失败 |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` 会输出稳定的 `CheckReport`（`schemaVersion: 1`），包含：

- `success` — 仅当初始化成功且所有匹配文件均完成分析时为 `true`
- `errors` — 致命初始化错误消息（缺少模式、无匹配文件、binding 加载失败等）
- `files[]` — 每个文件的路径、大小、耗时、`issues` 以及 `ok` 时的原生 `result`
- `summary` — 汇总计数器（文件数、选择器数、警告数、耗时等）

通过管道或重定向保存报告：

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | 初始化正常且所有匹配文件均已读取并分析（仍允许存在警告） |
| `1` | 致命初始化错误、无匹配文件、无法加载原生绑定、文件读取/分析失败或未通过 `--fail-under` |

除非同时设置了 `--fail-under`，否则警告和提示**不会**导致进程失败。若需要在 CI 中针对警告设置门禁，请使用 `--json` 并检查 `summary.issues` / `files[].issues`。

`check --json` 还包含聚合后的 `health` 字段（CSS Health Score）。

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

从五个维度评估确定性的 **CSS Health Score**（0–100）：

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | 高优先级选择器、深层组合器/嵌套、过长选择器链 |
| Duplicate Rules | 20% | 重复选择器 / 规则内重复声明 |
| CSS Size Efficiency | 20% | 大体积样式表、过重规则、选择器数量压力 |
| Dead CSS | 25% | 空规则、可恢复的语法丢弃 |
| Variable Consistency | 15% | 重复或缺失 `var()` 使用、命名混用（启发式） |

等级：**A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59。

| Option | Description |
| --- | --- |
| `-j, --json` | 稳定的健康度 JSON（`schemaVersion: 1`） |
| `--threshold <n>` | 映射到原生 `manySelectors` 体积压力阈值 |
| `--fail-under <n>` | 当总分 `< n` 时以退出码 `1` 退出（CI 门禁） |

该评分**不**保证视觉效果完全正确。当静态证据不完整时，未使用变量和跨文件/`var()` 问题会被标记为 `heuristic`。基于页面使用情况的死 CSS 检测仍需适配器 / `pageUsage`。

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

启用回归门禁前，请先在默认分支初始化并提交 `.css-doctor/baseline.json`。团队共享时可提交 `.css-doctor/config.json`；切勿提交 `.css-doctor/reports/`（由 `--save` / `css-doctor gui` 生成，仓库 `.gitignore` 已忽略）。

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

创建带版本号的 JSON 基准文件（默认 `.css-doctor/baseline.json`），包含：

- schema / 工具版本与创建时间戳；
- 总体及各维度 Health Score；
- 汇总的体积 / 规则 / 声明计数器；
- 按文件记录的内容指纹（不存储 CSS 源码）；
- 忽略行号漂移的诊断指纹。

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | 分析 CSS 并写入基准文件（`-o/--output` 指定自定义路径） |
| `show` | 打印基准元数据与评分 |
| `validate` | 检查 schema 兼容性（区分硬失败与软工具版本警告） |
| `remove` | 删除基准文件 |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

将当前分析结果与已保存的基准对比，并将状态分类为 `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`。

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | 基准文件路径（默认 `.css-doctor/baseline.json`） |
| `--fail-on-regression` | 当状态为 `regressed` 或 `mixed` 时以 `1` 退出 |
| `--fail-on-new-errors` | 当出现新的 error 级诊断时以 `1` 退出 |
| `--fail-on-new-diagnostics` | 当出现任何新诊断时以 `1` 退出 |
| `--max-size-increase <n%>` | 当 CSS 总字节数增长超过指定百分比时失败 |
| `--max-new-errors <n>` | 当新增 error 数超过 `<n>` 时失败 |
| `--max-new-warnings <n>` | 当新增 warning 数超过 `<n>` 时失败 |
| `--min-score <n>` | 当当前总分低于 `<n>` 时失败 |
| `--score-tolerance <n>` | 忽略绝对容差范围内的分数波动 |
| `-v, --verbose` | 输出更详细的文件 / 诊断列表 |
| `-j, --json` | 稳定的回归报告 JSON（`schemaVersion: 1`） |

诊断匹配使用 `code|path|selector|severity` 指纹，因此在文件顶部插入空行不会导致后续所有诊断被误判为新增问题。

### Project config

可选 `.css-doctor/config.json`：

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

**优先级：** CLI 参数 > 配置文件 > 内置默认值。

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | 命令执行成功且已配置的质量门禁全部通过 |
| `1` | 缺少/无效的基准文件、分析失败或质量门禁未通过 |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

运行原生双层流水线（页面覆盖率 → 体积预算），并打印带有结构化决策的**优化报告**。

| Option | Description |
| --- | --- |
| `--dry-run` | 仅预览（除非指定 `--write`，否则为默认行为） |
| `--write --out-dir <dir>` | 将分块 CSS 文件输出到 `<dir>` |
| `--explain` / `-v` | 显示更多决策细节 |
| `--diff` | 源码与输出 CSS 的简明统一 diff |
| `--page-usage <json>` | 用于覆盖率 / DCE 的 Route → class 映射 |
| `--min-page-ratio <n>` | 公共样式阈值（0–1） |
| `--max-chunk-size <bytes>` | 体积预算 |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | 禁用对应阶段 |
| `-j, --json` / `--report <path>` | 稳定 JSON（`schemaVersion: 1`） |

**指标说明：** `bytesEliminated` 是相对于参考负载（公共/压缩等价物）测算的。`redistributedBytes` 统计分块带来的重复字节——分块总和与输入的差值**不会**被宣称为节省体积。

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | 显示包含安全级别的修复目录 |
| `--dry-run` | 预览（除非指定 `--write`，否则为默认行为） |
| `--write` | 以原子方式将 Safe 修复写入源文件 |
| `--rule <id>` | 仅限指定的规则 ID（可重复指定） |
| `--backup` | 修改前写入 `.bak` 备份文件 |
| `--diff` | 统一 diff 预览 |
| `-j, --json` | 稳定 JSON |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | 使用 `--write` 时应用 | `dead.empty-rule`, `duplicate.declaration` |
| Review | 绝不静默应用 | `duplicate.selector` |
| Unsafe | 绝不自动应用 | `variable.unused-definition` |

Safe 转换使用 LightningCSS AST 重写，并在文档化条件下保持级联顺序不变。

## Safety and limitations

- 二进制命令名：`css-doctor`（包 `bin` 字段）。
- CLI 负责**分析**和**评分** CSS。生产构建中的按页面覆盖率拆分、体积预算和变量隔离属于框架适配器的职责。
- CSS Modules / 动态类名使用超出静态检查范围；这些场景由构建插件处理。
- 原生绑定必须能针对当前平台正确解析；在有预构建二进制文件可用时，无需安装 Rust 工具链。

## Full documentation

请参阅[项目文档](https://github.com/zealakit/css-doctor/blob/main/README.md)与[完整概览](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)。
