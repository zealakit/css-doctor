# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ランタイム CSS 最適化のための Remix 3 アセットサーバーミドルウェアです。

> **Note**
> Remix 3 にはビルド時のルート対 CSS グラフがないため、`pageCoverage` はサポートされません。サイズ予算による分割では内部的に複数のチャンクが生成される場合がありますが、`withCssDoctorAssets` はリクエストされた URL に対して 1 つの連結された CSS レスポンスを返します。

## Installation

```bash
pnpm add @zealakit/css-doctor-remix
```

## Usage

```ts
import { createAssetServer } from "remix/assets";
import { withCssDoctorAssets } from "@zealakit/css-doctor-remix";

const baseAssets = createAssetServer({
  basePath: "/assets",
  rootDir: process.cwd(),
  allowFiles: ["app/**/public/**", "app/routes.ts"],
  allowPackages: ["remix"],
});

export const assets = withCssDoctorAssets(baseAssets, {
  sizeBudget: {
    enabled: true,
    maxChunkSize: 30 * 1024,
    isolateVariables: true,
  },
  minify: process.env.NODE_ENV === "production",
  cache: { enabled: true, maxEntries: 100 },
  exclude: [/\.module\.(css|scss)$/],
});
```

## Options

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | バイト予算による分割を有効にします。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 出力チャンクあたりの最大バイト数。 |
| `sizeBudget.isolateVariables` | `true` | `:root` および `@theme` 変数を先に抽出します。 |
| `minify` | production | 出力 CSS を LightningCSS で圧縮します。 |

## Safety and limitations

- `pageCoverage` はありません：Remix 3 にはビルド時のルート対 CSS グラフが存在しません。
- サイズ予算による分割では内部的に複数のチャンクが生成される場合がありますが、ミドルウェアはリクエストされた URL に対して**1 つの連結された CSS レスポンス**（変数 + ボディパート）を返します。クライアントはパートごとに個別の HTTP URL を受け取るわけではありません。
- 成功した `text/css` GET レスポンスを最適化し、失敗時は元のレスポンスにフォールバックします。
- URL、ソース ETag、およびコンテンツハッシュに基づく LRU キャッシュを使用します。
- ページ固有のモジュールスタイルシートは、グローバルな document head ではなくコントローラーアクションから読み込んでください。

## Full documentation

詳細はプロジェクトの[概要](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)と [README](https://github.com/zealakit/css-doctor/blob/main/README.md) を参照してください。

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
