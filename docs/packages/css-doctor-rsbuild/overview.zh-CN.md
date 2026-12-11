# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

用于 `css-doctor` 页面覆盖率与体积预算 CSS 分割的 Rsbuild/Rspack 集成。

> **Note**
> 此插件在使用 Rspack bundler 的生产构建期间运行。CSS Modules 与框架 scoped styles 不会被修改。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-rsbuild
```

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginCssDoctor } from "@zealakit/css-doctor-rsbuild";

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginCssDoctor({
      pageCoverage: { enabled: true, minPageRatio: 0.5 },
      sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
      report: true,
    }),
  ],
});
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | 启用页面/class 覆盖率分类。 |
| `pageCoverage.minPageRatio` | `0.5` | 进入 common chunk 的最小比例（0.0-1.0）。 |
| `pageCoverage.forceCommon` | `[]` | 强制保留在 common CSS 中的 selector 或 class。 |
| `sizeBudget.enabled` | `true` | 启用按字节预算分割。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 每个输出 chunk 的最大字节数。 |
| `sizeBudget.isolateVariables` | `true` | 优先提取 `:root` 与 `@theme` 变量。 |
| `minify` | production | 使用 LightningCSS 压缩输出 CSS。 |
| `report` | `true` | 输出覆盖率和 chunk 诊断信息。 |
| `pageUsage` | scanned | 可选的显式页面到 class 映射；与入口扫描结果合并。 |
| `onDiagnostics` | — | 接收构建诊断信息的回调；失败仅记录日志，不会抛出异常。 |
| `exclude` | CSS Modules safety | 跳过匹配的 CSS 资源。 |

## Safety and limitations

- 仅用于生产构建；适用于 Rspack bundler。
- peer 范围 `@rsbuild/core >=1` 保持宽泛。
- 不会修改 CSS Modules 与框架 scoped styles。
- `minify: false` 可保持 LightningCSS 输出可读；宿主 Rspack CSS 压缩器并非总能移除 — 当需要精确的可读资源时，建议在 Rsbuild 配置中禁用宿主 CSS 压缩。

## Full documentation

项目概览: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)

## License

MIT。参见 [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE)。
