# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Плагин Vite/Rollup для `css-doctor` с оптимизацией CSS по покрытию страниц и бюджету размера.

> **Note**
> Ленивые чанки маршрутов делают анализ покрытия страниц эффективным. CSS Modules и Vue scoped styles защищены автоматически, а CSS конкретных страниц загружается небольшим загрузчиком в page-chunk.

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
| `pageCoverage.enabled` | `true` | Включить классификацию покрытия страниц и классов. |
| `pageCoverage.minPageRatio` | `0.5` | Минимальная доля (0.0-1.0) для включения в common chunk. |
| `pageCoverage.forceCommon` | `[]` | Селекторы или классы, принудительно помещаемые в common CSS. |
| `sizeBudget.enabled` | `true` | Включить разделение по бюджету в байтах. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Максимальный размер одного создаваемого chunk в байтах. |
| `sizeBudget.isolateVariables` | `true` | Сначала извлекать переменные `:root` и `@theme`. |
| `minify` | production | Минифицировать итоговый CSS с помощью LightningCSS. |
| `report` | `true` | Выводить диагностику покрытия и chunk. |
| `exclude` | CSS Modules safety | Пропускать подходящие CSS-ресурсы. |

## Safety and limitations

- Поддерживает Vite, React, Vue, Svelte, Astro, TanStack Start и TanStack Router.
- Ленивые чанки маршрутов делают покрытие страниц эффективным.
- CSS Modules и Vue scoped styles защищены; CSS страницы загружается небольшим загрузчиком в page-chunk.

## Full documentation

Обзор проекта: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md)

## License

MIT. См. [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
