# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Middleware asset server Remix 3 tối ưu CSS runtime.

> **Note**
> Remix 3 không có route-to-CSS graph lúc build nên `pageCoverage` không được hỗ trợ. Chia theo size-budget có thể tạo nhiều chunk nội bộ, nhưng `withCssDoctorAssets` vẫn trả về một response CSS đã nối cho URL được yêu cầu.

## Installation

```bash
pnpm add @zealakit/css-doctor-remix
```

## Usage

```ts
import { createAssetServer } from "remix/assets";
import { withCssDoctorAssets } from "@zealakit/css-doctor-remix";

const baseAssets = createAssetServer({
  basePath: "/assets",
  rootDir: process.cwd(),
  allowFiles: ["app/**/public/**", "app/routes.ts"],
  allowPackages: ["remix"],
});

export const assets = withCssDoctorAssets(baseAssets, {
  sizeBudget: {
    enabled: true,
    maxChunkSize: 30 * 1024,
    isolateVariables: true,
  },
  minify: process.env.NODE_ENV === "production",
  cache: { enabled: true, maxEntries: 100 },
  exclude: [/\.module\.(css|scss)$/],
});
```

## Options

| Tùy chọn | Mặc định | Mô tả |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | Bật chia nhỏ theo byte budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | Số byte tối đa mỗi chunk. |
| `sizeBudget.isolateVariables` | `true` | Tách biến `:root` và `@theme` trước. |
| `minify` | production | Minify CSS đầu ra bằng LightningCSS. |

## Safety and limitations

- Không có `pageCoverage`: Remix 3 không có route-to-CSS graph lúc build.
- Size-budget có thể tạo nhiều chunk nội bộ, nhưng middleware vẫn trả **một** response CSS đã nối (variables + body parts), không phải nhiều URL HTTP.
- Tối ưu response `text/css` GET thành công và fallback về response gốc khi lỗi.
- Dùng LRU cache theo URL, ETag gốc và content hash.
- Nạp stylesheet module theo action controller, không hardcode toàn bộ vào document head.

## Full documentation

Xem [Tổng quan](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) và [README](https://github.com/zealakit/css-doctor/blob/main/README.md) của dự án để biết chi tiết đầy đủ.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
