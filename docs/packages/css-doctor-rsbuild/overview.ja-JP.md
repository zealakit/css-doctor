# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ページカバレッジとサイズバジェットに基づく `css-doctor` の CSS 分割のための Rsbuild/Rspack 統合。

> **Note**
> このプラグインは Rspack バンドラーを使用した本番ビルド時に実行されます。CSS Modules とフレームワークの scoped スタイルは変更されません。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-rsbuild
```

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginCssDoctor } from "@zealakit/css-doctor-rsbuild";

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginCssDoctor({
      pageCoverage: { enabled: true, minPageRatio: 0.5 },
      sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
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
| `pageUsage` | scanned | オプションの明示的なページ対クラスマップ。エントリポイントのスキャン結果とマージされます。 |
| `onDiagnostics` | — | ビルド診断を受け取るコールバック。失敗はログに記録され、例外はスローされません。 |
| `exclude` | CSS Modules safety | 一致する CSS アセットをスキップします。 |

## Safety and limitations

- 本番ビルド専用です。Rspack バンドラーで動作します。
- ピア範囲 `@rsbuild/core >=1` は広く維持されています。
- CSS Modules とフレームワークの scoped スタイルは変更されません。
- `minify: false` は LightningCSS の出力を読みやすく保ちます。ホストの Rspack CSS ミニファイアーは常に削除できるとは限らないため、正確な可読アセットが必要な場合は Rsbuild 設定でホストの CSS 圧縮を無効にしてください。

## Full documentation

プロジェクト概要: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)

## License

MIT。[LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE) を参照してください。
