# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Нативная диагностика CSS, интеллектуальное разделение и оптимизация производственного уровня для современных веб-приложений.

Статус: **`1.2.1` — стабильный релиз.**

> **Note**
> `css-doctor` выполняет статическую диагностику CSS, расчёт Health Score, проверки baseline/regression и предпросмотр оптимизации через `@zealakit/css-doctor-cli`, тогда как генерацией CSS-чанков на этапе сборки занимаются адаптеры фреймворков. Предсобранные нативные бинарные файлы в `@zealakit/css-doctor-binding` поддерживают macOS, Linux и Windows без необходимости установки Rust toolchain.

## Overview

`css-doctor` — это набор инструментов для анализа и оптимизации CSS, построенный на нативном ядре Rust с использованием **LightningCSS AST** и доступный в Node.js через **NAPI-RS**.

Он создан для команд, которым нужно больше, чем просто минификация: обнаружение проблемных селекторов, поиск мёртвого CSS, анализ покрытия страниц, изоляция переменных и разделение слишком крупных таблиц стилей без нарушения scoped-стилей фреймворков.

Проект включает zero-config CLI, нативную привязку и официальные адаптеры для Vite, Next.js, Nuxt, Remix и Rsbuild.

## Features

### Native Rust performance

Парсинг CSS, извлечение селекторов, диагностика и разделение выполняются в ядре Rust. Уровень Node.js представляет собой тонкий мост NAPI-RS, поэтому анализ остаётся быстрым даже на крупных таблицах стилей.

### Zero-config CLI

Запускайте `css-doctor` сразу через `npx` или установите его как зависимость разработки. Опубликованный CLI включает свои JavaScript-зависимости (включая внутренние вспомогательные модули `@zealakit/css-doctor-shared`); только нативная привязка остаётся динамическим runtime `require`. Сам пакет `css-doctor-shared` никогда не публикуется в npm.

### Comprehensive diagnostics + CSS Health Score

CLI сообщает о:

- синтаксических предупреждениях;
- пустых или мёртвых правилах;
- дублирующихся селекторах;
- слишком больших таблицах стилей и порогах количества селекторов;
- количестве селекторов, правил, объявлений и времени анализа;
- детерминированном **CSS Health Score** (0–100) по пяти взвешенным измерениям;
- **базовых линиях и обнаружении регрессий** (`baseline` / `diff`) для ворот качества в CI;
- **интеллектуальной оптимизации** (`optimize` / `split` / `fix`) с объяснениями, предпросмотром dry-run и автоисправлениями Safe;
- структурированном JSON-выводе для CI-пайплайнов (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` разрешает предсобранные бинарные файлы NAPI для:

| Платформа | Архитектура | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

На поддерживаемых платформах установка Rust toolchain не требуется.

### Framework-aware CSS optimization

Пакеты интеграции поддерживают разделение по покрытию страниц, бюджеты размера, изоляцию CSS-переменных, удаление мёртвого кода и безопасную работу с CSS Modules и scoped-стилями фреймворков.

## Quick start — CLI

CLI охватывает **статическую диагностику**, Health Score, baseline/regression, предпросмотр оптимизации dry-run и автоисправления Safe. **Генерация CSS во время сборки** (внедрение чанков в HTML/JS) по-прежнему относится к адаптерам фреймворков.

Полное руководство по CLI: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md).

### Run without installing

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Install as a dev dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
```

Необязательные скрипты в `package.json`:

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

### Local report viewer (GUI)

```bash
# Optional package — not required for check/health/optimize/…
pnpm add -D @zealakit/css-doctor-gui @zealakit/css-doctor-cli

css-doctor check "src/**/*.css" --json --save
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop   # optional; requires desktop build
```

Веб-режим (по умолчанию) запускает консоль отчётов React на `127.0.0.1:4193` (с резервным выбором порта) и **не** требует Tauri или Rust. Режим Desktop запускает собранную оболочку Tauri только при передаче `--desktop` — см. [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) и [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

### Command cheat sheet

```bash
# Help and version
css-doctor --help
css-doctor --version
css-doctor check --help

# Local GUI (Web report viewer)
css-doctor gui
css-doctor gui --port 4200 --no-open
css-doctor gui --desktop   # requires prior desktop:build

# Single file or multiple paths
css-doctor check src/styles/app.css
css-doctor check src/a.css src/b.css

# Glob — always quote so the shell does not expand first
css-doctor check "src/**/*.css"

# Mix a file and a glob
css-doctor check styles/global.css "components/**/*.css"

# CI: machine-readable JSON (+ optional selector budget)
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500

# CSS Health Score
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression (commit the baseline on main)
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression --max-size-increase 10%

# Optimization intelligence (dry-run by default)
css-doctor optimize "src/**/*.css" --dry-run --explain
css-doctor split "src/**/*.css" --dry-run --page-usage '{"home":["btn"]}'
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule
```

| Флаг | Назначение |
| --- | --- |
| `-j, --json` | Вывод стабильного JSON-документа (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Предупреждение / нагрузка по размеру, если в файле более `<n>` селекторов |
| `--fail-under <n>` | (`check` / `health`) Выход с кодом `1`, если общий балл ниже `<n>` |
| `--fail-on-regression` | (`diff`) Выход с кодом `1`, если статус `regressed` или `mixed` |
| `--max-size-increase <n%>` | (`diff`) Ошибка, если общий размер CSS вырос сверх лимита |
| `-v, --version` | Вывести версию CLI |
| `-h, --help` | Вывести справку |

Что сообщает `check`: `syntax`, `empty-rule`, `duplicate-selector`, опциональные проблемы `threshold`, а также агрегированный балл `health`. Код выхода `0`, если все подходящие файлы были проанализированы (предупреждения допускаются); `1` при ошибках настройки/чтения/анализа или непрохождении порога `--fail-under`.

`health` оценивает сложность селекторов, дубликаты, эффективность размера, мёртвый CSS и согласованность переменных. Это сигнал качества, а не гарантия корректности во время выполнения или визуального отображения.

### Baselines and regression

Сохраните версионированный снимок в `.css-doctor/baseline.json` (без исходного кода CSS), а затем сравнивайте pull request с помощью `css-doctor diff`:

1. В ветке `main`: `css-doctor baseline create "src/**/*.css"` и закоммитьте файл.
2. В PR: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. После намеренных изменений CSS: пересоздайте и закоммитьте обновлённую базовую линию.

Необязательная конфигурация проекта: `.css-doctor/config.json` (флаги CLI переопределяют конфигурацию, конфигурация переопределяет значения по умолчанию). Адаптеры фреймворков продолжают использовать общий движок оценки здоровья; хранение базовых линий остаётся задачей CLI/CI.

### Optimization intelligence

`optimize` / `split` объясняют решения конвейера (покрытие страниц, бюджет размера, изоляция переменных, удаление мёртвого кода, минификация) на основе измеренных метаданных — без вымышленного покрытия. Метрики разделяют **устранённые** байты и **перераспределённые** байты, возникшие из-за разделения. `fix` по умолчанию применяет только **Safe** AST-преобразования (`dead.empty-rule`, `duplicate.declaration`); правила Review/Unsafe перечисляются, но никогда не применяются молча. Dry-run никогда не записывает исходные файлы или артефакты сборки.

Пример вывода в терминал:

```text
css-doctor v1.2.1 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
```

## Framework integrations

| Фреймворк / инструмент | Пакет | Установка |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) | Устанавливается транзитивно |

Каждый пакет имеет полную документацию на 9 языках в `docs/packages/<pkg>/overview.<locale>.md` и краткую карточку npm в `packages/<pkg>/README.md`.

### Vite

```ts
// vite.config.ts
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
      minify: true,
      report: true,
    }),
  ],
});
```

### Next.js

```js
// next.config.mjs
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  {
    reactStrictMode: true,
  },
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
    minify: true,
    report: true,
  },
);
```

### Adapter capabilities

| Адаптер | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | Да | Да | Да | Да |
| Next.js | Да | Да | Да | Да |
| Nuxt 4 | Да | Да | Да | Да |
| Rsbuild / Rspack | Да | Да | Да | Да |
| Remix 3 runtime | Нет | Да | Да | Нет |

В Remix 3 отсутствует граф зависимостей page-to-CSS на этапе сборки. Его middleware использует `sizeBudget`, `isolateVariables`, `minify` и кэш ответов вместо покрытия страниц во время выполнения.

### Selector analysis (GUI)

`css-doctor gui` выполняет одну проверку, прикрепляет версионированный раздел `selectorAnalysis` (базовое сопоставление) и открывает Selector Explorer. Это **статический** анализ — см. [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) для сведений об охвате категорий, определениях метрик и ограничениях. Обычный JSON команды `css-doctor check` не изменяется, если вызывающая сторона не прикрепляет этот раздел.

### Known limitations

- Вспомогательные функции классов (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — задайте `classHelpers`, чтобы добавить свои) разрешаются, когда их аргументы являются литералами; идентификаторы и интерполированные имена отмечаются как неизвестные данные. Для них передайте `pageUsage` / `forceCommon`.
- CSS Modules разделяются по использованию в Vite, Next и Rsbuild, когда сборщик предоставляет карту сопоставления локальных и итоговых классов (`cssModules: false` отключает это). Ресурсы, чьи scoped-классы не удаётся сопоставить полностью (например, нативные CSS Modules в Rspack), по-прежнему пропускаются.
- Псевдонимы путей Next берутся из `paths` в `tsconfig`/`jsconfig` и `exports` рабочего пространства; для других пользовательских псевдонимов требуется явный `pageUsage`.
- `pageCoverage.removeUnusedMinConfidence: "high"` удаляет только те селекторы, неиспользование которых подтверждено покрытием во время выполнения (`runtimeUnused`); значение по умолчанию `"medium"` сохраняет текущее исключительно статическое удаление.
- `pageCoverage.matching: "precise"` удаляет составные селекторы (`.btn.primary`) на страницах, где отсутствует хотя бы один обязательный класс. По умолчанию используется `"conservative"`.
- Перезапись CSS-ресурсов с хэшем содержимого может оставить хэш исходного имени файла устаревшим после обновления CSS на месте (адаптеры создают дополнительные хэшированные файлы чанков для разделённого вывода).
- `minify: false` отключает минификацию LightningCSS внутри css-doctor; минификаторы CSS самого сборщика (Vite/Next/Rsbuild) всё равно могут выполнять минификацию, если их также не отключить.
- Предсобранные нативные привязки проверены для пяти перечисленных выше опубликованных триплетов; CI в настоящее время собирает и тестирует триплет хоста Ubuntu runner.

Подготовка релиза: см. [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | Включить классификацию покрытия по маршрутам. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | Минимальная доля страниц (`0.0`–`1.0`) для общего CSS. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Селекторы или классы, принудительно помещаемые в общий чанк. |
| `sizeBudget.enabled` | `boolean` | `true` | Включить разделение по бюджету в байтах. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | Максимальный размер одного генерируемого чанка в байтах. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | Сначала извлекать переменные `:root` и Tailwind `@theme`. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` удаляет составные селекторы без обязательного класса. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Минимальная уверенность для удаления мёртвого кода (`"high"` требует `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | Имена функций, распознаваемых как class helpers. |
| `cssModules` | `boolean` | `true` | Разделять CSS Modules по использованию (Vite, Next, Rsbuild). |
| `minify` | `boolean` | production/build value | Минифицировать итоговый CSS с помощью LightningCSS. |
| `report` | `boolean` | `true` | Выводить диагностику покрытия и разделения. |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | Пропускать подходящие ресурсы. |

Полный набор опций см. в обзорной документации каждого адаптера.

## License

MIT. См. [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
