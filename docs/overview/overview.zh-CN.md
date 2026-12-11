# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

面向现代 Web 应用的原生 CSS 诊断、智能分割与生产级优化工具链。

状态：**`1.2.1` — 稳定版本。**

> **Note**
> `css-doctor` 通过 `@zealakit/css-doctor-cli` 运行静态 CSS 诊断、Health Score、基线/回归门禁及优化预览，而构建期 CSS chunk 产物输出则由框架适配器负责。`@zealakit/css-doctor-binding` 中的预构建原生二进制文件覆盖 macOS、Linux 和 Windows，无需安装 Rust 工具链。

## Overview

`css-doctor` 是一套基于 **LightningCSS AST** 的 Rust 原生 CSS 分析与优化工具，通过 **NAPI-RS** 暴露给 Node.js。

它专为需要超越单纯压缩的团队设计：在不破坏框架作用域样式的前提下，检测异常选择器、定位死代码、分析页面覆盖率、隔离变量并拆分过大的样式表。

该项目提供 zero-config CLI、原生绑定以及面向 Vite、Next.js、Nuxt、Remix 和 Rsbuild 的官方适配器。

## Features

### Native Rust performance

CSS 解析、选择器提取、诊断与分割均在 Rust 核心中执行。Node.js 层只是轻量的 NAPI-RS 桥接，因此即使面对大型样式表也能保持高速分析。

### Zero-config CLI

直接使用 `npx` 运行 `css-doctor`，或将其安装为开发依赖。已发布的 CLI 打包了其 JavaScript 依赖（包括内部 `@zealakit/css-doctor-shared` 辅助工具）；仅原生绑定保留为运行时动态 require。`css-doctor-shared` 本身从不发布到 npm。

### Comprehensive diagnostics + CSS Health Score

CLI 可报告：

- 语法警告；
- 空规则或死规则；
- 重复选择器；
- 样式表体积与选择器数量阈值；
- 选择器数量、规则数量、声明数量及分析耗时；
- 跨五个加权维度的确定性 **CSS Health Score**（0–100）；
- 用于 CI 质量门禁的**基线与回归检测**（`baseline` / `diff`）；
- 带决策解释、dry-run 预览和 Safe 自动修复的**优化智能**（`optimize` / `split` / `fix`）；
- 适用于 CI 流水线的结构化 JSON 输出（`check`、`health`、`baseline`、`diff`、`optimize`、`fix`）。

### Cross-platform native binaries

`@zealakit/css-doctor-binding` 可自动解析以下平台的预构建 NAPI 二进制文件：

| 平台 | 架构 | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

在受支持的平台上无需安装 Rust 工具链。

### Framework-aware CSS optimization

集成包支持按页面覆盖率分割、体积预算、CSS 变量隔离、死代码消除，以及对 CSS Modules 和框架作用域样式的安全处理。

## Quick start — CLI

CLI 涵盖**静态诊断**、Health Score、基线/回归、dry-run 优化预览以及 Safe 自动修复。生产环境的**构建期** CSS 输出（向 HTML/JS 注入 chunk）仍归属框架适配器。

完整 CLI 指南：[`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md)。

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

可选 `package.json` 脚本：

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

Web 模式（默认）在 `127.0.0.1:4193`（支持端口回退）提供 React 报告控制台，且**不需要** Tauri 或 Rust。Desktop 模式仅在传入 `--desktop` 时启动已构建的 Tauri 外壳 — 参见 [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md)、[Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) 与 [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md)。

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

| 参数 | 作用 |
| --- | --- |
| `-j, --json` | 输出稳定的 JSON 文档（`check`、`health`、`baseline`、`diff`） |
| `--threshold <n>` | 当文件包含超过 `<n>` 个选择器时触发警告 / 体积压力提示 |
| `--fail-under <n>` | （`check` / `health`）总分低于 `<n>` 时以状态码 `1` 退出 |
| `--fail-on-regression` | （`diff`）状态为 `regressed` 或 `mixed` 时以状态码 `1` 退出 |
| `--max-size-increase <n%>` | （`diff`）CSS 总体积增长超过限制时失败 |
| `-v, --version` | 打印 CLI 版本 |
| `-h, --help` | 打印帮助信息 |

`check` 报告内容：`syntax`、`empty-rule`、`duplicate-selector`、可选的 `threshold` 问题，以及聚合 `health` 分数。所有匹配文件均完成分析时退出码为 `0`（允许存在警告）；初始化/读取/分析失败或未通过 `--fail-under` 门禁时退出码为 `1`。

`health` 对选择器复杂度、重复率、体积效率、死代码和变量一致性进行评分。它是一项质量信号 — 不保证运行时或视觉效果的绝对正确性。

### Baselines and regression

将版本化快照保存在 `.css-doctor/baseline.json` 中（不包含 CSS 源码），然后使用 `css-doctor diff` 对比 Pull Request：

1. 在 `main` 分支：`css-doctor baseline create "src/**/*.css"` 并提交该文件。
2. 在 PR 上：`css-doctor diff --fail-on-regression --fail-on-new-errors`。
3. 有意变更 CSS 后：重新生成并提交更新后的基线。

可选项目配置：`.css-doctor/config.json`（CLI 参数覆盖配置，配置覆盖默认值）。框架适配器继续复用共享的健康引擎；基线持久化仍由 CLI/CI 负责。

### Optimization intelligence

`optimize` / `split` 基于实测元数据解释流水线决策（页面覆盖率、体积预算、变量隔离、死代码移除、压缩）— 绝不虚构覆盖率。指标将**消除**的字节数与拆分导致的**重分布**字节数区分开来。`fix` 默认仅应用 **Safe** AST 变换（`dead.empty-rule`、`duplicate.declaration`）；Review/Unsafe 规则仅作列出，绝不静默应用。Dry-run 绝不会写入源码或构建产物。

终端输出示例：

```text
css-doctor v1.2.1 · check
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

| 框架 / 工具 | 包 | 安装 |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | 随依赖传递自动安装 |

每个包都在 `docs/packages/<pkg>/overview.<locale>.md` 中提供完整的 9 种语言文档，并在 `packages/<pkg>/README.md` 中提供简洁的 npm 说明卡片。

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

| 适配器 | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | 是 | 是 | 是 | 是 |
| Next.js | 是 | 是 | 是 | 是 |
| Nuxt 4 | 是 | 是 | 是 | 是 |
| Rsbuild / Rspack | 是 | 是 | 是 | 是 |
| Remix 3 runtime | 否 | 是 | 是 | 否 |

Remix 3 没有构建期页面到 CSS 的依赖图。其中间件使用 `sizeBudget`、`isolateVariables`、`minify` 和响应缓存，而非运行时页面覆盖率。

### Selector analysis (GUI)

`css-doctor gui` 运行一次检查，附加一个版本化的 `selectorAnalysis` 部分（核心匹配），并打开 Selector Explorer。这是**静态**分析 — 有关类别覆盖范围、指标定义和限制，请参阅 [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md)。除非调用方附加该部分，否则常规 `css-doctor check` JSON 保持不变。

### Known limitations

- 类辅助函数（`cn`、`clsx`、`cva`、`tv`、`twMerge` 等 — 可设置 `classHelpers` 添加自定义函数）在参数为字面量时会被解析；标识符和插值名称会报告为未知证据。这些情况请提供 `pageUsage` / `forceCommon`。
- 当打包工具暴露本地到输出类名的映射时，Vite、Next 和 Rsbuild 会按使用情况拆分 CSS Modules（设置 `cssModules: false` 可退出）。无法映射全部作用域类名的资源（例如 Rspack 原生 CSS Modules）仍会被跳过。
- Next 路径别名来自 `tsconfig`/`jsconfig` 的 `paths` 以及工作区 `exports`；其他自定义别名需要显式提供 `pageUsage`。
- `pageCoverage.removeUnusedMinConfidence: "high"` 仅移除经运行时覆盖率（`runtimeUnused`）确认为未使用的选择器；默认值 `"medium"` 保持当前的纯静态移除行为。
- `pageCoverage.matching: "precise"` 会在缺少任意必需类名的页面上移除复合选择器（`.btn.primary`）。默认值为 `"conservative"`。
- 带内容哈希的 CSS 资源重写在原地更新 CSS 后，可能会使原文件名的哈希失效（适配器会为拆分后的输出额外生成带哈希的 chunk 文件）。
- `minify: false` 仅禁用 css-doctor 内部的 LightningCSS 压缩；宿主打包工具（Vite/Next/Rsbuild）的 CSS 压缩器仍可能执行压缩，除非一并禁用。
- 预构建原生绑定已针对上文列出的五个已发布三元组完成验证；CI 当前仅构建并测试 Ubuntu 运行器宿主三元组。

发布准备：请参阅 [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md)。

## Configuration reference

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | 启用基于路由的覆盖率分类。 |
| `pageCoverage.minPageRatio` | `number` | `0.5` | 归入 common CSS 的最小页面比例（`0.0`–`1.0`）。 |
| `pageCoverage.forceCommon` | `string[]` | `[]` | 强制保留在 common chunk 中的选择器或类名。 |
| `sizeBudget.enabled` | `boolean` | `true` | 启用按字节预算分割。 |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | 每个输出 chunk 的最大字节数。 |
| `sizeBudget.isolateVariables` | `boolean` | `true` | 优先提取 `:root` 和 Tailwind `@theme` 变量。 |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` 会移除缺少必需类名的复合选择器。 |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | 移除死代码所需的最低置信度（`"high"` 需要 `runtimeUnused`）。 |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | 作为类辅助函数解析的函数名列表。 |
| `cssModules` | `boolean` | `true` | 按使用情况拆分 CSS Modules（Vite、Next、Rsbuild）。 |
| `minify` | `boolean` | production/build value | 使用 LightningCSS 压缩输出的 CSS。 |
| `report` | `boolean` | `true` | 打印覆盖率与分割诊断信息。 |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | 跳过匹配的资源。 |

完整选项集合请参阅各适配器的概览文档。

## License

MIT. 见 [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE)。
