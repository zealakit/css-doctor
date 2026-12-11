# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

ສັນຍາຮ່ວມລະຫວ່າງການເຮັດວຽກວິເຄາະຂອງ CLI ແລະຕົວເບິ່ງ GUI. ບູລິມະສິດການນຳໃຊ້ JSON envelope ທີ່ມີຢູ່ແລ້ວຂອງ CLI ຄືນໃໝ່ ແທນທີ່ຈະສ້າງ schema ທີສອງ.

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
| Adapters | ປັບປຸງ/ແຍກໄຟລ໌ຕອນ build; **ບໍ່**ຂຽນໄຟລ໌ລາຍງານ GUI/CLI |
| Core | ເຄື່ອງຈັກດຽວສຳລັບການວິເຄາະ CSS / ສຸຂະພາບ / ການປັບປຸງ / ການຖອຍຫຼັງ |
| Binding | ການເປີດເຜີຍຜົນໄດ້ຮັບຂອງ Core ຜ່ານ NAPI |
| CLI | ປະສານງານການເຮັດວຽກ (ລວມທັງການກວດສອບອັດຕະໂນມັດ `gui`); ທາງເລືອກໃນການບັນທຶກແບບອະຕອມ |
| GUI | ຕົວເບິ່ງແບບອ່ານຢ່າງດຽວຂອງລາຍງານທີ່ CLI ໂຫຼດໄວ້ລ່ວງໜ້າ; ບໍ່ວິເຄາະຄືນໃໝ່ |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | ແມ່ນ | Commit ສຳລັບປະຕູກວດສອບການຖອຍຫຼັງ |
| CLI config | `.css-doctor/config.json` | ຜູ້ໃຊ້ / ເຄື່ອງມື | N/A | Commit ຕາມທາງເລືອກ |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` ເມື່ອສຳເລັດ | ແມ່ນ | ຖືກລະເວັ້ນ (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (ທຸກຄັ້ງທີ່ເປີດ) | ແມ່ນ | ຖືກລະເວັ້ນ |
| Explicit run envelope | ເສັ້ນທາງຈາກ `--out` / optimize `--report` | CLI | ແມ່ນ | ຂຶ້ນກັບເສັ້ນທາງ |
| GuiReport session | HTTP session ໃນໜ່ວຍຄວາມຈຳ | ການໂຫຼດລ່ວງໜ້າຂອງເຊີບເວີ GUI | N/A | N/A |

**ຢ່າ**ໃສ່ໂຟນເດີ `.css-doctor/` ທັງໝົດໄວ້ໃນ `.gitignore`: baseline ແລະການຕັ້ງຄ່າແມ່ນຂໍ້ມູນປ້ອນເຂົ້າທີ່ຕັ້ງໃຈໄວ້ຂອງໂປຣເຈັກ. ສະເພາະ `reports/` ທີ່ສ້າງຂຶ້ນ (ແລະໄຟລ໌ຊົ່ວຄາວ/ສຳຮອງ) ເທົ່ານັ້ນທີ່ຄວນຢູ່ໃນ `.gitignore`.

## 2. Shared contract (reuse)

**ແຫຼ່ງມາດຕະຖານສຳລັບ GUI:** JSON envelope ຂອງ CLI ທີ່ມີ:

- `schemaVersion` (ຕົວເລກ; ປັດຈຸບັນແມ່ນ `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- payload ທີ່ໄດ້ມາຈາກ Core ທີ່ມີຢູ່ແລ້ວໃນ envelope ເຫຼົ່ານັ້ນ

**ການສາຍພາບສະແດງຜົນ:** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) ຜ່ານ `normalizeUnknownReport` ໃນ `packages/css-doctor-gui/shared/`. ມັນເປັນການສາຍພາບ, ບໍ່ແມ່ນ schema ການວິເຄາະທີສອງ.

ຮູບແບບຄຳສັ່ງແຕກຕ່າງກັນ (ບໍ່ແມ່ນລາຍງານໃຫຍ່ອັນດຽວ):

- `check` — ໄຟລ໌ + ຜົນໄດ້ຮັບ `analyzeCss` + `health` ລວມຕາມທາງເລືອກ
- `health` — health envelope (+ fail-under ຕາມທາງເລືອກ)
- `optimize` / `split` — ລາຍງານການປັບປຸງຕາມໄຟລ໌ + chunks
- `diff` — payload ການຖອຍຫຼັງທຽບກັບ baseline
- `baseline` / `fix` — ຍັງບໍ່ຖືກໂຫຼດໂດຍ GUI normalize ໃນປັດຈຸບັນ

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| ສ່ວນທີ່ບໍ່ຢູ່ໃນຄຳສັ່ງນີ້ | ຊ່ອງຂໍ້ມູນ `GuiReport` ເປັນ `null` |
| ມີຢູ່ແຕ່ລາຍການຫວ່າງເປົ່າ | `[]` / ອັບເຈັກຫວ່າງຈາກ Core/CLI |
| CLI schema ທີ່ບໍ່ຮອງຮັບ | ຂໍ້ຜິດພາດການໂຫຼດ `incompatible_schema` / `unsupported_format` |
| ໄຟລ໌ບໍ່ສົມບູນ / ອ່ານບໍ່ໄດ້ | ຂໍ້ຜິດພາດການໂຫຼດ; ຮັກສາ session ກ່ອນໜ້າໄວ້ |

### Compatibility policy

- GUI ຮັບສະເພາະ CLI `schemaVersion === 1` ເທົ່ານັ້ນ.
- ເວີຊັນອະນາຄົດທີ່ບໍ່ຮູ້ຈັກຈະລົ້ມເຫຼວແບບປິດ (ບໍ່ມີການຍ້າຍຂໍ້ມູນແບບງຽບໆ).
- envelope ເກົ່າທີ່ຂາດສ່ວນທາງເລືອກຍັງສາມາດເບິ່ງໄດ້ໂດຍມີຄ່າ `null` ໃນສ່ວນນັ້ນ.
- CLI `schemaVersion` ແລະ GUI presentation `schemaVersion` ເປັນ namespace ແຍກຕ່າງຫາກ (ທັງສອງປັດຈຸບັນແມ່ນ `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts`:

1. ແປງ envelope JSON ເປັນຂໍ້ຄວາມ.
2. ຂຽນໄຟລ໌ຊົ່ວຄາວໃນລະບົບໄຟລ໌ດຽວກັນ.
3. ປ່ຽນຊື່ໄປໃສ່ຕຳແໜ່ງປາຍທາງ.
4. `--out` ຂຽນທັງ envelope ທີ່ສຳເລັດ **ຫຼື** ລົ້ມເຫຼວ.
5. `--save` ອັບເດດ `<command>-latest.json` **ສະເພາະເມື່ອ** `success === true` (ການເຮັດວຽກທີ່ລົ້ມເຫຼວຈະບໍ່ທັບຂໍ້ມູນຫຼ້າສຸດທີ່ດີ).

ພຶດຕິກຳຂອງ stdout ບໍ່ປ່ຽນແປງເວັ້ນເສຍແຕ່ຈະຕັ້ງຄ່າ `--json`. ການບັນທຶກແມ່ນທາງເລືອກ (opt-in).

## 4. GUI startup & read

- `css-doctor gui` ແກ້ໄຂຮູບແບບ CSS ຄືກັບຄຳສັ່ງ CLI ອື່ນໆທີ່ຮູ້ຈັກໂປຣເຈັກ (ອາກິວເມັນ CLI → `patterns` ໃນ `.css-doctor/config.json` → `config.patterns` ໃນ baseline), ຈາກນັ້ນກວດສອບຕົວເລືອກທີ່ບັນທຶກໄວ້ຜ່ານ `resolveCssFiles` ສະເພາະເມື່ອກົງກັບ stylesheet ຕົວຈິງ.
- CLI ເອີ້ນໃຊ້ `runCheck` ໜຶ່ງຄັ້ງ, ຂຽນ `check-gui-startup.json`, ອັບເດດ `check-latest.json` ສະເພາະເມື່ອສຳເລັດ, ແລ້ວເປີດ GUI ດ້ວຍເສັ້ນທາງນັ້ນ.
- GUI ເປີດ `GET /api/report` ສຳລັບ session ທີ່ໂຫຼດລ່ວງໜ້າເທົ່ານັ້ນ.
- ເສັ້ນທາງການໂຫຼດ/ອັບໂຫຼດ/ສ້າງ/ຄົ້ນຫາດ້ວຍຕົນເອງບໍ່ໄດ້ເປັນສ່ວນໜຶ່ງຂອງ API ຕົວເບິ່ງ.
- ການໂຫຼດໜ້າເວັບຄືນໃໝ່ຈະດຶງຂໍ້ມູນ session ຄືນເທົ່ານັ້ນ; ມັນບໍ່ໄດ້ແລ່ນ `check` ຄືນໃໝ່.

## 5. CLI ↔ GUI package integration (Phase 8)

- ໄຟລ໌ປະຕິບັດການ: `css-doctor` ຈາກ `@zealakit/css-doctor-cli`.
- ແພັກເກັດທາງເລືອກ: `@zealakit/css-doctor-gui` (peerDependency ຂອງ CLI, ທາງເລືອກ).
- `css-doctor gui` ຊອກຫາ `@zealakit/css-doctor-gui/server` ຈາກ `node_modules` ຂອງ**ໂປຣເຈັກ** (ຈາກນັ້ນໂຟນເດີແມ່ / ຕຳແໜ່ງ CLI). ບໍ່ມີເສັ້ນທາງ monorepo ທີ່ຝັງຕາຍຕົວ.
- ຂາດແພັກເກັດ → ຄຳແນະນຳການຕິດຕັ້ງ (`pnpm add -D @zealakit/css-doctor-gui`, ປັບຕາມຕົວຈັດການແພັກເກັດ).
- GUI ຈະຖືກໂຫຼດສະເພາະເມື່ອຄຳສັ່ງ `gui` ເຮັດວຽກເທົ່ານັ້ນ.

## 6. Selector analysis contract (Phase 4)

ຊ້ອນຢູ່ໃຕ້ check envelope ເປັນ `selectorAnalysis` (ແຍກອິດສະຫຼະຈາກ CLI `schemaVersion`):

| Field | Notes |
| --- | --- |
| `schemaVersion` | ປັດຈຸບັນແມ່ນ `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | ຕົວນັບລວມຈາກແຖວທີ່ກົງກັນຂອງ Core (ເບິ່ງຂ້າງລຸ່ມ) |
| `selectors[]` | ບັນທຶກຄຳນິຍາມ + ການນຳໃຊ້ຕໍ່ selector (ແຍກອິດສະຫຼະ) |
| `symbols` | ຊຸດ class/id/tag/attribute ທາງເລືອກສຳລັບຖັນ GUI |
| `scannedFiles` / `elementsScanned` / `notes` | ບໍລິບົດການສະແກນ |

### Metric counting rules

- **totalSelectors** — ຂໍ້ຄວາມ selector ທີ່ແຕກຕ່າງກັນ.
- **totalDefinitions** — ຜົນລວມຂອງຈຳນວນການປະກົດຕົວຂອງຄຳນິຍາມ (ບໍ່ແມ່ນການນຳໃຊ້).
- **confirmedUsages** / **confirmedMatchedElements** — ສະເພາະ `confidence === "confirmed"`; partial/unresolved/unused ປະກອບສ່ວນ 0.
- **distinctUsageFiles** — ເສັ້ນທາງທີ່ບໍ່ຊ້ຳກັນຈາກ `usageByFile`; `null` ເມື່ອບໍ່ມີເສັ້ນທາງຕໍ່ໄຟລ໌.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — ຈຳນວນ selector ຕາມ `status`.
- ຄຳນິຍາມບໍ່ເຄີຍຖືກນັບເປັນການນຳໃຊ້. ການກົງກັນບາງສ່ວນບໍ່ເຄີຍເປັນການນຳໃຊ້ທີ່ຢືນຢັນແລ້ວ. ການປະກົດຕົວໃນແຫຼ່ງຂໍ້ມູນໜຶ່ງຄັ້ງຈະບໍ່ຖືກນັບຊ້ຳຜ່ານຕົວດຶງຂໍ້ມູນທີ່ຊ້ອນທັບກັນ.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| ມີ `selectorAnalysis` v1 | ປັບຮູບແບບເຂົ້າໃນ `GuiCssAnalysis.selectorAnalysis` |
| ມີສະເພາະ `classUsage.byClass` | `completeness: "legacy-class-only"`; `selectors[]` ຫວ່າງເປົ່າ |
| ຂາດທັງສອງ | `selectorAnalysis: null` |
| `selectorAnalysis.schemaVersion` ໃນອະນາຄົດ | ລົ້ມເຫຼວແບບປິດ: `completeness: "absent"`, ໝາຍເຫດທີ່ປະຕິບັດໄດ້, ບໍ່ສ້າງແຖວຂຶ້ນເອງ |

ຕົວຊ່ວຍ TypeScript ມາດຕະຖານຢູ່ໃນ `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core ຍັງຄົງເປັນແຫຼ່ງຄວາມຈິງຫຼັກສຳລັບການຈັບຄູ່; CLI/GUI ຕ້ອງບໍ່ຈັບຄູ່ຄືນໃໝ່.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt ຍັງຄົງສົ່ງ **class token** `pageUsage` ເຂົ້າໄປໃນ `optimizeCss` / `splitCssByPages` ສຳລັບການແຍກຕາມຄວາມຄອບຄຸມຂອງໜ້າ. ເສັ້ນທາງນັ້ນຕັ້ງໃຈອີງໃສ່ class ແລະ **ບໍ່**ຂຽນລາຍງານ selector ຂອງ CLI/GUI. ບໍ່ມີການເພີ່ມການຈັບຄູ່ selector ໃນ adapter ໃນ Phase 4.

## 7. GUI Selector Explorer (Phase 5)

ແຜງຄວບຄຸມ GUI ສາຍພາບ `selectorAnalysis` ເຂົ້າໄປໃນ Selector Explorer:

- ຕົວຊີ້ວັດພາບລວມມາຈາກ `metrics` ມາດຕະຖານ (ບໍ່ຄຳນວນຄືນໃໝ່ໃນ React).
- ຕາຕະລາງລວມໜຶ່ງດຽວ: Selector, Type, Status, Usages, Files, Created In, Used In.
- ລາຍລະອຽດແຖວທີ່ຂະຫຍາຍໄດ້ສຳລັບໝາຍເຫດ partial/unresolved ແລະຂໍ້ຈຳກັດ.
- ການຄົ້ນຫາຝັ່ງ client / ຕົວກອງ category / status ແລະຖັນທີ່ຈັດລຽງໄດ້.
- ລາຍງານເກົ່າທີ່ມີສະເພາະ `classUsage` ຍັງສາມາດເບິ່ງໄດ້ດ້ວຍ `completeness: "legacy-class-only"` ແລະແຖບແຈ້ງເຕືອນຄວາມຄອບຄຸມທີ່ຈຳກັດຢ່າງຊັດເຈນ.
- ການໂຫຼດຄືນໃໝ່ຈະດຶງສະເພາະລາຍງານ session ຄືນ; ບໍ່ໄດ້ແລ່ນການວິເຄາະຄືນໃໝ່.

## 8. Validation notes (Phase 6)

- `selectorAnalysis.metrics` ລວມຕ້ອງກົງກັບແຖວຕໍ່ selector (ການນຳໃຊ້ທີ່ຢືນຢັນແລ້ວສະເພາະເມື່ອ `confidence === "confirmed"`).
- Core ສົ່ງອອກເສັ້ນທາງ `usageByFile` ສຳລັບການກົງກັນທີ່ຢືນຢັນແລ້ວ; `distinctUsageFiles` ລວມແມ່ນໄດ້ມາຈາກເສັ້ນທາງເຫຼົ່ານັ້ນ (`null` ສະເພາະເມື່ອບໍ່ມີເສັ້ນທາງ).
- Adapter ບໍ່ຈຳເປັນຕ້ອງສົ່ງອອກ `selectorAnalysis`; ການເປີດ GUI ເຮັດໜ້າທີ່ນີ້.

ຕາຕະລາງຄວາມຄອບຄຸມ: [`selector-analysis.lo-LA.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- ໜ້າ GUI ໃໝ່ / ຕົວແກ້ໄຂ / ການປະຕິບັດການແກ້ໄຂອັດຕະໂນມັດ
- ຕົວເລືອກ GUI ຂອງ adapter (`gui.enabled`, hooks, …)
- ການປ່ຽນແທນ CLI JSON ດ້ວຍ mega-schema ໃໝ່
- ການບັງຄັບໃຫ້ມີ Tauri ສຳລັບ Web
- ຖານຂໍ້ມູນ ຫຼື ບໍລິການລາຍງານພື້ນຫຼັງ
- ການເຮັດໃຫ້ GUI ເປັນ dependency ທີ່ບັງຄັບຂອງ CLI
- ການຍ້າຍການແຍກຕາມຄວາມຄອບຄຸມຂອງໜ້າອອກຈາກ class tokens ໃນໄລຍະນີ້
