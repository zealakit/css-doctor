# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Remix 3 Asset-Server-Middleware zur Laufzeit-CSS-Optimierung.

> **Note**
> Remix 3 verfügt über keinen Build-Zeit-Route-zu-CSS-Graphen, daher wird `pageCoverage` nicht unterstützt. Das Aufteilen nach Größenbudget kann mehrere interne Chunks erzeugen, aber `withCssDoctorAssets` gibt dennoch eine einzige zusammengefügte CSS-Antwort für die angeforderte URL zurück.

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

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | Aktiviert das Aufteilen nach Byte-Budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Maximale Bytes pro ausgegebenem Chunk. |
| `sizeBudget.isolateVariables` | `true` | Extrahiert zuerst `:root`- und `@theme`-Variablen. |
| `minify` | production | Minimiert ausgegebenes CSS mit LightningCSS. |

## Safety and limitations

- Kein `pageCoverage`: Remix 3 hat keinen Build-Zeit-Route-zu-CSS-Graphen.
- Das Aufteilen nach Größenbudget kann mehrere interne Chunks erzeugen, aber die Middleware gibt dennoch **eine zusammengefügte CSS-Antwort** für die angeforderte URL zurück (Variablen + Body-Teile). Clients erhalten keine separaten HTTP-URLs pro Teil.
- Optimiert erfolgreiche `text/css`-GET-Antworten und fällt bei Fehlern auf die ursprüngliche Antwort zurück.
- Verwendet einen LRU-Cache basierend auf URL, Quell-ETag und Inhalts-Hash.
- Laden Sie seitenspezifische Modul-Stylesheets aus Controller-Aktionen und nicht über einen globalen Document-Head.

## Full documentation

Weitere Details finden Sie in der [Projektübersicht](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md) und im [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
