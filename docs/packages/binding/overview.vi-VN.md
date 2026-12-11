# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Cầu nối NAPI-RS native cho engine LightningCSS của `css-doctor`.

> **Note**
> `@zealakit/css-doctor-binding` là addon Node.js native cấp thấp. Để chẩn đoán từ terminal, hãy dùng `@zealakit/css-doctor-cli`; để tách chunk CSS lúc build, hãy dùng `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, hoặc `@zealakit/css-doctor-rsbuild`.

## Installation

```bash
pnpm add @zealakit/css-doctor-binding
```

## Usage

```ts
import { analyzeCss, optimizeCss } from "@zealakit/css-doctor-binding";

const analysis = analyzeCss(".card { color: red; }");

const result = optimizeCss({
  cssContent: ".card { color: red; } :root { --brand: red; }",
  pageUsage: { home: ["card"] },
  pageCoverage: { enabled: true, minPageRatio: 0.5 },
  sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
  minify: true,
});

console.log(analysis.stats.selectorCount);
console.log(result.chunks);
```

## Safety and limitations

- Binary dựng sẵn hỗ trợ `darwin-arm64`, `darwin-x64`, `linux-x64-gnu`, `linux-x64-musl` và `win32-x64-msvc`.
- API native ở mức thấp; nên dùng `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-rsbuild`, `@zealakit/css-doctor-nuxt` hoặc `@zealakit/css-doctor-remix` cho build ứng dụng.
- Không chỉnh tay các tệp `index.js`, `index.d.ts`, `index.d.cts` hoặc `*.node` được sinh tự động.

## Full documentation

Xem [tài liệu dự án](https://github.com/zealakit/css-doctor/blob/main/README.md) và [tổng quan đầy đủ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md).
