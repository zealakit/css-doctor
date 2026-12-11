# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

Remix 3 asset-server middleware for runtime CSS optimization and size-budget splitting.

> **Note**
> Remix 3 has no build-time route-to-CSS graph, so `pageCoverage` is not supported. Size-budget splitting may produce multiple internal chunks, but `withCssDoctorAssets` still returns one concatenated CSS response for the requested URL.

## Quick Start

```bash
pnpm add @zealakit/css-doctor-remix
```

```ts
import { createAssetServer } from "remix/assets";
import { withCssDoctorAssets } from "@zealakit/css-doctor-remix";

const baseAssets = createAssetServer({ basePath: "/assets", rootDir: process.cwd() });

export const assets = withCssDoctorAssets(baseAssets, {
  sizeBudget: { enabled: true, maxChunkSize: 30 * 1024, isolateVariables: true },
  minify: process.env.NODE_ENV === "production",
  cache: { enabled: true, maxEntries: 100 },
});
```

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
