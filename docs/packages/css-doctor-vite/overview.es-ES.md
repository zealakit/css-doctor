# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Plugin de Vite/Rollup para `css-doctor` con optimización de CSS por cobertura de páginas y presupuesto de tamaño.

> **Note**
> Los chunks de rutas diferidas (lazy) hacen efectiva la cobertura por página. CSS Modules y los estilos scoped de Vue se protegen automáticamente, y el CSS de cada página se carga mediante un pequeño cargador en el page-chunk.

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
| `pageCoverage.enabled` | `true` | Activar la clasificación de cobertura por página/clase. |
| `pageCoverage.minPageRatio` | `0.5` | Proporción mínima (0.0-1.0) para el chunk común. |
| `pageCoverage.forceCommon` | `[]` | Selectores o clases forzados al CSS común. |
| `sizeBudget.enabled` | `true` | Activar la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Máximo de bytes por cada chunk emitido. |
| `sizeBudget.isolateVariables` | `true` | Extraer primero las variables `:root` y `@theme`. |
| `minify` | production | Minificar el CSS emitido con LightningCSS. |
| `report` | `true` | Imprimir diagnósticos de cobertura y chunks. |
| `exclude` | CSS Modules safety | Omitir los recursos CSS coincidentes. |

## Safety and limitations

- Compatible con Vite, React, Vue, Svelte, Astro, TanStack Start y TanStack Router.
- Los chunks de rutas diferidas hacen efectiva la cobertura de páginas.
- CSS Modules y los estilos scoped de Vue están protegidos; el CSS de página se carga mediante un pequeño cargador de page-chunk.

## Full documentation

Resumen del proyecto: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md)

## License

MIT. Consulta [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
