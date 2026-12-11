# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

Contrato compartido entre las ejecuciones de análisis de la CLI y el visor GUI. Prioriza la reutilización de los sobres JSON existentes de la CLI en lugar de un segundo esquema.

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
| Adapters | Optimización/división en tiempo de compilación; **no** escriben archivos de informe GUI/CLI |
| Core | Único motor de análisis CSS / salud / optimización / regresión |
| Binding | Exposición NAPI de los resultados de Core |
| CLI | Orquesta las ejecuciones (incluida la autocomprobación de `gui`); persistencia atómica opcional |
| GUI | Visor de solo lectura del informe precargado por la CLI; no vuelve a analizar |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | Sí | Confirmar para puertas de regresión |
| CLI config | `.css-doctor/config.json` | usuario / herramientas | N/A | Confirmación opcional |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` si tiene éxito | Sí | Ignorado (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (cada ejecución) | Sí | Ignorado |
| Explicit run envelope | ruta de `--out` / optimize `--report` | CLI | Sí | Depende de la ruta |
| GuiReport session | sesión HTTP en memoria | Precarga del servidor GUI | N/A | N/A |

**No** incluyas todo el directorio `.css-doctor/` en `.gitignore`: las líneas base y la configuración son entradas intencionadas del proyecto. Solo los `reports/` generados (y archivos temporales/de respaldo hermanos) pertenecen a `.gitignore`.

## 2. Shared contract (reuse)

**Fuente canónica para la GUI:** Sobres JSON de la CLI con:

- `schemaVersion` (número; actualmente `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- Cargas útiles derivadas de Core ya presentes en esos sobres

**Proyección de presentación:** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) mediante `normalizeUnknownReport` en `packages/css-doctor-gui/shared/`. Es una proyección, no un segundo esquema de análisis.

Las formas de los comandos difieren (no es un único megainforme):

- `check` — archivos + resultados de `analyzeCss` + `health` agregado opcional
- `health` — sobre de salud (+ fail-under opcional)
- `optimize` / `split` — informes de optimización por archivo + chunks
- `diff` — carga útil de regresión frente a la línea base
- `baseline` / `fix` — actualmente no los carga la normalización de la GUI

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| Sección no presente en este comando | Campo `GuiReport` en `null` |
| Presente pero lista vacía | `[]` / objeto vacío de Core/CLI |
| Esquema CLI no compatible | error de carga `incompatible_schema` / `unsupported_format` |
| Archivo incompleto / ilegible | error de carga; se mantiene la sesión anterior |

### Compatibility policy

- La GUI acepta únicamente `schemaVersion === 1` de la CLI.
- Las versiones futuras desconocidas fallan de forma cerrada (sin migración silenciosa).
- Los sobres antiguos sin secciones opcionales siguen siendo visibles con `null` en esas secciones.
- `schemaVersion` de la CLI y `schemaVersion` de presentación de la GUI son espacios de nombres separados (ambos actualmente `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. Serializar el sobre JSON.
2. Escribir archivo temporal en el mismo sistema de archivos.
3. Renombrar en su lugar.
4. `--out` escribe sobres de éxito **o** de fallo.
5. `--save` actualiza `<command>-latest.json` **solo cuando** `success === true` (las ejecuciones fallidas no sobrescriben el último resultado válido).

El comportamiento de stdout no cambia a menos que se establezca `--json`. La persistencia es opcional (opt-in).

## 4. GUI startup & read

- `css-doctor gui` resuelve los patrones CSS como otros comandos CLI conscientes del proyecto (argumentos CLI → `patterns` de `.css-doctor/config.json` → `config.patterns` de la línea base), luego sondea los candidatos documentados mediante `resolveCssFiles` solo cuando coinciden con hojas de estilo reales.
- La CLI ejecuta `runCheck` una vez, escribe `check-gui-startup.json`, actualiza `check-latest.json` solo si tiene éxito y luego inicia la GUI con esa ruta.
- La GUI expone `GET /api/report` únicamente para la sesión precargada.
- Las rutas manuales de carga/subida/generación/descubrimiento no forman parte de la API del visor.
- Actualizar el navegador vuelve a obtener la sesión; no vuelve a ejecutar `check`.

## 5. CLI ↔ GUI package integration (Phase 8)

- Ejecutable: `css-doctor` de `@zealakit/css-doctor-cli`.
- Paquete opcional: `@zealakit/css-doctor-gui` (peerDependency de la CLI, opcional).
- `css-doctor gui` resuelve `@zealakit/css-doctor-gui/server` desde el `node_modules` del **proyecto** (luego ancestros / ubicación de la CLI). Sin rutas de monorepo codificadas.
- Paquete faltante → sugerencia de instalación (`pnpm add -D @zealakit/css-doctor-gui`, adaptada al gestor de paquetes).
- La GUI se carga solo cuando se ejecuta el comando `gui`.

## 6. Selector analysis contract (Phase 4)

Anidado bajo los sobres de `check` como `selectorAnalysis` (independiente de `schemaVersion` de la CLI):

| Field | Notes |
| --- | --- |
| `schemaVersion` | Actualmente `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Recuentos agregados de las filas de coincidencia de Core (ver abajo) |
| `selectors[]` | Registros de definición + uso por selector (independientes) |
| `symbols` | Bolsas opcionales de class/id/tag/attribute para columnas de la GUI |
| `scannedFiles` / `elementsScanned` / `notes` | Contexto de escaneo |

### Metric counting rules

- **totalSelectors** — textos de selector distintos.
- **totalDefinitions** — suma de recuentos de aparición de definiciones (no usos).
- **confirmedUsages** / **confirmedMatchedElements** — solo `confidence === "confirmed"`; partial/unresolved/unused aportan 0.
- **distinctUsageFiles** — rutas únicas de `usageByFile`; `null` cuando no hay rutas por archivo disponibles.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — recuentos de selectores por `status`.
- Las definiciones nunca se cuentan como usos. Las coincidencias parciales nunca son usos confirmados. Una aparición en el código fuente no se cuenta dos veces por extractores superpuestos.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| Tiene `selectorAnalysis` v1 | Normalizar en `GuiCssAnalysis.selectorAnalysis` |
| Solo tiene `classUsage.byClass` | `completeness: "legacy-class-only"`; `selectors[]` vacío |
| Faltan ambos | `selectorAnalysis: null` |
| Futuro `selectorAnalysis.schemaVersion` | Falla cerrado: `completeness: "absent"`, nota accionable, sin filas inventadas |

Los ayudantes canónicos de TypeScript residen en `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core sigue siendo la fuente de verdad para el emparejamiento; CLI/GUI no deben volver a emparejar.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt todavía pasan el **token de clase** `pageUsage` a `optimizeCss` / `splitCssByPages` para la división por cobertura de página. Esa ruta se basa intencionadamente en clases y **no** escribe informes de selectores de CLI/GUI. No se añadió emparejamiento de selectores local en adaptadores en la Fase 4.

## 7. GUI Selector Explorer (Phase 5)

El panel de la GUI proyecta `selectorAnalysis` en un Selector Explorer:

- Las métricas generales provienen de `metrics` canónico (sin recálculo en React).
- Una tabla unificada: Selector, Type, Status, Usages, Files, Created In, Used In.
- Detalles de fila expandibles para notas de partial/unresolved y limitaciones.
- Búsqueda en el cliente / filtros por categoría / estado y columnas ordenables.
- Los informes heredados solo con `classUsage` siguen siendo visibles con `completeness: "legacy-class-only"` y un banner explícito de cobertura limitada.
- Actualizar vuelve a obtener únicamente el informe de sesión; no vuelve a ejecutar el análisis.

## 8. Validation notes (Phase 6)

- `selectorAnalysis.metrics` agregado debe cuadrar con las filas por selector (usos confirmados solo cuando `confidence === "confirmed"`).
- Core emite rutas `usageByFile` para coincidencias confirmadas; `distinctUsageFiles` agregado se deriva de esas rutas (`null` solo cuando faltan las rutas).
- Los adaptadores no están obligados a emitir `selectorAnalysis`; el inicio de la GUI sí lo hace.

Matrices de cobertura: [`selector-analysis.es-ES.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- Nuevas páginas GUI / editor / ejecución de autocorrección
- Opciones GUI en adaptadores (`gui.enabled`, hooks, …)
- Reemplazar el JSON de la CLI con un nuevo megaesquema
- Requerir Tauri para Web
- Base de datos o servicio de informes en segundo plano
- Convertir la GUI en una dependencia obligatoria de la CLI
- Migrar la división por cobertura de página fuera de los tokens de clase en esta fase
