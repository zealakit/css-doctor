# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

Gemeinsamer Vertrag zwischen CLI-Analyseläufen und dem GUI-Viewer. Bevorzugt die Wiederverwendung bestehender CLI-JSON-Envelopes gegenüber einem zweiten Schema.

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
| Adapters | Optimierung/Aufteilung zur Build-Zeit; schreiben **keine** GUI/CLI-Berichtsdateien |
| Core | Einzige Engine für CSS-Analyse / Health / Optimierung / Regression |
| Binding | NAPI-Schnittstelle für Core-Ergebnisse |
| CLI | Orchestriert Läufe (inkl. `gui`-Autoprüfung); optionale atomare Persistierung |
| GUI | Schreibgeschützter Viewer für den von der CLI vorgeladenen Bericht; analysiert nicht neu |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | Ja | Für Regressions-Gates committen |
| CLI config | `.css-doctor/config.json` | Benutzer / Tooling | N/A | Optional committen |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` bei Erfolg | Ja | Ignoriert (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (jeder Lauf) | Ja | Ignoriert |
| Explicit run envelope | Pfad aus `--out` / optimize `--report` | CLI | Ja | Abhängig vom Pfad |
| GuiReport session | In-Memory-HTTP-Sitzung | GUI-Server-Preload | N/A | N/A |

Fügen Sie **nicht** das gesamte `.css-doctor/`-Verzeichnis zu `.gitignore` hinzu: Baselines und Konfiguration sind beabsichtigte Projekteingaben. Nur generierte `reports/` (und zugehörige Temp-/Backup-Dateien) gehören in `.gitignore`.

## 2. Shared contract (reuse)

**Kanonische Quelle für die GUI:** CLI-JSON-Envelopes mit:

- `schemaVersion` (Zahl; derzeit `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- Aus Core abgeleitete Payloads, die bereits in diesen Envelopes enthalten sind

**Präsentationsprojektion:** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) über `normalizeUnknownReport` in `packages/css-doctor-gui/shared/`. Es ist eine Projektion, kein zweites Analyseschema.

Befehlsformen unterscheiden sich (kein einzelner Megabericht):

- `check` — Dateien + `analyzeCss`-Ergebnisse + optionales aggregiertes `health`
- `health` — Health-Envelope (+ optionales fail-under)
- `optimize` / `split` — dateiweise Optimierungsberichte + Chunks
- `diff` — Regressions-Payload gegen Baseline
- `baseline` / `fix` — werden heute von GUI normalize nicht geladen

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| Abschnitt in diesem Befehl nicht enthalten | `GuiReport`-Feld `null` |
| Vorhanden, aber leere Liste | `[]` / leeres Objekt von Core/CLI |
| Nicht unterstütztes CLI-Schema | Ladefehler `incompatible_schema` / `unsupported_format` |
| Unvollständige / unlesbare Datei | Ladefehler; vorherige Sitzung bleibt erhalten |

### Compatibility policy

- Die GUI akzeptiert nur CLI `schemaVersion === 1`.
- Unbekannte zukünftige Versionen schlagen geschlossen fehl (keine stille Migration).
- Ältere Envelopes ohne optionale Abschnitte bleiben mit `null`-Abschnitten anzeigbar.
- CLI `schemaVersion` und GUI-Präsentations-`schemaVersion` sind getrennte Namespaces (beide derzeit `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. Envelope-JSON serialisieren.
2. Temporäre Datei auf demselben Dateisystem schreiben.
3. An die Zielposition umbenennen.
4. `--out` schreibt Erfolgs- **oder** Fehler-Envelopes.
5. `--save` aktualisiert `<command>-latest.json` **nur wenn** `success === true` (fehlgeschlagene Läufe überschreiben nicht den letzten guten Stand).

Das stdout-Verhalten bleibt unverändert, sofern `--json` nicht gesetzt ist. Persistierung ist Opt-in.

## 4. GUI startup & read

- `css-doctor gui` löst CSS-Muster wie andere projektbewusste CLI-Befehle auf (CLI-Argumente → `.css-doctor/config.json` `patterns` → Baseline `config.patterns`) und prüft dokumentierte Kandidaten über `resolveCssFiles` nur, wenn sie echten Stylesheets entsprechen.
- Die CLI führt `runCheck` einmal aus, schreibt `check-gui-startup.json`, aktualisiert `check-latest.json` nur bei Erfolg und startet dann die GUI mit diesem Pfad.
- Die GUI stellt `GET /api/report` nur für die vorgeladene Sitzung bereit.
- Manuelle Load-/Upload-/Generate-/Discover-Routen sind nicht Teil der Viewer-API.
- Ein Browser-Refresh ruft die Sitzung erneut ab; `check` wird nicht erneut ausgeführt.

## 5. CLI ↔ GUI package integration (Phase 8)

- Ausführbare Datei: `css-doctor` aus `@zealakit/css-doctor-cli`.
- Optionales Paket: `@zealakit/css-doctor-gui` (optionales peerDependency der CLI).
- `css-doctor gui` löst `@zealakit/css-doctor-gui/server` aus dem `node_modules` des **Projekts** auf (danach übergeordnete Verzeichnisse / CLI-Speicherort). Keine fest codierten Monorepo-Pfade.
- Fehlendes Paket → Installationshinweis (`pnpm add -D @zealakit/css-doctor-gui`, angepasst an den Paketmanager).
- Die GUI wird nur geladen, wenn der Befehl `gui` ausgeführt wird.

## 6. Selector analysis contract (Phase 4)

Verschachtelt unter `check`-Envelopes als `selectorAnalysis` (unabhängig von der CLI `schemaVersion`):

| Field | Notes |
| --- | --- |
| `schemaVersion` | Derzeit `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Aggregierte Zählwerte aus Core-Trefferzeilen (siehe unten) |
| `selectors[]` | Definitions- + Verwendungsdatensätze pro Selektor (unabhängig) |
| `symbols` | Optionale class/id/tag/attribute-Sammlungen für GUI-Spalten |
| `scannedFiles` / `elementsScanned` / `notes` | Scan-Kontext |

### Metric counting rules

- **totalSelectors** — eindeutige Selektortexte.
- **totalDefinitions** — Summe der Definitionsvorkommen (nicht Verwendungen).
- **confirmedUsages** / **confirmedMatchedElements** — nur `confidence === "confirmed"`; partial/unresolved/unused tragen 0 bei.
- **distinctUsageFiles** — eindeutige Pfade aus `usageByFile`; `null`, wenn dateiweise Pfade nicht verfügbar sind.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — Selektoranzahlen nach `status`.
- Definitionen werden niemals als Verwendungen gezählt. Teilweise Treffer sind niemals bestätigte Verwendungen. Ein Quellvorkommen wird durch überlappende Extraktoren nicht doppelt gezählt.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| Hat `selectorAnalysis` v1 | In `GuiCssAnalysis.selectorAnalysis` normalisieren |
| Hat nur `classUsage.byClass` | `completeness: "legacy-class-only"`; leeres `selectors[]` |
| Beide fehlen | `selectorAnalysis: null` |
| Zukünftige `selectorAnalysis.schemaVersion` | Schlägt geschlossen fehl: `completeness: "absent"`, umsetzbarer Hinweis, keine erfundenen Zeilen |

Kanonische TypeScript-Hilfsfunktionen befinden sich in `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core bleibt die Single Source of Truth für das Matching; CLI/GUI dürfen nicht erneut matchen.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt übergeben weiterhin das **Klassen-Token** `pageUsage` an `optimizeCss` / `splitCssByPages` für die Aufteilung nach Seitenabdeckung. Dieser Pfad ist absichtlich klassenbasiert und schreibt **keine** CLI/GUI-Selektorberichte. In Phase 4 wurde kein adapterlokales Selektor-Matching hinzugefügt.

## 7. GUI Selector Explorer (Phase 5)

Das GUI-Dashboard projiziert `selectorAnalysis` in einen Selector Explorer:

- Übersichtsmetriken stammen aus kanonischen `metrics` (keine React-Neuberechnung).
- Eine einheitliche Tabelle: Selector, Type, Status, Usages, Files, Created In, Used In.
- Aufklappbare Zeilendetails für partial/unresolved-Hinweise und Einschränkungen.
- Clientseitige Suche / Kategorie- / Statusfilter und sortierbare Spalten.
- Reine Legacy-`classUsage`-Berichte bleiben mit `completeness: "legacy-class-only"` und einem expliziten Banner für eingeschränkte Abdeckung anzeigbar.
- Aktualisieren ruft nur den Sitzungsbericht erneut ab; die Analyse wird nicht erneut ausgeführt.

## 8. Validation notes (Phase 6)

- Aggregiertes `selectorAnalysis.metrics` muss mit den Zeilen pro Selektor übereinstimmen (bestätigte Verwendungen nur bei `confidence === "confirmed"`).
- Core gibt `usageByFile`-Pfade für bestätigte Treffer aus; aggregiertes `distinctUsageFiles` wird aus diesen Pfaden abgeleitet (`null` nur, wenn Pfade fehlen).
- Adapter müssen `selectorAnalysis` nicht ausgeben; der GUI-Start tut dies.

Abdeckungsmatrizen: [`selector-analysis.de-DE.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- Neue GUI-Seiten / Editor / Autofix-Ausführung
- Adapter-GUI-Optionen (`gui.enabled`, Hooks, …)
- Ersetzen von CLI-JSON durch ein neues Megaschema
- Erforderlichkeit von Tauri für Web
- Datenbank oder Hintergrund-Berichtsdienst
- GUI zu einer erforderlichen CLI-Abhängigkeit machen
- Migration der Seitenabdeckungs-Aufteilung weg von Klassen-Tokens in dieser Phase
