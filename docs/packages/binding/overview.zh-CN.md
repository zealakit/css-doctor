# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

`css-doctor` LightningCSS 引擎的原生 NAPI-RS 桥接层。

> **Note**
> `@zealakit/css-doctor-binding` 是底层的原生 Node.js 插件。终端诊断请使用 `@zealakit/css-doctor-cli`；构建期 CSS 分块输出请使用 `@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-nuxt`、`@zealakit/css-doctor-remix` 或 `@zealakit/css-doctor-rsbuild`。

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

- 预构建二进制文件覆盖 `darwin-arm64`、`darwin-x64`、`linux-x64-gnu`、`linux-x64-musl` 和 `win32-x64-msvc`。
- 原生 API 属于底层接口；应用构建推荐优先使用 `@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-rsbuild`、`@zealakit/css-doctor-nuxt` 或 `@zealakit/css-doctor-remix`。
- 请勿手动修改生成的 `index.js`、`index.d.ts`、`index.d.cts` 或 `*.node` 文件。

## Full documentation

请参阅[项目文档](https://github.com/zealakit/css-doctor/blob/main/README.md)与[完整概览](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)。
