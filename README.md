# css-doctor

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Native CSS diagnostics, intelligent splitting, and production-grade optimization for modern web applications — powered by a Rust core (LightningCSS AST + NAPI-RS) with a zero-config CLI and first-class adapters for Vite, Next.js, Nuxt, Remix, and Rsbuild.

Status: **`1.2.1` — stable release.**

> **Note**
> `css-doctor` runs static CSS diagnostics, Health Score, baseline/regression gates, and optimization previews via `@zealakit/css-doctor-cli`, while build-time CSS chunk emission is handled by framework adapters. Prebuilt native binaries in `@zealakit/css-doctor-binding` cover macOS, Linux, and Windows with no Rust toolchain required.

## Quick Install

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
# or install as a dev dependency
pnpm add -D @zealakit/css-doctor-cli
```

## Documentation

- **Full Overview:**
  - [English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md)
  - [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md)
  - [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)
  - [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md)
  - [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md)
  - [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md)
  - [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md)
  - [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md)
  - [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)
- **Packages:**
  - [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md)
  - [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md)
  - [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md)
  - [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md)
  - [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md)
  - [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md)
  - [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md)
  - [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md)
  - [`@zealakit/css-doctor-shared`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md)
- **Technical Specs:** [`docs/specs/`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/README.md) ([Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md), [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md))
- **Releases & Checklists:** [`docs/releases/changelog.md`](https://github.com/zealakit/css-doctor/blob/main/docs/releases/changelog.md)

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
