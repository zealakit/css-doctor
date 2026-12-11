# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ການກວດວິເຄາະຈາກແຖວຄຳສັ່ງສຳລັບໄຟລ໌ CSS ໂດຍໃຊ້ເຄື່ອງຈັກ `css-doctor` ແບບ native.

> **Note**
> `@zealakit/css-doctor-cli` ສະໜອງຄຳສັ່ງ `css-doctor` ສຳລັບການກວດວິເຄາະໃນ terminal, Health Score, ການກວດສອບ baseline/regression, ແລະ ການເບິ່ງຕົວຢ່າງການປັບປຸງ. ການແຍກ chunk CSS ຕອນ build ສຳລັບ production bundle ແມ່ນໜ້າທີ່ຂອງ framework adapters (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` ອ່ານໄຟລ໌ CSS ໜຶ່ງ ຫຼື ຫຼາຍໄຟລ໌, ວິເຄາະດ້ວຍເຄື່ອງຈັກ LightningCSS ແບບ native, ແລະ ພິມລາຍງານອອກທາງ terminal (ຫຼື JSON ສຳລັບ CI).

ນີ້ແມ່ນເຄື່ອງມື **ກວດວິເຄາະ**. ມັນ**ບໍ່**ຂຽນທັບໄຟລ໌, ບໍ່ຫຍໍ້ CSS, ຫຼື ແຍກ stylesheet ຕາມໜ້າ. ໃຫ້ໃຊ້ adapters ຂອງ Vite / Next / Nuxt / Rsbuild / Remix ສຳລັບການປັບປຸງຕອນ build.

CLI ລາຍງານສິ່ງຕໍ່ໄປນີ້:

| Kind | Meaning |
| --- | --- |
| `syntax` | ຄຳເຕືອນ parser / syntax ຈາກ LightningCSS |
| `empty-rule` | ກົດທີ່ບໍ່ມີ declaration ແລະ ບໍ່ມີກົດຊ້ອນ (ຕົວແທນ dead code) |
| `duplicate-selector` | ຂໍ້ຄວາມ selector ດຽວກັນປາກົດໃນຫຼາຍກວ່າໜຶ່ງກົດ |
| `threshold` | ຈຳນວນ selector ໃນໄຟລ໌ເກີນ `--threshold` |

## Requirements

- Node.js **≥ 18**
- ໄບນາຣີ native ຂອງ `@zealakit/css-doctor-binding` ທີ່ຮອງຮັບ (ດາວໂຫຼດພ້ອມແພັກເກັດເທິງ macOS / Linux / Windows x64)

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

ຫຼັງຈາກຕິດຕັ້ງ, ໄບນາຣີ `css-doctor` ສາມາດໃຊ້ງານໄດ້ຜ່ານ:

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

ເປີດຕົວເບິ່ງລາຍງານ **css-doctor-gui** ທີ່ເປັນທາງເລືອກ. CLI ບໍ່ໄດ້ວິເຄາະ CSS ສຳລັບຄຳສັ່ງນີ້; ມັນໂຫຼດລາຍງານທີ່ສ້າງໄວ້ແລ້ວ (ຫຼື ໃຫ້ທ່ານເປີດລາຍງານໃນ UI).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` ເປັນ peer ທີ່ເປັນ**ທາງເລືອກ**ຂອງ `@zealakit/css-doctor-cli`. ຄຳສັ່ງທີ່ມີຢູ່ (`check`, `health`, …) ເຮັດວຽກໄດ້ໂດຍບໍ່ຕ້ອງມີມັນ.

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
| `-p, --port <number>` | ຮ້ອງຂໍພອດຟັງ (ຄ່າເລີ່ມຕົ້ນ `4193` ພ້ອມພອດສຳຮອງ) |
| `--host <host>` | ຜູກ host (ຄ່າເລີ່ມຕົ້ນ `127.0.0.1`) |
| `--no-open` | ບໍ່ເປີດ browser |
| `--strict-port` | ລົ້ມເຫຼວຖ້າພອດທີ່ຮ້ອງຂໍບໍ່ວ່າງ |
| `-r, --report <path>` | ໂຫຼດລາຍງານ JSON ຂອງ CLI ລ່ວງໜ້າ (ໂໝດ Web) |
| `--desktop` | ເປີດແອັບ Desktop ທີ່ເປັນທາງເລືອກ (ບໍ່ fallback ໄປ Web) |

**Web** ແມ່ນ runtime ເລີ່ມຕົ້ນ ແລະ ບໍ່ຕ້ອງການ Tauri ຫຼື Rust. **Desktop** ຕ້ອງການການ build desktop ໄວ້ກ່ອນ (ຫຼື `CSS_DOCTOR_GUI_DESKTOP`).

ບັນທຶກການວິເຄາະສຳລັບຕົວເບິ່ງດ້ວຍ CLI `--save` / `--out` (ເບິ່ງ [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | ໜຶ່ງ ຫຼື ຫຼາຍເສັ້ນທາງໄຟລ໌ CSS ຫຼື glob patterns. **ຈຳເປັນ.** |
| `-j, --json` | ພິມເອກະສານ JSON `CheckReport` ທີ່ມີໂຄງສ້າງອອກທາງ stdout |
| `--threshold <n>` | ເຕືອນເມື່ອໄຟລ໌ມີ selector ຫຼາຍກວ່າ `<n>` (`n` ເປັນຈຳນວນຖ້ວນ ≥ 0) |
| `--fail-under <n>` | ອອກດ້ວຍລະຫັດ `1` ເມື່ອ Health Score ລວມຕ່ຳກວ່າ `<n>` (0–100) |
| `-v, --version` | ພິມເວີຊັນ CLI (global flag) |
| `-h, --help` | ພິມຄຳແນະນຳ |

### Glob tips

- ໃສ່ເຄື່ອງໝາຍວົງຢືມໃຫ້ globs: `"src/**/*.css"`. `*` ທີ່ບໍ່ມີວົງຢືມອາດຖືກ shell ຂະຫຍາຍອອກກ່ອນທີ່ `css-doctor` ຈະເຫັນຮູບແບບ.
- `node_modules` ແລະ `.git` ຈະຖືກຂ້າມໂດຍອັດຕະໂນມັດ.
- ເສັ້ນທາງຕົວຈິງທີ່ມີຕົວອັກສອນ glob (ຕົວຢ່າງ `src/[slug].css`) ຍັງໃຊ້ໄດ້ເມື່ອສົ່ງເປັນເສັ້ນທາງໄຟລ໌ທີ່ມີຢູ່ຈິງ.

### Class helpers and unknown evidence

ການສະແກນ source code ຈະແປການເອີ້ນໃຊ້ `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` ແລະ `tv`. ຕັ້ງຄ່າ `classHelpers` ໃນ `.css-doctor/config.json` ເພື່ອໃຊ້ຊື່ຂອງທ່ານເອງ:

```json
{ "classHelpers": ["cn", "tw"] }
```

String literals, ສ່ວນຄົງທີ່ຂອງ template, ແລະ arrays ຖືກຢືນຢັນວ່າເປັນການໃຊ້ງານ. Object keys (`{ "is-active": on }`) ນັບເປັນການໃຊ້ງານທີ່ເປັນໄປໄດ້. Identifiers, ການເອີ້ນຟັງຊັນ, ແລະຊື່ທີ່ interpolated ບໍ່ສາມາດແປໄດ້ ແລະ ຈະຖືກລາຍງານຕໍ່ໄຟລ໌ເປັນ *unknown evidence* (`classUsage.unknownEvidenceByFile`). ການເຂົ້າເຖິງ CSS Modules ແບບ dynamic (`styles[x]`) ກໍຖືກລາຍງານແບບດຽວກັນ.

### Runtime coverage (`coverage import`)

ນຳເຂົ້າ CSS coverage ຈາກ browser ເປັນຫຼັກຖານຕອນ runtime:

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

ຂໍ້ມູນຂາເຂົ້າທີ່ຮອງຮັບ: Chrome DevTools Coverage export, ຜົນໄດ້ຮັບ `page.coverage.stopCSSCoverage()` ຂອງ Puppeteer/Playwright (ຕ້ອງການ `text` ຂອງ stylesheet), ໄຟລ໌ຂອງ Playwright helper ເອງ, ແລະ CDP rule usage ທີ່ມີ `styleSheets`. `routes.json` ຈັບຄູ່ URL patterns ກັບ app routes (`*`, `:id` ແລະ `[id]` ກົງກັບໜຶ່ງ segment, `**` ກົງກັບສ່ວນທີ່ເຫຼືອ): `{ "/blog/*": "/blog/[id]" }`.

ຜົນລັບຈະຖືກລວມເຂົ້າໃນ `.css-doctor/coverage.json` ຕາມ route + build id. Selector ຈະຖືກນັບວ່າ *used* ຖ້າມີການຮັນທີ່ນຳເຂົ້າໃດໜຶ່ງໃຊ້ມັນ, ແລະ *never used* ສະເພາະເມື່ອທຸກການຮັນທີ່ຄອບຄຸມພາດມັນ. ລາຍການຈາກ build id ອື່ນ ຫຼື ທີ່ stylesheet ມີການປ່ຽນແປງ ຈະຖືກລາຍງານເປັນຄຳເຕືອນເກົ່າ ແລະ ບໍ່ຖືກນຳໃຊ້ແບບງຽບໆ. Ranges ຖືກຈັບຄູ່ກັບກົດໂດຍການຊອກຫາກົດໃນຂໍ້ຄວາມ CSS ທີ່ build ແລ້ວ (ບໍ່ຕ້ອງການ source maps).

ເປີດໃຊ້ງານໃນ `.css-doctor/config.json` (`"coverage": true`, ຫຼື ເສັ້ນທາງທີ່ກຳນົດເອງ). `css-doctor gui` ຈາກນັ້ນຈະລວມຫຼັກຖານ runtime ເຂົ້າກັບການຈັບຄູ່ແບບ static ຜ່ານກົດການຕັດສິນຂອງ Core: ການພົບຕອນ runtime ເຮັດໃຫ້ selector ເປັນ `used` (ຄວາມໝັ້ນໃຈສູງ), selector ທີ່ບໍ່ກົງກັບ route ທີ່ຄອບຄຸມໃດໆຈະກາຍເປັນ `unused` (ຄວາມໝັ້ນໃຈສູງແທນທີ່ຈະເປັນກາງ), ແລະ ແຕ່ລະແຖວ selector ຈະລະບຸ `sources` (`static`, `runtime`). `check`, `health` ແລະ `optimize` ຍັງບໍ່ທັນໃຊ້ຂໍ້ມູນ coverage ເທື່ອ.

ບັນທຶກ coverage ຈາກການທົດສອບ Playwright:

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

ປ້າຍສະຖານະ:

| Status | When |
| --- | --- |
| `SUCCESS` | ວິເຄາະໄຟລ໌ແລ້ວ; ບໍ່ມີບັນຫາ |
| `WARNING` | ວິເຄາະໄຟລ໌ແລ້ວ; ມີບັນຫາ syntax / empty-rule / duplicate / threshold |
| `ERROR` | ບໍ່ສາມາດອ່ານ ຫຼື ວິເຄາະໄຟລ໌, ຫຼື ການຕັ້ງຄ່າລົ້ມເຫຼວ |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` ພິມ `CheckReport` ທີ່ໝັ້ນຄົງ (`schemaVersion: 1`) ພ້ອມດ້ວຍ:

- `success` — `true` ສະເພາະເມື່ອການຕັ້ງຄ່າສຳເລັດ ແລະ ທຸກໄຟລ໌ທີ່ກົງກັນຖືກວິເຄາະແລ້ວ
- `errors` — ຂໍ້ຄວາມຜິດພາດຮ້າຍແຮງຕອນຕັ້ງຄ່າ (ບໍ່ມີ patterns, ບໍ່ມີໄຟລ໌ທີ່ກົງກັນ, ໂຫຼດ binding ລົ້ມເຫຼວ, …)
- `files[]` — ເສັ້ນທາງ, ຂະໜາດ, ເວລາ, `issues`, ແລະ `result` ແບບ native ເມື່ອ `ok` ຕໍ່ໄຟລ໌
- `summary` — ຕົວນັບລວມ (ໄຟລ໌, selectors, ຄຳເຕືອນ, ເວລາ, …)

ສົ່ງຕໍ່ ຫຼື ບັນທຶກລາຍງານ:

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | ຕັ້ງຄ່າ OK ແລະ ທຸກໄຟລ໌ທີ່ກົງກັນຖືກອ່ານ + ວິເຄາະແລ້ວ (ຍັງອະນຸຍາດຄຳເຕືອນ) |
| `1` | ຂໍ້ຜິດພາດຮ້າຍແຮງຕອນຕັ້ງຄ່າ, ບໍ່ພົບໄຟລ໌ທີ່ກົງກັນ, ໂຫຼດ native binding ບໍ່ໄດ້, ອ່ານ/ວິເຄາະໄຟລ໌ລົ້ມເຫຼວ, ຫຼື ບໍ່ຜ່ານ `--fail-under` |

ຄຳເຕືອນ ແລະ ຄຳແນະນຳ**ຈະບໍ່**ເຮັດໃຫ້ process ລົ້ມເຫຼວ ເວັ້ນເສຍແຕ່ທ່ານຈະຕັ້ງ `--fail-under` ນຳ. ໃຫ້ໃຊ້ `--json` ແລະ ກວດສອບ `summary.issues` / `files[].issues` ຖ້າທ່ານຕ້ອງການ CI gates ສຳລັບຄຳເຕືອນ.

`check --json` ຍັງລວມເອົາຟີລ `health` ລວມ (CSS Health Score) ນຳອີກ.

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

ປະເມີນ **CSS Health Score** ແບບກຳນົດໄດ້ (0–100) ໃນຫ້າມິຕິ:

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Specificity ສູງ, combinators/nesting ເລິກ, chains ຍາວ |
| Duplicate Rules | 20% | Selectors ຊ້ຳກັນ / declarations ຊ້ຳກັນພາຍໃນກົດ |
| CSS Size Efficiency | 20% | ໄຟລ໌ໃຫຍ່, ກົດໜັກ, ແຮງກົດດັນຈຳນວນ selector |
| Dead CSS | 25% | ກົດຫວ່າງ, ຂໍ້ຜິດພາດ syntax ທີ່ກູ້ຄືນໄດ້ |
| Variable Consistency | 15% | ຊ່ອງຫວ່າງການໃຊ້ຊ້ຳ/`var()`, ການຕັ້ງຊື່ປົນກັນ (heuristic) |

ລະດັບຄະແນນ: **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | JSON ສຸຂະພາບທີ່ໝັ້ນຄົງ (`schemaVersion: 1`) |
| `--threshold <n>` | ຈັບຄູ່ກັບແຮງກົດດັນຂະໜາດ `manySelectors` ຂອງ native |
| `--fail-under <n>` | ອອກດ້ວຍ `1` ເມື່ອຄະແນນລວມ `< n` (CI gate) |

ຄະແນນ**ບໍ່**ແມ່ນການຮັບປະກັນຄວາມຖືກຕ້ອງທາງສາຍຕາ. ຜົນການກວດພົບຕົວປ່ຽນທີ່ບໍ່ໄດ້ໃຊ້ ແລະ `var()` ຂ້າມໄຟລ໌ຈະຖືກໝາຍວ່າ `heuristic` ເມື່ອຫຼັກຖານແບບ static ບໍ່ຄົບຖ້ວນ. Dead CSS ຕາມການໃຊ້ງານໜ້າເວັບຍັງຕ້ອງການ adapters / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

ສ້າງ ແລະ commit `.css-doctor/baseline.json` ໃນ default branch ກ່ອນເປີດໃຊ້ regression gate. ຮັກສາ `.css-doctor/config.json` ໃຫ້ commit ໄດ້ເມື່ອໃຊ້ຮ່ວມກັນ; **ຢ່າ** commit `.css-doctor/reports/` (ສ້າງໂດຍ `--save` / `css-doctor gui` — ຖືກລະເວັ້ນໄວ້ແລ້ວໃນ `.gitignore` ຂອງ repo).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

ສ້າງ baseline JSON ທີ່ມີເວີຊັນ (ຄ່າເລີ່ມຕົ້ນ `.css-doctor/baseline.json`) ພ້ອມດ້ວຍ:

- ເວີຊັນ schema / ເຄື່ອງມື ແລະ ເວລາທີ່ສ້າງ;
- Health Scores ລວມ ແລະ ຕາມມິຕິ;
- ຕົວນັບຂະໜາດ / ກົດ / declaration ລວມ;
- ລາຍນິ້ວມືເນື້ອໃນຕໍ່ໄຟລ໌ (ບໍ່ເກັບ source code CSS);
- ລາຍນິ້ວມືການວິເຄາະທີ່ບໍ່ສົນໃຈການເລື່ອນເລກແຖວ.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | ວິເຄາະ CSS ແລະ ຂຽນ baseline (`-o/--output` ສຳລັບເສັ້ນທາງກຳນົດເອງ) |
| `show` | ພິມ metadata ແລະ ຄະແນນຂອງ baseline |
| `validate` | ກວດສອບຄວາມເຂົ້າກັນໄດ້ຂອງ schema (ຄວາມຜິດພາດຮ້າຍແຮງ ທຽບກັບ ຄຳເຕືອນເວີຊັນເຄື່ອງມື) |
| `remove` | ລຶບໄຟລ໌ baseline |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

ປຽບທຽບການວິເຄາະປັດຈຸບັນກັບ baseline ທີ່ເກັບໄວ້ ແລະ ຈັດປະເພດສະຖານະເປັນ `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | ເສັ້ນທາງ baseline (ຄ່າເລີ່ມຕົ້ນ `.css-doctor/baseline.json`) |
| `--fail-on-regression` | ອອກ `1` ເມື່ອສະຖານະແມ່ນ `regressed` ຫຼື `mixed` |
| `--fail-on-new-errors` | ອອກ `1` ເມື່ອມີການວິເຄາະລະດັບ error ໃໝ່ປາກົດຂຶ້ນ |
| `--fail-on-new-diagnostics` | ອອກ `1` ເມື່ອມີການວິເຄາະໃໝ່ໃດໆປາກົດຂຶ້ນ |
| `--max-size-increase <n%>` | ລົ້ມເຫຼວເມື່ອຂະໜາດ byte ລວມຂອງ CSS ເພີ່ມຂຶ້ນເກີນເປີເຊັນທີ່ກຳນົດ |
| `--max-new-errors <n>` | ລົ້ມເຫຼວເມື່ອຈຳນວນ error ໃໝ່ເກີນ `<n>` |
| `--max-new-warnings <n>` | ລົ້ມເຫຼວເມື່ອຈຳນວນຄຳເຕືອນໃໝ່ເກີນ `<n>` |
| `--min-score <n>` | ລົ້ມເຫຼວເມື່ອຄະແນນລວມປັດຈຸບັນຕ່ຳກວ່າ `<n>` |
| `--score-tolerance <n>` | ຂ້າມຄ່າຜິດດ່ຽງຄະແນນພາຍໃນຂອບເຂດທີ່ຍອມຮັບໄດ້ |
| `-v, --verbose` | ລາຍຊື່ໄຟລ໌ / ການວິເຄາະທີ່ຍາວຂຶ້ນ |
| `-j, --json` | JSON ການຖົດຖອຍທີ່ໝັ້ນຄົງ (`schemaVersion: 1`) |

ການຈັບຄູ່ການວິເຄາະໃຊ້ລາຍນິ້ວມື `code|path|selector|severity` ເພື່ອບໍ່ໃຫ້ການເພີ່ມແຖວຢູ່ດ້ານເທິງຂອງໄຟລ໌ເຮັດໃຫ້ທຸກຜົນກວດພົບຕໍ່ມາຖືກໝາຍວ່າເປັນຂອງໃໝ່.

### Project config

`.css-doctor/config.json` ທີ່ເປັນທາງເລືອກ:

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

**ລຳດັບຄວາມສຳຄັນ:** CLI flags > ໄຟລ໌ config > ຄ່າເລີ່ມຕົ້ນໃນຕົວ.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | ຄຳສັ່ງສຳເລັດ ແລະ ຜ່ານ quality gates ທີ່ຕັ້ງຄ່າໄວ້ |
| `1` | ບໍ່ມີ/ບໍ່ຖືກຕ້ອງ baseline, ການວິເຄາະລົ້ມເຫຼວ, ຫຼື quality gate ບໍ່ຜ່ານ |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

ຮັນ pipeline ສອງຊັ້ນແບບ native (page coverage → size budget) ແລະ ພິມ**ລາຍງານການປັບປຸງ**ພ້ອມການຕັດສິນໃຈທີ່ມີໂຄງສ້າງ.

| Option | Description |
| --- | --- |
| `--dry-run` | ເບິ່ງຕົວຢ່າງເທົ່ານັ້ນ (ຄ່າເລີ່ມຕົ້ນເວັ້ນເສຍແຕ່ໃຊ້ `--write`) |
| `--write --out-dir <dir>` | ສົ່ງອອກໄຟລ໌ CSS chunk ພາຍໃຕ້ `<dir>` |
| `--explain` / `-v` | ສະແດງລາຍລະອຽດການຕັດສິນໃຈເພີ່ມເຕີມ |
| `--diff` | Unified diff ແບບກະທັດຮັດລະຫວ່າງຕົ້ນສະບັບກັບ CSS ທີ່ສົ່ງອອກ |
| `--page-usage <json>` | ແຜນທີ່ Route → class ສຳລັບ coverage / DCE |
| `--min-page-ratio <n>` | ຂອບເຂດຮ່ວມ (0–1) |
| `--max-chunk-size <bytes>` | ງົບປະມານຂະໜາດ |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | ປິດການໃຊ້ງານຂັ້ນຕອນຕ່າງໆ |
| `-j, --json` / `--report <path>` | JSON ທີ່ໝັ້ນຄົງ (`schemaVersion: 1`) |

**ຕົວຊີ້ວັດ:** `bytesEliminated` ຖືກວັດແທກທຽບກັບ payload ອ້າງອີງ (ທຽບເທົ່າ common / minified). `redistributedBytes` ນັບການຊ້ຳຊ້ອນຈາກການແຍກ — ຜົນລວມຂອງ chunk ທຽບກັບຂາເຂົ້າ**ບໍ່**ຖືກອ້າງວ່າເປັນການປະຢັດ.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | ສະແດງລາຍການແກ້ໄຂພ້ອມລະດັບຄວາມປອດໄພ |
| `--dry-run` | ເບິ່ງຕົວຢ່າງ (ຄ່າເລີ່ມຕົ້ນເວັ້ນເສຍແຕ່ໃຊ້ `--write`) |
| `--write` | ນຳໃຊ້ການແກ້ໄຂແບບ Safe ກັບໄຟລ໌ຕົ້ນສະບັບຢ່າງເປັນອະຕອມ |
| `--rule <id>` | ຈຳກັດສະເພາະ rule ids ທີ່ເລືອກ (ໃຊ້ຊ້ຳໄດ້) |
| `--backup` | ຂຽນ `.bak` ກ່ອນແກ້ໄຂ |
| `--diff` | ເບິ່ງຕົວຢ່າງ unified diff |
| `-j, --json` | JSON ທີ່ໝັ້ນຄົງ |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | ນຳໃຊ້ເມື່ອມີ `--write` | `dead.empty-rule`, `duplicate.declaration` |
| Review | ບໍ່ເຄີຍນຳໃຊ້ແບບງຽບໆ | `duplicate.selector` |
| Unsafe | ບໍ່ເຄີຍນຳໃຊ້ | `variable.unused-definition` |

ການແປງແບບ Safe ໃຊ້ການຂຽນຄືນ LightningCSS AST ແລະ ຮັກສາ cascade ພາຍໃຕ້ເງື່ອນໄຂທີ່ໄດ້ບັນທຶກໄວ້.

## Safety and limitations

- ຊື່ໄບນາຣີ: `css-doctor` (ຟີລ `bin` ຂອງແພັກເກັດ).
- CLI **ວິເຄາະ** ແລະ **ໃຫ້ຄະແນນ** CSS. ການແຍກຕາມ page-coverage, ງົບປະມານຂະໜາດ, ແລະ ການແຍກຕົວປ່ຽນສຳລັບ production bundles ເປັນໜ້າທີ່ຂອງ framework adapters.
- CSS Modules / ການໃຊ້ class ແບບ dynamic ຢູ່ນອກຂອບເຂດການກວດສອບແບບ static; ສິ່ງເຫຼົ່ານັ້ນເປັນໜ້າທີ່ຂອງ build plugins.
- Native binding ຕ້ອງສາມາດແກ້ໄຂໄດ້ສຳລັບແພລດຟອມຂອງທ່ານ; ບໍ່ຕ້ອງການ Rust toolchain ເມື່ອມີໄບນາຣີທີ່ build ໄວ້ແລ້ວ.

## Full documentation

ເບິ່ງ[ເອກະສານໂຄງການ](https://github.com/zealakit/css-doctor/blob/main/README.md) ແລະ [ພາບລວມສະບັບເຕັມ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md).
