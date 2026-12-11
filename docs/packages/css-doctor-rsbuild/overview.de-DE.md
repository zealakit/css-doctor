# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Rsbuild/Rspack-Integration für `css-doctor` zur CSS-Aufteilung nach Seitenabdeckung und Größenbudget.

> **Note**
> Dieses Plugin läuft während Production-Builds mit dem Rspack-Bundler. CSS Modules und Scoped-Styles von Frameworks bleiben unangetastet.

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
| `pageCoverage.enabled` | `true` | Klassifizierung der Seiten-/Klassenabdeckung aktivieren. |
| `pageCoverage.minPageRatio` | `0.5` | Mindestanteil (0.0-1.0) für den Common-Chunk. |
| `pageCoverage.forceCommon` | `[]` | Selektoren oder Klassen, die in das Common-CSS gezwungen werden. |
| `sizeBudget.enabled` | `true` | Aufteilung nach Byte-Budget aktivieren. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Maximale Byteanzahl pro erzeugtem Chunk. |
| `sizeBudget.isolateVariables` | `true` | Variablen `:root` und `@theme` zuerst extrahieren. |
| `minify` | production | Ausgegebenes CSS mit LightningCSS minifizieren. |
| `report` | `true` | Abdeckungs- und Chunk-Diagnosen ausgeben. |
| `pageUsage` | scanned | Optionale explizite Seite-zu-Klasse-Zuordnung; wird mit dem Entrypoint-Scan zusammengeführt. |
| `onDiagnostics` | — | Callback für Build-Diagnosen; Fehler werden protokolliert und niemals geworfen. |
| `exclude` | CSS Modules safety | Passende CSS-Assets überspringen. |

## Safety and limitations

- Nur für Production-Builds; funktioniert mit dem Rspack-Bundler.
- Der Peer-Bereich `@rsbuild/core >=1` bleibt breit.
- CSS Modules und Scoped-Styles von Frameworks bleiben unangetastet.
- `minify: false` hält die LightningCSS-Ausgabe lesbar; Host-CSS-Minifier von Rspack lassen sich nicht immer entfernen — deaktivieren Sie bei Bedarf die Host-CSS-Minifizierung in der Rsbuild-Konfiguration.

## Full documentation

Projektübersicht: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

## License

MIT. Siehe [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
