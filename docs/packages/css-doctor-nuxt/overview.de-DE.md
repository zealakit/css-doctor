# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Offizielles Nuxt 4-Modul für `css-doctor`.

> **Note**
> Dieses Modul läuft nur für den Production-Client-Build; Nitro SSR wird niemals verändert. Scoped-Styles in Vue werden automatisch übersprungen, und der Standardwert für `maxChunkSize` im Nuxt-Modul beträgt `30 * 1024` Bytes.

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

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Aktiviert die Seiten-/Klassen-Abdeckungsklassifizierung. |
| `pageCoverage.minPageRatio` | `0.5` | Mindestanteil (0.0-1.0) für den gemeinsamen Chunk. |
| `pageCoverage.forceCommon` | `[]` | Selektoren oder Klassen, die in das gemeinsame CSS gezwungen werden. |
| `sizeBudget.enabled` | `true` | Aktiviert das Aufteilen nach Byte-Budget. |
| `sizeBudget.maxChunkSize` | `30 * 1024` | Maximale Bytes pro ausgegebenem Chunk. |
| `sizeBudget.isolateVariables` | `true` | Extrahiert zuerst `:root`- und `@theme`-Variablen. |
| `minify` | production | Minimiert ausgegebenes CSS mit LightningCSS. |
| `report` | `true` | Gibt Abdeckungs- und Chunk-Diagnosen aus. |

## Safety and limitations

- Läuft nur für den Production-Client-Build; Nitro SSR wird niemals verändert.
- Scoped-Styles in Vue werden übersprungen und gemeinsame Chunks über geordnete `@import`-Anweisungen geladen.
- Der Standardwert für `maxChunkSize` im Nuxt-Modul beträgt `30 * 1024` Bytes.

## Full documentation

Weitere Details finden Sie in der [Projektübersicht](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md) und im [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
