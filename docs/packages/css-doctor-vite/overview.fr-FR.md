# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Plugin Vite/Rollup pour `css-doctor` dédié à l'optimisation CSS par couverture de pages et budget de taille.

> **Note**
> Les chunks de routes paresseux rendent la couverture de pages efficace. Les CSS Modules et les styles scoped de Vue sont automatiquement protégés, et le CSS spécifique à chaque page est chargé par un petit chargeur de page-chunk.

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
| `pageCoverage.enabled` | `true` | Activer la classification de couverture par page/classe. |
| `pageCoverage.minPageRatio` | `0.5` | Ratio minimal (0.0-1.0) pour le chunk commun. |
| `pageCoverage.forceCommon` | `[]` | Sélecteurs ou classes forcés dans le CSS commun. |
| `sizeBudget.enabled` | `true` | Activer le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `true` | Extraire d'abord les variables `:root` et `@theme`. |
| `minify` | production | Minifier le CSS émis avec LightningCSS. |
| `report` | `true` | Afficher les diagnostics de couverture et de chunks. |
| `exclude` | CSS Modules safety | Ignorer les ressources CSS correspondantes. |

## Safety and limitations

- Prend en charge Vite, React, Vue, Svelte, Astro, TanStack Start et TanStack Router.
- Les chunks de routes paresseux rendent la couverture de pages efficace.
- Les CSS Modules et les styles scoped de Vue sont protégés ; le CSS de page est chargé par un petit chargeur de page-chunk.

## Full documentation

Aperçu du projet: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md)

## License

MIT. Voir [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
