# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Kommandozeilen-Diagnose für CSS-Dateien mit der nativen `css-doctor`-Engine.

> **Note**
> `@zealakit/css-doctor-cli` stellt die ausführbare Datei `css-doctor` für Terminal-Diagnosen, Health Score, Baseline-/Regression-Gates und Optimierungsvorschauen bereit. Die CSS-Chunk-Ausgabe zur Build-Zeit für Produktions-Bundles übernehmen die Framework-Adapter (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` liest eine oder mehrere CSS-Dateien ein, parst sie mit der nativen LightningCSS-Engine und gibt einen Terminal-Bericht (oder JSON für CI) aus.

Es ist ein **Diagnose**-Werkzeug. Es schreibt **keine** Dateien um, minifiziert kein CSS und teilt keine Stylesheets pro Seite auf. Verwenden Sie die Vite- / Next- / Nuxt- / Rsbuild- / Remix-Adapter für Optimierungen zur Build-Zeit.

Die CLI meldet:

| Kind | Meaning |
| --- | --- |
| `syntax` | Parser- / Syntaxwarnungen von LightningCSS |
| `empty-rule` | Regeln ohne Deklarationen und ohne verschachtelte Regeln (Dead-Code-Kandidaten) |
| `duplicate-selector` | Derselbe Selektortext erscheint in mehr als einer Regel |
| `threshold` | Die Selektoranzahl einer Datei überschreitet `--threshold` |

## Requirements

- Node.js **≥ 18**
- Ein unterstütztes natives `@zealakit/css-doctor-binding`-Binary (wird mit dem Paket auf macOS / Linux / Windows x64 heruntergeladen)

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

Nach der Installation ist das `css-doctor`-Binary verfügbar über:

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

Öffnet den optionalen **css-doctor-gui**-Berichts-Viewer. Die CLI analysiert bei diesem Befehl kein CSS; sie lädt einen bereits erzeugten Bericht (oder lässt Sie einen in der UI öffnen).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` ist eine **optionale** Peer-Abhängigkeit von `@zealakit/css-doctor-cli`. Bestehende Befehle (`check`, `health`, …) funktionieren auch ohne sie.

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
| `-p, --port <number>` | Listen-Port anfordern (Standard `4193` mit Fallback) |
| `--host <host>` | Bind-Host (Standard `127.0.0.1`) |
| `--no-open` | Keinen Browser öffnen |
| `--strict-port` | Fehlschlagen, wenn der angeforderte Port belegt ist |
| `-r, --report <path>` | CLI-JSON-Bericht vorab laden (Web-Modus) |
| `--desktop` | Optionale Desktop-App starten (kein Web-Fallback) |

**Web** ist die Standard-Laufzeit und benötigt weder Tauri noch Rust. **Desktop** erfordert einen vorherigen Desktop-Build (oder `CSS_DOCTOR_GUI_DESKTOP`).

Speichern Sie Analysen für den Viewer mit CLI `--save` / `--out` (siehe [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | Ein oder mehrere CSS-Dateipfade oder Glob-Muster. **Erforderlich.** |
| `-j, --json` | Strukturiertes `CheckReport`-JSON-Dokument auf stdout ausgeben |
| `--threshold <n>` | Warnen, wenn eine Datei mehr als `<n>` Selektoren enthält (`n` ≥ 0 ganzzahlig) |
| `--fail-under <n>` | Mit `1` beenden, wenn der Gesamt-Health-Score unter `<n>` liegt (0–100) |
| `-v, --version` | CLI-Version ausgeben (globales Flag) |
| `-h, --help` | Hilfe ausgeben |

### Glob tips

- Setzen Sie Globs in Anführungszeichen: `"src/**/*.css"`. Ein `*` ohne Anführungszeichen kann von Ihrer Shell expandiert werden, bevor `css-doctor` das Muster sieht.
- `node_modules` und `.git` werden automatisch ignoriert.
- Wörtliche Pfade mit Glob-Zeichen (z. B. `src/[slug].css`) funktionieren weiterhin, wenn sie als existierender Dateipfad übergeben werden.

### Class helpers and unknown evidence

Das Quellcode-Scanning löst Aufrufe von `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` und `tv` auf. Setzen Sie `classHelpers` in `.css-doctor/config.json`, um eigene Namen zu verwenden:

```json
{ "classHelpers": ["cn", "tw"] }
```

String-Literale, statische Template-Teile und Arrays gelten als bestätigte Nutzung. Objekt-Keys (`{ "is-active": on }`) zählen als mögliche Nutzung. Bezeichner, Aufrufe und interpolierte Namen können nicht aufgelöst werden und werden pro Datei als *unknown evidence* (`classUsage.unknownEvidenceByFile`) gemeldet. Dynamischer CSS-Modules-Zugriff (`styles[x]`) wird genauso gemeldet.

### Runtime coverage (`coverage import`)

Browser-CSS-Coverage als Laufzeit-Nachweis importieren:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

Akzeptierte Eingaben: Chrome DevTools Coverage-Export, Puppeteer/Playwright `page.coverage.stopCSSCoverage()`-Ausgabe (`text` des Stylesheets erforderlich), die eigenen Dateien des Playwright-Helpers sowie CDP-Regelnutzung mit `styleSheets`. `routes.json` ordnet URL-Muster App-Routen zu (`*`, `:id` und `[id]` passen auf ein Segment, `**` auf den Rest): `{ "/blog/*": "/blog/[id]" }`.

Ergebnisse werden in `.css-doctor/coverage.json` nach Route + Build-ID zusammengeführt. Ein Selektor gilt als *used*, wenn ein beliebiger importierter Lauf ihn verwendet hat, und nur dann als *never used*, wenn ihn jeder abgedeckte Lauf verfehlt hat. Einträge einer anderen Build-ID oder mit geändertem Stylesheet werden als veraltete Warnungen gemeldet und niemals stillschweigend angewendet. Bereiche werden Regeln zugeordnet, indem Regeln im gebauten CSS-Text lokalisiert werden (ohne Source Maps).

Aktivieren Sie dies in `.css-doctor/config.json` (`"coverage": true` oder ein benutzerdefinierter Pfad). `css-doctor gui` kombiniert dann Laufzeit-Nachweise mit statischem Matching über die Core-Urteilsregeln: Ein Laufzeit-Treffer macht einen Selektor zu `used` (hohe Konfidenz), ein Selektor ohne Treffer auf einer abgedeckten Route wird zu `unused` (hohe statt mittlere Konfidenz), und jede Selektorzeile listet ihre `sources` (`static`, `runtime`). `check`, `health` und `optimize` werten Coverage noch nicht aus.

Coverage aus Playwright-Tests aufzeichnen:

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

Status-Badges:

| Status | When |
| --- | --- |
| `SUCCESS` | Datei analysiert; keine Probleme |
| `WARNING` | Datei analysiert; syntax- / empty-rule- / duplicate- / threshold-Probleme vorhanden |
| `ERROR` | Datei konnte nicht gelesen oder analysiert werden, oder Setup fehlgeschlagen |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` gibt ein stabiles `CheckReport` (`schemaVersion: 1`) aus mit:

- `success` — nur `true`, wenn das Setup erfolgreich war und jede gefundene Datei analysiert wurde
- `errors` — fatale Setup-Meldungen (keine Muster, keine Treffer, Fehler beim Laden des Bindings, …)
- `files[]` — Pfad, Größe, Zeiten, `issues` und natives `result` bei `ok` pro Datei
- `summary` — aggregierte Zähler (Dateien, Selektoren, Warnungen, Zeiten, …)

Bericht umleiten oder speichern:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | Setup OK und jede gefundene Datei gelesen + analysiert (Warnungen weiterhin erlaubt) |
| `1` | Fataler Setup-Fehler, keine Treffer, natives Binding nicht ladbar, Datei konnte nicht gelesen/analysiert werden oder `--fail-under` fehlgeschlagen |

Warnungen und Hinweise lassen den Prozess **nicht** fehlschlagen, sofern Sie nicht zusätzlich `--fail-under` setzen. Nutzen Sie `--json` und prüfen Sie `summary.issues` / `files[].issues` für CI-Gates auf Warnungen.

`check --json` enthält außerdem ein aggregiertes `health`-Feld (CSS Health Score).

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

Bewertet einen deterministischen **CSS Health Score** (0–100) über fünf Dimensionen:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Hohe Spezifität, tiefe Kombinatoren/Verschachtelung, lange Ketten |
| Duplicate Rules | 20% | Wiederholte Selektoren / doppelte Deklarationen innerhalb einer Regel |
| CSS Size Efficiency | 20% | Große Stylesheets, schwere Regeln, Selektoranzahl-Druck |
| Dead CSS | 25% | Leere Regeln, wiederherstellbare Syntax-Verwerfungen |
| Variable Consistency | 15% | Duplikate/`var()`-Nutzungslücken, gemischte Benennung (Heuristik) |

Noten: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | Stabiles Health-JSON (`schemaVersion: 1`) |
| `--threshold <n>` | Bildet auf nativen `manySelectors`-Größendruck ab |
| `--fail-under <n>` | Mit `1` beenden, wenn Gesamtscore `< n` (CI-Gate) |

Der Score ist **keine** Garantie für visuelle Korrektheit. Befunde zu ungenutzten Variablen und dateiübergreifenden `var()`-Referenzen werden als `heuristic` markiert, wenn statische Nachweise unvollständig sind. Seitenbezogenes Dead CSS erfordert weiterhin Adapter / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

Initialisieren und committen Sie `.css-doctor/baseline.json` auf dem Standard-Branch, bevor Sie das Regression-Gate aktivieren. Halten Sie `.css-doctor/config.json` commitbar, wenn sie geteilt wird; committen Sie `.css-doctor/reports/` **nicht** (erzeugt durch `--save` / `css-doctor gui` — bereits durch `.gitignore` abgedeckt).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

Erstellt eine versionierte JSON-Baseline (Standard `.css-doctor/baseline.json`) mit:

- Schema- / Tool-Versionen und Erstellungszeitstempel;
- Gesamt- und Dimensions-Health-Scores;
- aggregierten Größen- / Regel- / Deklarationszählern;
- Inhalts-Fingerabdrücken pro Datei (kein CSS-Quelltext gespeichert);
- Diagnose-Fingerabdrücken, die Zeilennummernverschiebungen ignorieren.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | CSS analysieren und Baseline schreiben (`-o/--output` für benutzerdefinierten Pfad) |
| `show` | Baseline-Metadaten und Scores ausgeben |
| `validate` | Schema-Kompatibilität prüfen (harter Fehler vs. weiche Tool-Versionswarnung) |
| `remove` | Baseline-Datei löschen |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

Vergleicht die aktuelle Analyse mit einer gespeicherten Baseline und klassifiziert den Status als `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | Baseline-Pfad (Standard `.css-doctor/baseline.json`) |
| `--fail-on-regression` | Mit `1` beenden, wenn Status `regressed` oder `mixed` ist |
| `--fail-on-new-errors` | Mit `1` beenden, wenn neue Error-Diagnosen auftreten |
| `--fail-on-new-diagnostics` | Mit `1` beenden, wenn beliebige neue Diagnosen auftreten |
| `--max-size-increase <n%>` | Fehlschlagen, wenn die gesamte CSS-Bytezahl über den Prozentsatz hinaus wächst |
| `--max-new-errors <n>` | Fehlschlagen, wenn die Anzahl neuer Errors `<n>` überschreitet |
| `--max-new-warnings <n>` | Fehlschlagen, wenn die Anzahl neuer Warnungen `<n>` überschreitet |
| `--min-score <n>` | Fehlschlagen, wenn der aktuelle Gesamtscore unter `<n>` liegt |
| `--score-tolerance <n>` | Score-Deltas innerhalb der absoluten Toleranz ignorieren |
| `-v, --verbose` | Längere Datei- / Diagnoselisten |
| `-j, --json` | Stabiles Regressions-JSON (`schemaVersion: 1`) |

Der Diagnose-Abgleich nutzt `code|path|selector|severity`-Fingerabdrücke, sodass das Einfügen von Zeilen am Dateianfang nicht jeden späteren Befund als neu markiert.

### Project config

Optionale `.css-doctor/config.json`:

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

**Vorrang:** CLI-Flags > Konfigurationsdatei > eingebaute Standardwerte.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | Befehl erfolgreich und konfigurierte Quality Gates bestanden |
| `1` | Fehlende/ungültige Baseline, Analysefehler oder Quality Gate fehlgeschlagen |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

Führt die native zweistufige Pipeline (Page Coverage → Size Budget) aus und gibt einen **Optimierungsbericht** mit strukturierten Entscheidungen aus.

| Option | Description |
| --- | --- |
| `--dry-run` | Nur Vorschau (Standard, sofern nicht `--write`) |
| `--write --out-dir <dir>` | Chunk-CSS-Dateien unter `<dir>` ausgeben |
| `--explain` / `-v` | Mehr Entscheidungsdetails anzeigen |
| `--diff` | Kompaktes Unified Diff zwischen Quelle und ausgegebenem CSS |
| `--page-usage <json>` | Route → Class-Zuordnung für Coverage / DCE |
| `--min-page-ratio <n>` | Common-Schwellenwert (0–1) |
| `--max-chunk-size <bytes>` | Größenbudget |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | Phasen deaktivieren |
| `-j, --json` / `--report <path>` | Stabiles JSON (`schemaVersion: 1`) |

**Metriken:** `bytesEliminated` wird gegen eine Referenz-Payload (Common- / minifiziertes Äquivalent) gemessen. `redistributedBytes` berücksichtigt Split-Duplizierung — Chunk-Summe gegen Eingabe wird **nicht** als Einsparung beansprucht.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | Fix-Katalog mit Sicherheitsstufen anzeigen |
| `--dry-run` | Vorschau (Standard, sofern nicht `--write`) |
| `--write` | Safe-Fixes atomar auf Quelldateien anwenden |
| `--rule <id>` | Auf ausgewählte Regel-IDs beschränken (wiederholbar) |
| `--backup` | `.bak` vor dem Ändern schreiben |
| `--diff` | Unified-Diff-Vorschau |
| `-j, --json` | Stabiles JSON |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | Mit `--write` angewendet | `dead.empty-rule`, `duplicate.declaration` |
| Review | Niemals stillschweigend | `duplicate.selector` |
| Unsafe | Niemals angewendet | `variable.unused-definition` |

Safe-Transformationen nutzen LightningCSS-AST-Rewrites und erhalten die Kaskade unter den dokumentierten Bedingungen.

## Safety and limitations

- Binary-Name: `css-doctor` (`bin`-Feld des Pakets).
- Die CLI **analysiert** und **bewertet** CSS. Page-Coverage-Splitting, Größenbudgets und Variablen-Isolation für Produktions-Bundles gehören zu den Framework-Adaptern.
- CSS Modules / dynamische Klassennutzung liegen außerhalb statischer Prüfungen; darum kümmern sich Build-Plugins.
- Das native Binding muss für Ihre Plattform aufgelöst werden; wenn ein vorkompiliertes Binary verfügbar ist, wird keine Rust-Toolchain benötigt.

## Full documentation

Siehe die [Projektdokumentation](https://github.com/zealakit/css-doctor/blob/main/README.md) und die [vollständige Übersicht](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md).
