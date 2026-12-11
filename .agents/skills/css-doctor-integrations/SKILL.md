---
name: css-doctor-integrations
description: Implements and debugs css-doctor consumers: the CLI, Vite/Rollup plugin, and Next.js wrapper/Webpack plugin. Use for page scanning, splitCssByPages integration, report/exit behavior, plugin lifecycle, emitted page CSS, and integration tests.
---

# css-doctor integration workflow

## When this skill applies

Use for changes in:

- `packages/cli/`
- `packages/css-doctor-gui/` (local Web report viewer + Tauri scaffold)
- `packages/css-doctor-shared/` (pure helpers: class scan, clamps, patterns)
- `packages/css-doctor-vite/`
- `packages/css-doctor-next/`
- `packages/css-doctor-rsbuild/` / remix / nuxt when touching adapter integration
- shared behavior around `splitCssByPages`, page scanning, page chunks,
  diagnostics, reporters, and plugin lifecycle

`css-doctor-shared` is internal-only (`private: true`): never publish it.
Publishable consumers list it under `devDependencies` and bundle via tsup
`noExternal`. Put only semantics-identical helpers in `css-doctor-shared`. Keep bundler
lifecycle, emission, and route graphs inside each adapter.

Read `AGENTS.md` first. Read the relevant package source and tests before
editing. All three integrations consume the native binding; build it first.

## File naming

All new files/directories default to kebab-case. React component filenames are
kebab-case too (`app.tsx`, `navbar.tsx`, `home.tsx`); component identifiers
remain PascalCase. Framework/tool-mandated files (`vite.config.*`,
`next.config.*`, `tailwind.config.*`, `postcss.config.*`, `cssd.config.*`,
`tsconfig.json`, `package.json`, `page.tsx`, `layout.tsx`) are exempt.

This is an FE-scoped TypeScript codebase: use `type` object definitions
everywhere, never `interface`. Oxlint's `typescript/consistent-type-definitions` rule
enforces this.

The Vite demo uses Tailwind v4 through `@tailwindcss/vite` and
`@import 'tailwindcss';`; there is no `tailwind.config.js` or PostCSS config.
The Next demo uses `@tailwindcss/postcss` with a minimal
`postcss.config.mjs`, `@import "tailwindcss";`, and `@theme` tokens in
`styles/globals.css`.

## Two-tier options

`cssDoctor` accepts `pageCoverage` and `sizeBudget` objects. Defaults are both
enabled: coverage threshold `0.5`, size budget `60 KiB`, variables isolated.
`minify` defaults to the production/build value; pass `minify: false` for
readable output. The plugin also disables Vite's `build.cssMinify` in that case,
otherwise Vite would re-minify the emitted assets. The old `minPageRatio` /
`forceCommonSelectors` options remain as fallbacks.

Chunks are emitted with `emitFile({ type: "asset", name })`, then resolved
through `getFileName()` so Vite applies `assetFileNames` and content hashes
(e.g. `assets/page-home-abc123.css`). Common chunks are injected into HTML.
Page CSS is loaded by a small loader prepended to each page JS chunk, so a
fresh load requests only the current route; previously visited page CSS stays
cached in the DOM. Direct `pageUsage` pages without a JS chunk still need app
level loading.

## Next.js specifics

- Client production only: `!context.dev && !context.isServer`.
- Skip `*.module.css` assets (both by name and CSS-module module graph).
- Run `optimizeCss` and emit `static/css/[name].[contenthash:8].css`.
- Split common chunks are exposed through an `@import` wrapper in the
  original CSS asset, preserving Next's existing HTML/manifest links.
- Page chunks are loaded from a small loader prepended to the page JS chunk.
- `minify: false` removes Next's CSS minimizer; otherwise Next re-minifies the
  assets after the native pipeline.

## Shared pipeline

1. Determine pages/routes and their class usage.
2. Associate emitted CSS assets with pages.
3. Read each CSS asset.
4. Call `splitCssByPages({ cssContent, pageUsage, config })`.
5. Replace the original CSS asset with `commonCss`.
6. Aggregate page-specific CSS by page.
7. Emit page CSS files.
8. Report diagnostics and call `onDiagnostics`.
9. Never let parse/split/callback/reporter errors crash the host build.

Class usage is case-insensitive. A selector counts for a page if at least one
of its classes appears in that page's usage. Global selectors with no classes
go to common. Common CSS is linked from HTML or kept reachable via `@import`
wrappers. Page CSS is loaded from a loader prepended to each page JS chunk
(visited page CSS stays cached in the DOM). Skip page coverage when no page
classes are detected so empty usage cannot wipe the stylesheet.

## CLI (`packages/cli`)

- ESM, `tsup`, Commander.
- Entry: `src/index.ts`; built to `dist/index.js` with shebang.
- No hand-written JS source; tests are TS run with `tsx --test`.
- Commands: `check`, `health`, `baseline` (create/show/validate/remove), `diff`,
  `optimize`, `split`, `fix`.
- `check` / `health` support `--fail-under`; `diff` owns regression quality gates
  (`--fail-on-regression`, `--max-size-increase`, `--fail-on-new-errors`, …).
- `optimize` / `split` explain pipeline decisions and support `--dry-run` /
  `--write --out-dir`; `fix` applies Safe AST autofixes only by default.
- Baselines default to `.css-doctor/baseline.json`; optional project config is
  `.css-doctor/config.json` (CLI flags > config > defaults). Framework adapters
  do not persist baselines; they keep calling `optimizeCss` unchanged.
  Generated CLI/GUI envelopes live under `.css-doctor/reports/` and are
  gitignored (`**/.css-doctor/reports/`). Do not ignore the whole
  `.css-doctor/` folder—baseline/config should stay commit-able.
- Exit code `1` for setup/analysis failures or failed quality gates; ordinary
  diagnostics warnings alone keep `0` unless a gate is configured.
- Use lazy binding loading so `--help`/`--version` work before the native build.
- `css-doctor gui` attaches `classUsage` + canonical `selectorAnalysis`
  (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) via Core match rows assembled in
  `css-doctor-shared` (`buildSelectorAnalysisReport`). Plain `check` JSON stays
  unchanged. GUI normalize accepts v1, projects legacy `classUsage`-only as
  `legacy-class-only`, and fails closed on future schema versions. The dashboard
  Selector Explorer (`shared/selector-explorer.ts`) displays contract metrics
  and rows; filtering/sorting are presentation-only. See
  `docs/specs/report-contract/report-contract.en-US.md`.
- Verify:

  ```bash
  pnpm --filter @zealakit/css-doctor-cli test
  ./packages/cli/dist/index.js check "packages/cli/test/fixtures/*.css" --json
  ```

## Vite plugin (`packages/css-doctor-vite`)

- Hooks: `generateBundle`, `apply: 'build'`, `enforce: 'post'`.
- Page discovery: entry chunks (`isEntry`), entry HTML source, module/chunk
  code, and direct `pageUsage`.
  - Entries without direct dynamic imports are single pages.
  - An entry with direct `import()` routes is a SPA shell: shell classes/CSS
    are shared by every route, and each direct dynamic chunk becomes a page.
  - Route scans skip the entry/shell chunk so a route cannot inherit another
    route's classes through the shared React/runtime chunk.
  - Nested dynamic imports are scanned into their owning route, not promoted
    to separate pages.
- Association: `viteMetadata.importedCss`; orphan CSS falls back to all pages.
- Per CSS asset: analyze → split → `asset.source = commonCss`; aggregate page
  CSS; `this.emitFile({ type: 'asset', fileName: 'static/css/page-*.css' })`.
- Reporter prints the usage matrix and dead code count.
- Errors per asset and per callback are contained with `this.warn`.
- Verify:

  ```bash
  pnpm --filter @zealakit/css-doctor-vite test
  ```

## Next.js integration (`packages/css-doctor-next`)

- `withCssDoctor(nextConfig, options)` preserves the original webpack callback,
  including async callbacks.
- Adds `CssDoctorWebpackPlugin` only when `!context.dev && !context.isServer`.
- Webpack hooks:
  - `compiler.hooks.thisCompilation`
  - `compilation.hooks.processAssets` at `PROCESS_ASSETS_STAGE_OPTIMIZE`
  - run native `optimizeCss`
  - update the original asset; split common chunks are exposed through an
    `@import` wrapper
  - emit `static/css/[name].[contenthash:8].css`
  - prepend lazy page CSS loaders to page JS chunks
- Page discovery supports App Router (`app/**/page`, layouts) and Pages Router
  (`pages/**`, `_app`) plus source scanning of route/layout files and relative
  imports / `@/` aliases. App Router page chunks are stubs in the client build,
  so source scanning is required; do not remove it.
- `cssd.config.ts` is loaded synchronously with `jiti` only when no inline
  options are provided; explicit `configFile` is supported. Discovery order:
  `.ts`, `.mts`, `.js`, `.mjs`. Missing/empty configs return `{}`; invalid
  configs warn and fall back, never crash Next config loading.
- Examples use modern `next.config.ts`; keep them typechecked by including
  `examples/**/*.ts` in the package tsconfig.
- Verify:

  ```bash
  pnpm --filter @zealakit/css-doctor-next test
  pnpm --filter @zealakit/css-doctor-next test:next
  ```

## Known limitations

- Vite/Next load page CSS from the route/page JS chunk, not as a preload in the
  initial HTML. SSR/SSG first paint therefore lacks page-specific rules until
  hydration. Visited page CSS stays cached in the DOM.
- Class scanners accept Tailwind-style tokens (`md:flex`, `w-1/2`, `!p-2`) in
  literal `class`/`className`/`classList` strings, but still miss `cn()`/`clsx()`
  and fully dynamic names — use `pageUsage` or `forceCommonSelectors`.
- Next skips CSS Modules entirely; dynamic class names require `pageUsage` or
  `forceCommonSelectors`.
- Next scans root and `src/` App/Pages Router trees; `@/` resolves against the
  project root and `src/`. Other path aliases need explicit usage.
- Multi-class selectors use conservative any-class matching.
- `@keyframes` are common; per-page animation tracking is not implemented.

## Integration change checklist

- Build native binding first.
- Keep error boundaries intact.
- Update public option/diagnostic types.
- Add or update a test that exercises the real host integration where feasible.
- Rebuild package (`tsup`) and inspect emitted `.d.ts`.
- Run package typecheck, build, tests.
- Document page-chunk linking limitation if behavior/story changes.
