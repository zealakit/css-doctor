# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Middleware del servidor de recursos de Remix 3 para la optimización de CSS en tiempo de ejecución.

> **Note**
> Remix 3 no tiene un grafo de rutas a CSS en tiempo de compilación, por lo que `pageCoverage` no es compatible. La división por presupuesto de tamaño puede generar múltiples chunks internos, pero `withCssDoctorAssets` sigue devolviendo una única respuesta CSS concatenada para la URL solicitada.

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

| Opción | Por defecto | Descripción |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | Habilita la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Máximo de bytes por chunk emitido. |
| `sizeBudget.isolateVariables` | `true` | Extrae primero las variables `:root` y `@theme`. |
| `minify` | production | Minifica el CSS emitido con LightningCSS. |

## Safety and limitations

- Sin `pageCoverage`: Remix 3 no tiene un grafo de rutas a CSS en tiempo de compilación.
- La división por presupuesto de tamaño puede generar múltiples chunks internos, pero el middleware sigue devolviendo **una única respuesta CSS concatenada** para la URL solicitada (variables + partes del cuerpo). Los clientes no reciben URL HTTP separadas por parte.
- Optimiza las respuestas GET `text/css` exitosas y recurre a la respuesta original en caso de fallo.
- Utiliza una caché LRU basada en la URL, el ETag de origen y el hash del contenido.
- Carga las hojas de estilo de módulos específicas de cada página desde las acciones del controlador, no en un document head global.

## Full documentation

Consulta la [descripción general del proyecto](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) y el [README](https://github.com/zealakit/css-doctor/blob/main/README.md) para más detalles.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
