# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ເຄື່ອງມືວິນິດໄສ CSS ແບບ native, ການແຍກອັດສະລິຍະ ແລະ ການປັບແຕ່ງລະດັບການຜະລິດສຳລັບແອັບພລິເຄຊັນເວັບສະໄໝໃໝ່.

ສະຖານະ: **`1.2.2` — ລຸ້ນສະຖຽນ.**

> **Note**
> `css-doctor` ດຳເນີນການວິນິດໄສ CSS ແບບ static, Health Score, baseline/regression gates ແລະ ຕົວຢ່າງການປັບແຕ່ງຜ່ານ `@zealakit/css-doctor-cli`, ໃນຂະນະທີ່ການສ້າງ CSS chunk ຕອນ build ແມ່ນໜ້າທີ່ຂອງ framework adapters. ໄຟລ໌ native binary ທີ່ສ້າງໄວ້ລ່ວງໜ້າໃນ `@zealakit/css-doctor-binding` ຮອງຮັບ macOS, Linux ແລະ Windows ໂດຍບໍ່ຕ້ອງຕິດຕັ້ງ Rust toolchain.

## Overview

`css-doctor` ແມ່ນຊຸດເຄື່ອງມືວິເຄາະ ແລະ ປັບແຕ່ງ CSS ທີ່ສ້າງຂຶ້ນເທິງແກນ Rust ແບບ native ໂດຍໃຊ້ **LightningCSS AST** ແລະ ເຊື່ອມຕໍ່ກັບ Node.js ຜ່ານ **NAPI-RS**.

ມັນຖືກອອກແບບມາສຳລັບທີມທີ່ຕ້ອງການຫຼາຍກວ່າການ minify: ກວດຈັບ selector ທີ່ມີບັນຫາ, ຊອກຫາ CSS ທີ່ບໍ່ໄດ້ໃຊ້, ເຂົ້າໃຈ page coverage, ແຍກຕົວແປ ແລະ ແບ່ງ stylesheet ທີ່ໃຫຍ່ເກີນໄປໂດຍບໍ່ທຳລາຍ scoped styles ຂອງ framework.

ໂປຣເຈັກນີ້ມາພ້ອມກັບ CLI ແບບ zero-config, native binding ແລະ adapter ຫຼັກສຳລັບ Vite, Next.js, Nuxt, Remix ແລະ Rsbuild.

## Features

### Native Rust performance

ການ parse CSS, ການດຶງ selector, ການວິນິດໄສ ແລະ ການແຍກລ້ວນແຕ່ເຮັດວຽກຢູ່ໃນ Rust core. ຊັ້ນ Node.js ເປັນພຽງຂົວເຊື່ອມ NAPI-RS ບາງໆ, ດັ່ງນັ້ນການວິເຄາະຈຶ່ງຍັງໄວເຖິງແມ່ນວ່າຈະໃຊ້ກັບ stylesheet ຂະໜາດໃຫຍ່.

### Zero-config CLI

ເອີ້ນໃຊ້ `css-doctor` ໄດ້ທັນທີດ້ວຍ `npx` ຫຼື ຕິດຕັ້ງເປັນ dev dependency. CLI ທີ່ເຜີຍແຜ່ໄດ້ bundle ບັນດາ JavaScript dependencies (ລວມທັງຕົວຊ່ວຍພາຍໃນ `@zealakit/css-doctor-shared`); ມີພຽງ native binding ເທົ່ານັ້ນທີ່ຍັງຄົງເປັນ dynamic require ຕອນ runtime. `@zealakit/css-doctor-shared` ຫຼື `css-doctor-shared` ເອງຈະບໍ່ຖືກເຜີຍແຜ່ຂຶ້ນ npm ເລີຍ.

### Comprehensive diagnostics + CSS Health Score

CLI ລາຍງານ:

- ຄຳເຕືອນ syntax;
- rule ວ່າງ ຫຼື dead rule;
- selector ທີ່ຊ້ຳກັນ;
- stylesheet ທີ່ໃຫຍ່ເກີນໄປ ແລະ ເກນຈຳນວນ selector;
- ຈຳນວນ selector, ຈຳນວນ rule, declaration ແລະ ເວລາໃນການວິເຄາະ;
- **CSS Health Score** ທີ່ແນ່ນອນ (0–100) ຕາມຫ້າມິຕິທີ່ມີນ້ຳໜັກ;
- **baseline ແລະ ການກວດຈັບ regression** (`baseline` / `diff`) ສຳລັບ CI quality gates;
- **optimization intelligence** (`optimize` / `split` / `fix`) ພ້ອມຄຳອະທິບາຍ, ຕົວຢ່າງ dry-run ແລະ autofix ແບບ Safe;
- ຜົນລັບ JSON ທີ່ມີໂຄງສ້າງສຳລັບ CI pipelines (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` ຈັດການ NAPI binary ທີ່ສ້າງໄວ້ລ່ວງໜ້າສຳລັບ:

| ແພລດຟອມ | ສະຖາປັດຕະຍະກຳ | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

ບໍ່ຈຳເປັນຕ້ອງມີ Rust toolchain ໃນແພລດຟອມທີ່ຮອງຮັບ.

### Framework-aware CSS optimization

ແພັກເກດການເຊື່ອມຕໍ່ຮອງຮັບການແຍກຕາມ page-coverage, size budgets, ການແຍກຕົວແປ CSS, ການລຶບ dead-code ແລະ ການຈັດການ CSS Modules ແລະ scoped styles ຂອງ framework ຢ່າງປອດໄພ.

## Quick start — CLI

CLI ຄອບຄຸມ**ການວິນິດໄສແບບ static**, Health Score, baseline/regression, ຕົວຢ່າງການປັບແຕ່ງ dry-run ແລະ autofix ແບບ Safe. ການ**ສ້າງ CSS ຕອນ build** (ການຝັງ chunk ເຂົ້າ HTML/JS) ຍັງຄົງເປັນໜ້າທີ່ຂອງ framework adapters.

ຄູ່ມື CLI ສະບັບເຕັມ: [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md).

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

ສະຄຣິບ `package.json` ທາງເລືອກ:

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

ໂໝດ Web (ຄ່າເລີ່ມຕົ້ນ) ໃຫ້ບໍລິການໜ້າຈໍລາຍງານ React ຢູ່ທີ່ `127.0.0.1:4193` (ມີ port ສຳຮອງ) ແລະ **ບໍ່** ຕ້ອງການ Tauri ຫຼື Rust. ໂໝດ Desktop ຈະເປີດ Tauri shell ທີ່ build ໄວ້ສະເພາະເມື່ອສົ່ງ `--desktop` ເທົ່ານັ້ນ — ເບິ່ງ [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) ແລະ [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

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

| Flag | ຈຸດປະສົງ |
| --- | --- |
| `-j, --json` | ສົ່ງອອກເອກະສານ JSON ທີ່ໝັ້ນຄົງ (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | ແຈ້ງເຕືອນ / ແຮງກົດດັນຂະໜາດເມື່ອໄຟລ໌ມີຫຼາຍກວ່າ `<n>` selectors |
| `--fail-under <n>` | (`check` / `health`) ອອກດ້ວຍລະຫັດ `1` ເມື່ອຄະແນນລວມຕ່ຳກວ່າ `<n>` |
| `--fail-on-regression` | (`diff`) ອອກດ້ວຍລະຫັດ `1` ເມື່ອສະຖານະແມ່ນ `regressed` ຫຼື `mixed` |
| `--max-size-increase <n%>` | (`diff`) ລົ້ມເຫຼວເມື່ອຂະໜາດ CSS ລວມເພີ່ມຂຶ້ນເກີນຂີດຈຳກັດ |
| `-v, --version` | ພິມເວີຊັນຂອງ CLI |
| `-h, --help` | ພິມຄຳແນະນຳ |

ສິ່ງທີ່ `check` ລາຍງານ: `syntax`, `empty-rule`, `duplicate-selector`, ບັນຫາ `threshold` ທາງເລືອກ, ພ້ອມຄະແນນ `health` ລວມ. ລະຫັດອອກ `0` ເມື່ອທຸກໄຟລ໌ທີ່ກົງກັນຖືກວິເຄາະແລ້ວ (ອະນຸຍາດໃຫ້ມີຄຳເຕືອນ); `1` ເມື່ອເກີດຄວາມຜິດພາດໃນການຕັ້ງຄ່າ/ອ່ານ/ວິເຄາະ ຫຼື ບໍ່ຜ່ານເກນ `--fail-under`.

`health` ໃຫ້ຄະແນນຄວາມຊັບຊ້ອນຂອງ selector, ການຊ້ຳກັນ, ປະສິດທິພາບຂະໜາດ, dead CSS ແລະ ຄວາມສອດຄ່ອງຂອງຕົວແປ. ມັນເປັນສັນຍານດ້ານຄຸນນະພາບ — ບໍ່ແມ່ນການຮັບປະກັນຄວາມຖືກຕ້ອງຕອນ runtime ຫຼື ການສະແດງຜົນ.

### Baselines and regression

ບັນທຶກ snapshot ທີ່ມີເວີຊັນໄວ້ໃນ `.css-doctor/baseline.json` (ບໍ່ມີໂຄ້ດ CSS ຕົ້ນສະບັບ), ຈາກນັ້ນປຽບທຽບ pull requests ດ້ວຍ `css-doctor diff`:

1. ຢູ່ `main`: `css-doctor baseline create "src/**/*.css"` ແລະ commit ໄຟລ໌.
2. ຢູ່ PRs: `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. ຫຼັງຈາກການປ່ຽນແປງ CSS ທີ່ຕັ້ງໃຈ: ສ້າງໃໝ່ ແລະ commit baseline ທີ່ອັບເດດແລ້ວ.

ການຕັ້ງຄ່າໂປຣເຈັກທາງເລືອກ: `.css-doctor/config.json` (flags ຂອງ CLI ທັບຄ່າ config, config ທັບຄ່າເລີ່ມຕົ້ນ). Framework adapters ຍັງສືບຕໍ່ໃຊ້ health engine ຮ່ວມກັນ; ການເກັບຮັກສາ baseline ຍັງຄົງເປັນໜ້າທີ່ຂອງ CLI/CI.

### Optimization intelligence

`optimize` / `split` ອະທິບາຍການຕັດສິນໃຈຂອງ pipeline (page coverage, size budget, ການແຍກຕົວແປ, ການລຶບ dead-code, minify) ຈາກ metadata ທີ່ວັດແທກໄດ້ — ບໍ່ເຄີຍສ້າງ coverage ປອມຂຶ້ນມາ. ຕົວຊີ້ວັດແຍກ bytes ທີ່**ຖືກກຳຈັດ** ອອກຈາກ bytes ທີ່**ຖືກຈັດສັນໃໝ່** ເຊິ່ງເກີດຈາກການແຍກ. `fix` ນຳໃຊ້ສະເພາະການປ່ຽນແປງ AST ແບບ **Safe** ຕາມຄ່າເລີ່ມຕົ້ນ (`dead.empty-rule`, `duplicate.declaration`); ກົດ Review/Unsafe ຈະຖືກລະບຸໄວ້ແຕ່ຈະບໍ່ຖືກນຳໃຊ້ແບບງຽບໆເລີຍ. Dry-run ບໍ່ເຄີຍຂຽນໄຟລ໌ຕົ້ນສະບັບ ຫຼື build artifacts.

ຕົວຢ່າງຜົນລັບໃນ terminal:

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

| Framework / ເຄື່ອງມື | ແພັກເກດ | ການຕິດຕັ້ງ |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) | ຕິດຕັ້ງອັດຕະໂນມັດຜ່ານ dependency |

ແຕ່ລະແພັກເກດມີເອກະສານຄົບ 9 ພາສາຢູ່ໃນ `docs/packages/<pkg>/overview.<locale>.md` ແລະ ບັດ npm ສະຫຼຸບສັ້ນໆຢູ່ທີ່ `packages/<pkg>/README.md`.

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
| Vite / Astro / TanStack | ມີ | ມີ | ມີ | ມີ |
| Next.js | ມີ | ມີ | ມີ | ມີ |
| Nuxt 4 | ມີ | ມີ | ມີ | ມີ |
| Rsbuild / Rspack | ມີ | ມີ | ມີ | ມີ |
| Remix 3 runtime | ບໍ່ມີ | ມີ | ມີ | ບໍ່ມີ |

Remix 3 ບໍ່ມີກຣາຟຄວາມສຳພັນ page-to-CSS ຕອນ build. Middleware ຂອງມັນໃຊ້ `sizeBudget`, `isolateVariables`, `minify` ແລະ response cache ແທນ page coverage ຕອນ runtime.

### Selector analysis (GUI)

`css-doctor gui` ດຳເນີນການກວດສອບໜຶ່ງຄັ້ງ, ແນບພາກສ່ວນ `selectorAnalysis` ທີ່ມີເວີຊັນ (Core matching) ແລະ ເປີດ Selector Explorer. ນີ້ແມ່ນການວິເຄາະແບບ **static** — ເບິ່ງ [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) ສຳລັບຄວາມຄອບຄຸມຂອງໝວດໝູ່, ນິຍາມຕົວຊີ້ວັດ ແລະ ຂໍ້ຈຳກັດ. JSON ປົກກະຕິຂອງ `css-doctor check` ຈະບໍ່ປ່ຽນແປງເວັ້ນເສຍແຕ່ຜູ້ເອີ້ນໃຊ້ຈະແນບພາກສ່ວນດັ່ງກ່າວ.

### Known limitations

- Class helpers (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — ຕັ້ງຄ່າ `classHelpers` ເພື່ອເພີ່ມຂອງທ່ານເອງ) ຈະຖືກແກ້ໄຂເມື່ອອາກິວເມັນເປັນ literals; ຕົວລະບຸ ແລະ ຊື່ທີ່ interpolate ຈະຖືກລາຍງານເປັນຫຼັກຖານທີ່ບໍ່ຮູ້ຈັກ. ໃຫ້ລະບຸ `pageUsage` / `forceCommon` ສຳລັບກໍລະນີເຫຼົ່ານັ້ນ.
- CSS Modules ຈະຖືກແຍກຕາມການໃຊ້ງານໃນ Vite, Next ແລະ Rsbuild ເມື່ອ bundler ເປີດເຜີຍແຜນທີ່ class ພາຍໃນ -> ທີ່ສົ່ງອອກ (`cssModules: false` ເພື່ອປິດ). Assets ທີ່ບໍ່ສາມາດຈັບຄູ່ scoped classes ທັງໝົດໄດ້ (ຕົວຢ່າງ Rspack native CSS Modules) ຍັງຈະຖືກຂ້າມໄປ.
- Path aliases ຂອງ Next ແມ່ນໄດ້ມາຈາກ `paths` ໃນ `tsconfig`/`jsconfig` ແລະ `exports` ຂອງ workspace; alias ແບບກຳນົດເອງອື່ນໆຕ້ອງການ `pageUsage` ຢ່າງຊັດເຈນ.
- `pageCoverage.removeUnusedMinConfidence: "high"` ຈະລຶບສະເພາະ selectors ທີ່ runtime coverage (`runtimeUnused`) ຢືນຢັນວ່າບໍ່ໄດ້ໃຊ້; ຄ່າເລີ່ມຕົ້ນ `"medium"` ຍັງຮັກສາການລຶບແບບ static ເທົ່ານັ້ນຄືປັດຈຸບັນ.
- `pageCoverage.matching: "precise"` ຈະລຶບ compound selectors (`.btn.primary`) ໃນໜ້າທີ່ຂາດ class ທີ່ຈຳເປັນໃດໜຶ່ງ. ຄ່າເລີ່ມຕົ້ນແມ່ນ `"conservative"`.
- ການຂຽນຄືນ CSS asset ທີ່ມີ content-hash ອາດເຮັດໃຫ້ hash ຊື່ໄຟລ໌ຕົ້ນສະບັບລ້າສະໄໝຫຼັງຈາກອັບເດດ CSS ໃນບ່ອນ (adapters ຈະສ້າງໄຟລ໌ chunk ທີ່ມີ hash ເພີ່ມເຕີມສຳລັບຜົນລັບທີ່ແຍກອອກ).
- `minify: false` ປິດການ minify ຂອງ LightningCSS ພາຍໃນ css-doctor; ຕົວຫຍໍ້ CSS ຂອງ host bundler (Vite/Next/Rsbuild) ອາດຍັງ minify ຢູ່ເວັ້ນເສຍແຕ່ຈະປິດເຊັ່ນກັນ.
- Native bindings ທີ່ສ້າງໄວ້ລ່ວງໜ້າໄດ້ຮັບການກວດສອບແລ້ວສຳລັບຫ້າ triples ທີ່ເຜີຍແຜ່ໄວ້ຂ້າງເທິງ; ປັດຈຸບັນ CI ກຳລັງ build ແລະ ທົດສອບ host triple ຂອງ Ubuntu runner.

ການກຽມຄວາມພ້ອມສຳລັບການປ່ອຍລຸ້ນ: ເບິ່ງ [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| ຕົວເລືອກ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | ເປີດໃຊ້ການຈັດປະເພດ coverage ຕາມ route. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | ອັດຕາສ່ວນໜ້າຕ່ຳສຸດ (`0.0`–`1.0`) ສຳລັບ common CSS. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Selectors ຫຼື classes ທີ່ບັງຄັບໃຫ້ຢູ່ໃນ common chunk. |
| `sizeBudget.enabled` | `boolean` | `true` | ເປີດໃຊ້ການແຍກຕາມງົບປະມານ byte. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | ຈຳນວນ bytes ສູງສຸດຕໍ່ chunk ທີ່ສ້າງອອກ. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | ດຶງຕົວແປ `:root` ແລະ Tailwind `@theme` ອອກກ່ອນ. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` ລຶບ compound ທີ່ຂາດ class ທີ່ຈຳເປັນ. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | ຄວາມໝັ້ນໃຈຕ່ຳສຸດສຳລັບການລຶບ dead-code (`"high"` ຕ້ອງການ `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | ຊື່ຟັງຊັນທີ່ຖືກແກ້ໄຂເປັນ class helpers. |
| `cssModules` | `boolean` | `true` | ແຍກ CSS Modules ຕາມການໃຊ້ງານ (Vite, Next, Rsbuild). |
| `minify` | `boolean` | production/build value | Minify CSS ທີ່ສ້າງອອກດ້ວຍ LightningCSS. |
| `report` | `boolean` | `true` | ພິມການວິນິດໄສ coverage ແລະ ການແຍກ. |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | ຂ້າມ assets ທີ່ກົງກັນ. |

ເບິ່ງເອກະສານພາບລວມຂອງແຕ່ລະ adapter ສຳລັບຊຸດຕົວເລືອກທັງໝົດ.

## License

MIT. ເບິ່ງ [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
