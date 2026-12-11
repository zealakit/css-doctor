# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Vite/Rollup-Plugin für `css-doctor` zur CSS-Optimierung nach Seitenabdeckung und Größenbudget.

> **Note**
> Lazy-Route-Chunks machen die Seitenabdeckung effektiv. CSS Modules und Vue-Scoped-Styles werden automatisch geschützt, und seitenspezifisches CSS wird über einen kleinen Page-Chunk-Loader geladen.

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
| `pageCoverage.enabled` | `true` | Klassifizierung der Seiten-/Klassenabdeckung aktivieren. |
| `pageCoverage.minPageRatio` | `0.5` | Mindestanteil (0.0-1.0) für den Common-Chunk. |
| `pageCoverage.forceCommon` | `[]` | Selektoren oder Klassen, die in das Common-CSS gezwungen werden. |
| `sizeBudget.enabled` | `true` | Aufteilung nach Byte-Budget aktivieren. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Maximale Byteanzahl pro erzeugtem Chunk. |
| `sizeBudget.isolateVariables` | `true` | Variablen `:root` und `@theme` zuerst extrahieren. |
| `minify` | production | Ausgegebenes CSS mit LightningCSS minifizieren. |
| `report` | `true` | Abdeckungs- und Chunk-Diagnosen ausgeben. |
| `exclude` | CSS Modules safety | Passende CSS-Assets überspringen. |

## Safety and limitations

- Unterstützt Vite, React, Vue, Svelte, Astro, TanStack Start und TanStack Router.
- Lazy-Route-Chunks machen die Seitenabdeckung effektiv.
- CSS Modules und Vue-Scoped-Styles werden geschützt; Seiten-CSS wird über einen kleinen Page-Chunk-Loader geladen.

## Full documentation

Projektübersicht: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

## License

MIT. Siehe [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
