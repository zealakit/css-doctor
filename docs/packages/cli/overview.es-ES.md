# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Diagnósticos desde la línea de comandos para archivos CSS usando el motor nativo `css-doctor`.

> **Note**
> `@zealakit/css-doctor-cli` proporciona el ejecutable `css-doctor` para diagnósticos en terminal, Health Score, puertas de baseline/regresión y vistas previas de optimización. La emisión de chunks CSS en compilación para bundles de producción corre a cargo de los adaptadores de framework (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` lee uno o más archivos CSS, los analiza con el motor nativo LightningCSS e imprime un informe en la terminal (o JSON para CI).

Es una herramienta de **diagnóstico**. **No** reescribe archivos, no minifica CSS ni divide hojas de estilo por página. Usa los adaptadores de Vite / Next / Nuxt / Rsbuild / Remix para optimización en tiempo de compilación.

La CLI informa de:

| Kind | Meaning |
| --- | --- |
| `syntax` | Advertencias de analizador / sintaxis de LightningCSS |
| `empty-rule` | Reglas sin declaraciones ni reglas anidadas (candidatas a código muerto) |
| `duplicate-selector` | El mismo texto de selector aparece en más de una regla |
| `threshold` | El número de selectores en un archivo supera `--threshold` |

## Requirements

- Node.js **≥ 18**
- Un binario nativo compatible de `@zealakit/css-doctor-binding` (descargado junto con el paquete en macOS / Linux / Windows x64)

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

Tras instalarlo, el binario `css-doctor` está disponible mediante:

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

Abre el visor de informes opcional **css-doctor-gui**. La CLI no analiza CSS para este comando; carga un informe ya generado (o te permite abrir uno en la interfaz).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` es una dependencia peer **opcional** de `@zealakit/css-doctor-cli`. Los comandos existentes (`check`, `health`, …) funcionan sin ella.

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
| `-p, --port <number>` | Solicita un puerto de escucha (por defecto `4193` con respaldo) |
| `--host <host>` | Host de enlace (por defecto `127.0.0.1`) |
| `--no-open` | No abrir el navegador |
| `--strict-port` | Fallar si el puerto solicitado está ocupado |
| `-r, --report <path>` | Precargar informe JSON de la CLI (modo Web) |
| `--desktop` | Iniciar la aplicación Desktop opcional (sin respaldo a Web) |

**Web** es el entorno de ejecución por defecto y no requiere Tauri ni Rust. **Desktop** necesita una compilación previa de escritorio (o `CSS_DOCTOR_GUI_DESKTOP`).

Guarda el análisis para el visor con `--save` / `--out` en la CLI (consulta [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | Uno o más archivos CSS o patrones glob. **Obligatorio.** |
| `-j, --json` | Imprime un documento JSON `CheckReport` estructurado por stdout |
| `--threshold <n>` | Advierte cuando un archivo supera `<n>` selectores (`n` entero ≥ 0) |
| `--fail-under <n>` | Sale con código `1` cuando el Health Score general es inferior a `<n>` (0–100) |
| `-v, --version` | Imprime la versión de la CLI (flag global) |
| `-h, --help` | Imprime la ayuda |

### Glob tips

- Entrecomilla los globs: `"src/**/*.css"`. Un `*` sin comillas puede ser expandido por tu shell antes de que `css-doctor` reciba el patrón.
- `node_modules` y `.git` se ignoran automáticamente.
- Las rutas literales que contienen caracteres glob (por ejemplo `src/[slug].css`) siguen funcionando cuando se pasan como ruta de archivo existente.

### Class helpers and unknown evidence

El escaneo de código fuente resuelve llamadas a `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` y `tv`. Define `classHelpers` en `.css-doctor/config.json` para usar tus propios nombres:

```json
{ "classHelpers": ["cn", "tw"] }
```

Los literales de cadena, partes estáticas de plantillas y arrays cuentan como uso confirmado. Las claves de objeto (`{ "is-active": on }`) cuentan como uso posible. Los identificadores, llamadas y nombres interpolados no pueden resolverse y se informan por archivo como *unknown evidence* (`classUsage.unknownEvidenceByFile`). El acceso dinámico a CSS Modules (`styles[x]`) se informa de la misma manera.

### Runtime coverage (`coverage import`)

Importa cobertura CSS del navegador como evidencia en tiempo de ejecución:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

Entradas aceptadas: exportación de Chrome DevTools Coverage, salida de `page.coverage.stopCSSCoverage()` de Puppeteer/Playwright (requiere `text` de la hoja de estilos), los archivos propios del helper de Playwright y uso de reglas CDP con `styleSheets`. `routes.json` mapea patrones URL a rutas de la aplicación (`*`, `:id` y `[id]` coinciden con un segmento, `**` con el resto): `{ "/blog/*": "/blog/[id]" }`.

Los resultados se fusionan en `.css-doctor/coverage.json` por ruta + build id. Un selector se marca como *used* si cualquier ejecución importada lo usó, y *never used* solo si todas las ejecuciones cubiertas lo omitieron. Las entradas de otro build id o cuya hoja de estilos cambió se reportan como advertencias obsoletas y nunca se aplican en silencio. Los rangos se asignan a reglas localizándolas en el texto CSS compilado (sin source maps).

Actívalo en `.css-doctor/config.json` (`"coverage": true`, o una ruta personalizada). `css-doctor gui` combina entonces la evidencia de ejecución con la coincidencia estática mediante las reglas de veredicto del Core: un acierto en ejecución convierte al selector en `used` (alta confianza), un selector sin coincidencia en ninguna ruta cubierta pasa a `unused` (confianza alta en lugar de media), y cada fila de selector lista sus `sources` (`static`, `runtime`). `check`, `health` y `optimize` aún no consumen cobertura.

Registra cobertura desde pruebas de Playwright:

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

Insignias de estado:

| Status | When |
| --- | --- |
| `SUCCESS` | Archivo analizado; sin incidencias |
| `WARNING` | Archivo analizado; con incidencias de syntax / empty-rule / duplicate / threshold |
| `ERROR` | No se pudo leer o analizar el archivo, o falló la configuración |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` imprime un `CheckReport` estable (`schemaVersion: 1`) con:

- `success` — `true` solo cuando la configuración tuvo éxito y se analizó cada archivo coincidente
- `errors` — mensajes de error fatal de configuración (sin patrones, sin coincidencias, fallo al cargar binding, …)
- `files[]` — ruta, tamaño, tiempos, `issues` y `result` nativo cuando `ok` por archivo
- `summary` — contadores agregados (archivos, selectores, advertencias, tiempos, …)

Redirige o guarda el informe:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | Configuración correcta y todos los archivos coincidentes leídos y analizados (se permiten advertencias) |
| `1` | Error fatal de configuración, sin coincidencias, binding nativo no cargable, fallo al leer/analizar un archivo o fallo en `--fail-under` |

Las advertencias y sugerencias **no** hacen fallar el proceso salvo que también indiques `--fail-under`. Usa `--json` e inspecciona `summary.issues` / `files[].issues` si quieres puertas de CI sobre advertencias.

`check --json` también incluye un campo agregado `health` (CSS Health Score).

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

Evalúa un **CSS Health Score** determinista (0–100) en cinco dimensiones:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Alta especificidad, combinadores/anidamiento profundos, cadenas largas |
| Duplicate Rules | 20% | Selectores repetidos / declaraciones duplicadas dentro de una regla |
| CSS Size Efficiency | 20% | Hojas grandes, reglas pesadas, presión de selectores |
| Dead CSS | 25% | Reglas vacías, descartes de sintaxis recuperables |
| Variable Consistency | 15% | Brechas de duplicados/uso de `var()`, mezcla de nomenclatura (heurístico) |

Calificaciones: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | JSON estable de salud (`schemaVersion: 1`) |
| `--threshold <n>` | Se asigna a la presión de tamaño nativa `manySelectors` |
| `--fail-under <n>` | Sale con `1` cuando la puntuación general es `< n` (puerta CI) |

La puntuación **no** garantiza corrección visual. Los hallazgos de variables sin uso y `var()` entre archivos se marcan como `heuristic` cuando la evidencia estática es incompleta. El CSS muerto por uso en página sigue requiriendo adaptadores / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

Inicializa y haz commit de `.css-doctor/baseline.json` en la rama principal antes de activar la puerta de regresión. Mantén `.css-doctor/config.json` versionable cuando se comparta; **no** hagas commit de `.css-doctor/reports/` (generado por `--save` / `css-doctor gui`, ya cubierto por `.gitignore`).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

Crea un baseline JSON versionado (por defecto `.css-doctor/baseline.json`) con:

- versiones de esquema / herramienta y marca temporal de creación;
- Health Scores general y por dimensión;
- contadores agregados de tamaño / reglas / declaraciones;
- huellas de contenido por archivo (sin almacenar código fuente CSS);
- huellas de diagnóstico que ignoran cambios de número de línea.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | Analiza CSS y escribe el baseline (`-o/--output` para ruta personalizada) |
| `show` | Imprime metadatos y puntuaciones del baseline |
| `validate` | Comprueba compatibilidad de esquema (fallo duro frente a advertencia suave de versión) |
| `remove` | Elimina el archivo baseline |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

Compara el análisis actual frente a un baseline guardado y clasifica el estado como `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | Ruta del baseline (por defecto `.css-doctor/baseline.json`) |
| `--fail-on-regression` | Sale con `1` cuando el estado es `regressed` o `mixed` |
| `--fail-on-new-errors` | Sale con `1` cuando aparecen nuevos diagnósticos de error |
| `--fail-on-new-diagnostics` | Sale con `1` cuando aparece cualquier diagnóstico nuevo |
| `--max-size-increase <n%>` | Falla cuando los bytes totales de CSS crecen por encima del porcentaje |
| `--max-new-errors <n>` | Falla cuando el número de nuevos errores supera `<n>` |
| `--max-new-warnings <n>` | Falla cuando el número de nuevas advertencias supera `<n>` |
| `--min-score <n>` | Falla cuando la puntuación general actual es inferior a `<n>` |
| `--score-tolerance <n>` | Ignora deltas de puntuación dentro de la tolerancia absoluta |
| `-v, --verbose` | Listas más largas de archivos / diagnósticos |
| `-j, --json` | JSON de regresión estable (`schemaVersion: 1`) |

La coincidencia de diagnósticos usa huellas `code|path|selector|severity` para que insertar líneas al principio de un archivo no marque cada hallazgo posterior como nuevo.

### Project config

`.css-doctor/config.json` opcional:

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

**Precedencia:** flags CLI > archivo de configuración > valores integrados por defecto.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | Comando completado y puertas de calidad configuradas superadas |
| `1` | Baseline ausente/inválido, fallo de análisis o puerta de calidad fallida |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

Ejecuta el pipeline nativo de dos niveles (cobertura por página → presupuesto de tamaño) e imprime un **informe de optimización** con decisiones estructuradas.

| Option | Description |
| --- | --- |
| `--dry-run` | Solo vista previa (por defecto salvo `--write`) |
| `--write --out-dir <dir>` | Emite archivos CSS de chunks bajo `<dir>` |
| `--explain` / `-v` | Muestra más detalle de las decisiones |
| `--diff` | Diff unificado conciso entre origen y CSS emitido |
| `--page-usage <json>` | Mapa Route → class para cobertura / DCE |
| `--min-page-ratio <n>` | Umbral común (0–1) |
| `--max-chunk-size <bytes>` | Presupuesto de tamaño |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | Desactiva etapas |
| `-j, --json` / `--report <path>` | JSON estable (`schemaVersion: 1`) |

**Métricas:** `bytesEliminated` se mide frente a una carga de referencia (equivalente común / minificado). `redistributedBytes` contabiliza la duplicación por división: la suma de chunks frente a la entrada **no** se reclama como ahorro.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | Muestra el catálogo de correcciones con niveles de seguridad |
| `--dry-run` | Vista previa (por defecto salvo `--write`) |
| `--write` | Aplica atómicamente correcciones Safe a los archivos fuente |
| `--rule <id>` | Limita a los ids de regla seleccionados (repetible) |
| `--backup` | Escribe `.bak` antes de modificar |
| `--diff` | Vista previa de diff unificado |
| `-j, --json` | JSON estable |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | Aplicado con `--write` | `dead.empty-rule`, `duplicate.declaration` |
| Review | Nunca silencioso | `duplicate.selector` |
| Unsafe | Nunca aplicado | `variable.unused-definition` |

Las transformaciones Safe usan reescrituras AST de LightningCSS y preservan la cascada bajo las condiciones documentadas.

## Safety and limitations

- Nombre del binario: `css-doctor` (campo `bin` del paquete).
- La CLI **analiza** y **puntúa** CSS. La división por cobertura de página, presupuestos de tamaño y aislamiento de variables para bundles de producción pertenecen a los adaptadores de framework.
- CSS Modules / uso dinámico de clases quedan fuera del alcance de las comprobaciones estáticas; corresponden a los plugins de compilación.
- El binding nativo debe resolverse para tu plataforma; no se requiere toolchain de Rust cuando hay un binario precompilado disponible.

## Full documentation

Consulta la [documentación del proyecto](https://github.com/zealakit/css-doctor/blob/main/README.md) y la [descripción general completa](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md).
