# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Utilitaires purs à usage interne uniquement, partagés par les adaptateurs de frameworks `css-doctor`.

> **Note**
> Ce paquet n'est pas publié sur npm. Il reste un paquet workspace privé : les builds du monorepo utilisent `workspace:*`, et les consommateurs publiables (CLI, Vite, Next, Rsbuild) intègrent ces utilitaires dans leur propre sortie `dist/`. Les installations en aval n'ont jamais besoin de résoudre `@zealakit/css-doctor-shared`.

## Overview

Ce paquet ne se branche **pas** sur les bundlers et n'appelle **pas** le binding natif. Il contient uniquement la logique que Vite, Next et Rsbuild partageaient déjà à l'identique :

- analyse littérale de `class` / `className` / `classList`
- correspondance de motifs include/exclude
- bornage de `minPageRatio` / `maxChunkSize`
- conversion des erreurs en chaînes de caractères

Les paquets adaptateurs conservent la responsabilité du cycle de vie, de l'émission des ressources et des graphes de routes.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Les consommateurs déclarent ce paquet dans `devDependencies` (`workspace:*`) et le marquent `noExternal` dans `tsup` afin que les bundles de production restent autonomes.

## License

MIT. Voir [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
