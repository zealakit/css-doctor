# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Diagnóstico CSS nativo, división inteligente y optimización de nivel de producción para aplicaciones web modernas.

Estado: **`1.2.3` — versión estable.**

> **Note**
> `css-doctor` ejecuta diagnóstico estático de CSS, Health Score, puertas de baseline/regresión y vistas previas de optimización mediante `@zealakit/css-doctor-cli`, mientras que la emisión de chunks CSS en tiempo de compilación corre a cargo de los adaptadores de framework. Los binarios nativos precompilados en `@zealakit/css-doctor-binding` cubren macOS, Linux y Windows sin necesidad de instalar la cadena de herramientas de Rust.

## Overview

`css-doctor` es un conjunto de herramientas de análisis y optimización de CSS construido sobre un núcleo nativo en Rust que utiliza **LightningCSS AST** y se expone a Node.js mediante **NAPI-RS**.

Está diseñado para equipos que necesitan más que minificación: detectar selectores problemáticos, encontrar CSS muerto, comprender la cobertura por página, aislar variables y dividir hojas de estilo demasiado grandes sin romper los estilos con alcance del framework.

El proyecto incluye una CLI sin configuración, un enlace nativo y adaptadores de primera clase para Vite, Next.js, Nuxt, Remix y Rsbuild.

## Features

### Native Rust performance

El análisis sintáctico de CSS, la extracción de selectores, el diagnóstico y la división se ejecutan en el núcleo de Rust. La capa de Node.js es un puente ligero de NAPI-RS, por lo que el análisis sigue siendo rápido incluso en hojas de estilo grandes.

### Zero-config CLI

Ejecuta `css-doctor` de inmediato con `npx` o instálalo como dependencia de desarrollo. La CLI publicada empaqueta sus dependencias de JavaScript (incluidos los helpers internos `@zealakit/css-doctor-shared`); solo el enlace nativo permanece como un `require` dinámico en tiempo de ejecución. `css-doctor-shared` nunca se publica en npm.

### Comprehensive diagnostics + CSS Health Score

La CLI informa sobre:

- advertencias de sintaxis;
- reglas vacías o muertas;
- selectores duplicados;
- hojas de estilo demasiado grandes y umbrales de cantidad de selectores;
- recuentos de selectores, reglas, declaraciones y tiempo de análisis;
- un **CSS Health Score** determinista (0–100) en cinco dimensiones ponderadas;
- **líneas base y detección de regresiones** (`baseline` / `diff`) para puertas de calidad en CI;
- **inteligencia de optimización** (`optimize` / `split` / `fix`) con explicaciones, vistas previas dry-run y correcciones automáticas Safe;
- salida JSON estructurada para pipelines de CI (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` resuelve binarios NAPI precompilados para:

| Plataforma | Arquitectura | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

No se requiere la cadena de herramientas de Rust en las plataformas compatibles.

### Framework-aware CSS optimization

Los paquetes de integración admiten división por cobertura de página, presupuestos de tamaño, aislamiento de variables CSS, eliminación de código muerto y manejo seguro de CSS Modules y estilos con alcance del framework.

## Quick start — CLI

La CLI cubre el **diagnóstico estático**, Health Score, líneas base/regresión, vistas previas de optimización dry-run y correcciones automáticas Safe. La **emisión de CSS en tiempo de compilación** (inyección de chunks en HTML/JS) sigue perteneciendo a los adaptadores de framework.

Guía completa de la CLI: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md).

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

Scripts opcionales en `package.json`:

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

El modo web (predeterminado) sirve la consola de informes en React en `127.0.0.1:4193` (con puerto alternativo) y **no** necesita Tauri ni Rust. El modo escritorio inicia un shell de Tauri compilado solo cuando se pasa `--desktop` — consulta [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) y [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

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

| Opción | Propósito |
| --- | --- |
| `-j, --json` | Emitir un documento JSON estable (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Advertir / presión de tamaño cuando un archivo tiene más de `<n>` selectores |
| `--fail-under <n>` | (`check` / `health`) Salir con código `1` cuando la puntuación general sea menor que `<n>` |
| `--fail-on-regression` | (`diff`) Salir con código `1` cuando el estado sea `regressed` o `mixed` |
| `--max-size-increase <n%>` | (`diff`) Fallar cuando el tamaño total de CSS supere el límite de crecimiento |
| `-v, --version` | Imprimir la versión de la CLI |
| `-h, --help` | Imprimir la ayuda |

Qué informa `check`: `syntax`, `empty-rule`, `duplicate-selector`, problemas opcionales de `threshold` y una puntuación `health` agregada. Código de salida `0` cuando se analizó cada archivo coincidente (se permiten advertencias); `1` ante fallos de configuración/lectura/análisis o una puerta `--fail-under` fallida.

`health` evalúa la complejidad de los selectores, duplicados, eficiencia de tamaño, CSS muerto y consistencia de variables. Es una señal de calidad — no una garantía de corrección visual o en tiempo de ejecución.

### Baselines and regression

Guarda una instantánea versionada en `.css-doctor/baseline.json` (sin código fuente CSS) y luego compara las pull requests con `css-doctor diff`:

1. En `main`: `css-doctor baseline create "src/**/*.css"` y haz commit del archivo.
2. En PRs: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. Tras cambios intencionados en el CSS: vuelve a crear y haz commit de una línea base actualizada.

Configuración opcional del proyecto: `.css-doctor/config.json` (las opciones de la CLI anulan la configuración; la configuración anula los valores predeterminados). Los adaptadores de framework siguen usando el motor de salud compartido; la persistencia de la línea base sigue siendo responsabilidad de la CLI/CI.

### Optimization intelligence

`optimize` / `split` explican las decisiones del pipeline (cobertura de página, presupuesto de tamaño, aislamiento de variables, eliminación de código muerto, minificación) a partir de metadatos medidos — nunca de cobertura inventada. Las métricas separan los bytes **eliminados** de los bytes **redistribuidos** causados por la división. `fix` aplica únicamente transformaciones AST **Safe** de forma predeterminada (`dead.empty-rule`, `duplicate.declaration`); las reglas Review/Unsafe se listan pero nunca se aplican en silencio. Dry-run nunca escribe código fuente ni artefactos de compilación.

Ejemplo de salida en terminal:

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

| Framework / herramienta | Paquete | Instalación |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) | Instalado transitivamente |

Cada paquete cuenta con documentación completa en 9 idiomas en `docs/packages/<pkg>/overview.<locale>.md` y una ficha concisa de npm en `packages/<pkg>/README.md`.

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

| Adaptador | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | Sí | Sí | Sí | Sí |
| Next.js | Sí | Sí | Sí | Sí |
| Nuxt 4 | Sí | Sí | Sí | Sí |
| Rsbuild / Rspack | Sí | Sí | Sí | Sí |
| Remix 3 runtime | No | Sí | Sí | No |

Remix 3 no tiene un grafo de dependencias de página a CSS en tiempo de compilación. Su middleware utiliza `sizeBudget`, `isolateVariables`, `minify` y una caché de respuestas en lugar de cobertura de página en tiempo de ejecución.

### Selector analysis (GUI)

`css-doctor gui` ejecuta una comprobación, adjunta una sección `selectorAnalysis` versionada (coincidencia básica) y abre Selector Explorer. Se trata de un análisis **estático** — consulta [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) para ver la cobertura de categorías, las definiciones de métricas y las limitaciones. El JSON estándar de `css-doctor check` no cambia a menos que un invocador adjunte la sección.

### Known limitations

- Los helpers de clases (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — configura `classHelpers` para añadir los tuyos) se resuelven cuando sus argumentos son literales; los identificadores y nombres interpolados se informan como evidencia desconocida. Proporciona `pageUsage` / `forceCommon` para esos casos.
- Los CSS Modules se dividen por uso en Vite, Next y Rsbuild cuando el empaquetador expone el mapa de clase local -> emitida (`cssModules: false` lo desactiva). Los recursos cuyas clases con alcance no puedan mapearse por completo (por ejemplo, CSS Modules nativos de Rspack) se siguen omitiendo.
- Los alias de rutas de Next provienen de `paths` en `tsconfig`/`jsconfig` y `exports` del workspace; otros alias personalizados requieren `pageUsage` explícito.
- `pageCoverage.removeUnusedMinConfidence: "high"` elimina únicamente selectores que la cobertura en tiempo de ejecución (`runtimeUnused`) confirmó como no utilizados; el valor predeterminado `"medium"` mantiene la eliminación exclusivamente estática actual.
- `pageCoverage.matching: "precise"` elimina selectores compuestos (`.btn.primary`) en páginas donde falte cualquier clase requerida. El valor predeterminado es `"conservative"`.
- Las reescrituras de recursos CSS con hash de contenido pueden dejar obsoleto el hash del nombre de archivo original tras actualizaciones CSS in situ (los adaptadores emiten archivos de chunk adicionales con hash para la salida dividida).
- `minify: false` desactiva la minificación de LightningCSS dentro de css-doctor; los minimizadores CSS del empaquetador anfitrión (Vite/Next/Rsbuild) pueden seguir minificando a menos que también se desactiven.
- Los enlaces nativos precompilados están verificados para los cinco triples publicados indicados arriba; actualmente CI compila y prueba el triple del runner anfitrión de Ubuntu.

Preparación de lanzamientos: consulta [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | Habilitar la clasificación de cobertura basada en rutas. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | Proporción mínima de páginas (`0.0`–`1.0`) para CSS común. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Selectores o clases forzados al chunk común. |
| `sizeBudget.enabled` | `boolean` | `true` | Habilitar la división por presupuesto de bytes. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | Máximo de bytes por chunk emitido. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | Extraer primero las variables `:root` y `@theme` de Tailwind. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` elimina compuestos que carecen de una clase requerida. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Confianza mínima para eliminar código muerto (`"high"` requiere `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | Nombres de funciones resueltas como helpers de clases. |
| `cssModules` | `boolean` | `true` | Dividir CSS Modules por uso (Vite, Next, Rsbuild). |
| `minify` | `boolean` | production/build value | Minificar el CSS emitido con LightningCSS. |
| `report` | `boolean` | `true` | Imprimir diagnósticos de cobertura y división. |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | Omitir recursos coincidentes. |

Consulta la documentación general de cada adaptador para ver el conjunto completo de opciones.

## License

MIT. Consulta [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
