# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Module Nuxt 4 officiel pour `css-doctor`.

> **Note**
> Ce module s'exécute uniquement pour le build client de production ; Nitro SSR n'est jamais modifié. Les styles scoped Vue sont ignorés automatiquement et la valeur par défaut de `maxChunkSize` du module Nuxt est de `30 * 1024` octets.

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

| Option | Par défaut | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Active la classification de couverture par page et classe. |
| `pageCoverage.minPageRatio` | `0.5` | Ratio minimal (0.0-1.0) pour le chunk commun. |
| `pageCoverage.forceCommon` | `[]` | Sélecteurs ou classes forcés dans le CSS commun. |
| `sizeBudget.enabled` | `true` | Active le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `30 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `true` | Extrait d'abord les variables `:root` et `@theme`. |
| `minify` | production | Minifie le CSS émis avec LightningCSS. |
| `report` | `true` | Affiche les diagnostics de couverture et de chunks. |

## Safety and limitations

- S'exécute uniquement pour le build client de production ; Nitro SSR n'est jamais modifié.
- Les styles scoped Vue sont ignorés et les chunks communs sont chargés via des instructions `@import` ordonnées.
- La valeur par défaut de `maxChunkSize` du module Nuxt est de `30 * 1024` octets.

## Full documentation

Consultez la [présentation du projet](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) et le [README](https://github.com/zealakit/css-doctor/blob/main/README.md) pour plus de détails.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
