# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

CLI 分析运行与 GUI 查看器之间的共享契约。优先复用现有的 CLI JSON 信封，而不是引入第二套 schema。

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
| Adapters | 构建期优化/拆分；**不**写入 GUI/CLI 报告文件 |
| Core | 唯一的 CSS 分析 / 健康度 / 优化 / 回归引擎 |
| Binding | 通过 NAPI 暴露 Core 结果 |
| CLI | 编排运行（包括 `gui` 自动检查）；可选原子持久化 |
| GUI | CLI 预加载报告的只读查看器；不重新分析 |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | 是 | 提交用于回归门禁 |
| CLI config | `.css-doctor/config.json` | 用户 / 工具 | N/A | 可选提交 |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` 成功时 | 是 | 忽略 (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui`（每次运行） | 是 | 忽略 |
| Explicit run envelope | 来自 `--out` / optimize `--report` 的路径 | CLI | 是 | 取决于路径 |
| GuiReport session | 内存 HTTP 会话 | GUI 服务器预加载 | N/A | N/A |

**不要**将整个 `.css-doctor/` 目录加入 `.gitignore`：基线和配置是有意保留的项目输入。只有生成的 `reports/`（以及临时/备份兄弟文件）才属于 `.gitignore`。

## 2. Shared contract (reuse)

**GUI 的规范来源：** 包含以下字段的 CLI JSON 信封：

- `schemaVersion`（数字；当前为 `1`）
- `command`（`check` | `health` | `optimize` | `split` | `diff`）
- 这些信封上已有的 Core 派生载荷

**展示投影：** 通过 `packages/css-doctor-gui/shared/` 中的 `normalizeUnknownReport` 生成 `GuiReport`（`GUI_REPORT_SCHEMA_VERSION = 1`）。它是一个投影，而不是第二套分析 schema。

命令形状各不相同（而非单一巨型报告）：

- `check` — 文件 + `analyzeCss` 结果 + 可选聚合 `health`
- `health` — 健康度信封（+ 可选 fail-under）
- `optimize` / `split` — 按文件的优化报告 + chunks
- `diff` — 相对于基线的回归载荷
- `baseline` / `fix` — 目前 GUI normalize 不加载

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| 此命令中不包含的部分 | `GuiReport` 字段为 `null` |
| 存在但为空列表 | 来自 Core/CLI 的 `[]` / 空对象 |
| 不支持的 CLI schema | 加载错误 `incompatible_schema` / `unsupported_format` |
| 不完整 / 不可读文件 | 加载错误；保留先前的会话 |

### Compatibility policy

- GUI 仅接受 CLI `schemaVersion === 1`。
- 未知的未来版本执行失败关闭（不静默迁移）。
- 缺少可选部分的旧信封仍可查看，对应部分为 `null`。
- CLI `schemaVersion` 和 GUI 展示 `schemaVersion` 是独立的命名空间（目前均为 `1`）。

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`：

1. 序列化信封 JSON。
2. 在同一文件系统上写入临时文件。
3. 重命名到目标位置。
4. `--out` 写入成功**或**失败信封。
5. `--save` **仅在** `success === true` 时刷新 `<command>-latest.json`（失败的运行不会覆盖上一次成功的最新结果）。

除非设置了 `--json`，否则 stdout 行为保持不变。持久化为可选开启（opt-in）。

## 4. GUI startup & read

- `css-doctor gui` 像其他项目感知的 CLI 命令一样解析 CSS 模式（CLI 参数 → `.css-doctor/config.json` `patterns` → 基线 `config.patterns`），然后仅在匹配真实样式表时通过 `resolveCssFiles` 探测文档化的候选路径。
- CLI 运行一次 `runCheck`，写入 `check-gui-startup.json`，仅在成功时更新 `check-latest.json`，然后使用该路径启动 GUI。
- GUI 仅针对预加载的会话暴露 `GET /api/report`。
- 手动加载/上传/生成/发现路由不属于查看器 API。
- 浏览器刷新会重新获取会话；不会重新运行 `check`。

## 5. CLI ↔ GUI package integration (Phase 8)

- 可执行文件：来自 `@zealakit/css-doctor-cli` 的 `css-doctor`。
- 可选包：`@zealakit/css-doctor-gui`（CLI 的可选 peerDependency）。
- `css-doctor gui` 从**项目** `node_modules`（然后是祖先目录 / CLI 位置）解析 `@zealakit/css-doctor-gui/server`。无硬编码的 monorepo 路径。
- 缺少包 → 安装提示（`pnpm add -D @zealakit/css-doctor-gui`，按包管理器适配）。
- 仅在运行 `gui` 命令时加载 GUI。

## 6. Selector analysis contract (Phase 4)

作为 `selectorAnalysis` 嵌套在 `check` 信封下（独立于 CLI `schemaVersion`）：

| Field | Notes |
| --- | --- |
| `schemaVersion` | 当前为 `1`（`SELECTOR_ANALYSIS_SCHEMA_VERSION`） |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | 来自 Core 匹配行的聚合计数（见下文） |
| `selectors[]` | 按选择器的定义 + 使用记录（独立） |
| `symbols` | 用于 GUI 列的可选 class/id/tag/attribute 集合 |
| `scannedFiles` / `elementsScanned` / `notes` | 扫描上下文 |

### Metric counting rules

- **totalSelectors** — 不同的选择器文本数量。
- **totalDefinitions** — 定义出现次数总和（非使用次数）。
- **confirmedUsages** / **confirmedMatchedElements** — 仅统计 `confidence === "confirmed"`；partial/unresolved/unused 贡献为 0。
- **distinctUsageFiles** — 来自 `usageByFile` 的唯一路径；当按文件路径不可用时为 `null`。
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — 按 `status` 统计的选择器数量。
- 定义绝不计入使用次数。部分匹配绝不计为已确认使用。同一源码出现位置不会因重叠提取器而被重复计数。

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| 包含 `selectorAnalysis` v1 | 规范化为 `GuiCssAnalysis.selectorAnalysis` |
| 仅包含 `classUsage.byClass` | `completeness: "legacy-class-only"`；`selectors[]` 为空 |
| 两者均缺失 | `selectorAnalysis: null` |
| 未来的 `selectorAnalysis.schemaVersion` | 失败关闭：`completeness: "absent"`，提供可操作说明，不捏造行 |

规范的 TypeScript 辅助函数位于 `@zealakit/css-doctor-shared`（`buildSelectorAnalysisReport`、`parseSelectorAnalysis`）。Rust Core 仍是匹配的唯一真实来源；CLI/GUI 不得重新匹配。

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt 仍将 **class token** `pageUsage` 传入 `optimizeCss` / `splitCssByPages` 以进行页面覆盖率拆分。该路径有意基于类，且**不**写入 CLI/GUI 选择器报告。Phase 4 中未添加适配器本地的选择器匹配。

## 7. GUI Selector Explorer (Phase 5)

GUI 仪表板将 `selectorAnalysis` 投影为 Selector Explorer：

- 概览指标来自规范 `metrics`（不在 React 中重新计算）。
- 单一统一表格：Selector、Type、Status、Usages、Files、Created In、Used In。
- 可展开的行详情，用于查看 partial/unresolved 说明与限制。
- 客户端搜索 / 类别 / 状态筛选和可排序列。
- 仅包含 `classUsage` 的旧报告仍可查看，显示 `completeness: "legacy-class-only"` 及明确的覆盖受限横幅。
- 刷新仅重新获取会话报告；不会重新运行分析。

## 8. Validation notes (Phase 6)

- 聚合 `selectorAnalysis.metrics` 必须与按选择器行保持一致（仅在 `confidence === "confirmed"` 时计入已确认使用）。
- Core 为已确认匹配输出 `usageByFile` 路径；聚合 `distinctUsageFiles` 由这些路径推导（仅在路径缺失时为 `null`）。
- 适配器无需输出 `selectorAnalysis`；GUI 启动时会输出。

覆盖矩阵：[`selector-analysis.zh-CN.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md)。

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- 新的 GUI 页面 / 编辑器 / 自动修复执行
- 适配器 GUI 选项（`gui.enabled`、hooks 等）
- 用新的巨型 schema 替换 CLI JSON
- Web 端要求 Tauri
- 数据库或后台报告服务
- 将 GUI 设为 CLI 的必需依赖
- 在本阶段将页面覆盖率拆分从 class token 迁移出去
