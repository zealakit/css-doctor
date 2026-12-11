# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Internal-only pure helpers shared by `css-doctor` framework adapters.

> **Note**
> This package is not published to npm. It stays a private workspace package: monorepo builds use `workspace:*`, and publishable consumers (CLI, Vite, Next, Rsbuild) bundle the helpers into their own `dist/` output. Downstream installs never need to resolve `@zealakit/css-doctor-shared`.

## Overview

This package does **not** hook bundlers and does **not** call the native binding. It only holds logic that Vite, Next, and Rsbuild already shared verbatim:

- literal `class` / `className` / `classList` scanning
- include/exclude pattern matching
- `minPageRatio` / `maxChunkSize` clamping
- error stringification

Adapter packages keep ownership of lifecycle, asset emission, and route graphs.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Consumers list this package under `devDependencies` (`workspace:*`) and mark it `noExternal` in `tsup` so production bundles remain self-contained.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
