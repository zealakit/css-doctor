# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Интеграция Rsbuild/Rspack для `css-doctor` с разделением CSS по покрытию страниц и бюджету размера.

> **Note**
> Этот плагин запускается во время production-сборки со сборщиком Rspack. CSS Modules и scoped-стили фреймворков остаются нетронутыми.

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
| `pageCoverage.enabled` | `true` | Включить классификацию покрытия страниц и классов. |
| `pageCoverage.minPageRatio` | `0.5` | Минимальная доля (0.0-1.0) для включения в common chunk. |
| `pageCoverage.forceCommon` | `[]` | Селекторы или классы, принудительно помещаемые в common CSS. |
| `sizeBudget.enabled` | `true` | Включить разделение по бюджету в байтах. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Максимальный размер одного создаваемого chunk в байтах. |
| `sizeBudget.isolateVariables` | `true` | Сначала извлекать переменные `:root` и `@theme`. |
| `minify` | production | Минифицировать итоговый CSS с помощью LightningCSS. |
| `report` | `true` | Выводить диагностику покрытия и chunk. |
| `pageUsage` | scanned | Необязательная явная карта page-to-class; объединяется со сканированием точек входа. |
| `onDiagnostics` | — | Функция обратного вызова с диагностикой сборки; ошибки логируются, но не выбрасываются. |
| `exclude` | CSS Modules safety | Пропускать подходящие CSS-ресурсы. |

## Safety and limitations

- Только для production-сборки; работает со сборщиком Rspack.
- Диапазон peer-зависимости `@rsbuild/core >=1` остаётся широким.
- CSS Modules и scoped-стили фреймворков остаются нетронутыми.
- `minify: false` сохраняет вывод LightningCSS читаемым; встроенные CSS-минификаторы Rspack не всегда удаляются — отключайте минификацию CSS хоста в конфигурации Rsbuild, если нужны точные читаемые ресурсы.

## Full documentation

Обзор проекта: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md)

## License

MIT. См. [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
