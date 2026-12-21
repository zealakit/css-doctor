# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

ເອກະສານອ້າງອີງມາດຕະຖານສຳລັບການວິເຄາະ selector ແບບ **static** ຂອງ CSS Doctor (Phases 1–5). ນີ້**ບໍ່**ແມ່ນການຈັບຄູ່ໃນ runtime ຂອງບຣາວເຊີ. Pseudo-states ເຊັ່ນ `:hover` ອາດຈະຕິດຕັ້ງທາງໂຄງສ້າງກັບອົງປະກອບ ແລະຍັງຄົງຖືກລາຍງານວ່າເປັນ **partial**, ບໍ່ແມ່ນ **confirmed** ເດັດຂາດ.

ແຫຼ່ງຄວາມຈິງ: Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). NAPI binding ເປີດເຜີຍຜົນໄດ້ຮັບຢ່າງຖືກຕ້ອງ. `css-doctor-shared` / CLI / GUI ປະກອບ ແລະສະແດງສັນຍາ `selectorAnalysis` ຂອງ Phase 4; ພວກມັນ**ບໍ່**ຈັບຄູ່ selector ຄືນໃໝ່.

ລາຍລະອຽດເຕັມຂອງ report envelope: [`report-contract.lo-LA.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md).

## Pipeline

```text
CLI `css-doctor gui` / `check` (bounded file read + TS markup/helper scan, symlinks refused)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`, optional `deriveUsageVerdict`)
        ↓
Rust Core (LightningCSS parse, depth-bounded selector extraction, per-file markup match, metrics)
        ↓
Optional runtime coverage merge (`loadRuntimeEvidence` → `level` / `sources`) → JSON envelope
        ↓
GUI Selector Explorer (loopback-only HTTP server, presentation only)
```

Framework adapters (Vite/Next/…) ຍັງຄົງໃຊ້ **class-token `pageUsage`** ສຳລັບການແຍກຕາມຄວາມຄອບຄຸມຂອງໜ້າ. ພວກມັນບໍ່ໄດ້ສ້າງລາຍງານ selector ຂອງ GUI.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | ຂໍ້ຄວາມ selector ທີ່ແຕກຕ່າງກັນ |
| Total definitions | ຜົນລວມຂອງຈຳນວນການປະກົດຕົວຂອງຄຳນິຍາມ (ບໍ່ແມ່ນການນຳໃຊ້) |
| Confirmed usages | ຜົນລວມຂອງ `usageOccurrences` ທີ່ `confidence === "confirmed"` |
| Confirmed matched elements | ຜົນລວມຂອງ `matchedElements` ສຳລັບແຖວທີ່ຢືນຢັນແລ້ວ |
| Distinct usage files | ເສັ້ນທາງທີ່ບໍ່ຊ້ຳກັນຈາກ (`confidence === "confirmed"`) `usageByFile` ທີ່ຢືນຢັນແລ້ວ; `0` / `null` ສະເພາະເມື່ອຂາດເສັ້ນທາງ |
| Partial matches | ຈຳນວນ selector ທີ່ມີ `status === "partial"` |
| Unresolved | ຈຳນວນ selector ທີ່ມີ `status === "unknown"` |
| Unused | ຈຳນວນ selector ທີ່ມີ `status === "unused"` |

ກົດລະບຽບ:

- ຄຳນິຍາມບໍ່ເຄີຍຖືກນັບເປັນການນຳໃຊ້.
- ການກົງກັນບາງສ່ວນບໍ່ເຄີຍເປັນການນຳໃຊ້ທີ່ຢືນຢັນແລ້ວ.
- ການຈັບຄູ່ combinator ບໍ່ຂ້າມໄຟລ໌ແຫຼ່ງຂໍ້ມູນ.
- ອົງປະກອບ PascalCase ບໍ່ແມ່ນແທັກ HTML ພື້ນຖານ.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | ແມ່ນ | ແມ່ນ | used / unused | ບໍ່ | ແມ່ນ |
| ID | `#app` | ແມ່ນ | ແມ່ນ | used / unused | ບໍ່ | ແມ່ນ |
| Element | `button`, `h1` | ແມ່ນ | ແມ່ນ (ແທັກພື້ນຖານ) | used / unused / partial | ບໍ່ | ແມ່ນ |
| Attribute | `[disabled]` | ແມ່ນ | ແມ່ນ | used / unused | ບໍ່ | ແມ່ນ |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | ແມ່ນ | ແມ່ນ (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | ບໍ່ | ແມ່ນ |
| Compound | `.card.active` | ແມ່ນ | ແມ່ນ (ທຸກສ່ວນ) | used / **partial** ຖ້າບໍ່ສົມບູນ | ບໍ່ | ແມ່ນ |
| Descendant | `.card p` | ແມ່ນ | ແມ່ນ (ໄຟລ໌ດຽວກັນ) | used / unused | ບໍ່ | ແມ່ນ |
| Child | `.menu > li` | ແມ່ນ | ແມ່ນ (ໄຟລ໌ດຽວກັນ) | used / unused | ບໍ່ | ແມ່ນ |
| Adjacent sibling | `.item + .item` | ແມ່ນ | ແມ່ນ (ໄຟລ໌ດຽວກັນ) | used / unused | ບໍ່ | ແມ່ນ |
| General sibling | `.item ~ .item` | ແມ່ນ | ແມ່ນ (ໄຟລ໌ດຽວກັນ) | used / unused | ບໍ່ | ແມ່ນ |
| Pseudo-class | `:hover`, `:focus` | ແມ່ນ | ທາງໂຄງສ້າງເທົ່ານັ້ນ | **partial** | ແມ່ນເພື່ອຢືນຢັນ | ແມ່ນ |
| Pseudo-element | `::before`, `::after` | ແມ່ນ (LightningCSS ອາດສົ່ງ `:before`) | ບໍ່ຢືນຢັນລຳພັງ (runtime/pseudo-only → partial/ບໍ່ຮອງຮັບ) | **partial** / unknown | ແມ່ນ | ແມ່ນ |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | ແມ່ນ | ຮອງຮັບສຳລັບກໍລະນີ static ທົ່ວໄປ | used / partial / unknown | ຂຶ້ນກັບກໍລະນີ | ແມ່ນ |

“Parsed” ໝາຍຄວາມວ່າ LightningCSS ສາມາດວິເຄາະ selector ໄດ້. “Static match” ໝາຍຄວາມວ່າ Core ສາມາດຢືນຢັນການນຳໃຊ້ຈາກຫຼັກຖານ markup ທີ່ສະແກນໄດ້ໂດຍບໍ່ຕ້ອງໃຊ້ບຣາວເຊີ.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | ແມ່ນ (ການສະແກນ CLI gui) | ຜ່ານ adapter ເມື່ອພົບ class tokens |
| JSX / TSX | ແມ່ນ | ການສະແກນ class ຂອງ Vite / Next / Rsbuild |
| Vue SFC | ແມ່ນ (static + dynamic ທີ່ບໍ່ທັນແກ້ໄຂ) | ຜ່ານ Nuxt → plugin Vite (classes) |
| Svelte | ແມ່ນ (static + dynamic ທີ່ບໍ່ທັນແກ້ໄຂ) | ຜ່ານການສະແກນ class ຂອງ Vite |
| Astro | ແມ່ນ (ແອັດທຣິບິວ template) | ຜ່ານ plugin Vite/Astro (classes) |
| Vite adapter | ບໍ່ມີລາຍງານ selector; class `pageUsage` | ແມ່ນ |
| Next adapter | ບໍ່ມີລາຍງານ selector; class `pageUsage` | ແມ່ນ |
| Nuxt module | ຫຸ້ມ plugin Vite | ແມ່ນ (class) |
| Remix middleware | ເສັ້ນທາງງົບປະມານຂະໜາດ; ບໍ່ມີຄວາມຄອບຄຸມໜ້າ | ບໍ່ມີຄວາມຄອບຄຸມໜ້າ |
| Rsbuild adapter | ບໍ່ມີລາຍງານ selector; class `pageUsage` | ແມ່ນ |


## Performance bounds, security & input safety

- **No symlink traversal:** `file.ts`, `collect-class-usage.ts`, and `load-file.ts` set `followSymbolicLinks: false` and enforce `lstat` checks.
- **File size & recursion caps:** `MAX_CSS_FILE_BYTES` (`20 MiB`), `MAX_SOURCE_FILE_BYTES` (`2 MiB`), `MAX_REPORT_FILE_BYTES` (`50 MiB`), `MAX_SELECTOR_RECURSION_DEPTH = 32`, `MAX_DEPTH = 24`, linear-time literal scanning.
- **Prototype-safe maps & loopback GUI:** `Object.create(null)` attribute/symbol maps and `req.socket.remoteAddress` loopback validation.

## Alternatives considered

| Rejected Alternative | Why Rejected |
| --- | --- |
| Headless browser / Playwright runtime-only matching | Kept optional via `loadRuntimeEvidence` + `deriveUsageVerdict` to keep default CLI checks fast. |
| Matching selectors inside each bundler adapter | Avoids duplicating matching logic across 5+ adapters. |
| Cross-file component/DOM tree reconstruction | High multi-framework maintenance cost and false-negative risk. |

## Known limitations

- `cn` / `clsx` / ນິພົດ dynamic ແມ່ນ unresolved, ບໍ່ແມ່ນ confirmed.
- ຊື່ທ້ອງຖິ່ນຂອງ CSS Modules ບໍ່ໄດ້ຖືກແກ້ໄຂຢ່າງສົມບູນ.
- ບໍ່ມີຕົ້ນໄມ້ DOM ຂ້າມໄຟລ໌ສຳລັບ combinators.
- ການກົງກັນຂອງສະຕຣິງ `classList.*` ອັບເດດຊຸດສັນຍາລັກແຕ່ບໍ່ສ້າງຕົ້ນໄມ້ອົງປະກອບສຳລັບການຈັບຄູ່ຂອງ Core (ຊຸດສັນຍາລັກອາດແຕກຕ່າງຈາກແຖວທີ່ກົງກັນ).
- ການສະແກນແຫຼ່ງຂໍ້ມູນຕິດຕາມ symlinks ພາຍໃຕ້ `cwd` ຂອງໂປຣເຈັກ; ໃຫ້ຖືວ່າຕົ້ນໄມ້ທີ່ເຊື່ອມຕໍ່ຢູ່ໃນຂອບເຂດ.
- Adapters ບໍ່ສົ່ງອອກ JSON `selectorAnalysis`; ໃຊ້ `css-doctor gui` / CLI.
- ຊື່ໄຟລ໌ທີ່ມີ content-hash ອາດບໍ່ກົງກັບເນື້ອໃນ CSS ທີ່ຂຽນຄືນໃໝ່ (ເບິ່ງ `AGENTS.md`).
