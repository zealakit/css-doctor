# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Интеграция `css-doctor` для Next.js App Router и Pages Router.

> **Note**
> `withCssDoctor` сохраняет существующий callback `webpack` и применяется только к production-сборке клиента. CSS Modules пропускаются автоматически, а Turbopack (`--turbopack`) пока не поддерживается.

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

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Включить классификацию покрытия страниц и классов. |
| `pageCoverage.minPageRatio` | `0.5` | Минимальная доля (0.0-1.0) для попадания в общий chunk. |
| `pageCoverage.forceCommon` | `[]` | Селекторы или классы, принудительно включаемые в общий CSS. |
| `sizeBudget.enabled` | `true` | Включить разделение по бюджету размера в байтах. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Максимальный размер одного создаваемого chunk в байтах. |
| `sizeBudget.isolateVariables` | `true` | Сначала извлекать переменные `:root` и `@theme`. |
| `minify` | production | Минифицировать итоговый CSS с помощью LightningCSS. |
| `report` | `true` | Выводить диагностику покрытия и chunk. |
| `exclude` | CSS Modules safety | Пропускать совпадающие CSS-ассеты. |

## Safety and limitations

- Сохраняет существующий callback `webpack` и применяется только к production-сборке клиента.
- CSS Modules пропускаются автоматически; общие chunk остаются подключёнными через обёртки `@import`.
- Turbopack **пока не** поддерживается. `withCssDoctor` подключается только к production-компиляции клиента webpack; сборки с `--turbopack` не выполняют разделение CSS.
- Диапазон peer-зависимости `next >=13` намеренно оставлен широким.

## Full documentation

Подробности см. в [обзоре проекта](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) и [README](https://github.com/zealakit/css-doctor/blob/main/README.md).

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
