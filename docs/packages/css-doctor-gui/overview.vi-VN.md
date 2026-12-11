# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

Trình xem **báo cáo mức độ sử dụng class CSS** cục bộ cho CSS Doctor.

Giao diện trang đơn tập trung vào tần suất sử dụng class và số lần xuất hiện theo từng tệp từ JSON của lệnh `check` trên CLI. Cài đặt tùy chọn cùng `@zealakit/css-doctor-cli`, sau đó mở bằng `css-doctor gui`. Xem [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md).

> **Note**
> **Không** có gói npm nào tên là `css-doctor`. Tên lệnh thực thi là `css-doctor` thuộc gói `@zealakit/css-doctor-cli`.

## Install

```bash
pnpm add -D @zealakit/css-doctor-gui
# with the CLI executable:
pnpm add -D @zealakit/css-doctor-cli @zealakit/css-doctor-gui
```

## Usage

```bash
css-doctor gui
css-doctor gui "src/**/*.css"
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --desktop
```

`css-doctor gui` luôn chạy lệnh CLI `check` một lần (trừ khi bạn truyền `--report` để nạp sẵn tệp JSON mà không phân tích), sau đó mở trình xem với báo cáo của lần chạy đó.

### CSS pattern resolution

Áp dụng cùng quy tắc nhận diện theo dự án như các lệnh CLI khác đọc cấu hình, rồi tìm tệp qua helper `resolveCssFiles`:

1. Các pattern truyền cho `css-doctor gui …`
2. Hoặc `patterns` trong `.css-doctor/config.json`
3. Hoặc `config.patterns` lưu trong baseline của dự án (nếu có)
4. Hoặc mẫu ứng viên đầu tiên khớp tệp: `src/**/*.css`, `styles/**/*.css`, `*.css`, rồi `**/*.css` (bỏ qua giống `check`: `node_modules`, `.git`)

Nếu vẫn không khớp tệp nào, bước kiểm tra khởi động sẽ thất bại với thông báo lỗi rõ ràng. Bảng điều khiển sẽ hiển thị lỗi đó — không âm thầm hiển thị báo cáo cũ làm kết quả hiện tại.

Bạn cũng có thể chạy trực tiếp binary của gói (chỉ trình xem; không tự động kiểm tra):

```bash
pnpm exec css-doctor-gui --help
```

## Architecture

```text
css-doctor gui (CLI)
  → runCheck once
  → write .css-doctor/reports/check-gui-startup.json (+ check-latest on success; gitignored)
  → startGuiServer({ reportPath })
       → React SPA reads GET /api/report
```

- Frontend không bao giờ import các API của Node, NAPI hoặc Tauri.
- GUI không tạo mới hay tải lên báo cáo.
- Chế độ Web **không** yêu cầu Tauri.
- Chế độ Desktop dùng lại cùng server Node production + SPA; quá trình phân tích vẫn chỉ chạy một lần trong CLI trước khi mở.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Khởi chạy Web runtime; trả về `{ url, host, port, close }` |
| `launchDesktopApp()` | Khởi chạy ứng dụng/binary Desktop khi đã build |
| `resolveDesktopApp()` | Xác định đường dẫn Desktop mà không khởi chạy |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- Lắng nghe trên `127.0.0.1` (cổng mặc định `4193`, dự phòng `4194–4293` trừ khi bật strict hoặc chỉ định cổng riêng).
- Phục vụ `dist/` production và JSON API từ `dist-server/`.
- Tắt an toàn khi nhấn Ctrl+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` khởi chạy ứng dụng/binary đã build; **không** tự chuyển sang Web.
- Quá trình phân tích vẫn chạy một lần trong CLI trước khi mở (không kiểm tra lại lần hai).

## Security model

- Yêu cầu loopback host.
- Không bật CORS (không bao giờ đặt `Access-Control-Allow-Origin`).
- Không mở API ghi/sửa để quản lý báo cáo.
- Chặn path traversal đối với tệp tĩnh.
- Log không bao giờ chứa nội dung báo cáo; đường dẫn được ẩn bớt chỉ giữ basename.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Ánh xạ ký hiệu từ `classes` / `ids` / `tags` / `attributes` của Core |
| Created In | Đường dẫn tệp định nghĩa từ `analyzeCss` (không bao giờ suy đoán từ nơi dùng) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` từ quá trình quét markup của `css-doctor gui` |

Các kết quả khớp class / id / tag / attribute dạng chuỗi tĩnh được xác nhận chắc chắn. Trạng thái giả (`:hover`, `:focus`), `cn`/`clsx` và CSS Modules cục bộ không được tính là đã dùng.

Nút làm mới trên giao diện chỉ tải lại báo cáo của phiên hiện tại, không phân tích lại CSS.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | Truyền glob hoặc đặt `patterns` trong `.css-doctor/config.json` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Build lại/cài đặt lại để thư mục `dist/` đóng gói tồn tại |
| Port in use | Bỏ `--port` để dùng cổng dự phòng, hoặc dùng `--strict-port` + giải phóng cổng |
| `--desktop` fails | Build ứng dụng desktop, hoặc bỏ `--desktop` để chạy chế độ Web |

## Compatibility

- Chỉ hỗ trợ CLI report JSON `schemaVersion: 1` (phiên bản không hỗ trợ sẽ từ chối an toàn).
- Nên dùng cùng phiên bản minor với `@zealakit/css-doctor-cli` khi có thể.
