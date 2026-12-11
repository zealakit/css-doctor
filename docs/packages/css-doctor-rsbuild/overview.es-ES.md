# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Integración de Rsbuild/Rspack para `css-doctor` con división de CSS por cobertura de páginas y presupuesto de tamaño.

> **Note**
> Este plugin se ejecuta durante las compilaciones de producción con el empaquetador Rspack. CSS Modules y los estilos scoped de frameworks permanecen intactos.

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
| `pageCoverage.enabled` | `true` | Activar la clasificación de cobertura por página/clase. |
| `pageCoverage.minPageRatio` | `0.5` | Proporción mínima (0.0-1.0) para el chunk común. |
| `pageCoverage.forceCommon` | `[]` | Selectores o clases forzados al CSS común. |
| `sizeBudget.enabled` | `true` | Activar la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Máximo de bytes por cada chunk emitido. |
| `sizeBudget.isolateVariables` | `true` | Extraer primero las variables `:root` y `@theme`. |
| `minify` | production | Minificar el CSS emitido con LightningCSS. |
| `report` | `true` | Imprimir diagnósticos de cobertura y chunks. |
| `pageUsage` | scanned | Mapa explícito opcional de página a clase; se combina con el escaneo de puntos de entrada. |
| `onDiagnostics` | — | Callback con diagnósticos de compilación; los fallos se registran y nunca lanzan excepciones. |
| `exclude` | CSS Modules safety | Omitir los recursos CSS coincidentes. |

## Safety and limitations

- Solo para compilación de producción; funciona con el empaquetador Rspack.
- El rango peer `@rsbuild/core >=1` se mantiene amplio.
- CSS Modules y los estilos scoped de frameworks permanecen intactos.
- `minify: false` mantiene legible la salida de LightningCSS; los minificadores CSS de Rspack no siempre se pueden eliminar — desactiva la minificación CSS del host en la configuración de Rsbuild cuando necesites recursos legibles exactos.

## Full documentation

Resumen del proyecto: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md)

## License

MIT. Consulta [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
