# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

`css-doctor` 官方 Nuxt 4 模块。

> **Note**
> 此模块仅在生产客户端构建时运行，绝不会修改 Nitro SSR。Vue scoped styles 会被自动跳过，且 Nuxt 模块的默认 `maxChunkSize` 为 `30 * 1024` 字节。

## Installation

```bash
pnpm add -D @zealakit/css-doctor-nuxt
```

## Usage

```ts
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  modules: ["@zealakit/css-doctor-nuxt"],
  css: [
    "~/assets/styles-tailwind.css",
    "~/assets/styles-custom.scss",
  ],
  cssDoctor: {
    pageCoverage: { enabled: true, minPageRatio: 0.5 },
    sizeBudget: { enabled: true, maxChunkSize: 30 * 1024, isolateVariables: true },
    minify: true,
    report: true,
  },
  vite: { plugins: [tailwindcss()] },
});
```

## Options

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | 启用页面/class 覆盖率分类。 |
| `pageCoverage.minPageRatio` | `0.5` | 进入 common chunk 的最小比例（0.0-1.0）。 |
| `pageCoverage.forceCommon` | `[]` | 强制保留在 common CSS 中的 selector 或 class。 |
| `sizeBudget.enabled` | `true` | 启用按字节预算分割。 |
| `sizeBudget.maxChunkSize` | `30 * 1024` | 每个输出 chunk 的最大字节数。 |
| `sizeBudget.isolateVariables` | `true` | 先提取 `:root` 与 `@theme` 变量。 |
| `minify` | production | 使用 LightningCSS 压缩输出 CSS。 |
| `report` | `true` | 输出覆盖率和 chunk 诊断。 |

## Safety and limitations

- 仅用于生产客户端构建，不会修改 Nitro SSR。
- 跳过 Vue scoped styles；公共 chunk 通过有序 `@import` 语句加载。
- Nuxt 模块默认 `maxChunkSize` 为 `30 * 1024` 字节。

## Full documentation

请参阅项目[概览](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md)和 [README](https://github.com/zealakit/css-doctor/blob/main/README.md) 了解完整详情。

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
