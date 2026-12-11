# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

Command-line CSS diagnostics, Health Score (0–100), baseline/regression gates, optimization previews, and safe autofixes powered by the native `css-doctor` LightningCSS engine (requires Node.js ≥ 18).

> **Note**
> `@zealakit/css-doctor-cli` provides the `css-doctor` executable for static diagnostics and previews. Build-time CSS chunk emission for production bundles is handled by the framework adapters (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## Quick Install & Usage

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
# or install as a dev dependency
pnpm add -D @zealakit/css-doctor-cli
pnpm exec css-doctor health "src/**/*.css"
```

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
