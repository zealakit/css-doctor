# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Canonical reference for CSS Doctor’s **static** selector analysis (Phases 1–5). This is **not** browser runtime matching. Pseudo-states such as `:hover` may structurally attach to an element and still be reported as **partial**, never **confirmed**.

**Problem statement.** Teams accumulate unused and duplicated CSS selectors across multi-framework codebases, while headless browser coverage requires running every UI state and route. Static selector analysis gives fast, zero-browser feedback on selector definitions, static markup hits, and unresolved dynamic patterns without risking false-positive deletions.

**Goals & non-goals:**

- **Goals:** Deterministic static selector parsing and markup matching in Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`), safe bounded filesystem/input handling, and faithful presentation in CLI/GUI without re-matching in JavaScript.
- **Non-goals:** Full cross-file DOM reconstruction, executing user JavaScript expressions, or replacing runtime coverage for dynamic/pseudo-state confirmation.

Source of truth: Rust Core (`crates/core`). The NAPI binding exposes results faithfully. `css-doctor-shared` / CLI / GUI assemble and display the Phase 4 `selectorAnalysis` contract; they do **not** re-match selectors. Full report envelope details live in [`report-contract.en-US.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md).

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

Framework adapters (Vite/Next/…) still use **class-token `pageUsage`** for page-coverage splitting. They do not author the GUI selector report.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Unique selector texts |
| Total definitions | Sum of definition occurrence counts (not usages) |
| Confirmed usages | Sum of `usageOccurrences` where `confidence === "confirmed"` |
| Confirmed matched elements | Sum of `matchedElements` for confirmed rows |
| Distinct usage files | Unique project-relative POSIX paths from confirmed (`confidence === "confirmed"`) `usageByFile` hits; `0` when confirmed rows have no hits, `null` only if paths are absent from the payload |
| Partial matches | Count of selectors with `status === "partial"` |
| Unresolved | Count of selectors with `status === "unknown"` |
| Unused | Count of selectors with `status === "unused"` |

Rules:

- Definitions are never counted as usages.
- Partial matches (`status === "partial"`, `confidence !== "confirmed"`) are never counted in confirmed usages or `distinctUsageFiles`.
- Valid `(status, confidence)` pairs: `used` + `confirmed`; `partial` + `partial`; `unknown` + `unknown`; `unused` + `confirmed` (zero hits, no unresolved dynamic evidence).
- Combinator matching does not cross source files.
- PascalCase components are not native HTML tags.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Yes | Yes | used / unused | No | Yes |
| ID | `#app` | Yes | Yes | used / unused | No | Yes |
| Element | `button`, `h1` | Yes | Yes (native tags) | used / unused / partial | No | Yes |
| Attribute | `[disabled]` | Yes | Yes | used / unused | No | Yes |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Yes | Yes (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | No | Yes |
| Compound | `.card.active` | Yes | Yes (all parts) | used / **partial** if incomplete | No | Yes |
| Descendant | `.card p` | Yes | Yes (same file) | used / unused | No | Yes |
| Child | `.menu > li` | Yes | Yes (same file) | used / unused | No | Yes |
| Adjacent sibling | `.item + .item` | Yes | Yes (same file) | used / unused | No | Yes |
| General sibling | `.item ~ .item` | Yes | Yes (same file) | used / unused | No | Yes |
| Pseudo-class | `:hover`, `:focus` | Yes | Structural only | **partial** | Yes for confirmed | Yes |
| Pseudo-element | `::before`, `::after` | Yes (LightningCSS may emit `:before`) | Not confirmed alone (runtime/pseudo-only → partial/unsupported) | **partial** / unknown | Yes | Yes |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Yes | Supported for static compound/descendant subsets up to max recursion depth 32 | used / partial / unknown | Depends | Yes |

“Parsed” means LightningCSS can analyze the selector. “Static match” means Core can confirm usage from scanned markup evidence without a browser.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Yes (CLI gui scan) | Via adapters when class tokens found |
| JSX / TSX | Yes | Vite / Next / Rsbuild class scan |
| Vue SFC | Yes (static + unresolved dynamics) | Via Nuxt → Vite plugin (classes) |
| Svelte | Yes (static + unresolved dynamics) | Via Vite class scan |
| Astro | Yes (template attrs) | Via Vite/Astro plugin (classes) |
| Vite adapter | No selector report; class `pageUsage` | Yes |
| Next adapter | No selector report; class `pageUsage` | Yes |
| Nuxt module | Wraps Vite plugin | Yes (class) |
| Remix middleware | Size budget path; no page coverage | No page coverage |
| Rsbuild adapter | No selector report; class `pageUsage` | Yes |

## Performance bounds, security & input safety

- **No symlink traversal:** Both CSS resolution (`file.ts`) and source scanning (`collect-class-usage.ts`) set `followSymbolicLinks: false` and verify `lstat` before reading, refusing symlinks and non-regular files to prevent cwd escape and symlink-cycle DoS. GUI report loading (`load-file.ts`) also refuses symlinks via `lstat`.
- **File size caps:** CSS files are capped at `20 MiB` (`MAX_CSS_FILE_BYTES`), source files are capped at `2 MiB` (`MAX_SOURCE_FILE_BYTES`, oversized files are skipped with a diagnostic note), and GUI report JSON files are capped at `50 MiB` (`MAX_REPORT_FILE_BYTES`). Default `SOURCE_IGNORES` excludes build outputs (`dist`, `dist-server`, `.next`, `build`, `coverage`, `target`, `.turbo`, `storybook-static`, `node_modules`).
- **Recursion & scanner bounds:** Rust Core caps nested selector recursion (`:is()`, `:where()`, `:not()`, `:has()`, `:nth-of()`) at `MAX_SELECTOR_RECURSION_DEPTH = 32` to prevent stack overflow across the NAPI boundary. TypeScript class-helper extraction caps nesting at `MAX_DEPTH = 24`, caps call-close scanning at `32,768` characters, and uses linear-time literal scanning to avoid regex ReDoS.
- **Prototype-safe maps & path normalization:** Attribute, symbol, and hit maps use null-prototype objects (`Object.create(null)`) and reject `__proto__` keys so untrusted markup attributes (e.g., `constructor`, `toString`) cannot crash extraction. Report paths are normalized to project-relative POSIX paths.
- **Loopback-only GUI server:** `rejectNonLoopback` verifies both the `Host` header and `req.socket.remoteAddress` (`127.0.0.1`, `::1`, `::ffff:127.0.0.1`), and mutation endpoints reject non-loopback `Origin`/`Referer` and `sec-fetch-site: cross-site`.
- **Fail-soft per-file handling:** Malformed or unreadable individual source/CSS files record diagnostics/notes rather than crashing the full scan.

## Alternatives considered

| Rejected Alternative | Why Rejected |
| --- | --- |
| Headless browser / Playwright runtime-only matching | Requires building, serving, and exercising every UI state/route; too slow and fragile for default CLI checks, so runtime coverage is kept optional (`loadRuntimeEvidence` + `deriveUsageVerdict`). |
| Matching selectors inside each bundler adapter (Vite/Next/Rsbuild) | Duplicates selector matching across 5+ adapters and couples GUI diagnostics to bundler-specific plugin hooks. |
| Cross-file component/DOM tree reconstruction | Requires full framework-specific type/template graph evaluation (React/Vue/Svelte/Astro) with high maintenance cost and false-negative risk; same-file matching with explicit unknown fallback is safer. |

## Known limitations

- **Class helpers (`cn` / `clsx` / `cva` / `tv` / `twMerge`):** Static string, array, and template literals are extracted into confirmed synthetic elements; dynamic expressions, spreads, and interpolated segments remain `unknown`/unresolved.
- **CSS Modules:** Static member accesses (`styles.foo`) are resolved into confirmed synthetic elements; computed/dynamic accesses (`styles[key]`) remain `unknown`.
- **No cross-file DOM tree:** Combinators (` `, `>`, `+`, `~`) only match within a single source file.
- **`classList.*` hits:** String hits update symbol bags but do not synthesize element trees for Core matching (bags can diverge from match rows).
- **Large report envelopes & complex selectors:** Very large utility-CSS repositories can produce large JSON envelopes (up to the 50 MiB GUI limit), and heavy `:has()` / `~` selectors on large single-file trees remain $O(E^2)$ in worst-case matching.
- **Adapters:** Framework adapters do not emit `selectorAnalysis` JSON; use `css-doctor gui` / CLI.
