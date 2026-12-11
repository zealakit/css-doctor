# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

Hợp đồng dùng chung giữa các lần chạy phân tích CLI và trình xem GUI. Ưu tiên tái sử dụng các envelope JSON CLI hiện có thay vì tạo một schema thứ hai.

## 1. Architecture (audited + implemented)

### Pipeline

```
Adapters (Vite/Next/…)  →  pageUsage / CSS assets  →  Core via binding
CLI `check` / other     →  Core via binding         →  JSON/terminal stdout
                                                  →  optional --save / --out
CLI `gui`               →  runCheck once            →  check-gui-startup.json
                        →  startGuiServer(reportPath)
GUI                     →  GET /api/report (session) →  normalize → GuiReport
```

| Layer | Role |
| --- | --- |
| Adapters | Tối ưu hóa/tách tệp lúc build; **không** ghi tệp báo cáo GUI/CLI |
| Core | Engine duy nhất cho phân tích CSS / sức khỏe / tối ưu hóa / hồi quy |
| Binding | Lớp NAPI phơi bày kết quả từ Core |
| CLI | Điều phối các lần chạy (bao gồm tự động kiểm tra `gui`); tùy chọn lưu nguyên tử |
| GUI | Trình xem chỉ đọc cho báo cáo được CLI nạp sẵn; không phân tích lại |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | Có | Commit cho các cổng hồi quy |
| CLI config | `.css-doctor/config.json` | người dùng / công cụ | N/A | Tùy chọn commit |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` khi thành công | Có | Bị bỏ qua (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (mỗi lần chạy) | Có | Bị bỏ qua |
| Explicit run envelope | đường dẫn từ `--out` / optimize `--report` | CLI | Có | Tùy thuộc vào đường dẫn |
| GuiReport session | phiên HTTP trong bộ nhớ | Nạp sẵn từ máy chủ GUI | N/A | N/A |

**Không** đưa toàn bộ thư mục `.css-doctor/` vào `.gitignore`: baseline và cấu hình là dữ liệu đầu vào có chủ đích của dự án. Chỉ thư mục `reports/` được sinh ra (và các tệp tạm/sao lưu đi kèm) mới thuộc về `.gitignore`.

## 2. Shared contract (reuse)

**Nguồn chuẩn cho GUI:** Các envelope JSON của CLI với:

- `schemaVersion` (số; hiện tại là `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- Các payload dẫn xuất từ Core đã có sẵn trên các envelope đó

**Phép chiếu trình bày:** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) thông qua `normalizeUnknownReport` trong `packages/css-doctor-gui/shared/`. Đây là một phép chiếu, không phải schema phân tích thứ hai.

Cấu trúc các lệnh khác nhau (không phải một siêu báo cáo):

- `check` — các tệp + kết quả `analyzeCss` + tùy chọn `health` tổng hợp
- `health` — envelope sức khỏe (+ tùy chọn fail-under)
- `optimize` / `split` — báo cáo tối ưu hóa theo từng tệp + các chunk
- `diff` — payload hồi quy so với baseline
- `baseline` / `fix` — hiện chưa được GUI normalize nạp

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| Phần không có trong lệnh này | Trường `GuiReport` là `null` |
| Có mặt nhưng danh sách rỗng | `[]` / đối tượng rỗng từ Core/CLI |
| Schema CLI không được hỗ trợ | lỗi nạp `incompatible_schema` / `unsupported_format` |
| Tệp chưa hoàn chỉnh / không đọc được | lỗi nạp; giữ nguyên phiên trước đó |

### Compatibility policy

- GUI chỉ chấp nhận CLI `schemaVersion === 1`.
- Các phiên bản tương lai không xác định sẽ thất bại đóng (không tự động di chuyển âm thầm).
- Các envelope cũ hơn thiếu các phần tùy chọn vẫn xem được với các phần đó là `null`.
- CLI `schemaVersion` và GUI presentation `schemaVersion` là các không gian tên riêng biệt (cả hai hiện tại đều là `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. Tuần tự hóa JSON envelope.
2. Ghi tệp tạm trên cùng hệ thống tệp.
3. Đổi tên vào đúng vị trí.
4. `--out` ghi cả envelope thành công **hoặc** thất bại.
5. `--save` chỉ làm mới `<command>-latest.json` **khi** `success === true` (các lần chạy thất bại không ghi đè bản tốt nhất gần đây).

Hành vi stdout không thay đổi trừ khi `--json` được bật. Việc lưu trữ là tùy chọn (opt-in).

## 4. GUI startup & read

- `css-doctor gui` phân giải các mẫu CSS giống như các lệnh CLI nhận biết dự án khác (tham số CLI → `patterns` trong `.css-doctor/config.json` → `config.patterns` trong baseline), sau đó thăm dò các ứng viên được tài liệu hóa qua `resolveCssFiles` chỉ khi chúng khớp với các stylesheet thực tế.
- CLI chạy `runCheck` một lần, ghi `check-gui-startup.json`, chỉ cập nhật `check-latest.json` khi thành công, rồi khởi động GUI với đường dẫn đó.
- GUI chỉ mở `GET /api/report` cho phiên được nạp sẵn.
- Các route nạp/tải lên/tạo/khám phá thủ công không thuộc API của trình xem.
- Làm mới trình duyệt sẽ tải lại phiên; không chạy lại `check`.

## 5. CLI ↔ GUI package integration (Phase 8)

- Tệp thực thi: `css-doctor` từ `@zealakit/css-doctor-cli`.
- Gói tùy chọn: `@zealakit/css-doctor-gui` (peerDependency của CLI, tùy chọn).
- `css-doctor gui` phân giải `@zealakit/css-doctor-gui/server` từ `node_modules` của **dự án** (sau đó các thư mục cha / vị trí CLI). Không mã hóa cứng đường dẫn monorepo.
- Thiếu gói → gợi ý cài đặt (`pnpm add -D @zealakit/css-doctor-gui`, điều chỉnh theo trình quản lý gói).
- GUI chỉ được nạp khi lệnh `gui` chạy.

## 6. Selector analysis contract (Phase 4)

Lồng bên dưới các envelope `check` với tên `selectorAnalysis` (độc lập với CLI `schemaVersion`):

| Field | Notes |
| --- | --- |
| `schemaVersion` | Hiện tại là `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Số liệu tổng hợp từ các hàng khớp của Core (xem bên dưới) |
| `selectors[]` | Bản ghi định nghĩa + sử dụng cho từng selector (độc lập) |
| `symbols` | Các túi class/id/tag/attribute tùy chọn cho các cột GUI |
| `scannedFiles` / `elementsScanned` / `notes` | Ngữ cảnh quét |

### Metric counting rules

- **totalSelectors** — các chuỗi selector phân biệt.
- **totalDefinitions** — tổng số lần xuất hiện của định nghĩa (không phải số lần sử dụng).
- **confirmedUsages** / **confirmedMatchedElements** — chỉ khi `confidence === "confirmed"`; partial/unresolved/unused đóng góp 0.
- **distinctUsageFiles** — các đường dẫn duy nhất từ `usageByFile`; `null` khi không có đường dẫn theo từng tệp.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — số lượng selector theo `status`.
- Định nghĩa không bao giờ được tính là sử dụng. Các khớp một phần không bao giờ là sử dụng được xác nhận. Một lần xuất hiện trong mã nguồn không bị đếm trùng qua các trình trích xuất chồng chéo.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| Có `selectorAnalysis` v1 | Chuẩn hóa vào `GuiCssAnalysis.selectorAnalysis` |
| Chỉ có `classUsage.byClass` | `completeness: "legacy-class-only"`; `selectors[]` rỗng |
| Thiếu cả hai | `selectorAnalysis: null` |
| `selectorAnalysis.schemaVersion` trong tương lai | Thất bại đóng: `completeness: "absent"`, ghi chú hướng dẫn, không tự tạo hàng |

Các hàm trợ giúp TypeScript chuẩn nằm trong `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core vẫn là nguồn chân lý duy nhất cho việc khớp; CLI/GUI không được khớp lại.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt vẫn truyền **class token** `pageUsage` vào `optimizeCss` / `splitCssByPages` để tách tệp theo độ phủ trang. Luồng đó cố ý dựa trên class và **không** ghi báo cáo selector của CLI/GUI. Không có logic khớp selector cục bộ nào ở adapter được thêm trong Phase 4.

## 7. GUI Selector Explorer (Phase 5)

Bảng điều khiển GUI chiếu `selectorAnalysis` thành Selector Explorer:

- Các số liệu tổng quan lấy từ `metrics` chuẩn (không tính toán lại bằng React).
- Một bảng hợp nhất: Selector, Type, Status, Usages, Files, Created In, Used In.
- Chi tiết hàng có thể mở rộng cho các ghi chú partial/unresolved và các giới hạn.
- Tìm kiếm phía client / bộ lọc category / status và các cột có thể sắp xếp.
- Các báo cáo chỉ có `classUsage` cũ vẫn xem được với `completeness: "legacy-class-only"` và biểu ngữ thông báo phạm vi giới hạn rõ ràng.
- Làm mới chỉ tải lại báo cáo phiên; không chạy lại phân tích.

## 8. Validation notes (Phase 6)

- `selectorAnalysis.metrics` tổng hợp phải khớp với các hàng theo từng selector (các lần sử dụng được xác nhận chỉ tính khi `confidence === "confirmed"`).
- Core phát ra các đường dẫn `usageByFile` cho các khớp được xác nhận; `distinctUsageFiles` tổng hợp được suy ra từ các đường dẫn đó (chỉ `null` khi không có đường dẫn).
- Các adapter không bắt buộc phải phát ra `selectorAnalysis`; quá trình khởi động GUI có thực hiện việc này.

Ma trận độ phủ: [`selector-analysis.vi-VN.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- Các trang GUI mới / trình soạn thảo / thực thi tự động sửa lỗi
- Các tùy chọn GUI của adapter (`gui.enabled`, hooks, …)
- Thay thế CLI JSON bằng một siêu schema mới
- Yêu cầu Tauri cho Web
- Cơ sở dữ liệu hoặc dịch vụ báo cáo chạy nền
- Biến GUI thành dependency bắt buộc của CLI
- Chuyển đổi cơ chế tách theo độ phủ trang khỏi class token trong giai đoạn này
