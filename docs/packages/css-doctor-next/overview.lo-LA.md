# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ການເຊື່ອມຕໍ່ Next.js App Router ແລະ Pages Router ສຳລັບ `css-doctor`.

> **Note**
> `withCssDoctor` ຮັກສາ callback `webpack` ທີ່ມີຢູ່ແລ້ວ ແລະ ນຳໃຊ້ສະເພາະກັບ production client build ເທົ່ານັ້ນ. CSS Modules ຈະຖືກຂ້າມອັດຕະໂນມັດ ແລະ Turbopack (`--turbopack`) ຍັງບໍ່ທັນຮອງຮັບເທື່ອ.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-next
```

## Usage

```ts
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  { reactStrictMode: true },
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
    report: true,
  },
);
```

## Options

| ຕົວເລືອກ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ເປີດໃຊ້ການຈັດປະເພດ page/class coverage. |
| `pageCoverage.minPageRatio` | `0.5` | ອັດຕາສ່ວນຂັ້ນຕ່ຳ (0.0-1.0) ສຳລັບ common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selector ຫຼື class ທີ່ບັງຄັບໃຫ້ຢູ່ໃນ common CSS. |
| `sizeBudget.enabled` | `true` | ເປີດໃຊ້ການແບ່ງຕາມ byte budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | ຂະໜາດ byte ສູງສຸດຕໍ່ chunk ທີ່ສ້າງອອກ. |
| `sizeBudget.isolateVariables` | `true` | ແຍກຕົວປ່ຽນ `:root` ແລະ `@theme` ອອກກ່ອນ. |
| `minify` | production | ບີບອັດ CSS ທີ່ສ້າງອອກດ້ວຍ LightningCSS. |
| `report` | `true` | ພິມຜົນການວິເຄາະ coverage ແລະ chunk. |
| `exclude` | CSS Modules safety | ຂ້າມ CSS asset ທີ່ກົງກັນ. |

## Safety and limitations

- ຮັກສາ callback `webpack` ທີ່ມີຢູ່ແລ້ວ ແລະ ນຳໃຊ້ສະເພາະກັບ production client build.
- CSS Modules ຈະຖືກຂ້າມອັດຕະໂນມັດ; common chunk ຍັງຄົງເຊື່ອມຕໍ່ຜ່ານ `@import` wrapper.
- **ຍັງບໍ່** ຮອງຮັບ Turbopack ເທື່ອ. `withCssDoctor` ເຊື່ອມຕໍ່ກັບ webpack client production compilation ເທົ່ານັ້ນ; ການ build ດ້ວຍ `--turbopack` ຈະບໍ່ແລ່ນ CSS splitting.
- ຂອບເຂດ peer `next >=13` ຖືກກຳນົດໃຫ້ກວ້າງໂດຍຕັ້ງໃຈ.

## Full documentation

ເບິ່ງ[ພາບລວມໂຄງການ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) ແລະ [README](https://github.com/zealakit/css-doctor/blob/main/README.md) ສຳລັບລາຍລະອຽດເຕັມ.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
