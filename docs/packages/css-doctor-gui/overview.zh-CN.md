# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

适用于 CSS Doctor 的本地 **CSS 类名使用情况报告查看器**。

单页界面专注于展示来自 CLI `check` JSON 报告的类名使用频率和按文件统计的出现次数。可作为 `@zealakit/css-doctor-cli` 的可选配套包安装，并通过 `css-doctor gui` 启动。请参阅 [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md)。

> **Note**
> npm 上**没有**名为 `css-doctor` 的包。可执行文件 `css-doctor` 由 `@zealakit/css-doctor-cli` 提供。

## Install

```bash
pnpm add -D @zealakit/css-doctor-gui
# with the CLI executable:
pnpm add -D @zealakit/css-doctor-cli @zealakit/css-doctor-gui
```

## Usage

```bash
css-doctor gui
css-doctor gui "src/**/*.css"
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --desktop
```

`css-doctor gui` 总是会先运行一次现有的 CLI `check`（除非传入 `--report` 直接预加载 JSON 文件而不进行分析），然后使用该次运行的报告打开查看器。

### CSS pattern resolution

与其他读取配置的 CLI 命令遵循相同的项目级解析约定，并通过现有的 `resolveCssFiles` 辅助函数发现文件：

1. 传递给 `css-doctor gui …` 的匹配模式
2. 否则使用 `.css-doctor/config.json` 中的 `patterns`
3. 否则使用项目基准文件中保存的 `config.patterns`（如存在）
4. 否则按顺序使用第一个匹配到文件的默认候选模式：`src/**/*.css`、`styles/**/*.css`、`*.css`，然后是 `**/*.css`（忽略目录与 `check` 相同：`node_modules`、`.git`）

如果仍未匹配到任何文件，启动检查将失败并给出可操作的错误提示。仪表盘会直接展示该错误，而不会静默显示旧报告作为当前运行结果。

你也可以直接运行该包的二进制文件（仅打开查看器；不自动执行检查）：

```bash
pnpm exec css-doctor-gui --help
```

## Architecture

```text
css-doctor gui (CLI)
  → runCheck once
  → write .css-doctor/reports/check-gui-startup.json (+ check-latest on success; gitignored)
  → startGuiServer({ reportPath })
       → React SPA reads GET /api/report
```

- 前端从不导入 Node、NAPI 或 Tauri API。
- GUI 不会生成或上传报告。
- Web 模式**不**依赖 Tauri。
- Desktop 模式复用同一套生产环境 Node 服务器与 SPA；分析仍只在启动前由 CLI 执行一次。

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | 启动 Web 运行时；返回 `{ url, host, port, close }` |
| `launchDesktopApp()` | 启动已构建的 Desktop 应用/二进制文件 |
| `resolveDesktopApp()` | 解析 Desktop 路径但不启动 |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- 绑定 `127.0.0.1`（默认端口 `4193`，除非开启 strict 或自定义端口，否则回退到 `4194–4293`）。
- 由 `dist-server/` 提供构建后的 `dist/` 静态资源和 JSON API。
- 按 Ctrl+C 优雅关闭。

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` 会启动已构建的应用/二进制文件；**不会**回退到 Web 模式。
- 分析仍只在启动前由 CLI 执行一次（不会二次检查）。

## Security model

- 强制要求回环地址（Loopback Host）。
- 不启用 CORS（永不设置 `Access-Control-Allow-Origin`）。
- 不暴露用于管理报告的变更类 API。
- 拦截静态资源路径穿越。
- 日志绝不包含报告内容；路径仅保留文件名并脱敏。

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | 核心 `classes` / `ids` / `tags` / `attributes` 的符号投影 |
| Created In | `analyzeCss` 定义文件路径（绝不从使用位置反推） |
| Used In / Usages / Files | 来自 `css-doctor gui` 标记扫描的 `classUsage.byClass|byId|byTag|byAttribute` |

字面量形式的 class / id / tag / attribute 命中会被确认为已使用。伪类状态（`:hover`、`:focus`）、`cn`/`clsx` 以及 CSS Modules 局部类名不会计入使用统计。

界面中的刷新按钮仅重新获取当前会话报告，不会重新分析 CSS。

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | 传入 glob 模式或在 `.css-doctor/config.json` 中设置 `patterns` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | 重新构建或重装以确保打包的 `dist/` 存在 |
| Port in use | 省略 `--port` 以启用回退端口，或使用 `--strict-port` 并释放端口 |
| `--desktop` fails | 构建桌面应用，或省略 `--desktop` 使用 Web 模式 |

## Compatibility

- 仅支持 CLI 报告 JSON `schemaVersion: 1`（不支持的版本将安全失败）。
- 尽可能与 `@zealakit/css-doctor-cli` 保持相同的次版本号。
