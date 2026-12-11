# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Официальный модуль Nuxt 4 для `css-doctor`.

> **Note**
> Этот модуль работает только для production-сборки клиента; Nitro SSR никогда не изменяется. Стили Vue scoped пропускаются автоматически, а значение `maxChunkSize` по умолчанию для модуля Nuxt составляет `30 * 1024` байта.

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

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Включить классификацию покрытия страниц и классов. |
| `pageCoverage.minPageRatio` | `0.5` | Минимальная доля (0.0-1.0) для попадания в общий chunk. |
| `pageCoverage.forceCommon` | `[]` | Селекторы или классы, принудительно включаемые в общий CSS. |
| `sizeBudget.enabled` | `true` | Включить разделение по бюджету размера в байтах. |
| `sizeBudget.maxChunkSize` | `30 * 1024` | Максимальный размер одного создаваемого chunk в байтах. |
| `sizeBudget.isolateVariables` | `true` | Сначала извлекать переменные `:root` и `@theme`. |
| `minify` | production | Минифицировать итоговый CSS с помощью LightningCSS. |
| `report` | `true` | Выводить диагностику покрытия и chunk. |

## Safety and limitations

- Запускается только для production-сборки клиента; Nitro SSR никогда не изменяется.
- Стили Vue scoped пропускаются, а общие chunk загружаются через упорядоченные директивы `@import`.
- Значение `maxChunkSize` по умолчанию в модуле Nuxt составляет `30 * 1024` байта.

## Full documentation

Подробности см. в [обзоре проекта](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) и [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
