# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Native NAPI-RS-Brücke für die `css-doctor` LightningCSS-Engine.

> **Note**
> `@zealakit/css-doctor-binding` ist ein Low-Level-Nativ-Addon für Node.js. Verwenden Sie für Terminal-Diagnosen `@zealakit/css-doctor-cli`; für die CSS-Chunk-Ausgabe zur Build-Zeit verwenden Sie `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix` oder `@zealakit/css-doctor-rsbuild`.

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

- Vorkompilierte Binaries decken `darwin-arm64`, `darwin-x64`, `linux-x64-gnu`, `linux-x64-musl` und `win32-x64-msvc` ab.
- Die native API ist Low-Level; bevorzugen Sie `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-rsbuild`, `@zealakit/css-doctor-nuxt` oder `@zealakit/css-doctor-remix` für Anwendungs-Builds.
- Bearbeiten Sie generierte `index.js`-, `index.d.ts`-, `index.d.cts`- oder `*.node`-Dateien niemals manuell.

## Full documentation

Siehe die [Projektdokumentation](https://github.com/zealakit/css-doctor/blob/main/README.md) und die [vollständige Übersicht](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md).
