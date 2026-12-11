# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Utilidades puras de uso interno compartidas por los adaptadores de framework de `css-doctor`.

> **Note**
> Este paquete no se publica en npm. Permanece como un paquete privado del workspace: las compilaciones del monorepo usan `workspace:*`, y los consumidores publicables (CLI, Vite, Next, Rsbuild) empaquetan estas utilidades en su propia salida `dist/`. Las instalaciones finales nunca necesitan resolver `@zealakit/css-doctor-shared`.

## Overview

Este paquete **no** se engancha a los empaquetadores y **no** llama al binding nativo. Solo contiene la lógica que Vite, Next y Rsbuild ya compartían literalmente:

- escaneo literal de `class` / `className` / `classList`
- coincidencia de patrones include/exclude
- acotación de `minPageRatio` / `maxChunkSize`
- conversión de errores a texto

Los paquetes adaptadores mantienen la propiedad del ciclo de vida, emisión de recursos y grafos de rutas.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Los consumidores listan este paquete en `devDependencies` (`workspace:*`) y lo marcan como `noExternal` en `tsup` para que los paquetes de producción sigan siendo autocontenidos.

## License

MIT. Consulta [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
