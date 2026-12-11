# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Módulo oficial de Nuxt 4 para `css-doctor`.

> **Note**
> Este módulo solo se ejecuta en la compilación cliente de producción; Nitro SSR nunca se modifica. Los estilos scoped de Vue se omiten automáticamente y el `maxChunkSize` predeterminado del módulo de Nuxt es de `30 * 1024` bytes.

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

| Opción | Por defecto | Descripción |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Habilita la clasificación de cobertura por página y clase. |
| `pageCoverage.minPageRatio` | `0.5` | Proporción mínima (0.0-1.0) para el chunk común. |
| `pageCoverage.forceCommon` | `[]` | Selectores o clases forzados al CSS común. |
| `sizeBudget.enabled` | `true` | Habilita la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `30 * 1024` | Máximo de bytes por chunk emitido. |
| `sizeBudget.isolateVariables` | `true` | Extrae primero las variables `:root` y `@theme`. |
| `minify` | production | Minifica el CSS emitido con LightningCSS. |
| `report` | `true` | Imprime diagnósticos de cobertura y chunks. |

## Safety and limitations

- Se ejecuta solo en la compilación cliente de producción; Nitro SSR nunca se modifica.
- Los estilos scoped de Vue se omiten y los chunks comunes se cargan mediante sentencias `@import` ordenadas.
- El `maxChunkSize` predeterminado del módulo de Nuxt es de `30 * 1024` bytes.

## Full documentation

Consulta la [descripción general del proyecto](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) y el [README](https://github.com/zealakit/css-doctor/blob/main/README.md) para más detalles.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
