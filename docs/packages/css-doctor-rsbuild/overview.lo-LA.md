# @zealakit/css-doctor-rsbuild

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ການເຊື່ອມຕໍ່ Rsbuild/Rspack ສຳລັບ `css-doctor` ເພື່ອແຍກ CSS ຕາມ page coverage ແລະ size budget.

> **Note**
> ປລັກອິນນີ້ເຮັດວຽກໃນລະຫວ່າງ production build ກັບ Rspack bundler. CSS Modules ແລະ scoped styles ຂອງ framework ຈະບໍ່ຖືກແກ້ໄຂ.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-rsbuild
```

## Usage

```ts
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { pluginCssDoctor } from "@zealakit/css-doctor-rsbuild";

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginCssDoctor({
      pageCoverage: { enabled: true, minPageRatio: 0.5 },
      sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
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
| `pageUsage` | scanned | ແຜນທີ່ page-to-class ແບບກຳນົດເອງ (ທາງເລືອກ); ຈະຖືກລວມກັບການສະແກນ entrypoint. |
| `onDiagnostics` | — | Callback ທີ່ຮັບການວິນິດໄສ build; ຂໍ້ຜິດພາດຈະຖືກບັນທຶກໄວ້ ແລະ ບໍ່ໂຍນ exception. |
| `exclude` | CSS Modules safety | ຂ້າມ CSS assets ທີ່ກົງກັນ. |

## Safety and limitations

- ສຳລັບ production build ເທົ່ານັ້ນ; ເຮັດວຽກກັບ Rspack bundler.
- ຂອບເຂດ peer `@rsbuild/core >=1` ຍັງຄົງກວ້າງ.
- CSS Modules ແລະ scoped styles ຂອງ framework ຈະບໍ່ຖືກແກ້ໄຂ.
- `minify: false` ຊ່ວຍໃຫ້ຜົນລັບຂອງ LightningCSS ອ່ານງ່າຍ; ຕົວຫຍໍ້ CSS ຂອງ Rspack ອາດບໍ່ສາມາດເອົາອອກໄດ້ສະເໝີ — ຄວນປິດການຫຍໍ້ CSS ຂອງ host ໃນການຕັ້ງຄ່າ Rsbuild ເມື່ອຕ້ອງການ asset ທີ່ອ່ານງ່າຍ.

## Full documentation

ພາບລວມໂຄງການ: [css-doctor](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md)

## License

MIT. ເບິ່ງ [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
