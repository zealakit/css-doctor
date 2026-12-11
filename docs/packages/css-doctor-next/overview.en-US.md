# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Next.js App Router and Pages Router integration for `css-doctor`.

> **Note**
> `withCssDoctor` preserves your existing `webpack` callback and applies only to the production client build. CSS Modules are skipped automatically, and Turbopack (`--turbopack`) is not supported yet.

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

| Option | Default | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Enable page/class coverage classification. |
| `pageCoverage.minPageRatio` | `0.5` | Minimum ratio (0.0-1.0) for the common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selectors or classes forced into common CSS. |
| `sizeBudget.enabled` | `true` | Enable byte-budget splitting. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Maximum bytes per emitted chunk. |
| `sizeBudget.isolateVariables` | `true` | Extract `:root` and `@theme` variables first. |
| `minify` | production | Minify emitted CSS with LightningCSS. |
| `report` | `true` | Print coverage and chunk diagnostics. |
| `exclude` | CSS Modules safety | Skip matching CSS assets. |

## Safety and limitations

- Preserves the existing `webpack` callback and applies only to the production client build.
- CSS Modules are skipped automatically; common chunks remain linked through `@import` wrappers.
- Turbopack is **not** supported yet. `withCssDoctor` only attaches to the webpack client production compilation; builds with `--turbopack` will not run CSS splitting.
- Peer range `next >=13` is intentionally broad.

## Full documentation

See the project [Overview](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) and [README](https://github.com/zealakit/css-doctor/blob/main/README.md) for full details.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
