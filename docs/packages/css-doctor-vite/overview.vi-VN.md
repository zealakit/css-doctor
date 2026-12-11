# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Plugin Vite/Rollup cho `css-doctor` giúp tối ưu CSS theo page coverage và size budget.

> **Note**
> Lazy route chunk giúp page coverage phát huy tác dụng. CSS Modules và Vue scoped styles được bảo vệ tự động, còn CSS riêng theo trang được tải bằng một page-chunk loader nhỏ.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-vite
```

## Usage

```ts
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
      report: true,
    }),
  ],
});
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Bật phân loại page/class coverage. |
| `pageCoverage.minPageRatio` | `0.5` | Tỷ lệ tối thiểu (0.0-1.0) để đưa vào common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selector hoặc class luôn được giữ trong common CSS. |
| `sizeBudget.enabled` | `true` | Bật chia nhỏ theo giới hạn byte. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Số byte tối đa cho mỗi chunk được tạo. |
| `sizeBudget.isolateVariables` | `true` | Tách các biến `:root` và `@theme` trước. |
| `minify` | production | Minify CSS đầu ra bằng LightningCSS. |
| `report` | `true` | In thông tin chẩn đoán coverage và chunk. |
| `exclude` | CSS Modules safety | Bỏ qua các CSS asset khớp mẫu. |

## Safety and limitations

- Hỗ trợ Vite, React, Vue, Svelte, Astro, TanStack Start và TanStack Router.
- Lazy route chunk giúp page coverage phát huy tác dụng.
- CSS Modules và Vue scoped styles được bảo vệ; CSS của trang được tải bởi một page-chunk loader nhỏ.

## Full documentation

Tổng quan dự án: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md)

## License

MIT. Xem [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
