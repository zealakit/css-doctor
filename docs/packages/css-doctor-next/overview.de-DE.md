# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Next.js App Router- und Pages Router-Integration für `css-doctor`.

> **Note**
> `withCssDoctor` behält Ihren bestehenden `webpack`-Callback bei und gilt nur für den Production-Client-Build. CSS Modules werden automatisch übersprungen, und Turbopack (`--turbopack`) wird noch nicht unterstützt.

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

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Aktiviert die Seiten-/Klassen-Abdeckungsklassifizierung. |
| `pageCoverage.minPageRatio` | `0.5` | Mindestanteil (0.0-1.0) für den gemeinsamen Chunk. |
| `pageCoverage.forceCommon` | `[]` | Selektoren oder Klassen, die in das gemeinsame CSS gezwungen werden. |
| `sizeBudget.enabled` | `true` | Aktiviert das Aufteilen nach Byte-Budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Maximale Bytes pro ausgegebenem Chunk. |
| `sizeBudget.isolateVariables` | `true` | Extrahiert zuerst `:root`- und `@theme`-Variablen. |
| `minify` | production | Minimiert ausgegebenes CSS mit LightningCSS. |
| `report` | `true` | Gibt Abdeckungs- und Chunk-Diagnosen aus. |
| `exclude` | CSS Modules safety | Überspringt passende CSS-Assets. |

## Safety and limitations

- Behält den bestehenden `webpack`-Callback bei und gilt nur für den Production-Client-Build.
- CSS Modules werden automatisch übersprungen; gemeinsame Chunks bleiben über `@import`-Wrapper verknüpft.
- Turbopack wird noch **nicht** unterstützt. `withCssDoctor` bindet sich nur an die webpack-Client-Production-Kompilierung; Builds mit `--turbopack` führen kein CSS-Splitting aus.
- Der Peer-Bereich `next >=13` ist absichtlich breit gewählt.

## Full documentation

Weitere Details finden Sie in der [Projektübersicht](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md) und im [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
