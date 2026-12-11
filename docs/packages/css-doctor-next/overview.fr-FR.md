# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Intégration Next.js App Router et Pages Router pour `css-doctor`.

> **Note**
> `withCssDoctor` préserve votre callback `webpack` existant et s'applique uniquement au build client de production. Les CSS Modules sont ignorés automatiquement et Turbopack (`--turbopack`) n'est pas encore pris en charge.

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

| Option | Par défaut | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Active la classification de couverture par page et classe. |
| `pageCoverage.minPageRatio` | `0.5` | Ratio minimal (0.0-1.0) pour le chunk commun. |
| `pageCoverage.forceCommon` | `[]` | Sélecteurs ou classes forcés dans le CSS commun. |
| `sizeBudget.enabled` | `true` | Active le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `true` | Extrait d'abord les variables `:root` et `@theme`. |
| `minify` | production | Minifie le CSS émis avec LightningCSS. |
| `report` | `true` | Affiche les diagnostics de couverture et de chunks. |
| `exclude` | CSS Modules safety | Ignore les assets CSS correspondants. |

## Safety and limitations

- Préserve le callback `webpack` existant et s'applique uniquement au build client de production.
- Les CSS Modules sont ignorés automatiquement ; les chunks communs restent liés via des wrappers `@import`.
- Turbopack n'est **pas** encore pris en charge. `withCssDoctor` s'attache uniquement à la compilation client de production webpack ; les builds avec `--turbopack` n'exécuteront pas le découpage CSS.
- La plage peer `next >=13` est volontairement large.

## Full documentation

Consultez la [présentation du projet](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) et le [README](https://github.com/zealakit/css-doctor/blob/main/README.md) pour plus de détails.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
