# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Tích hợp Rsbuild/Rspack cho `css-doctor` để phân tách CSS theo page coverage và size budget.

> **Note**
> Plugin này chạy trong quá trình production build với Rspack bundler. CSS Modules và scoped styles của framework không bị thay đổi.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-rsbuild
```

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginCssDoctor } from "@zealakit/css-doctor-rsbuild";

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginCssDoctor({
      pageCoverage: { enabled: true, minPageRatio: 0.5 },
      sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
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
| `pageUsage` | scanned | Bản đồ page-to-class tùy chọn; được gộp với quá trình quét entrypoint. |
| `onDiagnostics` | — | Callback nhận chẩn đoán build; lỗi chỉ được ghi log, không ném exception. |
| `exclude` | CSS Modules safety | Bỏ qua các CSS asset khớp mẫu. |

## Safety and limitations

- Chỉ chạy ở production build; hoạt động với Rspack bundler.
- Phạm vi peer `@rsbuild/core >=1` được giữ rộng.
- CSS Modules và scoped styles của framework không bị thay đổi.
- `minify: false` giữ đầu ra LightningCSS dễ đọc; các CSS minimizer của Rspack không phải lúc nào cũng gỡ bỏ được — nên tắt CSS minify của host trong cấu hình Rsbuild khi cần asset dễ đọc chính xác.

## Full documentation

Tổng quan dự án: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md)

## License

MIT. Xem [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
