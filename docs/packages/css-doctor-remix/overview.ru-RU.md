# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Middleware asset-сервера Remix 3 для оптимизации CSS во время выполнения.

> **Note**
> В Remix 3 отсутствует граф связи маршрутов и CSS на этапе сборки, поэтому `pageCoverage` не поддерживается. Разделение по бюджету размера может создавать несколько внутренних chunk, но `withCssDoctorAssets` всё равно возвращает один объединённый CSS-ответ для запрошенного URL.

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

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | Включить разделение по бюджету размера в байтах. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Максимальный размер одного создаваемого chunk в байтах. |
| `sizeBudget.isolateVariables` | `true` | Сначала извлекать переменные `:root` и `@theme`. |
| `minify` | production | Минифицировать итоговый CSS с помощью LightningCSS. |

## Safety and limitations

- Нет `pageCoverage`: в Remix 3 нет графа маршрутов и CSS на этапе сборки.
- Разделение по бюджету размера может создавать несколько внутренних chunk, но middleware всё равно возвращает **один объединённый CSS-ответ** для запрошенного URL (переменные + части тела). Клиенты не получают отдельные HTTP URL для каждой части.
- Оптимизирует успешные GET-ответы `text/css` и при ошибке возвращается к исходному ответу.
- Использует LRU-кеш на основе URL, исходного ETag и хеша содержимого.
- Загружайте таблицы стилей модулей для конкретных страниц из действий контроллера, а не в глобальном document head.

## Full documentation

Подробности см. в [обзоре проекта](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) и [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
