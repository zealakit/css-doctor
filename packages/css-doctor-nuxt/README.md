# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

Official Nuxt 4 module for `css-doctor` page-coverage CSS splitting and size-budget optimization.

> **Note**
> This module runs only for the production client build; Nitro SSR is never modified. Vue scoped styles are skipped automatically, and the Nuxt module default `maxChunkSize` is `30 * 1024` bytes.

## Quick Start

```bash
pnpm add -D @zealakit/css-doctor-nuxt
```

```ts
export default defineNuxtConfig({
  modules: ["@zealakit/css-doctor-nuxt"],
  cssDoctor: {
    pageCoverage: { enabled: true, minPageRatio: 0.5 },
    sizeBudget: { enabled: true, maxChunkSize: 30 * 1024, isolateVariables: true },
    minify: true,
    report: true,
  },
});
```

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
