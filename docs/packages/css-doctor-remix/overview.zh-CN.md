# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

用于运行时 CSS 优化的 Remix 3 Asset Server 中间件。

> **Note**
> Remix 3 没有构建期 route-to-CSS 图，因此不支持 `pageCoverage`。按大小预算分割可能会在内部生成多个 chunk，但 `withCssDoctorAssets` 仍会为请求的 URL 返回单个拼接后的 CSS 响应。

## Installation

```bash
pnpm add @zealakit/css-doctor-remix
```

## Usage

```ts
import { createAssetServer } from "remix/assets";
import { withCssDoctorAssets } from "@zealakit/css-doctor-remix";

const baseAssets = createAssetServer({
  basePath: "/assets",
  rootDir: process.cwd(),
  allowFiles: ["app/**/public/**", "app/routes.ts"],
  allowPackages: ["remix"],
});

export const assets = withCssDoctorAssets(baseAssets, {
  sizeBudget: {
    enabled: true,
    maxChunkSize: 30 * 1024,
    isolateVariables: true,
  },
  minify: process.env.NODE_ENV === "production",
  cache: { enabled: true, maxEntries: 100 },
  exclude: [/\.module\.(css|scss)$/],
});
```

## Options

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | 启用按字节预算分割。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 每个输出 chunk 的最大字节数。 |
| `sizeBudget.isolateVariables` | `true` | 先提取 `:root` 与 `@theme` 变量。 |
| `minify` | production | 使用 LightningCSS 压缩输出 CSS。 |

## Safety and limitations

- 不支持 `pageCoverage`：Remix 3 没有构建期 route-to-CSS 图。
- Size budget 可能在内部拆成多个 chunk，但中间件仍返回**单个拼接后的 CSS 响应**（变量 + body parts），不会为每个 part 暴露独立 HTTP URL。
- 优化成功的 `text/css` GET 响应，失败时回退原始响应。
- 使用基于 URL、源 ETag 和内容哈希的 LRU 缓存。
- 按 controller action 加载页面 module 样式，不要硬编码到全局 document head。

## Full documentation

请参阅项目[概览](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)和 [README](https://github.com/zealakit/css-doctor/blob/main/README.md) 了解完整详情。

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
