# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Диагностика CSS-файлов из командной строки на базе нативного движка `css-doctor`.

> **Note**
> `@zealakit/css-doctor-cli` предоставляет исполняемый файл `css-doctor` для диагностики в терминале, оценки Health Score, контроля baseline/regression и предпросмотра оптимизаций. Разбиение CSS на чанки при сборке production-бандлов выполняют адаптеры фреймворков (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` читает один или несколько CSS-файлов, разбирает их нативным движком LightningCSS и выводит отчёт в терминал (или JSON для CI).

Это инструмент **диагностики**. Он **не** перезаписывает файлы, не минифицирует CSS и не разбивает таблицы стилей по страницам. Для оптимизации на этапе сборки используйте адаптеры Vite / Next / Nuxt / Rsbuild / Remix.

CLI сообщает о следующих видах проблем:

| Kind | Meaning |
| --- | --- |
| `syntax` | Предупреждения парсера / синтаксиса от LightningCSS |
| `empty-rule` | Правила без объявлений и вложенных правил (кандидаты на мёртвый код) |
| `duplicate-selector` | Один и тот же текст селектора встречается более чем в одном правиле |
| `threshold` | Количество селекторов в файле превышает `--threshold` |

## Requirements

- Node.js **≥ 18**
- Поддерживаемый нативный бинарник `@zealakit/css-doctor-binding` (скачивается вместе с пакетом для macOS / Linux / Windows x64)

## Installation

### One-off run (no install)

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Project dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
yarn add -D @zealakit/css-doctor-cli
```

После установки бинарный файл `css-doctor` доступен через:

```bash
pnpm exec css-doctor --help
# npm
npx css-doctor --help
```

### package.json script

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

```bash
pnpm css:check
```

## Quick start

```bash
# Help / version
css-doctor --help
css-doctor --version
css-doctor check --help
css-doctor health --help

# Single file
css-doctor check src/styles/app.css

# Multiple files
css-doctor check src/a.css src/b.css

# Glob — quote the pattern so the shell does not expand it first
css-doctor check "src/**/*.css"

# Mix paths and globs
css-doctor check styles/global.css "components/**/*.css"

# CSS Health Score (polished report)
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression

# Optimization intelligence
css-doctor optimize "src/**/*.css" --dry-run --explain --json
css-doctor split "src/**/*.css" --dry-run
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule

# Local report viewer (optional package)
pnpm add -D @zealakit/css-doctor-gui
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --desktop
```

## Command: `gui`

Открывает опциональный просмотрщик отчётов **css-doctor-gui**. Для этой команды CLI не анализирует CSS, а загружает уже сформированный отчёт (или позволяет открыть его в интерфейсе).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` является **опциональной** peer-зависимостью `@zealakit/css-doctor-cli`. Остальные команды (`check`, `health`, …) работают и без него.

### Usage

```bash
css-doctor gui
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop
```

| Option | Behavior |
| --- | --- |
| `-p, --port <number>` | Запросить порт прослушивания (по умолчанию `4193` с резервным выбором) |
| `--host <host>` | Привязать хост (по умолчанию `127.0.0.1`) |
| `--no-open` | Не открывать браузер |
| `--strict-port` | Завершиться с ошибкой, если запрошенный порт занят |
| `-r, --report <path>` | Предзагрузить JSON-отчёт CLI (режим Web) |
| `--desktop` | Запустить опциональное Desktop-приложение (без отката на Web) |

**Web** является средой выполнения по умолчанию и не требует Tauri или Rust. **Desktop** требует предварительной сборки desktop-приложения (или `CSS_DOCTOR_GUI_DESKTOP`).

Сохраняйте результаты анализа для просмотрщика с помощью флагов CLI `--save` / `--out` (см. [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | Один или несколько путей к CSS-файлам или glob-шаблонов. **Обязательно.** |
| `-j, --json` | Вывести структурированный JSON-документ `CheckReport` в stdout |
| `--threshold <n>` | Предупреждать, если в файле больше `<n>` селекторов (`n` — целое ≥ 0) |
| `--fail-under <n>` | Завершаться с кодом `1`, если общий Health Score ниже `<n>` (0–100) |
| `-v, --version` | Вывести версию CLI (глобальный флаг) |
| `-h, --help` | Вывести справку |

### Glob tips

- Заключайте glob-шаблоны в кавычки: `"src/**/*.css"`. Символ `*` без кавычек может быть раскрыт оболочкой до того, как его получит `css-doctor`.
- `node_modules` и `.git` игнорируются автоматически.
- Буквальные пути с glob-символами (например `src/[slug].css`) продолжают работать при передаче существующего пути к файлу.

### Class helpers and unknown evidence

Сканирование исходного кода распознаёт вызовы `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` и `tv`. Задайте `classHelpers` в `.css-doctor/config.json`, чтобы использовать собственные имена:

```json
{ "classHelpers": ["cn", "tw"] }
```

Строковые литералы, статические части шаблонных строк и массивы считаются подтверждённым использованием. Ключи объектов (`{ "is-active": on }`) считаются возможным использованием. Идентификаторы, вызовы и интерполированные имена не поддаются статическому разрешению и фиксируются пофайлово как *unknown evidence* (`classUsage.unknownEvidenceByFile`). Динамический доступ к CSS Modules (`styles[x]`) учитывается так же.

### Runtime coverage (`coverage import`)

Импортируйте данные покрытия CSS из браузера как свидетельство выполнения:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

Поддерживаемые входные данные: экспорт Chrome DevTools Coverage, вывод `page.coverage.stopCSSCoverage()` из Puppeteer/Playwright (обязательно наличие `text` таблицы стилей), файлы самого хелпера Playwright и отчёт CDP rule usage со `styleSheets`. `routes.json` сопоставляет URL-шаблоны с маршрутами приложения (`*`, `:id` и `[id]` соответствуют одному сегменту, `**` — остальной части): `{ "/blog/*": "/blog/[id]" }`.

Результаты объединяются в `.css-doctor/coverage.json` по ключу route + build id. Селектор считается *used*, если его использовал хотя бы один импортированный прогон, и *never used*, только если его пропустили все покрытые прогоны. Записи от другого build id или с изменившимся содержимым таблицы стилей помечаются предупреждением об устаревании и никогда не применяются молча. Диапазоны сопоставляются с правилами через поиск правил в собранном тексте CSS (без source maps).

Включите функцию в `.css-doctor/config.json` (`"coverage": true` или пользовательский путь). Тогда `css-doctor gui` объединяет данные выполнения со статическим сопоставлением по правилам вердикта Core: попадание во время выполнения делает селектор `used` (высокая уверенность), селектор, не встретившийся ни на одном покрытом маршруте, становится `unused` (высокая уверенность вместо средней), а каждая строка селектора перечисляет `sources` (`static`, `runtime`). `check`, `health` и `optimize` пока не используют данные покрытия.

Запись покрытия из тестов Playwright:

```ts
import { collectCssCoverage } from "@zealakit/css-doctor-cli/playwright";

await collectCssCoverage(page, async () => {
  await page.goto("http://localhost:3000/blog/42");
});
```

### Example terminal output

```text
css-doctor v1.0.0 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
    …

 WARNING  src/legacy.css · 48.1 KB
  selectors 612 · rules 540 · declarations 1 204
  Diagnostics
    • empty-rule — Rule ".unused" has no declarations…
    • duplicate-selector — Selector ".btn" is defined in multiple rules…
────────────────────────────────────────────────────────────────
 files 2 · analyzed 2 · issues 2 · …
```

Значки статуса:

| Status | When |
| --- | --- |
| `SUCCESS` | Файл проанализирован; проблем не найдено |
| `WARNING` | Файл проанализирован; есть проблемы syntax / empty-rule / duplicate / threshold |
| `ERROR` | Не удалось прочитать или проанализировать файл, либо сбой инициализации |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` выводит стабильный документ `CheckReport` (`schemaVersion: 1`) с полями:

- `success` — `true` только если инициализация прошла успешно и каждый найденный файл проанализирован
- `errors` — фатальные сообщения инициализации (нет шаблонов, нет совпадений, ошибка загрузки binding, …)
- `files[]` — путь, размер, тайминги, `issues` и нативный `result` при `ok` для каждого файла
- `summary` — агрегированные счётчики (файлы, селекторы, предупреждения, тайминги, …)

Перенаправление или сохранение отчёта:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | Инициализация прошла успешно и каждый найденный файл прочитан и проанализирован (предупреждения допускаются) |
| `1` | Фатальная ошибка инициализации, нет совпадений, не удалось загрузить нативный бинарник, ошибка чтения/анализа файла или не пройден `--fail-under` |

Предупреждения и подсказки **не** завершают процесс с ошибкой, если вы дополнительно не задали `--fail-under`. Для CI-ограничений по предупреждениям используйте `--json` и проверяйте `summary.issues` / `files[].issues`.

`check --json` также включает агрегированное поле `health` (CSS Health Score).

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

Вычисляет детерминированный **CSS Health Score** (0–100) по пяти измерениям:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Высокая специфичность, глубокие комбинаторы/вложенность, длинные цепочки |
| Duplicate Rules | 20% | Повторяющиеся селекторы / дублирующиеся объявления внутри правила |
| CSS Size Efficiency | 20% | Крупные таблицы стилей, тяжёлые правила, давление по числу селекторов |
| Dead CSS | 25% | Пустые правила, восстановимые синтаксические пропуски |
| Variable Consistency | 15% | Пробелы в использовании дубликатов/`var()`, смешение именования (эвристика) |

Оценки: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | Стабильный JSON оценки здоровья (`schemaVersion: 1`) |
| `--threshold <n>` | Сопоставляется с нативным порогом размера `manySelectors` |
| `--fail-under <n>` | Завершаться с кодом `1`, если общий балл `< n` (ворота CI) |

Оценка **не** гарантирует визуальную корректность. Находки по неиспользуемым переменным и межфайловым `var()` помечаются как `heuristic` при неполных статических данных. Выявление мёртвого CSS по использованию на страницах по-прежнему требует адаптеров / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

Инициализируйте и закоммитьте `.css-doctor/baseline.json` в ветку по умолчанию перед включением проверки регрессий. При совместной работе коммитьте `.css-doctor/config.json`; **не** коммитьте `.css-doctor/reports/` (создаётся флагом `--save` / `css-doctor gui` и уже добавлен в `.gitignore`).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

Создаёт версионированный JSON-baseline (по умолчанию `.css-doctor/baseline.json`) со следующими данными:

- версии схемы / инструмента и временная метка создания;
- общий Health Score и баллы по измерениям;
- агрегированные счётчики размера / правил / объявлений;
- отпечатки содержимого по файлам (без сохранения исходного CSS);
- отпечатки диагностик, игнорирующие сдвиг номеров строк.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | Проанализировать CSS и записать baseline (`-o/--output` для своего пути) |
| `show` | Вывести метаданные и баллы baseline |
| `validate` | Проверить совместимость схемы (жёсткая ошибка против мягкого предупреждения о версии инструмента) |
| `remove` | Удалить файл baseline |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

Сравнивает текущий анализ с сохранённым baseline и классифицирует статус как `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | Путь к baseline (по умолчанию `.css-doctor/baseline.json`) |
| `--fail-on-regression` | Выход `1`, если статус `regressed` или `mixed` |
| `--fail-on-new-errors` | Выход `1` при появлении новых диагностик уровня error |
| `--fail-on-new-diagnostics` | Выход `1` при появлении любых новых диагностик |
| `--max-size-increase <n%>` | Ошибка, если суммарный размер CSS вырос больше указанного процента |
| `--max-new-errors <n>` | Ошибка, если число новых error превышает `<n>` |
| `--max-new-warnings <n>` | Ошибка, если число новых warning превышает `<n>` |
| `--min-score <n>` | Ошибка, если текущий общий балл ниже `<n>` |
| `--score-tolerance <n>` | Игнорировать изменения балла в пределах абсолютного допуска |
| `-v, --verbose` | Расширенные списки файлов / диагностик |
| `-j, --json` | Стабильный JSON регрессии (`schemaVersion: 1`) |

Сопоставление диагностик использует отпечатки `code|path|selector|severity`, поэтому добавление строк в начало файла не помечает все последующие находки как новые.

### Project config

Опциональный `.css-doctor/config.json`:

```json
{
  "baseline": ".css-doctor/baseline.json",
  "patterns": ["src/**/*.css"],
  "regression": {
    "enabled": true,
    "scoreTolerance": 1,
    "sizeIncreasePercent": 10,
    "maxNewErrors": 0,
    "maxNewWarnings": 5
  },
  "qualityGates": {
    "minScore": 85,
    "maxSizeIncreasePercent": 10,
    "failOnRegression": true
  }
}
```

**Приоритет:** флаги CLI > файл конфигурации > встроенные значения по умолчанию.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | Команда выполнена успешно и настроенные ворота качества пройдены |
| `1` | Отсутствующий/некорректный baseline, сбой анализа или провал ворот качества |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

Запускает нативный двухуровневый конвейер (page coverage → size budget) и выводит **отчёт об оптимизации** со структурированными решениями.

| Option | Description |
| --- | --- |
| `--dry-run` | Только предпросмотр (по умолчанию, если не указан `--write`) |
| `--write --out-dir <dir>` | Записать файлы CSS-чанков в `<dir>` |
| `--explain` / `-v` | Показать больше деталей решений |
| `--diff` | Краткий unified diff исходного и итогового CSS |
| `--page-usage <json>` | Карта Route → class для coverage / DCE |
| `--min-page-ratio <n>` | Порог общего чанка (0–1) |
| `--max-chunk-size <bytes>` | Бюджет размера |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | Отключить этапы |
| `-j, --json` / `--report <path>` | Стабильный JSON (`schemaVersion: 1`) |

**Метрики:** `bytesEliminated` измеряется относительно эталонного результата (эквивалента common / минифицированного файла). `redistributedBytes` учитывает дублирование при разбиении — сумма размеров чанков против входа **не** выдаётся за экономию.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | Показать каталог исправлений с уровнями безопасности |
| `--dry-run` | Предпросмотр (по умолчанию, если не указан `--write`) |
| `--write` | Атомарно применить Safe-исправления к исходным файлам |
| `--rule <id>` | Ограничиться выбранными id правил (можно повторять) |
| `--backup` | Записывать `.bak` перед изменением |
| `--diff` | Предпросмотр unified diff |
| `-j, --json` | Стабильный JSON |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | Применяется с `--write` | `dead.empty-rule`, `duplicate.declaration` |
| Review | Никогда не применяется молча | `duplicate.selector` |
| Unsafe | Никогда не применяется | `variable.unused-definition` |

Безопасные преобразования используют перезапись AST в LightningCSS и сохраняют каскад при задокументированных условиях.

## Safety and limitations

- Имя бинарного файла: `css-doctor` (поле `bin` пакета).
- CLI **анализирует** и **оценивает** CSS. Разбиение по покрытию страниц, лимиты размера и изоляция переменных для production-бандлов относятся к адаптерам фреймворков.
- CSS Modules / динамическое использование классов выходят за рамки статических проверок; ими занимаются плагины сборки.
- Нативный бинарник должен разрешаться для вашей платформы; при наличии готового бинарника инструментарий Rust не требуется.

## Full documentation

См. [документацию проекта](https://github.com/zealakit/css-doctor/blob/main/README.md) и [полный обзор](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md).
