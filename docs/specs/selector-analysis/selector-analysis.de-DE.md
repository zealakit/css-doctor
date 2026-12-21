# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Kanonische Referenz für die **statische** Selektoranalyse von CSS Doctor (Phasen 1–5). Dies ist **kein** Browser-Laufzeit-Matching. Pseudozustände wie `:hover` können sich strukturell an ein Element anheften und werden dennoch als **partial** gemeldet, niemals als **confirmed**.

Single Source of Truth: Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). Das NAPI-Binding gibt die Ergebnisse originalgetreu weiter. `css-doctor-shared` / CLI / GUI stellen den `selectorAnalysis`-Vertrag aus Phase 4 zusammen und zeigen ihn an; sie matchen Selektoren **nicht** erneut.

Vollständige Details zum Berichts-Envelope: [`report-contract.de-DE.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md).

## Pipeline

```text
CLI `css-doctor gui` / `check` (bounded file read + TS markup/helper scan, symlinks refused)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`, optional `deriveUsageVerdict`)
        ↓
Rust Core (LightningCSS parse, depth-bounded selector extraction, per-file markup match, metrics)
        ↓
Optional runtime coverage merge (`loadRuntimeEvidence` → `level` / `sources`) → JSON envelope
        ↓
GUI Selector Explorer (loopback-only HTTP server, presentation only)
```

Framework-Adapter (Vite/Next/…) verwenden weiterhin **Klassen-Token `pageUsage`** für die Aufteilung nach Seitenabdeckung. Sie erstellen nicht den GUI-Selektorbericht.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Eindeutige Selektortexte |
| Total definitions | Summe der Definitionsvorkommen (nicht Verwendungen) |
| Confirmed usages | Summe von `usageOccurrences`, wobei `confidence === "confirmed"` |
| Confirmed matched elements | Summe von `matchedElements` für bestätigte Zeilen |
| Distinct usage files | Eindeutige Pfade aus bestätigten (`confidence === "confirmed"`) `usageByFile`-Treffern; `0` / `null` nur, wenn Pfade fehlen |
| Partial matches | Anzahl der Selektoren mit `status === "partial"` |
| Unresolved | Anzahl der Selektoren mit `status === "unknown"` |
| Unused | Anzahl der Selektoren mit `status === "unused"` |

Regeln:

- Definitionen werden niemals als Verwendungen gezählt.
- Teilweise Treffer sind niemals bestätigte Verwendungen.
- Kombinator-Matching überschreitet keine Quelldateigrenzen.
- PascalCase-Komponenten sind keine nativen HTML-Tags.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Ja | Ja | used / unused | Nein | Ja |
| ID | `#app` | Ja | Ja | used / unused | Nein | Ja |
| Element | `button`, `h1` | Ja | Ja (native Tags) | used / unused / partial | Nein | Ja |
| Attribute | `[disabled]` | Ja | Ja | used / unused | Nein | Ja |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Ja | Ja (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | Nein | Ja |
| Compound | `.card.active` | Ja | Ja (alle Teile) | used / **partial** falls unvollständig | Nein | Ja |
| Descendant | `.card p` | Ja | Ja (gleiche Datei) | used / unused | Nein | Ja |
| Child | `.menu > li` | Ja | Ja (gleiche Datei) | used / unused | Nein | Ja |
| Adjacent sibling | `.item + .item` | Ja | Ja (gleiche Datei) | used / unused | Nein | Ja |
| General sibling | `.item ~ .item` | Ja | Ja (gleiche Datei) | used / unused | Nein | Ja |
| Pseudo-class | `:hover`, `:focus` | Ja | Nur strukturell | **partial** | Ja für bestätigt | Ja |
| Pseudo-element | `::before`, `::after` | Ja (LightningCSS gibt ggf. `:before` aus) | Allein nicht bestätigt (Laufzeit/nur Pseudo → partial/nicht unterstützt) | **partial** / unknown | Ja | Ja |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Ja | Für gängige statische Fälle unterstützt | used / partial / unknown | Je nach Fall | Ja |

„Parsed“ bedeutet, dass LightningCSS den Selektor analysieren kann. „Static match“ bedeutet, dass Core die Verwendung anhand gescannter Markup-Belege ohne Browser bestätigen kann.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Ja (CLI-GUI-Scan) | Über Adapter, wenn Klassen-Tokens gefunden werden |
| JSX / TSX | Ja | Vite / Next / Rsbuild Klassen-Scan |
| Vue SFC | Ja (statisch + unaufgelöste Dynamik) | Über Nuxt → Vite-Plugin (classes) |
| Svelte | Ja (statisch + unaufgelöste Dynamik) | Über Vite-Klassen-Scan |
| Astro | Ja (Template-Attribute) | Über Vite/Astro-Plugin (classes) |
| Vite adapter | Kein Selektorbericht; Klasse `pageUsage` | Ja |
| Next adapter | Kein Selektorbericht; Klasse `pageUsage` | Ja |
| Nuxt module | Kapselt Vite-Plugin | Ja (Klasse) |
| Remix middleware | Größenbudget-Pfad; keine Seitenabdeckung | Keine Seitenabdeckung |
| Rsbuild adapter | Kein Selektorbericht; Klasse `pageUsage` | Ja |


## Performance bounds, security & input safety

- **No symlink traversal:** `file.ts`, `collect-class-usage.ts`, and `load-file.ts` set `followSymbolicLinks: false` and enforce `lstat` checks.
- **File size & recursion caps:** `MAX_CSS_FILE_BYTES` (`20 MiB`), `MAX_SOURCE_FILE_BYTES` (`2 MiB`), `MAX_REPORT_FILE_BYTES` (`50 MiB`), `MAX_SELECTOR_RECURSION_DEPTH = 32`, `MAX_DEPTH = 24`, linear-time literal scanning.
- **Prototype-safe maps & loopback GUI:** `Object.create(null)` attribute/symbol maps and `req.socket.remoteAddress` loopback validation.

## Alternatives considered

| Rejected Alternative | Why Rejected |
| --- | --- |
| Headless browser / Playwright runtime-only matching | Kept optional via `loadRuntimeEvidence` + `deriveUsageVerdict` to keep default CLI checks fast. |
| Matching selectors inside each bundler adapter | Avoids duplicating matching logic across 5+ adapters. |
| Cross-file component/DOM tree reconstruction | High multi-framework maintenance cost and false-negative risk. |

## Known limitations

- `cn` / `clsx` / dynamische Ausdrücke sind unaufgelöst, nicht bestätigt.
- Lokale Namen von CSS Modules werden nicht vollständig aufgelöst.
- Kein dateiübergreifender DOM-Baum für Kombinatoren.
- `classList.*`-String-Treffer aktualisieren Symbol-Sammlungen, erstellen aber keine Elementbäume für das Core-Matching (Sammlungen können von Trefferzeilen abweichen).
- Der Quellcode-Scan folgt Symlinks unter dem Projekt-`cwd`; behandeln Sie verknüpfte Bäume als im Umfang enthalten.
- Adapter geben kein `selectorAnalysis`-JSON aus; verwenden Sie `css-doctor gui` / CLI.
- Dateinamen mit Content-Hash stimmen möglicherweise nicht mit umgeschriebenen CSS-Inhalten überein (siehe `AGENTS.md`).
