# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Công cụ chẩn đoán dòng lệnh cho tệp CSS sử dụng engine `css-doctor` native.

> **Note**
> `@zealakit/css-doctor-cli` cung cấp lệnh thực thi `css-doctor` cho chẩn đoán trên terminal, Health Score, cổng kiểm tra baseline/regression và xem trước tối ưu hóa. Việc tách chunk CSS lúc build cho bản production do các framework adapter đảm nhận (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` đọc một hoặc nhiều tệp CSS, phân tích cú pháp bằng engine LightningCSS native và in báo cáo ra terminal (hoặc JSON cho CI).

Đây là công cụ **chẩn đoán**. Công cụ **không** ghi đè tệp nguồn, nén CSS hay tách stylesheet theo trang. Hãy dùng các adapter Vite / Next / Nuxt / Rsbuild / Remix để tối ưu hóa lúc build.

CLI báo cáo các loại vấn đề sau:

| Kind | Meaning |
| --- | --- |
| `syntax` | Cảnh báo parser / cú pháp từ LightningCSS |
| `empty-rule` | Rule không có declaration và không có rule lồng nhau (ứng viên dead code) |
| `duplicate-selector` | Cùng một selector xuất hiện ở nhiều hơn một rule |
| `threshold` | Số lượng selector trong tệp vượt quá `--threshold` |

## Requirements

- Node.js **≥ 18**
- Binary native `@zealakit/css-doctor-binding` được hỗ trợ (tự động tải cùng gói trên các target macOS / Linux / Windows x64)

## Installation

### One-off run (no install)

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Project dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
yarn add -D @zealakit/css-doctor-cli
```

Sau khi cài đặt, lệnh `css-doctor` khả dụng qua:

```bash
pnpm exec css-doctor --help
# npm
npx css-doctor --help
```

### package.json script

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

```bash
pnpm css:check
```

## Quick start

```bash
# Help / version
css-doctor --help
css-doctor --version
css-doctor check --help
css-doctor health --help

# Single file
css-doctor check src/styles/app.css

# Multiple files
css-doctor check src/a.css src/b.css

# Glob — quote the pattern so the shell does not expand it first
css-doctor check "src/**/*.css"

# Mix paths and globs
css-doctor check styles/global.css "components/**/*.css"

# CSS Health Score (polished report)
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression

# Optimization intelligence
css-doctor optimize "src/**/*.css" --dry-run --explain --json
css-doctor split "src/**/*.css" --dry-run
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule

# Local report viewer (optional package)
pnpm add -D @zealakit/css-doctor-gui
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --desktop
```

## Command: `gui`

Mở trình xem báo cáo **css-doctor-gui** tùy chọn. CLI không phân tích CSS cho lệnh này; nó nạp báo cáo đã tạo sẵn (hoặc cho phép bạn mở một báo cáo trong giao diện).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` là peer dependency **tùy chọn** của `@zealakit/css-doctor-cli`. Các lệnh hiện có (`check`, `health`, …) vẫn hoạt động bình thường mà không cần gói này.

### Usage

```bash
css-doctor gui
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop
```

| Option | Behavior |
| --- | --- |
| `-p, --port <number>` | Yêu cầu cổng lắng nghe (mặc định `4193` có cổng dự phòng) |
| `--host <host>` | Địa chỉ host ràng buộc (mặc định `127.0.0.1`) |
| `--no-open` | Không tự động mở trình duyệt |
| `--strict-port` | Báo lỗi nếu cổng yêu cầu đang bận |
| `-r, --report <path>` | Nạp sẵn báo cáo JSON của CLI (chế độ Web) |
| `--desktop` | Khởi chạy ứng dụng Desktop tùy chọn (không fallback sang Web) |

**Web** là runtime mặc định và không cần Tauri hay Rust. **Desktop** yêu cầu bản build desktop trước đó (hoặc biến `CSS_DOCTOR_GUI_DESKTOP`).

Lưu kết quả phân tích cho trình xem bằng cờ CLI `--save` / `--out` (xem [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | Một hoặc nhiều đường dẫn tệp CSS hoặc glob pattern. **Bắt buộc.** |
| `-j, --json` | In tài liệu JSON `CheckReport` có cấu trúc ra stdout |
| `--threshold <n>` | Cảnh báo khi một tệp có nhiều hơn `<n>` selector (`n` là số nguyên ≥ 0) |
| `--fail-under <n>` | Thoát với mã `1` khi tổng Health Score dưới `<n>` (0–100) |
| `-v, --version` | In phiên bản CLI (cờ toàn cục) |
| `-h, --help` | In hướng dẫn |

### Glob tips

- Đặt glob trong dấu ngoặc kép: `"src/**/*.css"`. Ký tự `*` không có ngoặc kép có thể bị shell mở rộng trước khi `css-doctor` nhận được pattern.
- `node_modules` và `.git` được tự động bỏ qua.
- Đường dẫn trực tiếp có chứa ký tự glob (ví dụ `src/[slug].css`) vẫn hoạt động khi truyền vào như một đường dẫn tệp đang tồn tại.

### Class helpers and unknown evidence

Quá trình quét mã nguồn nhận diện các lời gọi tới `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` và `tv`. Thiết lập `classHelpers` trong `.css-doctor/config.json` để dùng tên hàm riêng của bạn:

```json
{ "classHelpers": ["cn", "tw"] }
```

Chuỗi literal, phần tĩnh của template literal và mảng được tính là sử dụng chắc chắn. Key của object (`{ "is-active": on }`) được tính là có khả năng sử dụng. Biến định danh, lời gọi hàm và tên nội suy không thể phân giải sẽ được báo cáo theo từng tệp dưới dạng *unknown evidence* (`classUsage.unknownEvidenceByFile`). Truy cập CSS Modules động (`styles[x]`) cũng được báo cáo tương tự.

### Runtime coverage (`coverage import`)

Nhập dữ liệu CSS coverage từ trình duyệt làm bằng chứng runtime:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

Định dạng đầu vào được hỗ trợ: tệp xuất từ Chrome DevTools Coverage, đầu ra `page.coverage.stopCSSCoverage()` của Puppeteer/Playwright (bắt buộc có `text` của stylesheet), tệp do helper Playwright của chính công cụ tạo ra, và CDP rule usage kèm `styleSheets`. `routes.json` ánh xạ URL pattern tới route của ứng dụng (`*`, `:id` và `[id]` khớp một đoạn, `**` khớp phần còn lại): `{ "/blog/*": "/blog/[id]" }`.

Kết quả được gộp vào `.css-doctor/coverage.json` theo route + build id. Một selector được coi là *used* nếu có ít nhất một lần chạy đã nhập sử dụng nó, và *never used* chỉ khi mọi lần chạy đều bỏ qua nó. Các mục từ build id khác hoặc có stylesheet đã thay đổi sẽ được báo cảnh báo lỗi thời và không bao giờ được áp dụng âm thầm. Các range được ánh xạ tới rule bằng cách tìm rule trong văn bản CSS đã build (không cần source map).

Bật tính năng này trong `.css-doctor/config.json` (`"coverage": true`, hoặc đường dẫn tùy chỉnh). `css-doctor gui` sau đó sẽ kết hợp bằng chứng runtime với đối chiếu tĩnh theo quy tắc phán quyết của Core: một lần khớp runtime giúp selector trở thành `used` (độ tin cậy cao), một selector không khớp route nào đã phủ trở thành `unused` (độ tin cậy cao thay vì trung bình), và mỗi hàng selector liệt kê `sources` (`static`, `runtime`). `check`, `health` và `optimize` hiện chưa dùng dữ liệu coverage.

Ghi nhận coverage từ bài kiểm thử Playwright:

```ts
import { collectCssCoverage } from "@zealakit/css-doctor-cli/playwright";

await collectCssCoverage(page, async () => {
  await page.goto("http://localhost:3000/blog/42");
});
```

### Example terminal output

```text
css-doctor v1.0.0 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
    …

 WARNING  src/legacy.css · 48.1 KB
  selectors 612 · rules 540 · declarations 1 204
  Diagnostics
    • empty-rule — Rule ".unused" has no declarations…
    • duplicate-selector — Selector ".btn" is defined in multiple rules…
────────────────────────────────────────────────────────────────
 files 2 · analyzed 2 · issues 2 · …
```

Nhãn trạng thái:

| Status | When |
| --- | --- |
| `SUCCESS` | Tệp đã được phân tích; không có vấn đề |
| `WARNING` | Tệp đã được phân tích; có lỗi cú pháp / empty-rule / duplicate / vượt threshold |
| `ERROR` | Không thể đọc hoặc phân tích tệp, hoặc khởi tạo thất bại |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` in ra tài liệu `CheckReport` ổn định (`schemaVersion: 1`) gồm:

- `success` — chỉ `true` khi khởi tạo thành công và mọi tệp khớp đều được phân tích
- `errors` — thông báo lỗi khởi tạo nghiêm trọng (không có pattern, không khớp tệp nào, lỗi nạp binding, …)
- `files[]` — đường dẫn, kích thước, thời gian xử lý, `issues` và `result` native khi `ok` cho từng tệp
- `summary` — bộ đếm tổng hợp (số tệp, selector, cảnh báo, thời gian, …)

Chuyển hướng hoặc lưu báo cáo:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | Khởi tạo OK và mọi tệp khớp đều được đọc + phân tích (vẫn cho phép cảnh báo) |
| `1` | Lỗi khởi tạo nghiêm trọng, không khớp tệp nào, không nạp được native binding, có tệp đọc/phân tích thất bại, hoặc không đạt `--fail-under` |

Cảnh báo và gợi ý **không** làm tiến trình thất bại trừ khi bạn đặt thêm `--fail-under`. Hãy dùng `--json` và kiểm tra `summary.issues` / `files[].issues` nếu muốn đặt cổng CI theo cảnh báo.

`check --json` cũng bao gồm trường `health` tổng hợp (CSS Health Score).

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

Đánh giá **CSS Health Score** mang tính tất định (0–100) trên năm khía cạnh:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Specificity cao, combinator/lồng nhau sâu, chuỗi selector dài |
| Duplicate Rules | 20% | Selector lặp lại / declaration trùng lặp trong cùng rule |
| CSS Size Efficiency | 20% | Stylesheet lớn, rule nặng, áp lực số lượng selector |
| Dead CSS | 25% | Rule rỗng, đoạn cú pháp lỗi có thể phục hồi |
| Variable Consistency | 15% | Trùng lặp/thiếu dùng `var()`, trộn quy ước đặt tên (heuristic) |

Xếp loại: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | JSON sức khỏe CSS ổn định (`schemaVersion: 1`) |
| `--threshold <n>` | Ánh xạ tới áp lực kích thước `manySelectors` của engine native |
| `--fail-under <n>` | Thoát với mã `1` khi điểm tổng thể `< n` (cổng CI) |

Điểm số **không** đảm bảo tính đúng đắn về mặt hiển thị. Các phát hiện biến không dùng và `var()` xuyên tệp được đánh dấu `heuristic` khi bằng chứng tĩnh chưa đầy đủ. Phát hiện dead CSS theo mức độ sử dụng trang vẫn cần các adapter / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

Khởi tạo và commit `.css-doctor/baseline.json` trên nhánh mặc định trước khi bật cổng kiểm tra hồi quy. Nên giữ `.css-doctor/config.json` có thể commit khi dùng chung; **không** commit `.css-doctor/reports/` (được tạo bởi `--save` / `css-doctor gui` — đã có sẵn trong `.gitignore` của repo).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

Tạo tệp baseline JSON có phiên bản (mặc định `.css-doctor/baseline.json`) gồm:

- phiên bản schema / công cụ và dấu thời gian tạo;
- Health Score tổng thể và từng khía cạnh;
- bộ đếm tổng hợp về kích thước / rule / declaration;
- dấu vân tay nội dung theo từng tệp (không lưu mã nguồn CSS);
- dấu vân tay chẩn đoán bỏ qua sự dịch chuyển số dòng.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | Phân tích CSS và ghi baseline (`-o/--output` cho đường dẫn tùy chỉnh) |
| `show` | In siêu dữ liệu và điểm số của baseline |
| `validate` | Kiểm tra tương thích schema (lỗi cứng so với cảnh báo mềm về phiên bản công cụ) |
| `remove` | Xóa tệp baseline |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

So sánh kết quả phân tích hiện tại với baseline đã lưu và phân loại trạng thái thành `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | Đường dẫn baseline (mặc định `.css-doctor/baseline.json`) |
| `--fail-on-regression` | Thoát `1` khi trạng thái là `regressed` hoặc `mixed` |
| `--fail-on-new-errors` | Thoát `1` khi xuất hiện chẩn đoán mức error mới |
| `--fail-on-new-diagnostics` | Thoát `1` khi xuất hiện bất kỳ chẩn đoán mới nào |
| `--max-size-increase <n%>` | Thất bại khi tổng byte CSS tăng vượt quá phần trăm |
| `--max-new-errors <n>` | Thất bại khi số error mới vượt quá `<n>` |
| `--max-new-warnings <n>` | Thất bại khi số warning mới vượt quá `<n>` |
| `--min-score <n>` | Thất bại khi điểm tổng thể hiện tại thấp hơn `<n>` |
| `--score-tolerance <n>` | Bỏ qua chênh lệch điểm nằm trong ngưỡng dung sai tuyệt đối |
| `-v, --verbose` | Danh sách tệp / chẩn đoán chi tiết hơn |
| `-j, --json` | JSON hồi quy ổn định (`schemaVersion: 1`) |

Việc đối chiếu chẩn đoán dùng dấu vân tay `code|path|selector|severity` để việc thêm dòng ở đầu tệp không làm mọi phát hiện phía sau bị đánh dấu là mới.

### Project config

Tệp `.css-doctor/config.json` tùy chọn:

```json
{
  "baseline": ".css-doctor/baseline.json",
  "patterns": ["src/**/*.css"],
  "regression": {
    "enabled": true,
    "scoreTolerance": 1,
    "sizeIncreasePercent": 10,
    "maxNewErrors": 0,
    "maxNewWarnings": 5
  },
  "qualityGates": {
    "minScore": 85,
    "maxSizeIncreasePercent": 10,
    "failOnRegression": true
  }
}
```

**Thứ tự ưu tiên:** Cờ CLI > tệp cấu hình > giá trị mặc định tích hợp.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | Lệnh thành công và các cổng chất lượng đã cấu hình đều đạt |
| `1` | Thiếu/sai baseline, phân tích thất bại hoặc một cổng chất lượng không đạt |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

Chạy pipeline hai tầng native (page coverage → size budget) và in **báo cáo tối ưu hóa** kèm các quyết định có cấu trúc.

| Option | Description |
| --- | --- |
| `--dry-run` | Chỉ xem trước (mặc định trừ khi có `--write`) |
| `--write --out-dir <dir>` | Xuất các tệp CSS chunk vào thư mục `<dir>` |
| `--explain` / `-v` | Hiển thị thêm chi tiết quyết định |
| `--diff` | Bản diff hợp nhất ngắn gọn giữa nguồn và CSS xuất ra |
| `--page-usage <json>` | Ánh xạ Route → class cho coverage / DCE |
| `--min-page-ratio <n>` | Ngưỡng dùng chung (0–1) |
| `--max-chunk-size <bytes>` | Ngân sách kích thước |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | Tắt các giai đoạn tương ứng |
| `-j, --json` / `--report <path>` | JSON ổn định (`schemaVersion: 1`) |

**Chỉ số:** `bytesEliminated` được đo so với payload tham chiếu (tương đương bản gộp chung / đã minify). `redistributedBytes` tính phần trùng lặp khi tách chunk — tổng kích thước các chunk so với đầu vào **không** được tính là phần tiết kiệm.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | Hiển thị danh mục sửa lỗi kèm mức độ an toàn |
| `--dry-run` | Xem trước (mặc định trừ khi có `--write`) |
| `--write` | Áp dụng nguyên tử các bản sửa Safe vào tệp nguồn |
| `--rule <id>` | Giới hạn theo các rule id được chọn (lặp lại được) |
| `--backup` | Ghi tệp `.bak` trước khi chỉnh sửa |
| `--diff` | Xem trước diff hợp nhất |
| `-j, --json` | JSON ổn định |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | Áp dụng khi có `--write` | `dead.empty-rule`, `duplicate.declaration` |
| Review | Không bao giờ tự áp dụng âm thầm | `duplicate.selector` |
| Unsafe | Không bao giờ tự áp dụng | `variable.unused-definition` |

Các biến đổi Safe sử dụng viết lại AST của LightningCSS và bảo toàn cascade trong các điều kiện đã tài liệu hóa.

## Safety and limitations

- Tên binary: `css-doctor` (trường `bin` của gói).
- CLI **phân tích** và **chấm điểm** CSS. Việc tách theo page-coverage, giới hạn kích thước và cô lập biến cho bundle production thuộc về các framework adapter.
- CSS Modules / sử dụng class động nằm ngoài phạm vi kiểm tra tĩnh; chúng được xử lý bởi các build plugin.
- Native binding phải phân giải được cho nền tảng của bạn; không cần toolchain Rust khi đã có binary dựng sẵn.

## Full documentation

Xem [tài liệu dự án](https://github.com/zealakit/css-doctor/blob/main/README.md) và [tổng quan đầy đủ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md).
