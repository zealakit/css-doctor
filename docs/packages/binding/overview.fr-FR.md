# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Pont natif NAPI-RS pour le moteur LightningCSS de `css-doctor`.

> **Note**
> `@zealakit/css-doctor-binding` est un module natif Node.js bas niveau. Pour les diagnostics en terminal, utilisez `@zealakit/css-doctor-cli` ; pour l'émission de chunks CSS lors du build, utilisez `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix` ou `@zealakit/css-doctor-rsbuild`.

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

- Les binaires précompilés couvrent `darwin-arm64`, `darwin-x64`, `linux-x64-gnu`, `linux-x64-musl` et `win32-x64-msvc`.
- L'API native est bas niveau ; privilégiez `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-rsbuild`, `@zealakit/css-doctor-nuxt` ou `@zealakit/css-doctor-remix` pour les builds d'application.
- Ne modifiez jamais manuellement les fichiers générés `index.js`, `index.d.ts`, `index.d.cts` ou `*.node`.

## Full documentation

Consultez la [documentation du projet](https://github.com/zealakit/css-doctor/blob/main/README.md) et l'[aperçu complet](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md).
