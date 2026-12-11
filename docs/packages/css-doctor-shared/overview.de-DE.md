# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Nur intern genutzte reine Hilfsfunktionen, die von den `css-doctor`-Framework-Adaptern geteilt werden.

> **Note**
> Dieses Paket wird nicht auf npm veröffentlicht. Es bleibt ein privates Workspace-Paket: Monorepo-Builds nutzen `workspace:*`, und veröffentlichbare Konsumenten (CLI, Vite, Next, Rsbuild) bündeln die Hilfsfunktionen in ihre eigene `dist/`-Ausgabe. Nachgelagerte Installationen müssen `@zealakit/css-doctor-shared` niemals auflösen.

## Overview

Dieses Paket klinkt sich **nicht** in Bundler ein und ruft **nicht** das native Binding auf. Es enthält nur Logik, die Vite, Next und Rsbuild bereits wortgleich geteilt haben:

- Scannen von Literalen für `class` / `className` / `classList`
- Abgleich von include/exclude-Mustern
- Begrenzung von `minPageRatio` / `maxChunkSize`
- Umwandlung von Fehlern in Zeichenketten

Adapter-Pakete behalten die Verantwortung für Lebenszyklus, Asset-Ausgabe und Routengraphen.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Konsumenten führen dieses Paket unter `devDependencies` (`workspace:*`) auf und markieren es in `tsup` als `noExternal`, damit Production-Bundles eigenständig bleiben.

## License

MIT. Siehe [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
