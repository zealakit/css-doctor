# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

`css-doctor` フレームワークアダプター間で共有される内部専用の純粋ヘルパー群。

> **Note**
> このパッケージは npm には公開されません。プライベートな workspace パッケージとして維持され、モノレポのビルドでは `workspace:*` を使用し、公開対象パッケージ（CLI、Vite、Next、Rsbuild）はヘルパーを自身の `dist/` 出力にバンドルします。下流のインストールで `@zealakit/css-doctor-shared` を解決する必要はありません。

## Overview

このパッケージはバンドラーにフック**せず**、ネイティブバインディングも呼び出し**ません**。Vite、Next、Rsbuild で既に完全に同一だったロジックのみを保持します：

- リテラル `class` / `className` / `classList` のスキャン
- include/exclude パターンマッチング
- `minPageRatio` / `maxChunkSize` のクランプ処理
- エラーの文字列化

アダプターパッケージは引き続きライフサイクル、アセット出力、ルートグラフを管理します。

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

利用側のパッケージはこれを `devDependencies`（`workspace:*`）に記載し、`tsup` で `noExternal` に指定することで本番バンドルを自己完結させます。

## License

MIT。[LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE) を参照してください。
