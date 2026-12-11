# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

由 `css-doctor` 框架适配器共享的仅限内部使用的纯辅助函数库。

> **Note**
> 此包不会发布到 npm。它保持为私有 workspace 包：monorepo 构建使用 `workspace:*`，可发布的消费方（CLI、Vite、Next、Rsbuild）会将这些辅助函数打包到各自的输出目录 `dist/` 中。下游安装永远不需要解析 `@zealakit/css-doctor-shared`。

## Overview

此包**不会**挂钩打包器，也**不会**调用原生绑定。它仅包含 Vite、Next 和 Rsbuild 原本完全相同的共享逻辑：

- 字面量 `class` / `className` / `classList` 扫描
- include/exclude 模式匹配
- `minPageRatio` / `maxChunkSize` 边界限制
- 错误字符串化

适配器包继续拥有生命周期、资源输出与路由图的所有权。

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

消费方在 `devDependencies` 中列出此包（`workspace:*`），并在 `tsup` 中将其标记为 `noExternal`，以确保生产包保持自包含。

## License

MIT。参见 [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE)。
