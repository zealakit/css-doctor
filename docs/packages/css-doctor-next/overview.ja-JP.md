# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Next.js App Router および Pages Router 向けの `css-doctor` 統合パッケージです。

> **Note**
> `withCssDoctor` は既存の `webpack` コールバックを保持し、本番クライアントビルドにのみ適用されます。CSS Modules は自動的にスキップされ、Turbopack（`--turbopack`）はまだサポートされていません。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-next
```

## Usage

```ts
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  { reactStrictMode: true },
  {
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
  },
);
```

## Options

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ページ/クラス単位のカバレッジ分類を有効にします。 |
| `pageCoverage.minPageRatio` | `0.5` | 共通チャンクに含める最小比率（0.0-1.0）。 |
| `pageCoverage.forceCommon` | `[]` | 共通 CSS に強制的に含めるセレクターまたはクラス。 |
| `sizeBudget.enabled` | `true` | バイト予算による分割を有効にします。 |
| `sizeBudget.maxChunkSize` | `60 * 1024` | 出力チャンクあたりの最大バイト数。 |
| `sizeBudget.isolateVariables` | `true` | `:root` および `@theme` 変数を先に抽出します。 |
| `minify` | production | 出力 CSS を LightningCSS で圧縮します。 |
| `report` | `true` | カバレッジとチャンクの診断情報を出力します。 |
| `exclude` | CSS Modules safety | 一致する CSS アセットをスキップします。 |

## Safety and limitations

- 既存の `webpack` コールバックを保持し、本番クライアントビルドにのみ適用されます。
- CSS Modules は自動的にスキップされ、共通チャンクは `@import` ラッパー経由でリンクされたままになります。
- Turbopack はまだサポートされて**いません**。`withCssDoctor` は webpack の本番クライアントコンパイルにのみ接続されるため、`--turbopack` を使用したビルドでは CSS 分割は実行されません。
- peer 依存範囲 `next >=13` は意図的に広く設定されています。

## Full documentation

詳細はプロジェクトの[概要](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)と [README](https://github.com/zealakit/css-doctor/blob/main/README.md) を参照してください。

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
