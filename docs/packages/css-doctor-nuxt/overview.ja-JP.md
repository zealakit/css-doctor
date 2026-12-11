# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

`css-doctor` の公式 Nuxt 4 モジュールです。

> **Note**
> このモジュールは本番クライアントビルドでのみ動作し、Nitro SSR は一切変更されません。Vue の scoped スタイルは自動的にスキップされ、Nuxt モジュールのデフォルト `maxChunkSize` は `30 * 1024` バイトです。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-nuxt
```

## Usage

```ts
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  modules: ["@zealakit/css-doctor-nuxt"],
  css: [
    "~/assets/styles-tailwind.css",
    "~/assets/styles-custom.scss",
  ],
  cssDoctor: {
    pageCoverage: { enabled: true, minPageRatio: 0.5 },
    sizeBudget: { enabled: true, maxChunkSize: 30 * 1024, isolateVariables: true },
    minify: true,
    report: true,
  },
  vite: { plugins: [tailwindcss()] },
});
```

## Options

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ページ/クラス単位のカバレッジ分類を有効にします。 |
| `pageCoverage.minPageRatio` | `0.5` | 共通チャンクに含める最小比率（0.0-1.0）。 |
| `pageCoverage.forceCommon` | `[]` | 共通 CSS に強制的に含めるセレクターまたはクラス。 |
| `sizeBudget.enabled` | `true` | バイト予算による分割を有効にします。 |
| `sizeBudget.maxChunkSize` | `30 * 1024` | 出力チャンクあたりの最大バイト数。 |
| `sizeBudget.isolateVariables` | `true` | `:root` および `@theme` 変数を先に抽出します。 |
| `minify` | production | 出力 CSS を LightningCSS で圧縮します。 |
| `report` | `true` | カバレッジとチャンクの診断情報を出力します。 |

## Safety and limitations

- 本番クライアントビルドでのみ実行され、Nitro SSR は変更されません。
- Vue の scoped スタイルはスキップされ、共通チャンクは順序付けられた `@import` 文で読み込まれます。
- Nuxt モジュールのデフォルト `maxChunkSize` は `30 * 1024` バイトです。

## Full documentation

詳細はプロジェクトの[概要](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)と [README](https://github.com/zealakit/css-doctor/blob/main/README.md) を参照してください。

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
