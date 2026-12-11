# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

Локальный **просмотрщик отчётов использования CSS-классов** для CSS Doctor.

Одностраничный интерфейс, сфокусированный на частоте использования классов и количестве вхождений по файлам из JSON-отчёта команды CLI `check`. Устанавливается опционально рядом с `@zealakit/css-doctor-cli` и открывается командой `css-doctor gui`. См. [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md).

> **Note**
> В npm **нет** пакета с именем `css-doctor`. Исполняемый файл `css-doctor` предоставляется пакетом `@zealakit/css-doctor-cli`.

## Install

```bash
pnpm add -D @zealakit/css-doctor-gui
# with the CLI executable:
pnpm add -D @zealakit/css-doctor-cli @zealakit/css-doctor-gui
```

## Usage

```bash
css-doctor gui
css-doctor gui "src/**/*.css"
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --desktop
```

`css-doctor gui` всегда запускает существующую команду CLI `check` один раз (если не передан `--report` для предзагрузки JSON-файла без анализа), а затем открывает просмотрщик с этим отчётом.

### CSS pattern resolution

Использует тот же контракт с учётом конфигурации проекта, что и остальные команды CLI, а затем находит файлы через существующий хелпер `resolveCssFiles`:

1. Шаблоны, переданные в `css-doctor gui …`
2. Иначе `patterns` в `.css-doctor/config.json`
3. Иначе `config.patterns`, сохранённый в базовом снимке проекта (если присутствует)
4. Иначе первый документированный кандидат, давший совпадения: `src/**/*.css`, `styles/**/*.css`, `*.css`, затем `**/*.css` (те же исключения, что и в `check`: `node_modules`, `.git`)

Если ничего не найдено, стартовая проверка завершается с понятной ошибкой. Панель отображает эту ошибку и не подменяет текущий запуск старым отчётом.

Вы также можете запустить бинарник пакета напрямую (только просмотрщик; без автопроверки):

```bash
pnpm exec css-doctor-gui --help
```

## Architecture

```text
css-doctor gui (CLI)
  → runCheck once
  → write .css-doctor/reports/check-gui-startup.json (+ check-latest on success; gitignored)
  → startGuiServer({ reportPath })
       → React SPA reads GET /api/report
```

- Фронтенд никогда не импортирует API Node, NAPI или Tauri.
- GUI не генерирует и не загружает отчёты.
- Режим Web **не** требует Tauri.
- Режим Desktop переиспользует тот же production-сервер Node + SPA; анализ всё равно выполняется один раз в CLI перед запуском.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Запускает Web-рантайм; возвращает `{ url, host, port, close }` |
| `launchDesktopApp()` | Запускает собранное Desktop-приложение/бинарник |
| `resolveDesktopApp()` | Определяет путь к Desktop-приложению без запуска |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- Привязывается к `127.0.0.1` (порт по умолчанию `4193`, резервный диапазон `4194–4293`, если не задан strict или свой порт).
- Раздаёт production-сборку `dist/` и JSON API из `dist-server/`.
- Корректно завершается по Ctrl+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` запускает собранное приложение/бинарник; откат на Web **не** выполняется.
- Анализ всё так же выполняется один раз в CLI перед запуском (без повторной проверки).

## Security model

- Требуется loopback-хост.
- Без CORS (`Access-Control-Allow-Origin` никогда не устанавливается).
- Изменяющие API для управления отчётами не предоставляются.
- Защита от path traversal для статических файлов.
- Логи никогда не содержат содержимое отчётов; пути сокращаются до basename.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Проекция символов ядра `classes` / `ids` / `tags` / `attributes` |
| Created In | Пути файлов определения из `analyzeCss` (никогда не выводятся из мест использования) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` из сканирования разметки `css-doctor gui` |

Литеральные совпадения class / id / tag / attribute считаются подтверждёнными. Псевдосостояния (`:hover`, `:focus`), `cn`/`clsx` и локальные классы CSS Modules не засчитываются как использование.

Обновление в интерфейсе лишь повторно запрашивает отчёт текущей сессии и не запускает повторный анализ CSS.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | Передайте glob-шаблоны или задайте `patterns` в `.css-doctor/config.json` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Пересоберите или переустановите пакет, чтобы появился `dist/` |
| Port in use | Уберите `--port` для выбора резервного порта или используйте `--strict-port` и освободите порт |
| `--desktop` fails | Соберите desktop-приложение или уберите `--desktop` для режима Web |

## Compatibility

- Поддерживается только CLI report JSON `schemaVersion: 1` (неподдерживаемые версии отклоняются).
- По возможности используйте ту же минорную версию, что и `@zealakit/css-doctor-cli`.
