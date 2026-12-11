# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Tích hợp Next.js App Router và Pages Router cho `css-doctor`.

> **Note**
> `withCssDoctor` giữ nguyên callback `webpack` hiện có và chỉ áp dụng cho production client build. CSS Modules được tự động bỏ qua và Turbopack (`--turbopack`) hiện chưa được hỗ trợ.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-next
```

## Usage

```ts
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  { reactStrictMode: true },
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
    report: true,
  },
);
```

## Options

| Tùy chọn | Mặc định | Mô tả |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | Bật phân loại page/class coverage. |
| `pageCoverage.minPageRatio` | `0.5` | Tỷ lệ tối thiểu (0.0-1.0) để vào common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selector hoặc class luôn giữ trong common CSS. |
| `sizeBudget.enabled` | `true` | Bật chia nhỏ theo byte budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Số byte tối đa mỗi chunk. |
| `sizeBudget.isolateVariables` | `true` | Tách biến `:root` và `@theme` trước. |
| `minify` | production | Minify CSS đầu ra bằng LightningCSS. |
| `report` | `true` | In chẩn đoán coverage và chunk. |
| `exclude` | CSS Modules safety | Bỏ qua asset CSS khớp mẫu. |

## Safety and limitations

- Giữ nguyên callback `webpack` cũ và chỉ áp dụng cho production client build.
- CSS Modules được tự động bỏ qua; common chunk vẫn được liên kết qua `@import` wrapper.
- Chưa hỗ trợ Turbopack: `withCssDoctor` chỉ gắn vào webpack production client; build với `--turbopack` sẽ không chạy CSS splitting.
- Peer range `next >=13` được giữ rộng có chủ đích.

## Full documentation

Xem [Tổng quan](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) và [README](https://github.com/zealakit/css-doctor/blob/main/README.md) của dự án để biết chi tiết đầy đủ.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
