# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Tài liệu tham chiếu chuẩn cho phân tích selector **tĩnh** của CSS Doctor (Phases 1–5). Đây **không** phải là đối khớp thời gian chạy trong trình duyệt. Các pseudo-state như `:hover` có thể gắn về mặt cấu trúc vào một phần tử và vẫn được báo cáo là **partial**, không bao giờ là **confirmed**.

Nguồn chân lý: Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). Lớp NAPI binding phơi bày kết quả một cách trung thực. `css-doctor-shared` / CLI / GUI lắp ráp và hiển thị hợp đồng `selectorAnalysis` của Phase 4; chúng **không** đối khớp lại selector.

Chi tiết đầy đủ về envelope báo cáo: [`report-contract.vi-VN.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md).

## Pipeline

```text
CSS files  +  HTML/JSX/TSX/Vue/Svelte/Astro sources
        ↓
Rust Core (parse, extract, match, metrics)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`)
        ↓
CLI `css-doctor gui` (scan sources → Core match → JSON)
        ↓
GUI Selector Explorer (presentation only)
```

Các adapter của framework (Vite/Next/…) vẫn dùng **class-token `pageUsage`** để tách theo độ phủ trang. Chúng không tạo báo cáo selector cho GUI.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Các chuỗi selector duy nhất |
| Total definitions | Tổng số lần xuất hiện định nghĩa (không phải lần sử dụng) |
| Confirmed usages | Tổng `usageOccurrences` khi `confidence === "confirmed"` |
| Confirmed matched elements | Tổng `matchedElements` cho các hàng đã xác nhận |
| Distinct usage files | Các đường dẫn duy nhất từ lượt khớp `usageByFile` đã xác nhận; `null` chỉ khi thiếu đường dẫn |
| Partial matches | Số selector có `status === "partial"` |
| Unresolved | Số selector có `status === "unknown"` |
| Unused | Số selector có `status === "unused"` |

Quy tắc:

- Định nghĩa không bao giờ được tính là sử dụng.
- Khớp một phần không bao giờ là sử dụng được xác nhận.
- Việc khớp combinator không vượt qua ranh giới giữa các tệp mã nguồn.
- Các component dạng PascalCase không phải là thẻ HTML gốc.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Có | Có | used / unused | Không | Có |
| ID | `#app` | Có | Có | used / unused | Không | Có |
| Element | `button`, `h1` | Có | Có (thẻ gốc) | used / unused / partial | Không | Có |
| Attribute | `[disabled]` | Có | Có | used / unused | Không | Có |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Có | Có (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | Không | Có |
| Compound | `.card.active` | Có | Có (tất cả phần) | used / **partial** nếu chưa đủ | Không | Có |
| Descendant | `.card p` | Có | Có (cùng tệp) | used / unused | Không | Có |
| Child | `.menu > li` | Có | Có (cùng tệp) | used / unused | Không | Có |
| Adjacent sibling | `.item + .item` | Có | Có (cùng tệp) | used / unused | Không | Có |
| General sibling | `.item ~ .item` | Có | Có (cùng tệp) | used / unused | Không | Có |
| Pseudo-class | `:hover`, `:focus` | Có | Chỉ về cấu trúc | **partial** | Có để xác nhận | Có |
| Pseudo-element | `::before`, `::after` | Có (LightningCSS có thể phát ra `:before`) | Không xác nhận đơn lẻ (runtime/chỉ pseudo → partial/không hỗ trợ) | **partial** / unknown | Có | Có |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Có | Hỗ trợ các trường hợp tĩnh phổ biến | used / partial / unknown | Tùy trường hợp | Có |

“Parsed” nghĩa là LightningCSS có thể phân tích selector. “Static match” nghĩa là Core có thể xác nhận mức độ sử dụng từ bằng chứng markup đã quét mà không cần trình duyệt.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Có (quét qua CLI gui) | Qua adapter khi tìm thấy class token |
| JSX / TSX | Có | Quét class của Vite / Next / Rsbuild |
| Vue SFC | Có (tĩnh + động chưa phân giải) | Qua Nuxt → plugin Vite (classes) |
| Svelte | Có (tĩnh + động chưa phân giải) | Qua quét class của Vite |
| Astro | Có (thuộc tính template) | Qua plugin Vite/Astro (classes) |
| Vite adapter | Không có báo cáo selector; class `pageUsage` | Có |
| Next adapter | Không có báo cáo selector; class `pageUsage` | Có |
| Nuxt module | Bao bọc plugin Vite | Có (class) |
| Remix middleware | Luồng giới hạn kích thước; không có độ phủ trang | Không có độ phủ trang |
| Rsbuild adapter | Không có báo cáo selector; class `pageUsage` | Có |

## Known limitations

- `cn` / `clsx` / biểu thức động ở trạng thái chưa phân giải, không phải đã xác nhận.
- Tên cục bộ của CSS Modules chưa được phân giải đầy đủ.
- Không có cây DOM xuyên tệp cho combinator.
- Các lần khớp chuỗi `classList.*` cập nhật túi ký hiệu nhưng không tạo cây phần tử cho Core đối khớp (túi ký hiệu có thể lệch với các hàng khớp).
- Quét mã nguồn đi theo symlink bên dưới `cwd` của dự án; hãy coi các cây liên kết là thuộc phạm vi quét.
- Các adapter không phát ra JSON `selectorAnalysis`; hãy dùng `css-doctor gui` / CLI.
- Tên tệp có content-hash có thể không khớp với nội dung CSS đã viết lại (xem `AGENTS.md`).
