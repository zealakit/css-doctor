# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Referencia canónica para el análisis **estático** de selectores de CSS Doctor (Fases 1–5). Esto **no** es emparejamiento en tiempo de ejecución del navegador. Los pseudoestados como `:hover` pueden asociarse estructuralmente a un elemento y aun así notificarse como **partial**, nunca como **confirmed**.

Fuente de verdad: Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). El enlace NAPI expone los resultados fielmente. `css-doctor-shared` / CLI / GUI ensamblan y muestran el contrato `selectorAnalysis` de la Fase 4; **no** vuelven a emparejar selectores.

Detalles completos del sobre de informe: [`report-contract.es-ES.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md).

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

Los adaptadores de frameworks (Vite/Next/…) siguen usando **tokens de clase `pageUsage`** para la división por cobertura de página. No generan el informe de selectores de la GUI.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Textos de selector únicos |
| Total definitions | Suma de recuentos de aparición de definiciones (no usos) |
| Confirmed usages | Suma de `usageOccurrences` donde `confidence === "confirmed"` |
| Confirmed matched elements | Suma de `matchedElements` para filas confirmadas |
| Distinct usage files | Rutas únicas de coincidencias `usageByFile` confirmadas; `null` solo si faltan rutas |
| Partial matches | Recuento de selectores con `status === "partial"` |
| Unresolved | Recuento de selectores con `status === "unknown"` |
| Unused | Recuento de selectores con `status === "unused"` |

Reglas:

- Las definiciones nunca se cuentan como usos.
- Las coincidencias parciales nunca son usos confirmados.
- El emparejamiento de combinadores no cruza archivos fuente.
- Los componentes en PascalCase no son etiquetas HTML nativas.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Sí | Sí | used / unused | No | Sí |
| ID | `#app` | Sí | Sí | used / unused | No | Sí |
| Element | `button`, `h1` | Sí | Sí (etiquetas nativas) | used / unused / partial | No | Sí |
| Attribute | `[disabled]` | Sí | Sí | used / unused | No | Sí |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Sí | Sí (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | No | Sí |
| Compound | `.card.active` | Sí | Sí (todas las partes) | used / **partial** si está incompleto | No | Sí |
| Descendant | `.card p` | Sí | Sí (mismo archivo) | used / unused | No | Sí |
| Child | `.menu > li` | Sí | Sí (mismo archivo) | used / unused | No | Sí |
| Adjacent sibling | `.item + .item` | Sí | Sí (mismo archivo) | used / unused | No | Sí |
| General sibling | `.item ~ .item` | Sí | Sí (mismo archivo) | used / unused | No | Sí |
| Pseudo-class | `:hover`, `:focus` | Sí | Solo estructural | **partial** | Sí para confirmado | Sí |
| Pseudo-element | `::before`, `::after` | Sí (LightningCSS puede emitir `:before`) | No confirmado por sí solo (runtime/solo pseudo → partial/no compatible) | **partial** / unknown | Sí | Sí |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Sí | Compatible para casos estáticos comunes | used / partial / unknown | Depende | Sí |

“Parsed” significa que LightningCSS puede analizar el selector. “Static match” significa que Core puede confirmar el uso a partir de la evidencia de marcado escaneada sin un navegador.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Sí (escaneo CLI gui) | Mediante adaptadores cuando se encuentran tokens de clase |
| JSX / TSX | Sí | Escaneo de clases Vite / Next / Rsbuild |
| Vue SFC | Sí (estático + dinámicos sin resolver) | Mediante Nuxt → plugin Vite (classes) |
| Svelte | Sí (estático + dinámicos sin resolver) | Mediante escaneo de clases Vite |
| Astro | Sí (atributos de plantilla) | Mediante plugin Vite/Astro (classes) |
| Vite adapter | Sin informe de selectores; clase `pageUsage` | Sí |
| Next adapter | Sin informe de selectores; clase `pageUsage` | Sí |
| Nuxt module | Envuelve el plugin Vite | Sí (clase) |
| Remix middleware | Ruta de presupuesto de tamaño; sin cobertura de página | Sin cobertura de página |
| Rsbuild adapter | Sin informe de selectores; clase `pageUsage` | Sí |

## Known limitations

- `cn` / `clsx` / expresiones dinámicas quedan sin resolver, no confirmadas.
- Los nombres locales de CSS Modules no se resuelven por completo.
- No hay árbol DOM entre archivos para combinadores.
- Las coincidencias de cadenas `classList.*` actualizan las bolsas de símbolos pero no crean árboles de elementos para el emparejamiento de Core (las bolsas pueden divergir de las filas de coincidencia).
- El escaneo de fuentes sigue los enlaces simbólicos bajo el `cwd` del proyecto; trata los árboles enlazados como parte del alcance.
- Los adaptadores no emiten JSON `selectorAnalysis`; usa `css-doctor gui` / CLI.
- Los nombres de archivo con hash de contenido pueden no coincidir con los cuerpos CSS reescritos (consulta `AGENTS.md`).
