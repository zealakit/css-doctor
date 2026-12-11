# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

`css-doctor` LightningCSS エンジン向けのネイティブ NAPI-RS ブリッジです。

> **Note**
> `@zealakit/css-doctor-binding` は低レベルのネイティブ Node.js アドオンです。ターミナル診断には `@zealakit/css-doctor-cli` を、ビルド時の CSS チャンク出力には `@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-nuxt`、`@zealakit/css-doctor-remix`、または `@zealakit/css-doctor-rsbuild` を使用してください。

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

- ビルド済みバイナリは `darwin-arm64`、`darwin-x64`、`linux-x64-gnu`、`linux-x64-musl`、`win32-x64-msvc` に対応しています。
- ネイティブ API は低レベルです。アプリケーションビルドには `@zealakit/css-doctor-vite`、`@zealakit/css-doctor-next`、`@zealakit/css-doctor-rsbuild`、`@zealakit/css-doctor-nuxt`、または `@zealakit/css-doctor-remix` の利用を推奨します。
- 自動生成された `index.js`、`index.d.ts`、`index.d.cts`、`*.node` ファイルを手動で編集しないでください。

## Full documentation

[プロジェクトドキュメント](https://github.com/zealakit/css-doctor/blob/main/README.md)および[詳細概要](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)を参照してください。
