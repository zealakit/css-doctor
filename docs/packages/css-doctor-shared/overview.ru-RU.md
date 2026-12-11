# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Внутренние чистые вспомогательные функции, используемые адаптерами фреймворков `css-doctor`.

> **Note**
> Этот пакет не публикуется в npm. Он остаётся приватным пакетом workspace: сборки в монорепозитории используют `workspace:*`, а публикуемые потребители (CLI, Vite, Next, Rsbuild) включают эти функции в свой собственный каталог `dist/`. Конечным пользователям никогда не нужно разрешать `@zealakit/css-doctor-shared`.

## Overview

Этот пакет **не** подключается к сборщикам и **не** вызывает нативный биндинг. Он содержит только ту логику, которая уже была идентичной в Vite, Next и Rsbuild:

- сканирование литералов `class` / `className` / `classList`
- сопоставление шаблонов include/exclude
- ограничение диапазона `minPageRatio` / `maxChunkSize`
- преобразование ошибок в строку

Пакеты адаптеров сохраняют контроль над жизненным циклом, генерацией ресурсов и графами маршрутов.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Потребители указывают этот пакет в `devDependencies` (`workspace:*`) и отмечают его как `noExternal` в `tsup`, чтобы production-сборки оставались автономными.

## License

MIT. См. [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
