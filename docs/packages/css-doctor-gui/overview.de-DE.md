# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

Lokaler **CSS-Klassen-Nutzungsbericht-Viewer** für CSS Doctor.

Single-Page-UI mit Fokus auf Klassenhäufigkeit und Vorkommen pro Datei aus dem CLI-`check`-JSON. Optional neben `@zealakit/css-doctor-cli` installieren und mit `css-doctor gui` öffnen. Siehe [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md).

> **Note**
> Es gibt **kein** npm-Paket namens `css-doctor`. Der Name der ausführbaren Datei lautet `css-doctor` aus `@zealakit/css-doctor-cli`.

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

`css-doctor gui` führt den bestehenden CLI-`check` immer einmal aus (außer Sie übergeben `--report`, um eine JSON-Datei ohne Analyse vorab zu laden), und öffnet dann den Viewer mit dem Bericht dieses Laufs.

### CSS pattern resolution

Derselbe projektbewusste Vertrag wie bei anderen CLI-Befehlen, die die Konfiguration lesen, gefolgt von der Dateierkennung über den bestehenden `resolveCssFiles`-Helper:

1. An `css-doctor gui …` übergebene Muster
2. Sonst `patterns` in `.css-doctor/config.json`
3. Sonst `config.patterns`, das in der Projekt-Baseline gespeichert ist (falls vorhanden)
4. Sonst der erste dokumentierte Kandidat, der Dateien findet: `src/**/*.css`, `styles/**/*.css`, `*.css`, dann `**/*.css` (dieselben Ausschlüsse wie `check`: `node_modules`, `.git`)

Wenn weiterhin nichts übereinstimmt, schlägt die Startprüfung mit einer handlungsleitenden Fehlermeldung fehl. Das Dashboard zeigt diesen Fehler an — es zeigt nicht stillschweigend einen älteren Bericht als aktuellen Lauf an.

Sie können das Paket-Binary auch direkt ausführen (nur Viewer; keine automatische Prüfung):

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

- Das Frontend importiert niemals Node-, NAPI- oder Tauri-APIs.
- Die GUI erzeugt keine Berichte und lädt auch keine hoch.
- Der Web-Modus erfordert **kein** Tauri.
- Der Desktop-Modus nutzt denselben Produktions-Node-Server + SPA; die Analyse läuft weiterhin einmalig vor dem Start in der CLI.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Startet die Web-Laufzeit; gibt `{ url, host, port, close }` zurück |
| `launchDesktopApp()` | Startet die Desktop-App/Binary, wenn gebaut |
| `resolveDesktopApp()` | Ermittelt den Desktop-Pfad ohne Start |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- Bindet an `127.0.0.1` (Standardport `4193`, Fallback `4194–4293` außer bei strict/benutzerdefiniert).
- Liefert Produktions-`dist/` + JSON-APIs aus `dist-server/` aus.
- Geordnetes Herunterfahren mit Strg+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` startet eine gebaute App/Binary; es erfolgt **kein** Fallback auf Web.
- Die Analyse läuft weiterhin einmalig vor dem Start in der CLI (keine zweite Prüfung).

## Security model

- Loopback-Host erforderlich.
- Kein CORS (`Access-Control-Allow-Origin` wird niemals gesetzt).
- Keine schreibenden APIs zur Berichtsverwaltung freigegeben.
- Statisches Path Traversal blockiert.
- Logs enthalten niemals Berichtsinhalte; Pfade werden auf den Basename gekürzt.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Symbol-Projektion der Core-`classes` / `ids` / `tags` / `attributes` |
| Created In | Definitionsdateipfade aus `analyzeCss` (niemals aus der Nutzung abgeleitet) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` aus dem Markup-Scan von `css-doctor gui` |

Wörtliche class- / id- / tag- / attribute-Treffer sind bestätigt. Pseudo-Zustände (`:hover`, `:focus`), `cn`/`clsx` und lokale CSS-Modules-Namen werden nicht als Nutzung gewertet.

Aktualisieren in der UI lädt nur den Sitzungsbericht neu. Es analysiert CSS nicht erneut.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | Globs übergeben oder `patterns` in `.css-doctor/config.json` setzen |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Neu bauen/installieren, damit das gepackte `dist/` vorhanden ist |
| Port in use | `--port` für Fallback weglassen oder `--strict-port` nutzen + Port freigeben |
| `--desktop` fails | Desktop-App bauen oder `--desktop` für Web weglassen |

## Compatibility

- Nur CLI-Berichts-JSON `schemaVersion: 1` (nicht unterstützte Versionen schlagen sicher fehl).
- Wenn möglich mit `@zealakit/css-doctor-cli` derselben Minor-Version kombinieren.
