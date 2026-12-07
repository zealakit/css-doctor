<div align="center">

# @zealakit/css-doctor-remix

**用于运行时 CSS 优化的 Remix 3 Asset Server 中间件。**

[English](https://github.com/zealakit/css-doctor/blob/main/packages/css-doctor-remix/README.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/packages/css-doctor-remix/README_VI.md) | [简体中文](https://github.com/zealakit/css-doctor/blob/main/packages/css-doctor-remix/README_CN.md)

</div>

---

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg)

## 安装

```bash
pnpm add @zealakit/css-doctor-remix
```

## 使用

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

## 配置

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | 启用按字节预算分割。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 每个 chunk 的最大字节数。 |
| `sizeBudget.isolateVariables` | `true` | 先提取 `:root` 与 `@theme` 变量。 |
| `minify` | production | 使用 LightningCSS 压缩输出 CSS。 |

## 安全与限制

- 不支持 pageCoverage：Remix 3 没有构建期 route-to-CSS 图。
- Size budget 可能在内部拆成多个 chunk，但中间件仍返回**单个拼接后的 CSS
  响应**（变量 + body parts），不会为每个 part 暴露独立 HTTP URL。
- 优化成功的 text/css GET 响应，失败时回退原始响应。
- 使用基于 URL、源 ETag 和内容哈希的 LRU 缓存。
- 按 controller action 加载页面 module 样式，不要硬编码到全局 document head。

## 完整文档

项目 README：[English](https://github.com/zealakit/css-doctor/blob/main/README.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/README_VI.md) | [简体中文](https://github.com/zealakit/css-doctor/blob/main/README_CN.md)
