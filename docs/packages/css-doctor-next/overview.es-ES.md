# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Integración de `css-doctor` para Next.js App Router y Pages Router.

> **Note**
> `withCssDoctor` conserva tu callback `webpack` existente y se aplica únicamente a la compilación cliente de producción. Los CSS Modules se omiten automáticamente y Turbopack (`--turbopack`) aún no es compatible.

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

| Opción | Por defecto | Descripción |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Habilita la clasificación de cobertura por página y clase. |
| `pageCoverage.minPageRatio` | `0.5` | Proporción mínima (0.0-1.0) para el chunk común. |
| `pageCoverage.forceCommon` | `[]` | Selectores o clases forzados al CSS común. |
| `sizeBudget.enabled` | `true` | Habilita la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Máximo de bytes por chunk emitido. |
| `sizeBudget.isolateVariables` | `true` | Extrae primero las variables `:root` y `@theme`. |
| `minify` | production | Minifica el CSS emitido con LightningCSS. |
| `report` | `true` | Imprime diagnósticos de cobertura y chunks. |
| `exclude` | CSS Modules safety | Omite los recursos CSS que coincidan. |

## Safety and limitations

- Conserva el callback `webpack` existente y se aplica solo a la compilación cliente de producción.
- Los CSS Modules se omiten automáticamente; los chunks comunes siguen enlazados mediante wrappers `@import`.
- Turbopack **no** es compatible todavía. `withCssDoctor` solo se adjunta a la compilación cliente de producción en webpack; las compilaciones con `--turbopack` no ejecutarán la división de CSS.
- El rango peer `next >=13` es amplio de forma intencionada.

## Full documentation

Consulta la [descripción general del proyecto](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) y el [README](https://github.com/zealakit/css-doctor/blob/main/README.md) para más detalles.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
