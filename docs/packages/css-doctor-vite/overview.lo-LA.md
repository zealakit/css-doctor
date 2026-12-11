# @zealakit/css-doctor-vite

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ປລັກອິນ Vite/Rollup ສຳລັບ `css-doctor` ເພື່ອປັບແຕ່ງ CSS ຕາມ page coverage ແລະ size budget.

> **Note**
> Lazy route chunks ເຮັດໃຫ້ການວິເຄາະ page coverage ມີປະສິດທິພາບ. CSS Modules ແລະ Vue scoped styles ຖືກປົກປ້ອງໂດຍອັດຕະໂນມັດ, ແລະ CSS ສະເພາະໜ້າຈະຖືກໂຫຼດດ້ວຍ page-chunk loader ຂະໜາດນ້ອຍ.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-vite
```

## Usage

```ts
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
      report: true,
    }),
  ],
});
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ເປີດໃຊ້ການຈັດປະເພດ page/class coverage. |
| `pageCoverage.minPageRatio` | `0.5` | ອັດຕາສ່ວນຂັ້ນຕ່ຳ (0.0-1.0) ສຳລັບ common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selector ຫຼື class ທີ່ບັງຄັບໃຫ້ຢູ່ໃນ common CSS. |
| `sizeBudget.enabled` | `true` | ເປີດໃຊ້ການແບ່ງຕາມຂີດຈຳກັດ byte. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | ຈຳນວນ byte ສູງສຸດຕໍ່ chunk ທີ່ສ້າງອອກມາ. |
| `sizeBudget.isolateVariables` | `true` | ແຍກຕົວປ່ຽນ `:root` ແລະ `@theme` ອອກກ່ອນ. |
| `minify` | production | ຫຍໍ້ຂະໜາດ CSS ທີ່ສ້າງອອກມາດ້ວຍ LightningCSS. |
| `report` | `true` | ສະແດງການວິນິດໄສ coverage ແລະ chunk. |
| `exclude` | CSS Modules safety | ຂ້າມ CSS assets ທີ່ກົງກັນ. |

## Safety and limitations

- ຮອງຮັບ Vite, React, Vue, Svelte, Astro, TanStack Start, ແລະ TanStack Router.
- Lazy route chunks ເຮັດໃຫ້ page coverage ມີປະສິດທິພາບ.
- CSS Modules ແລະ Vue scoped styles ຖືກປົກປ້ອງ; page CSS ຖືກໂຫຼດໂດຍ page-chunk loader ຂະໜາດນ້ອຍ.

## Full documentation

ພາບລວມໂຄງການ: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md)

## License

MIT. ເບິ່ງ [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
