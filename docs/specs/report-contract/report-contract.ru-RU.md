# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

Общий контракт между запусками анализа CLI и средством просмотра GUI. Предпочитает повторное использование существующих JSON-конвертов CLI вместо создания второй схемы.

## 1. Architecture (audited + implemented)

### Pipeline

```
Adapters (Vite/Next/…)  →  pageUsage / CSS assets  →  Core via binding
CLI `check` / other     →  Core via binding         →  JSON/terminal stdout
                                                  →  optional --save / --out
CLI `gui`               →  runCheck once            →  check-gui-startup.json
                        →  startGuiServer(reportPath)
GUI                     →  GET /api/report (session) →  normalize → GuiReport
```

| Layer | Role |
| --- | --- |
| Adapters | Оптимизация/разделение во время сборки; **не** записывают файлы отчетов GUI/CLI |
| Core | Единственный движок анализа CSS / здоровья / оптимизации / регрессии |
| Binding | NAPI-интерфейс для результатов Core |
| CLI | Оркестрирует запуски (включая автопроверку `gui`); опциональное атомарное сохранение |
| GUI | Средство просмотра только для чтения предзагруженного CLI отчета; не выполняет повторный анализ |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | Да | Коммитить для проверок регрессии |
| CLI config | `.css-doctor/config.json` | пользователь / инструменты | N/A | Опциональный коммит |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` при успехе | Да | Игнорируется (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (каждый запуск) | Да | Игнорируется |
| Explicit run envelope | путь из `--out` / optimize `--report` | CLI | Да | Зависит от пути |
| GuiReport session | HTTP-сессия в памяти | Предзагрузка сервера GUI | N/A | N/A |

**Не** добавляйте весь каталог `.css-doctor/` в `.gitignore`: базовые слепки (baseline) и конфигурация являются намеренными входными данными проекта. В `.gitignore` должны попадать только сгенерированные `reports/` (и соседние временные/резервные файлы).

## 2. Shared contract (reuse)

**Канонический источник для GUI:** JSON-конверты CLI со следующими полями:

- `schemaVersion` (число; сейчас `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- Производные полезные нагрузки Core, уже присутствующие в этих конвертах

**Проекция представления:** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) через `normalizeUnknownReport` в `packages/css-doctor-gui/shared/`. Это проекция, а не вторая схема анализа.

Формы команд различаются (не один мега-отчет):

- `check` — файлы + результаты `analyzeCss` + опциональный агрегированный `health`
- `health` — конверт здоровья (+ опциональный fail-under)
- `optimize` / `split` — пофайловые отчеты оптимизации + чанки
- `diff` — полезная нагрузка регрессии относительно baseline
- `baseline` / `fix` — сегодня не загружаются нормализатором GUI

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| Раздел отсутствует в этой команде | Поле `GuiReport` равно `null` |
| Присутствует, но список пуст | `[]` / пустой объект из Core/CLI |
| Неподдерживаемая схема CLI | ошибка загрузки `incompatible_schema` / `unsupported_format` |
| Неполный / нечитаемый файл | ошибка загрузки; предыдущая сессия сохраняется |

### Compatibility policy

- GUI принимает только CLI `schemaVersion === 1`.
- Неизвестные будущие версии завершаются отказом (без тихой миграции).
- Старые конверты без опциональных разделов остаются доступными для просмотра с `null` в этих разделах.
- CLI `schemaVersion` и GUI presentation `schemaVersion` — это отдельные пространства имен (оба сейчас равны `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. Сериализовать JSON-конверт.
2. Записать временный файл в ту же файловую систему.
3. Переименовать на целевое место.
4. `--out` записывает как успешные, **так и** ошибочные конверты.
5. `--save` обновляет `<command>-latest.json` **только когда** `success === true` (неудачные запуски не перезаписывают последний успешный отчет).

Поведение stdout не меняется, если не указан `--json`. Сохранение включается явно (opt-in).

## 4. GUI startup & read

- `css-doctor gui` разрешает шаблоны CSS так же, как и другие команды CLI, учитывающие проект (аргументы CLI → `patterns` в `.css-doctor/config.json` → `config.patterns` в baseline), затем проверяет документированных кандидатов через `resolveCssFiles` только если они соответствуют реальным таблицам стилей.
- CLI запускает `runCheck` один раз, записывает `check-gui-startup.json`, обновляет `check-latest.json` только при успехе, затем запускает GUI с этим путем.
- GUI предоставляет `GET /api/report` только для предзагруженной сессии.
- Маршруты ручной загрузки/выгрузки/генерации/обнаружения не входят в API средства просмотра.
- Обновление страницы в браузере повторно запрашивает сессию; оно не запускает `check` заново.

## 5. CLI ↔ GUI package integration (Phase 8)

- Исполняемый файл: `css-doctor` из `@zealakit/css-doctor-cli`.
- Опциональный пакет: `@zealakit/css-doctor-gui` (peerDependency для CLI, опционально).
- `css-doctor gui` разрешает `@zealakit/css-doctor-gui/server` из `node_modules` **проекта** (затем родительские каталоги / расположение CLI). Никаких жестко заданных путей монорепозитория.
- Отсутствующий пакет → подсказка по установке (`pnpm add -D @zealakit/css-doctor-gui`, адаптированная под пакетный менеджер).
- GUI загружается только при запуске команды `gui`.

## 6. Selector analysis contract (Phase 4)

Вложен в конверты `check` под ключом `selectorAnalysis` (независимо от CLI `schemaVersion`):

| Field | Notes |
| --- | --- |
| `schemaVersion` | Сейчас `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Агрегированные счетчики из строк совпадений Core (см. ниже) |
| `selectors[]` | Записи определений + использований по каждому селектору (независимо) |
| `symbols` | Опциональные наборы class/id/tag/attribute для столбцов GUI |
| `scannedFiles` / `elementsScanned` / `notes` | Контекст сканирования |

### Metric counting rules

- **totalSelectors** — количество уникальных текстов селекторов.
- **totalDefinitions** — сумма количеств вхождений определений (не использований).
- **confirmedUsages** / **confirmedMatchedElements** — только `confidence === "confirmed"`; partial/unresolved/unused дают 0.
- **distinctUsageFiles** — уникальные пути из `usageByFile`; `null`, если пофайловые пути недоступны.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — количество селекторов по `status`.
- Определения никогда не считаются использованиями. Частичные совпадения никогда не являются подтвержденными использованиями. Одно вхождение в исходном коде не учитывается дважды перекрывающимися экстракторами.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| Есть `selectorAnalysis` v1 | Нормализовать в `GuiCssAnalysis.selectorAnalysis` |
| Есть только `classUsage.byClass` | `completeness: "legacy-class-only"`; пустой `selectors[]` |
| Отсутствуют оба | `selectorAnalysis: null` |
| Будущий `selectorAnalysis.schemaVersion` | Отказ: `completeness: "absent"`, понятное примечание, без выдуманных строк |

Канонические вспомогательные функции TypeScript находятся в `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core остается источником истины для сопоставления; CLI/GUI не должны выполнять повторное сопоставление.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt по-прежнему передают **class token** `pageUsage` в `optimizeCss` / `splitCssByPages` для разделения по покрытию страниц. Этот путь намеренно основан на классах и **не** записывает отчеты селекторов CLI/GUI. В Phase 4 не добавлялось локальное для адаптеров сопоставление селекторов.

## 7. GUI Selector Explorer (Phase 5)

Панель управления GUI проецирует `selectorAnalysis` в Selector Explorer:

- Обзорные метрики берутся из канонического `metrics` (без пересчета в React).
- Единая таблица: Selector, Type, Status, Usages, Files, Created In, Used In.
- Раскрываемые подробности строки для примечаний partial/unresolved и ограничений.
- Клиентский поиск / фильтры по категориям и статусам, сортируемые столбцы.
- Устаревшие отчеты только с `classUsage` остаются доступными для просмотра с `completeness: "legacy-class-only"` и явным баннером об ограниченном покрытии.
- Обновление повторно запрашивает только отчет сессии; оно не запускает анализ заново.

## 8. Validation notes (Phase 6)

- Агрегированный `selectorAnalysis.metrics` должен согласовываться со строками по селекторам (подтвержденные использования только при `confidence === "confirmed"`).
- Core выдает пути `usageByFile` для подтвержденных совпадений; агрегированный `distinctUsageFiles` выводится из этих путей (`null` только при отсутствии путей).
- Адаптеры не обязаны выдавать `selectorAnalysis`; запуск GUI делает это.

Матрицы покрытия: [`selector-analysis.ru-RU.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- Новые страницы GUI / редактор / выполнение автоисправлений
- Опции GUI для адаптеров (`gui.enabled`, хуки и т.д.)
- Замена CLI JSON новой мега-схемой
- Обязательность Tauri для Web
- База данных или фоновый сервис отчетов
- Превращение GUI в обязательную зависимость CLI
- Перенос разделения по покрытию страниц с токенов классов на этом этапе
