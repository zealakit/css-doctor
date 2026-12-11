# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Нативный NAPI-RS мост для движка LightningCSS в `css-doctor`.

> **Note**
> `@zealakit/css-doctor-binding` — это низкоуровневый нативный аддон Node.js. Для диагностики в терминале используйте `@zealakit/css-doctor-cli`; для разбиения CSS на чанки во время сборки используйте `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix` или `@zealakit/css-doctor-rsbuild`.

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

- Готовые бинарные файлы поддерживают `darwin-arm64`, `darwin-x64`, `linux-x64-gnu`, `linux-x64-musl` и `win32-x64-msvc`.
- Нативный API является низкоуровневым; для сборки приложений используйте `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-rsbuild`, `@zealakit/css-doctor-nuxt` или `@zealakit/css-doctor-remix`.
- Никогда не редактируйте сгенерированные файлы `index.js`, `index.d.ts`, `index.d.cts` или `*.node` вручную.

## Full documentation

См. [документацию проекта](https://github.com/zealakit/css-doctor/blob/main/README.md) и [полный обзор](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md).
