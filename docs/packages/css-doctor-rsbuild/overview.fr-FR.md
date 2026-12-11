# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Intégration Rsbuild/Rspack pour `css-doctor` avec découpage CSS par couverture de pages et budget de taille.

> **Note**
> Ce plugin s'exécute lors des builds de production avec le bundler Rspack. Les CSS Modules et les styles scoped des frameworks restent intacts.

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
| `pageCoverage.enabled` | `true` | Activer la classification de couverture par page/classe. |
| `pageCoverage.minPageRatio` | `0.5` | Ratio minimal (0.0-1.0) pour le chunk commun. |
| `pageCoverage.forceCommon` | `[]` | Sélecteurs ou classes forcés dans le CSS commun. |
| `sizeBudget.enabled` | `true` | Activer le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `true` | Extraire d'abord les variables `:root` et `@theme`. |
| `minify` | production | Minifier le CSS émis avec LightningCSS. |
| `report` | `true` | Afficher les diagnostics de couverture et de chunks. |
| `pageUsage` | scanned | Carte explicite page-vers-classe optionnelle ; fusionnée avec l'analyse des points d'entrée. |
| `onDiagnostics` | — | Callback recevant les diagnostics de build ; les erreurs sont journalisées sans jamais lever d'exception. |
| `exclude` | CSS Modules safety | Ignorer les ressources CSS correspondantes. |

## Safety and limitations

- Build de production uniquement ; fonctionne avec le bundler Rspack.
- La plage peer `@rsbuild/core >=1` reste large.
- Les CSS Modules et les styles scoped des frameworks restent intacts.
- `minify: false` garde la sortie LightningCSS lisible ; les minificateurs CSS hôtes de Rspack ne sont pas toujours supprimables — désactivez la minification CSS hôte dans la configuration Rsbuild lorsque vous avez besoin de ressources lisibles exactes.

## Full documentation

Aperçu du projet: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md)

## License

MIT. Voir [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
