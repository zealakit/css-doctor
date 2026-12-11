# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

Các hàm thuần túy nội bộ được dùng chung bởi các framework adapter của `css-doctor`.

> **Note**
> Gói này không được xuất bản lên npm. Nó là gói workspace riêng tư: các bản build trong monorepo dùng `workspace:*`, còn các gói tiêu thụ có thể xuất bản (CLI, Vite, Next, Rsbuild) sẽ đóng gói các helper này vào thư mục `dist/` của chính chúng. Người dùng cuối không bao giờ cần resolve `@zealakit/css-doctor-shared`.

## Overview

Gói này **không** gắn hook vào bundler và **không** gọi native binding. Nó chỉ chứa phần logic dùng chung nguyên văn giữa Vite, Next và Rsbuild:

- quét literal `class` / `className` / `classList`
- khớp mẫu include/exclude
- giới hạn giá trị `minPageRatio` / `maxChunkSize`
- chuyển đổi lỗi thành chuỗi

Các gói adapter vẫn giữ quyền quản lý lifecycle, xuất asset và route graph.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

Các gói sử dụng khai báo gói này trong `devDependencies` (`workspace:*`) và đánh dấu `noExternal` trong `tsup` để bundle production luôn tự chứa.

## License

MIT. Xem [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
