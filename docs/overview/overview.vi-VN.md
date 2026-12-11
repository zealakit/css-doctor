# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Bộ công cụ chẩn đoán, phân tách và tối ưu CSS native cho các ứng dụng web hiện đại.

Trạng thái: **`1.2.2` — bản phát hành ổn định.**

> **Note**
> `css-doctor` chạy chẩn đoán CSS tĩnh, Health Score, baseline/regression gate và preview tối ưu hóa thông qua `@zealakit/css-doctor-cli`, trong khi việc emit CSS chunk lúc build do các adapter framework đảm nhiệm. Các native binary dựng sẵn trong `@zealakit/css-doctor-binding` hỗ trợ macOS, Linux và Windows mà không cần Rust toolchain.

## Overview

`css-doctor` là bộ công cụ phân tích và tối ưu CSS được xây dựng trên lõi Rust native sử dụng **LightningCSS AST**, kết nối với Node.js qua **NAPI-RS**.

Công cụ được thiết kế cho các team cần nhiều hơn việc minify: phát hiện selector có vấn đề, tìm CSS chết, hiểu page coverage, tách biến và chia nhỏ stylesheet quá lớn mà không làm hỏng scoped styles của framework.

Dự án cung cấp CLI zero-config, native binding và các adapter chính thức cho Vite, Next.js, Nuxt, Remix và Rsbuild.

## Features

### Native Rust performance

Parse, trích xuất selector, chẩn đoán và phân tách CSS đều chạy trong Rust core. Bề mặt Node.js chỉ là cầu nối NAPI-RS mỏng, nên quá trình phân tích vẫn nhanh ngay cả với stylesheet lớn.

### Zero-config CLI

Chạy `css-doctor` ngay bằng `npx`, hoặc cài làm dev dependency. CLI đã phát hành bundle sẵn các JavaScript dependency (bao gồm các helper nội bộ `@zealakit/css-doctor-shared`); chỉ có native binding được giữ lại làm dynamic require lúc runtime. Bản thân `css-doctor-shared` không bao giờ được publish lên npm.

### Comprehensive diagnostics + CSS Health Score

CLI báo cáo:

- cảnh báo cú pháp;
- rule rỗng hoặc dead rule;
- selector trùng lặp;
- stylesheet quá lớn và ngưỡng số lượng selector;
- số selector, số rule, declaration và thời gian phân tích;
- **CSS Health Score** xác định (0–100) theo năm chiều có trọng số;
- **baseline và phát hiện regression** (`baseline` / `diff`) cho quality gate CI;
- **optimization intelligence** (`optimize` / `split` / `fix`) kèm giải thích, preview dry-run và autofix Safe;
- output JSON có cấu trúc cho pipeline CI (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` phân giải các binary NAPI dựng sẵn cho:

| Nền tảng | Kiến trúc | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

Không cần Rust toolchain trên các nền tảng được hỗ trợ.

### Framework-aware CSS optimization

Các gói tích hợp hỗ trợ phân tách theo page-coverage, size budget, cô lập biến CSS, loại bỏ dead-code và xử lý an toàn CSS Modules cũng như scoped styles của framework.

## Quick start — CLI

CLI bao gồm **chẩn đoán tĩnh**, Health Score, baseline/regression, preview tối ưu hóa dry-run và autofix Safe. Việc **emit CSS lúc build** (nhúng chunk vào HTML/JS) vẫn thuộc về các adapter framework.

Hướng dẫn CLI đầy đủ: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md).

### Run without installing

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Install as a dev dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
```

Các script `package.json` tùy chọn:

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

### Local report viewer (GUI)

```bash
# Optional package — not required for check/health/optimize/…
pnpm add -D @zealakit/css-doctor-gui @zealakit/css-doctor-cli

css-doctor check "src/**/*.css" --json --save
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop   # optional; requires desktop build
```

Chế độ Web (mặc định) phục vụ bảng điều khiển báo cáo React tại `127.0.0.1:4193` (có fallback port) và **không** cần Tauri hay Rust. Chế độ Desktop chỉ khởi chạy shell Tauri đã build khi truyền `--desktop` — xem [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) và [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

### Command cheat sheet

```bash
# Help and version
css-doctor --help
css-doctor --version
css-doctor check --help

# Local GUI (Web report viewer)
css-doctor gui
css-doctor gui --port 4200 --no-open
css-doctor gui --desktop   # requires prior desktop:build

# Single file or multiple paths
css-doctor check src/styles/app.css
css-doctor check src/a.css src/b.css

# Glob — always quote so the shell does not expand first
css-doctor check "src/**/*.css"

# Mix a file and a glob
css-doctor check styles/global.css "components/**/*.css"

# CI: machine-readable JSON (+ optional selector budget)
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500

# CSS Health Score
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression (commit the baseline on main)
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression --max-size-increase 10%

# Optimization intelligence (dry-run by default)
css-doctor optimize "src/**/*.css" --dry-run --explain
css-doctor split "src/**/*.css" --dry-run --page-usage '{"home":["btn"]}'
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule
```

| Cờ | Mục đích |
| --- | --- |
| `-j, --json` | Xuất tài liệu JSON ổn định (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Cảnh báo / áp lực kích thước khi file có hơn `<n>` selector |
| `--fail-under <n>` | (`check` / `health`) Thoát với mã `1` khi điểm tổng thể thấp hơn `<n>` |
| `--fail-on-regression` | (`diff`) Thoát với mã `1` khi trạng thái là `regressed` hoặc `mixed` |
| `--max-size-increase <n%>` | (`diff`) Thất bại khi tổng kích thước CSS tăng vượt ngưỡng giới hạn |
| `-v, --version` | In phiên bản CLI |
| `-h, --help` | In trợ giúp |

Những gì `check` báo cáo: `syntax`, `empty-rule`, `duplicate-selector`, vấn đề `threshold` tùy chọn, cùng điểm `health` tổng hợp. Mã thoát `0` khi mọi file khớp đều được phân tích (cho phép cảnh báo); `1` khi có lỗi thiết lập/đọc/phân tích hoặc không đạt cổng `--fail-under`.

`health` chấm điểm độ phức tạp selector, trùng lặp, hiệu quả kích thước, CSS chết và tính nhất quán của biến. Đây là tín hiệu chất lượng — không phải đảm bảo về runtime hay hiển thị trực quan.

### Baselines and regression

Lưu snapshot có phiên bản trong `.css-doctor/baseline.json` (không chứa mã nguồn CSS), sau đó so sánh các pull request bằng `css-doctor diff`:

1. Trên `main`: `css-doctor baseline create "src/**/*.css"` và commit file.
2. Trên PR: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. Sau các thay đổi CSS có chủ đích: tạo lại và commit baseline đã cập nhật.

Cấu hình dự án tùy chọn: `.css-doctor/config.json` (cờ CLI ghi đè config, config ghi đè mặc định). Các adapter framework tiếp tục dùng chung health engine; việc lưu trữ baseline vẫn là nhiệm vụ của CLI/CI.

### Optimization intelligence

`optimize` / `split` giải thích các quyết định pipeline (page coverage, size budget, cô lập biến, xóa dead-code, minify) dựa trên metadata đo được — không bao giờ bịa đặt coverage. Các chỉ số tách biệt byte **được loại bỏ** khỏi byte **được phân bổ lại** do chia tách. `fix` mặc định chỉ áp dụng các biến đổi AST **Safe** (`dead.empty-rule`, `duplicate.declaration`); các rule Review/Unsafe được liệt kê nhưng không bao giờ tự động áp dụng âm thầm. Dry-run không bao giờ ghi ra mã nguồn hay build artifact.

Ví dụ output terminal:

```text
css-doctor v1.2.2 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
```

## Framework integrations

| Framework / công cụ | Package | Cài đặt |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) | Cài đặt tự động qua dependency |

Mỗi package đều có tài liệu đầy đủ 9 ngôn ngữ tại `docs/packages/<pkg>/overview.<locale>.md` và thẻ npm ngắn gọn tại `packages/<pkg>/README.md`.

### Vite

```ts
// vite.config.ts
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
      minify: true,
      report: true,
    }),
  ],
});
```

### Next.js

```js
// next.config.mjs
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  {
    reactStrictMode: true,
  },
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
    minify: true,
    report: true,
  },
);
```

### Adapter capabilities

| Adapter | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | Có | Có | Có | Có |
| Next.js | Có | Có | Có | Có |
| Nuxt 4 | Có | Có | Có | Có |
| Rsbuild / Rspack | Có | Có | Có | Có |
| Remix 3 runtime | Không | Có | Có | Không |

Remix 3 không có đồ thị phụ thuộc page-to-CSS lúc build. Middleware của nó sử dụng `sizeBudget`, `isolateVariables`, `minify` và bộ nhớ đệm phản hồi thay cho page coverage lúc runtime.

### Selector analysis (GUI)

`css-doctor gui` chạy một lần kiểm tra, đính kèm mục `selectorAnalysis` có phiên bản (Core matching) và mở Selector Explorer. Đây là phân tích **tĩnh** — xem [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) để biết phạm vi danh mục, định nghĩa chỉ số và các giới hạn. JSON của `css-doctor check` thông thường không thay đổi trừ khi caller đính kèm mục này.

### Known limitations

- Các class helper (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — đặt `classHelpers` để thêm helper của bạn) được phân giải khi đối số là literal; biến định danh và tên nội suy được báo cáo là bằng chứng chưa xác định. Hãy cung cấp `pageUsage` / `forceCommon` cho các trường hợp đó.
- CSS Modules được tách theo mức sử dụng trong Vite, Next và Rsbuild khi bundler cung cấp bản đồ ánh xạ local -> emitted class (`cssModules: false` để tắt). Các asset có scoped class không thể ánh xạ toàn bộ (ví dụ Rspack native CSS Modules) vẫn bị bỏ qua.
- Path alias của Next lấy từ `paths` trong `tsconfig`/`jsconfig` và `exports` của workspace; các alias tùy chỉnh khác cần khai báo `pageUsage` tường minh.
- `pageCoverage.removeUnusedMinConfidence: "high"` chỉ xóa các selector mà runtime coverage (`runtimeUnused`) xác nhận không được dùng; giá trị mặc định `"medium"` giữ nguyên cơ chế xóa chỉ dựa trên phân tích tĩnh hiện tại.
- `pageCoverage.matching: "precise"` xóa các selector ghép (`.btn.primary`) trên những trang thiếu bất kỳ class bắt buộc nào. Mặc định là `"conservative"`.
- Việc viết lại CSS asset có content-hash có thể làm hash tên file gốc bị cũ sau khi cập nhật CSS tại chỗ (các adapter emit thêm các file chunk có hash cho output đã tách).
- `minify: false` tắt LightningCSS minify bên trong css-doctor; trình minify CSS của bundler chủ (Vite/Next/Rsbuild) vẫn có thể minify trừ khi cũng được tắt.
- Các native binding dựng sẵn được kiểm chứng cho năm target bộ ba đã phát hành liệt kê ở trên; CI hiện build và kiểm thử trên target của Ubuntu runner.

Chuẩn bị phát hành: xem [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| Tùy chọn | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | Bật phân loại coverage theo route. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | Tỷ lệ trang tối thiểu (`0.0`–`1.0`) cho common CSS. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Các selector hoặc class buộc phải nằm trong common chunk. |
| `sizeBudget.enabled` | `boolean` | `true` | Bật phân tách theo ngân sách byte. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | Số byte tối đa trên mỗi chunk được emit. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | Trích xuất các biến `:root` và Tailwind `@theme` trước. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` xóa các selector ghép thiếu class bắt buộc. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Độ tin cậy tối thiểu để xóa dead code (`"high"` cần `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | Tên các hàm được phân giải như class helper. |
| `cssModules` | `boolean` | `true` | Phân tách CSS Modules theo mức sử dụng (Vite, Next, Rsbuild). |
| `minify` | `boolean` | giá trị production/build | Minify CSS được emit bằng LightningCSS. |
| `report` | `boolean` | `true` | In chẩn đoán coverage và phân tách. |
| `exclude` | `(string \| RegExp)[]` | Quy tắc an toàn CSS Modules | Bỏ qua các asset khớp mẫu. |

Xem tài liệu tổng quan của từng adapter để biết bộ tùy chọn đầy đủ.

## License

MIT. Xem [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
