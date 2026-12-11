# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ຕົວເຊື່ອມຕໍ່ NAPI-RS ແບບ native ສຳລັບເຄື່ອງຈັກ LightningCSS ຂອງ `css-doctor`.

> **Note**
> `@zealakit/css-doctor-binding` ເປັນ native Node.js addon ລະດັບຕ່ຳ. ສຳລັບການກວດວິເຄາະໃນ terminal, ໃຫ້ໃຊ້ `@zealakit/css-doctor-cli`; ສຳລັບການແຍກ chunk CSS ຕອນ build, ໃຫ້ໃຊ້ `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, ຫຼື `@zealakit/css-doctor-rsbuild`.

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

- ໄບນາຣີທີ່ສ້າງໄວ້ແລ້ວຮອງຮັບ `darwin-arm64`, `darwin-x64`, `linux-x64-gnu`, `linux-x64-musl`, ແລະ `win32-x64-msvc`.
- Native API ເປັນລະດັບຕ່ຳ; ຄວນໃຊ້ `@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-rsbuild`, `@zealakit/css-doctor-nuxt`, ຫຼື `@zealakit/css-doctor-remix` ສຳລັບການ build ແອັບພລິເຄຊັນ.
- ຢ່າແກ້ໄຂໄຟລ໌ທີ່ຖືກສ້າງຂຶ້ນໂດຍອັດຕະໂນມັດເຊັ່ນ `index.js`, `index.d.ts`, `index.d.cts`, ຫຼື `*.node` ດ້ວຍມື.

## Full documentation

ເບິ່ງ[ເອກະສານໂຄງການ](https://github.com/zealakit/css-doctor/blob/main/README.md) ແລະ [ພາບລວມສະບັບເຕັມ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md).
