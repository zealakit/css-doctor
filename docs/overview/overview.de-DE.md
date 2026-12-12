# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Native CSS-Diagnose, intelligentes Splitting und produktionsreife Optimierung für moderne Webanwendungen.

Status: **`1.2.3` — stabiles Release.**

> **Note**
> `css-doctor` führt statische CSS-Diagnosen, Health Score, Baseline-/Regression-Gates und Optimierungsvorschauen über `@zealakit/css-doctor-cli` aus, während die Ausgabe von CSS-Chunks zur Build-Zeit von Framework-Adaptern übernommen wird. Vorgefertigte native Binaries in `@zealakit/css-doctor-binding` decken macOS, Linux und Windows ohne erforderliche Rust-Toolchain ab.

## Overview

`css-doctor` ist ein CSS-Analyse- und Optimierungs-Toolkit, das auf einem nativen Rust-Kern mit **LightningCSS AST** basiert und über **NAPI-RS** für Node.js bereitgestellt wird.

Es richtet sich an Teams, die mehr als reine Minifizierung benötigen: problematische Selektoren erkennen, ungenutztes CSS finden, Seitenabdeckung verstehen, Variablen isolieren und zu große Stylesheets aufteilen, ohne Framework-gescopte Styles zu beschädigen.

Das Projekt liefert eine Zero-Config-CLI, ein natives Binding sowie erstklassige Adapter für Vite, Next.js, Nuxt, Remix und Rsbuild.

## Features

### Native Rust performance

CSS-Parsing, Selektor-Extraktion, Diagnosen und Splitting laufen im Rust-Kern. Die Node.js-Oberfläche ist eine schlanke NAPI-RS-Brücke, sodass die Analyse auch bei großen Stylesheets schnell bleibt.

### Zero-config CLI

Führen Sie `css-doctor` sofort mit `npx` aus oder installieren Sie es als Entwicklungsabhängigkeit. Die veröffentlichte CLI bündelt ihre JavaScript-Abhängigkeiten (einschließlich interner `@zealakit/css-doctor-shared`-Helfer); lediglich das native Binding bleibt ein dynamisches Laufzeit-`require`. `css-doctor-shared` selbst wird niemals auf npm veröffentlicht.

### Comprehensive diagnostics + CSS Health Score

Die CLI meldet:

- Syntax-Warnungen;
- leere oder tote Regeln;
- doppelte Selektoren;
- übergroße Stylesheets und Schwellenwerte für die Selektoranzahl;
- Selektoranzahl, Regelanzahl, Deklarationen und Analysezeit;
- einen deterministischen **CSS Health Score** (0–100) über fünf gewichtete Dimensionen;
- **Baselines und Regressionserkennung** (`baseline` / `diff`) für CI-Qualitäts-Gates;
- **Optimierungsintelligenz** (`optimize` / `split` / `fix`) mit Erklärungen, Dry-Run-Vorschauen und Safe-Autofixes;
- strukturierte JSON-Ausgabe für CI-Pipelines (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` löst vorgefertigte NAPI-Binaries auf für:

| Plattform | Architektur | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

Auf unterstützten Plattformen ist keine Rust-Toolchain erforderlich.

### Framework-aware CSS optimization

Die Integrationspakete unterstützen Splitting nach Seitenabdeckung, Größenbudgets, CSS-Variablen-Isolation, Dead-Code-Eliminierung sowie sichere Verarbeitung von CSS Modules und Framework-gescopten Styles.

## Quick start — CLI

Die CLI deckt **statische Diagnosen**, Health Score, Baselines/Regression, Dry-Run-Optimierungsvorschauen und Safe-Autofixes ab. Die **CSS-Ausgabe zur Build-Zeit** (HTML/JS-Injektion von Chunks) verbleibt bei den Framework-Adaptern.

Vollständiger CLI-Leitfaden: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md).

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

Optionale `package.json`-Skripte:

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

Der Web-Modus (Standard) stellt die React-Berichtskonsole auf `127.0.0.1:4193` bereit (mit Port-Fallback) und benötigt **weder** Tauri noch Rust. Der Desktop-Modus startet eine gebaute Tauri-Shell nur, wenn `--desktop` übergeben wird — siehe [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md) und [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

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

| Flag | Zweck |
| --- | --- |
| `-j, --json` | Stabiles JSON-Dokument ausgeben (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Warnen / Größendruck melden, wenn eine Datei mehr als `<n>` Selektoren hat |
| `--fail-under <n>` | (`check` / `health`) Mit `1` beenden, wenn der Gesamtwert unter `<n>` liegt |
| `--fail-on-regression` | (`diff`) Mit `1` beenden, wenn der Status `regressed` oder `mixed` ist |
| `--max-size-increase <n%>` | (`diff`) Fehlschlagen, wenn die gesamte CSS-Größe über das Limit wächst |
| `-v, --version` | CLI-Version ausgeben |
| `-h, --help` | Hilfe ausgeben |

Was `check` meldet: `syntax`, `empty-rule`, `duplicate-selector`, optionale `threshold`-Probleme sowie einen aggregierten `health`-Score. Exit-Code `0`, wenn jede passende Datei analysiert wurde (Warnungen erlaubt); `1` bei Setup-/Lese-/Analysefehlern oder einem fehlgeschlagenen `--fail-under`-Gate.

`health` bewertet Selektorkomplexität, Duplikate, Größeneffizienz, totes CSS und Variablenkonsistenz. Es ist ein Qualitätssignal — keine Garantie für Laufzeit- oder visuelle Korrektheit.

### Baselines and regression

Speichern Sie einen versionierten Snapshot in `.css-doctor/baseline.json` (ohne CSS-Quellcode) und vergleichen Sie Pull Requests anschließend mit `css-doctor diff`:

1. Auf `main`: `css-doctor baseline create "src/**/*.css"` ausführen und die Datei committen.
2. Auf PRs: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. Nach beabsichtigten CSS-Änderungen: eine aktualisierte Baseline neu erstellen und committen.

Optionale Projektkonfiguration: `.css-doctor/config.json` (CLI-Flags überschreiben die Konfiguration, die Konfiguration überschreibt Standardwerte). Framework-Adapter nutzen weiterhin die gemeinsame Health-Engine; die Baseline-Persistenz bleibt Aufgabe von CLI/CI.

### Optimization intelligence

`optimize` / `split` erklären Pipeline-Entscheidungen (Seitenabdeckung, Größenbudget, Variablen-Isolation, Dead-Code-Entfernung, Minifizierung) anhand gemessener Metadaten — niemals anhand erfundener Abdeckung. Metriken trennen **eliminierte** Bytes von **umverteilten** Bytes, die durch Splitting entstehen. `fix` wendet standardmäßig nur **Safe**-AST-Transformationen an (`dead.empty-rule`, `duplicate.declaration`); Review-/Unsafe-Regeln werden aufgelistet, aber niemals stillschweigend angewendet. Dry-Run schreibt niemals Quell- oder Build-Artefakte.

Beispiel für Terminal-Ausgabe:

```text
css-doctor v1.2.3 · check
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

| Framework / Tool | Paket | Installation |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md) | Transitiv installiert |

Jedes Paket verfügt über eine vollständige Dokumentation in 9 Sprachen unter `docs/packages/<pkg>/overview.<locale>.md` sowie eine kompakte npm-Karte unter `packages/<pkg>/README.md`.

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

| Adapter | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | Ja | Ja | Ja | Ja |
| Next.js | Ja | Ja | Ja | Ja |
| Nuxt 4 | Ja | Ja | Ja | Ja |
| Rsbuild / Rspack | Ja | Ja | Ja | Ja |
| Remix 3 runtime | Nein | Ja | Ja | Nein |

Remix 3 besitzt keinen Page-to-CSS-Abhängigkeitsgraphen zur Build-Zeit. Seine Middleware verwendet `sizeBudget`, `isolateVariables`, `minify` und einen Antwort-Cache anstelle von Laufzeit-Seitenabdeckung.

### Selector analysis (GUI)

`css-doctor gui` führt eine Prüfung aus, hängt einen versionierten Abschnitt `selectorAnalysis` (Core-Matching) an und öffnet den Selector Explorer. Dies ist eine **statische** Analyse — siehe [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md) für Kategorieabdeckung, Metrikdefinitionen und Einschränkungen. Das normale `css-doctor check`-JSON bleibt unverändert, sofern ein Aufrufer den Abschnitt nicht anhängt.

### Known limitations

- Klassen-Helfer (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — setzen Sie `classHelpers`, um eigene hinzuzufügen) werden aufgelöst, wenn ihre Argumente Literale sind; Bezeichner und interpolierte Namen werden als unbekannte Nachweise gemeldet. Geben Sie dafür `pageUsage` / `forceCommon` an.
- CSS Modules werden in Vite, Next und Rsbuild nach Nutzung aufgeteilt, wenn der Bundler die Zuordnung von lokalem zu ausgegebenem Klassennamen bereitstellt (`cssModules: false` deaktiviert dies). Assets, deren gescopte Klassen nicht vollständig zugeordnet werden können (z. B. native Rspack CSS Modules), werden weiterhin übersprungen.
- Next-Pfad-Aliase stammen aus `paths` in `tsconfig`/`jsconfig` und Workspace-`exports`; andere benutzerdefinierte Aliase erfordern ein explizites `pageUsage`.
- `pageCoverage.removeUnusedMinConfidence: "high"` entfernt nur Selektoren, die durch Laufzeitabdeckung (`runtimeUnused`) als ungenutzt bestätigt wurden; der Standardwert `"medium"` behält die heutige rein statische Entfernung bei.
- `pageCoverage.matching: "precise"` entfernt zusammengesetzte Selektoren (`.btn.primary`) auf Seiten, auf denen eine erforderliche Klasse fehlt. Standard ist `"conservative"`.
- Das Umschreiben von CSS-Assets mit Content-Hash kann den ursprünglichen Dateinamen-Hash nach In-Place-CSS-Aktualisierungen veralten lassen (Adapter geben zusätzliche gehashte Chunk-Dateien für die aufgeteilte Ausgabe aus).
- `minify: false` deaktiviert die LightningCSS-Minifizierung innerhalb von css-doctor; CSS-Minimizer des Host-Bundlers (Vite/Next/Rsbuild) minifizieren möglicherweise weiterhin, sofern sie nicht ebenfalls deaktiviert werden.
- Vorgefertigte native Bindings sind für die fünf oben aufgeführten veröffentlichten Triples verifiziert; die CI baut und testet derzeit das Host-Triple des Ubuntu-Runners.

Release-Vorbereitung: siehe [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | Routenbasierte Abdeckungsklassifizierung aktivieren. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | Minimales Seitenverhältnis (`0.0`–`1.0`) für Common CSS. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Selektoren oder Klassen, die in den Common-Chunk gezwungen werden. |
| `sizeBudget.enabled` | `boolean` | `true` | Splitting nach Byte-Budget aktivieren. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | Maximale Bytes pro ausgegebenem Chunk. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | `:root`- und Tailwind-`@theme`-Variablen zuerst extrahieren. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` entfernt zusammengesetzte Selektoren, denen eine erforderliche Klasse fehlt. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Mindestkonfidenz für Dead-Code-Entfernung (`"high"` erfordert `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | Funktionsnamen, die als Klassen-Helfer aufgelöst werden. |
| `cssModules` | `boolean` | `true` | CSS Modules nach Nutzung aufteilen (Vite, Next, Rsbuild). |
| `minify` | `boolean` | production/build value | Ausgegebenes CSS mit LightningCSS minifizieren. |
| `report` | `boolean` | `true` | Abdeckungs- und Splitting-Diagnosen ausgeben. |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | Passende Assets überspringen. |

Siehe die jeweiligen Adapter-Übersichtsdokumente für den vollständigen Satz an Optionen.

## License

MIT. Siehe [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
