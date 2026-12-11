# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Middleware de serveur d'assets Remix 3 pour l'optimisation CSS à l'exécution.

> **Note**
> Remix 3 ne dispose pas de graphe route-vers-CSS au moment du build ; `pageCoverage` n'est donc pas pris en charge. Le découpage par budget de taille peut produire plusieurs chunks internes, mais `withCssDoctorAssets` renvoie toujours une seule réponse CSS concaténée pour l'URL demandée.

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

| Option | Par défaut | Description |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | Active le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `true` | Extrait d'abord les variables `:root` et `@theme`. |
| `minify` | production | Minifie le CSS émis avec LightningCSS. |

## Safety and limitations

- Pas de `pageCoverage` : Remix 3 n'a pas de graphe route-vers-CSS au moment du build.
- Le découpage par budget de taille peut produire plusieurs chunks internes, mais le middleware renvoie toujours **une seule réponse CSS concaténée** pour l'URL demandée (variables + parties du corps). Les clients ne reçoivent pas d'URL HTTP distinctes par partie.
- Optimise les réponses GET `text/css` réussies et revient à la réponse d'origine en cas d'échec.
- Utilise un cache LRU basé sur l'URL, l'ETag source et le hachage du contenu.
- Chargez les feuilles de style de module spécifiques aux pages depuis les actions du contrôleur, pas dans un document head global.

## Full documentation

Consultez la [présentation du projet](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) et le [README](https://github.com/zealakit/css-doctor/blob/main/README.md) pour plus de détails.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
