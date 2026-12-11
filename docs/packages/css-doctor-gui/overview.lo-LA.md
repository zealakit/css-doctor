# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

ຕົວເບິ່ງ **ລາຍງານການໃຊ້ງານ CSS class** ແບບ local ສຳລັບ CSS Doctor.

UI ໜ້າດຽວທີ່ເນັ້ນໃສ່ຄວາມຖີ່ຂອງ class ແລະ ຈຳນວນການປາກົດຕໍ່ໄຟລ໌ຈາກ JSON ຂອງ CLI `check`. ສາມາດຕິດຕັ້ງເພີ່ມເຕີມຄຽງຄູ່ກັບ `@zealakit/css-doctor-cli` ແລ້ວເປີດດ້ວຍ `css-doctor gui`. ເບິ່ງ [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md).

> **Note**
> **ບໍ່ມີ** ແພັກເກັດ npm ທີ່ຊື່ວ່າ `css-doctor`. ຊື່ຄຳສັ່ງແມ່ນ `css-doctor` ຈາກ `@zealakit/css-doctor-cli`.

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

`css-doctor gui` ຈະເອີ້ນໃຊ້ CLI `check` ທີ່ມີຢູ່ໜຶ່ງຄັ້ງສະເໝີ (ຍົກເວັ້ນເມື່ອທ່ານສົ່ງ `--report` ເພື່ອໂຫຼດໄຟລ໌ JSON ລ່ວງໜ້າໂດຍບໍ່ຕ້ອງວິເຄາະ), ຈາກນັ້ນຈຶ່ງເປີດຕົວເບິ່ງພ້ອມລາຍງານຂອງຮອບນັ້ນ.

### CSS pattern resolution

ໃຊ້ສັນຍາທີ່ຮູ້ຈັກໂຄງການແບບດຽວກັນກັບຄຳສັ່ງ CLI ອື່ນໆທີ່ອ່ານ config, ແລ້ວຄົ້ນຫາໄຟລ໌ຜ່ານຕົວຊ່ວຍ `resolveCssFiles`:

1. ຮູບແບບທີ່ສົ່ງໃຫ້ `css-doctor gui …`
2. ຫຼື `patterns` ໃນ `.css-doctor/config.json`
3. ຫຼື `config.patterns` ທີ່ເກັບໄວ້ໃນ baseline ຂອງໂຄງການ (ເມື່ອມີຢູ່)
4. ຫຼື ຕົວເລືອກທຳອິດທີ່ກົງກັບໄຟລ໌: `src/**/*.css`, `styles/**/*.css`, `*.css`, ແລ້ວ `**/*.css` (ການຂ້າມແບບດຽວກັນກັບ `check`: `node_modules`, `.git`)

ຖ້າຍັງບໍ່ມີຫຍັງກົງກັນ, ການກວດສອບຕອນເລີ່ມຕົ້ນຈະລົ້ມເຫຼວພ້ອມຂໍ້ຜິດພາດທີ່ແກ້ໄຂໄດ້. ແຜງຄວບຄຸມຈະສະແດງຂໍ້ຜິດພາດນັ້ນ — ມັນຈະບໍ່ສະແດງລາຍງານເກົ່າແບບງຽບໆເປັນການເຮັດວຽກປັດຈຸບັນ.

ທ່ານຍັງສາມາດເອີ້ນໃຊ້ binary ຂອງແພັກເກັດໂດຍກົງໄດ້ (ຕົວເບິ່ງເທົ່ານັ້ນ; ບໍ່ມີການກວດສອບອັດຕະໂນມັດ):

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

- Frontend ບໍ່ເຄີຍ import API ຂອງ Node, NAPI, ຫຼື Tauri.
- GUI ບໍ່ສ້າງ ຫຼື ອັບໂຫຼດລາຍງານ.
- ໂໝດ Web **ບໍ່** ຕ້ອງການ Tauri.
- ໂໝດ Desktop ໃຊ້ Node server + SPA ຕົວດຽວກັນຄືນໃໝ່; ການວິເຄາະຍັງຄົງເຮັດວຽກໜຶ່ງຄັ້ງໃນ CLI ກ່ອນເປີດ.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | ເລີ່ມ Web runtime; ສົ່ງຄືນ `{ url, host, port, close }` |
| `launchDesktopApp()` | ເປີດແອັບ/ໄບນາຣີ Desktop ເມື່ອ build ແລ້ວ |
| `resolveDesktopApp()` | ຊອກຫາເສັ້ນທາງ Desktop ໂດຍບໍ່ເປີດ |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- ຜູກກັບ `127.0.0.1` (ພອດເລີ່ມຕົ້ນ `4193`, ສຳຮອງ `4194–4293` ເວັ້ນເສຍແຕ່ໃຊ້ strict ຫຼືກຳນົດເອງ).
- ໃຫ້ບໍລິການ `dist/` ສຳລັບ production ແລະ JSON APIs ຈາກ `dist-server/`.
- ປິດການເຮັດວຽກຢ່າງປອດໄພດ້ວຍ Ctrl+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` ເປີດແອັບ/ໄບນາຣີທີ່ build ແລ້ວ; ມັນ**ບໍ່** fallback ກັບໄປຫາ Web.
- ການວິເຄາະຍັງຄົງເຮັດວຽກໜຶ່ງຄັ້ງໃນ CLI ກ່ອນເປີດ (ບໍ່ມີການກວດສອບຮອບທີສອງ).

## Security model

- ຕ້ອງການ Loopback Host.
- ບໍ່ມີ CORS (ບໍ່ເຄີຍຕັ້ງ `Access-Control-Allow-Origin`).
- ບໍ່ເປີດ API ທີ່ປ່ຽນແປງຂໍ້ມູນສຳລັບຈັດການລາຍງານ.
- ບລັອກ static path traversal.
- Log ບໍ່ເຄີຍມີເນື້ອໃນລາຍງານ; ເສັ້ນທາງຈະຖືກຕັດໃຫ້ເຫຼືອພຽງ basename.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | ການສະແດງສັນຍະລັກຂອງ `classes` / `ids` / `tags` / `attributes` ຈາກ Core |
| Created In | ເສັ້ນທາງໄຟລ໌ນິຍາມຈາກ `analyzeCss` (ບໍ່ເຄີຍຄາດເດົາຈາກບ່ອນໃຊ້ງານ) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` ຈາກການສະແກນ markup ຂອງ `css-doctor gui` |

ການກົງກັນຂອງ class / id / tag / attribute ແບບ literal ຖືກຢືນຢັນແລ້ວ. Pseudo-states (`:hover`, `:focus`), `cn`/`clsx`, ແລະ CSS Modules locals ຈະບໍ່ຖືກນັບເປັນການໃຊ້ງານ.

ການ Refresh ໃນ UI ຈະດຶງລາຍງານຂອງ session ຄືນໃໝ່ເທົ່ານັ້ນ. ມັນບໍ່ວິເຄາະ CSS ຄືນໃໝ່.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | ສົ່ງ globs ຫຼື ຕັ້ງຄ່າ `patterns` ໃນ `.css-doctor/config.json` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Build ໃໝ່/ຕິດຕັ້ງໃໝ່ເພື່ອໃຫ້ມີ `dist/` ທີ່ແພັກໄວ້ |
| Port in use | ລະເວັ້ນ `--port` ເພື່ອໃຊ້ພອດສຳຮອງ, ຫຼື ໃຊ້ `--strict-port` + ປ່ອຍພອດໃຫ້ວ່າງ |
| `--desktop` fails | Build ແອັບ desktop, ຫຼື ລະເວັ້ນ `--desktop` ເພື່ອໃຊ້ Web |

## Compatibility

- ຮອງຮັບ CLI report JSON `schemaVersion: 1` ເທົ່ານັ້ນ (ເວີຊັນທີ່ບໍ່ຮອງຮັບຈະລົ້ມເຫຼວຢ່າງປອດໄພ).
- ຄວນຈັບຄູ່ກັບ `@zealakit/css-doctor-cli` ໃນເວີຊັນ minor ດຽວກັນເມື່ອເປັນໄປໄດ້.
