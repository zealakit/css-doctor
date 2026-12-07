<div align="center">

# css-doctor

**Native CSS diagnostics, intelligent splitting, and production-grade optimization for modern web applications.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Rust](https://img.shields.io/badge/rust-stable-b7410e?logo=rust&logoColor=white)](https://www.rust-lang.org)

[English](https://github.com/zealakit/css-doctor/blob/main/README.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/README_VI.md) | [简体中文](https://github.com/zealakit/css-doctor/blob/main/README_CN.md)

</div>

---

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg)

## Overview

`css-doctor` is a CSS analysis and optimization toolkit built on a native Rust
core using the **LightningCSS AST** and exposed to Node.js through **NAPI-RS**.

It is designed for teams that need more than minification: detect problematic
selectors, find dead CSS, understand page coverage, isolate variables, and split
oversized stylesheets without breaking framework-scoped styles.

The project ships a zero-config CLI, a native binding, and first-class adapters
for Vite, Next.js, Nuxt, Remix, and Rsbuild.

---

## Features

### Native Rust performance

CSS parsing, selector extraction, diagnostics, and splitting run in the Rust
core. The Node.js surface is a thin NAPI-RS bridge, so analysis stays fast even
on large stylesheets.

### Zero-config CLI

Run `css-doctor` immediately with `npx`, or install it as a development
dependency. The published CLI bundles its JavaScript dependencies (including
internal `@zealakit/css-doctor-shared` helpers); only the native binding remains
a dynamic runtime require. `css-doctor-shared` itself is never published to npm.

### Comprehensive diagnostics + CSS Health Score

The CLI reports:

- syntax warnings;
- empty or dead rules;
- duplicate selectors;
- oversized stylesheets and selector-count thresholds;
- selector counts, rule counts, declarations, and analysis timing;
- a deterministic **CSS Health Score** (0–100) across five weighted dimensions;
- **baselines and regression detection** (`baseline` / `diff`) for CI quality gates;
- **optimization intelligence** (`optimize` / `split` / `fix`) with explanations,
  dry-run previews, and Safe autofixes;
- structured JSON output for CI pipelines (`check`, `health`, `baseline`, `diff`,
  `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` resolves prebuilt NAPI binaries for:

| Platform | Architecture  | Target           |
| -------- | ------------- | ---------------- |
| macOS    | Apple Silicon | `darwin-arm64`   |
| macOS    | Intel         | `darwin-x64`     |
| Linux    | x64 glibc     | `linux-x64-gnu`  |
| Linux    | x64 musl      | `linux-x64-musl` |
| Windows  | x64 MSVC      | `win32-x64-msvc` |

No Rust toolchain is required on supported platforms.

### Framework-aware CSS optimization

The integration packages support page-coverage splitting, size budgets, CSS
variable isolation, dead-code elimination, and safe handling of CSS Modules and
framework-scoped styles.

---

## Quick start — CLI

The CLI covers **static diagnostics**, Health Score, baselines/regression, dry-run
optimization previews, and Safe autofixes. Production **build-time** CSS emission
(HTML/JS injection of chunks) still belongs to the framework adapters.

Full CLI guide:
[`packages/cli/README.md`](https://github.com/zealakit/css-doctor/blob/main/packages/cli/README.md)
([Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/packages/cli/README_VI.md) ·
[简体中文](https://github.com/zealakit/css-doctor/blob/main/packages/cli/README_CN.md)).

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

Optional `package.json` scripts:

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

Web mode (default) serves the React report console on `127.0.0.1:4193` (with
port fallback) and does **not** need Tauri or Rust. Desktop mode launches a
built Tauri shell only when `--desktop` is passed — see
[`packages/css-doctor-gui/README.md`](./packages/css-doctor-gui/README.md),
[`docs/report-contract.md`](./docs/report-contract.md), and
[`docs/gui-release-checklist.md`](./docs/gui-release-checklist.md).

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

| Flag | Purpose |
| --- | --- |
| `-j, --json` | Emit a stable JSON document (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Warn / size-pressure when a file has more than `<n>` selectors |
| `--fail-under <n>` | (`check` / `health`) Exit `1` when overall score is below `<n>` |
| `--fail-on-regression` | (`diff`) Exit `1` when status is `regressed` or `mixed` |
| `--max-size-increase <n%>` | (`diff`) Fail when total CSS size grows beyond the limit |
| `-v, --version` | Print the CLI version |
| `-h, --help` | Print help |

What `check` reports: `syntax`, `empty-rule`, `duplicate-selector`, optional
`threshold` issues, plus an aggregated `health` score. Exit code `0` when every
matched file was analyzed (warnings allowed); `1` on setup/read/analyze failures
or a failed `--fail-under` gate.

`health` scores selector complexity, duplicates, size efficiency, dead CSS, and
variable consistency. It is a quality signal — not a guarantee of runtime or
visual correctness.

### Baselines and regression

Store a versioned snapshot in `.css-doctor/baseline.json` (no CSS source), then
compare pull requests with `css-doctor diff`:

1. On `main`: `css-doctor baseline create "src/**/*.css"` and commit the file.
2. On PRs: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. After intentional CSS changes: recreate and commit an updated baseline.

Optional project config: `.css-doctor/config.json` (CLI flags override config,
config overrides defaults). Framework adapters keep using the shared health
engine; baseline persistence stays a CLI/CI concern.

### Optimization intelligence

`optimize` / `split` explain pipeline decisions (page coverage, size budget,
variable isolation, dead-code removal, minify) from measured metadata — never
fabricated coverage. Metrics separate **eliminated** bytes from **redistributed**
bytes caused by splitting. `fix` applies only **Safe** AST transforms by default
(`dead.empty-rule`, `duplicate.declaration`); Review/Unsafe rules are listed but
never silently applied. Dry-run never writes source or build artifacts.

Example terminal output:

```text
css-doctor v1.2.1 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
```

---

## Framework integrations

| Framework / tool                   | Package                                                                                      | Install                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://www.npmjs.com/package/@zealakit/css-doctor-vite)       | `pnpm add -D @zealakit/css-doctor-vite`    |
| Next.js App/Pages Router           | [`@zealakit/css-doctor-next`](https://www.npmjs.com/package/@zealakit/css-doctor-next)       | `pnpm add -D @zealakit/css-doctor-next`    |
| Nuxt 4                             | [`@zealakit/css-doctor-nuxt`](https://www.npmjs.com/package/@zealakit/css-doctor-nuxt)       | `pnpm add -D @zealakit/css-doctor-nuxt`    |
| Remix 3                            | [`@zealakit/css-doctor-remix`](https://www.npmjs.com/package/@zealakit/css-doctor-remix)     | `pnpm add @zealakit/css-doctor-remix`      |
| Rsbuild / Rspack                   | [`@zealakit/css-doctor-rsbuild`](https://www.npmjs.com/package/@zealakit/css-doctor-rsbuild) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI                                | [`@zealakit/css-doctor-cli`](https://www.npmjs.com/package/@zealakit/css-doctor-cli)         | `pnpm add -D @zealakit/css-doctor-cli`     |
| Native binding                     | [`@zealakit/css-doctor-binding`](https://www.npmjs.com/package/@zealakit/css-doctor-binding) | Installed transitively                     |

Each package directory contains English, Vietnamese, and Simplified Chinese
README files. The root translations remain available at
[Tiếng Việt](./README_VI.md) and [简体中文](./README_CN.md).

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

| Adapter                 | Page coverage | Size budget | Variables isolation | Dead code |
| ----------------------- | ------------- | ----------- | ------------------- | --------- |
| Vite / Astro / TanStack | Yes           | Yes         | Yes                 | Yes       |
| Next.js                 | Yes           | Yes         | Yes                 | Yes       |
| Nuxt 4                  | Yes           | Yes         | Yes                 | Yes       |
| Rsbuild / Rspack        | Yes           | Yes         | Yes                 | Yes       |
| Remix 3 runtime         | No            | Yes         | Yes                 | No        |

Remix 3 has no build-time page-to-CSS dependency graph. Its middleware uses
`sizeBudget`, `isolateVariables`, `minify`, and a response cache instead of
runtime page coverage.

### Selector analysis (GUI)

`css-doctor gui` runs one check, attaches a versioned `selectorAnalysis` section
(Core matching), and opens the Selector Explorer. This is **static** analysis —
see [`docs/selector-analysis.md`](./docs/selector-analysis.md) for category
coverage, metric definitions, and limitations. Plain `css-doctor check` JSON is
unchanged unless a caller attaches the section.

### Known limitations

- Class helpers (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — set `classHelpers`
  to add your own) are resolved when their arguments are literals; identifiers
  and interpolated names are reported as unknown evidence. Supply `pageUsage` /
  `forceCommon` for those.
- CSS Modules are split by usage in Vite, Next and Rsbuild when the bundler
  exposes the local -> emitted class map (`cssModules: false` opts out).
  Assets whose scoped classes cannot all be mapped (for example Rspack native
  CSS Modules) are still skipped.
- Next path aliases come from `tsconfig`/`jsconfig` `paths` and workspace
  `exports`; other custom aliases need explicit `pageUsage`.
- `pageCoverage.removeUnusedMinConfidence: "high"` removes only selectors that
  runtime coverage (`runtimeUnused`) confirmed unused; the default `"medium"`
  keeps today's static-only removal.
- `pageCoverage.matching: "precise"` removes compound selectors (`.btn.primary`)
  on pages where any required class is missing. Default is `"conservative"`.
- Content-hashed CSS asset rewrites may leave the original filename hash stale
  after in-place CSS updates (adapters emit additional hashed chunk files for
  split output).
- `minify: false` disables LightningCSS minify inside css-doctor; host bundler
  CSS minimizers (Vite/Next/Rsbuild) may still minify unless also disabled.
- Prebuilt native bindings are verified for the five published triples listed
  above; CI currently builds and tests the Ubuntu runner host triple.

Release prep: see [`docs/release-checklist.md`](./docs/release-checklist.md).

---

## Configuration reference

| Option                        | Type                   | Default                  | Description                                            |
| ----------------------------- | ---------------------- | ------------------------ | ------------------------------------------------------ |
| `pageCoverage.enabled`        | `boolean`              | `true`                   | Enable route-based coverage classification.            |
| `pageCoverage.minPageRatio`   | `number`               | `0.5`                    | Minimum page ratio (`0.0`–`1.0`) for common CSS.       |
| `pageCoverage.forceCommon`    | `string[]`             | `[]`                     | Selectors or classes forced into the common chunk.     |
| `sizeBudget.enabled`          | `boolean`              | `true`                   | Enable byte-budget splitting.                          |
| `sizeBudget.maxChunkSize`     | `number`               | `60 * 1024`              | Maximum bytes per emitted chunk.                       |
| `sizeBudget.isolateVariables` | `boolean`              | `true`                   | Extract `:root` and Tailwind `@theme` variables first. |
| `pageCoverage.matching`       | `"conservative" \| "precise"` | `"conservative"`   | `"precise"` removes compounds missing a required class. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Minimum confidence for dead-code removal (`"high"` needs `runtimeUnused`). |
| `classHelpers`                | `string[]`             | `cn`, `clsx`, `cva`, …   | Function names resolved as class helpers.              |
| `cssModules`                  | `boolean`              | `true`                   | Split CSS Modules by usage (Vite, Next, Rsbuild).      |
| `minify`                      | `boolean`              | production/build value   | Minify emitted CSS with LightningCSS.                  |
| `report`                      | `boolean`              | `true`                   | Print coverage and split diagnostics.                  |
| `exclude`                     | `(string \| RegExp)[]` | CSS Modules safety rules | Skip matching assets.                                  |

See the individual adapter README files for the complete option set.

---

## License

MIT. See [LICENSE](./LICENSE).
