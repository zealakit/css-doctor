# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Канонический справочник по **статическому** анализу селекторов CSS Doctor (Phases 1–5). Это **не** сопоставление в среде выполнения браузера. Псевдосостояния вроде `:hover` могут структурно привязываться к элементу и при этом отображаться как **partial**, но никогда не как **confirmed**.

Источник истины: Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). Привязка NAPI точно передает результаты. `css-doctor-shared` / CLI / GUI собирают и отображают контракт `selectorAnalysis` из Phase 4; они **не** выполняют повторное сопоставление селекторов.

Полные сведения о конверте отчета: [`report-contract.ru-RU.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md).

## Pipeline

```text
CSS files  +  HTML/JSX/TSX/Vue/Svelte/Astro sources
        ↓
Rust Core (parse, extract, match, metrics)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`)
        ↓
CLI `css-doctor gui` (scan sources → Core match → JSON)
        ↓
GUI Selector Explorer (presentation only)
```

Адаптеры фреймворков (Vite/Next/…) по-прежнему используют **токен класса `pageUsage`** для разделения по покрытию страниц. Они не формируют отчет селекторов GUI.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Уникальные тексты селекторов |
| Total definitions | Сумма количеств вхождений определений (не использований) |
| Confirmed usages | Сумма `usageOccurrences`, где `confidence === "confirmed"` |
| Confirmed matched elements | Сумма `matchedElements` для подтвержденных строк |
| Distinct usage files | Уникальные пути из подтвержденных попаданий `usageByFile`; `null` только при отсутствии путей |
| Partial matches | Количество селекторов со `status === "partial"` |
| Unresolved | Количество селекторов со `status === "unknown"` |
| Unused | Количество селекторов со `status === "unused"` |

Правила:

- Определения никогда не считаются использованиями.
- Частичные совпадения никогда не являются подтвержденными использованиями.
- Сопоставление комбинаторов не пересекает границы исходных файлов.
- Компоненты в PascalCase не являются нативными HTML-тегами.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Да | Да | used / unused | Нет | Да |
| ID | `#app` | Да | Да | used / unused | Нет | Да |
| Element | `button`, `h1` | Да | Да (нативные теги) | used / unused / partial | Нет | Да |
| Attribute | `[disabled]` | Да | Да | used / unused | Нет | Да |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Да | Да (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | Нет | Да |
| Compound | `.card.active` | Да | Да (все части) | used / **partial** если неполный | Нет | Да |
| Descendant | `.card p` | Да | Да (тот же файл) | used / unused | Нет | Да |
| Child | `.menu > li` | Да | Да (тот же файл) | used / unused | Нет | Да |
| Adjacent sibling | `.item + .item` | Да | Да (тот же файл) | used / unused | Нет | Да |
| General sibling | `.item ~ .item` | Да | Да (тот же файл) | used / unused | Нет | Да |
| Pseudo-class | `:hover`, `:focus` | Да | Только структурно | **partial** | Да для подтверждения | Да |
| Pseudo-element | `::before`, `::after` | Да (LightningCSS может выдать `:before`) | Не подтверждается отдельно (runtime/только псевдо → partial/не поддерживается) | **partial** / unknown | Да | Да |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Да | Поддерживается для обычных статических случаев | used / partial / unknown | Зависит | Да |

«Parsed» означает, что LightningCSS может разобрать селектор. «Static match» означает, что Core может подтвердить использование по данным просканированной разметки без браузера.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Да (сканирование CLI gui) | Через адаптеры при нахождении токенов классов |
| JSX / TSX | Да | Сканирование классов Vite / Next / Rsbuild |
| Vue SFC | Да (статика + неразрешенная динамика) | Через Nuxt → плагин Vite (classes) |
| Svelte | Да (статика + неразрешенная динамика) | Через сканирование классов Vite |
| Astro | Да (атрибуты шаблона) | Через плагин Vite/Astro (classes) |
| Vite adapter | Нет отчета селекторов; class `pageUsage` | Да |
| Next adapter | Нет отчета селекторов; class `pageUsage` | Да |
| Nuxt module | Оборачивает плагин Vite | Да (class) |
| Remix middleware | Путь бюджета размера; без покрытия страниц | Нет покрытия страниц |
| Rsbuild adapter | Нет отчета селекторов; class `pageUsage` | Да |

## Known limitations

- `cn` / `clsx` / динамические выражения не разрешены, а не подтверждены.
- Локальные имена CSS Modules разрешаются не полностью.
- Нет межфайлового DOM-дерева для комбинаторов.
- Строковые совпадения `classList.*` обновляют наборы символов, но не создают деревья элементов для сопоставления Core (наборы могут расходиться со строками совпадений).
- Сканирование исходников следует по символическим ссылкам внутри `cwd` проекта; считайте связанные деревья входящими в область.
- Адаптеры не выдают JSON `selectorAnalysis`; используйте `css-doctor gui` / CLI.
- Имена файлов с хешем содержимого могут не совпадать с переписанным телом CSS (см. `AGENTS.md`).
