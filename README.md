# css-doctor

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

Native CSS diagnostics, intelligent splitting, and production-grade optimization for modern web applications — powered by a Rust core (LightningCSS AST + NAPI-RS) with a zero-config CLI and first-class adapters for Vite, Next.js, Nuxt, Remix, and Rsbuild.

Status: **`1.2.1` — stable release.**

> **Note**
> `css-doctor` runs static CSS diagnostics, Health Score, baseline/regression gates, and optimization previews via `@zealakit/css-doctor-cli`, while build-time CSS chunk emission is handled by framework adapters. Prebuilt native binaries in `@zealakit/css-doctor-binding` cover macOS, Linux, and Windows with no Rust toolchain required.

## Highlights

- **Native Rust engine**: Fast LightningCSS AST parsing, selector extraction, diagnostics, and splitting via NAPI-RS.
- **Zero-config CLI + GUI**: Run `check`, `health` (0–100 score), `baseline`, `diff`, `optimize`, `fix`, or launch the local Web report viewer with `css-doctor gui`.
- **Framework-aware optimization**: Page-coverage splitting, byte budgets, CSS variable isolation, and automatic protection for CSS Modules and Vue scoped styles.

## Quick Install

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
# or install as a dev dependency
pnpm add -D @zealakit/css-doctor-cli
```

## Packages

- [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) — Zero-config terminal diagnostics, Health Score, baselines, and safe autofixes.
- [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) — Native NAPI-RS bindings with prebuilt binaries (`darwin`, `linux`, `win32`).
- [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) — Optional local Web report viewer (and optional desktop shell).
- [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) — Vite / Rollup build plugin.
- [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) — Next.js App Router and Pages Router plugin.
- [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) — Nuxt 4 module.
- [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) — Remix 3 asset-server middleware.
- [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) — Rsbuild / Rspack build plugin.
- [`@zealakit/css-doctor-shared`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) — Internal shared helpers (private, not published to npm).

## Specs & Releases

- [Technical Specs](https://github.com/zealakit/css-doctor/blob/main/docs/specs/README.md) ([Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md), [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md))
- [Changelog & Releases](https://github.com/zealakit/css-doctor/blob/main/docs/releases/changelog.md)

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
