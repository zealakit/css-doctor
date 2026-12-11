# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ページカバレッジとサイズバジェットに基づく `css-doctor` の CSS 最適化用 Vite/Rollup プラグイン。

> **Note**
> 遅延読み込みのルートチャンクによりページカバレッジが有効に機能します。CSS Modules と Vue の scoped スタイルは自動的に保護され、ページ固有の CSS は小さな page-chunk ローダーによって読み込まれます。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-vite
```

## Usage

```ts
import { defineConfig } from "vite";
import { cssDoctor } from "@zealakit/css-doctor-vite";

export default defineConfig({
  plugins: [
    cssDoctor({
      pageCoverage: {
        enabled: true,
        minPageRatio: 0.5,
        forceCommon: [".app-shell", ".nav-link"],
      },
      sizeBudget: {
        enabled: true,
        maxChunkSize: 40 * 1024,
        isolateVariables: true,
      },
      report: true,
    }),
  ],
});
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ページおよびクラスのカバレッジ分類を有効にします。 |
| `pageCoverage.minPageRatio` | `0.5` | 共通チャンクに含める最小比率（0.0-1.0）。 |
| `pageCoverage.forceCommon` | `[]` | 共通 CSS に強制的に含めるセレクターまたはクラス。 |
| `sizeBudget.enabled` | `true` | バイトバジェットによる分割を有効にします。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 出力される各チャンクの最大バイト数。 |
| `sizeBudget.isolateVariables` | `true` | `:root` および `@theme` 変数を最初に抽出します。 |
| `minify` | production | 出力される CSS を LightningCSS で圧縮します。 |
| `report` | `true` | カバレッジとチャンクの診断情報を出力します。 |
| `exclude` | CSS Modules safety | 一致する CSS アセットをスキップします。 |

## Safety and limitations

- Vite、React、Vue、Svelte、Astro、TanStack Start、TanStack Router をサポートします。
- 遅延読み込みのルートチャンクによりページカバレッジが効果的になります。
- CSS Modules と Vue の scoped スタイルは保護されます。ページ CSS は小さな page-chunk ローダーによって読み込まれます。

## Full documentation

プロジェクト概要: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)

## License

MIT。[LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE) を参照してください。
