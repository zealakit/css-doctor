# @zealakit/css-doctor-nuxt

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

ໂມດູນ Nuxt 4 ຢ່າງເປັນທາງການສຳລັບ `css-doctor`.

> **Note**
> ໂມດູນນີ້ເຮັດວຽກສະເພາະກັບ production client build ເທົ່ານັ້ນ; Nitro SSR ຈະບໍ່ຖືກແກ້ໄຂເລີຍ. Vue scoped styles ຈະຖືກຂ້າມອັດຕະໂນມັດ ແລະ ຄ່າເລີ່ມຕົ້ນ `maxChunkSize` ຂອງໂມດູນ Nuxt ແມ່ນ `30 * 1024` byte.

## Installation

```bash
pnpm add -D @zealakit/css-doctor-nuxt
```

## Usage

```ts
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  modules: ["@zealakit/css-doctor-nuxt"],
  css: [
    "~/assets/styles-tailwind.css",
    "~/assets/styles-custom.scss",
  ],
  cssDoctor: {
    pageCoverage: { enabled: true, minPageRatio: 0.5 },
    sizeBudget: { enabled: true, maxChunkSize: 30 * 1024, isolateVariables: true },
    minify: true,
    report: true,
  },
  vite: { plugins: [tailwindcss()] },
});
```

## Options

| ຕົວເລືອກ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- |
| `pageCoverage.enabled` | `true` | ເປີດໃຊ້ການຈັດປະເພດ page/class coverage. |
| `pageCoverage.minPageRatio` | `0.5` | ອັດຕາສ່ວນຂັ້ນຕ່ຳ (0.0-1.0) ສຳລັບ common chunk. |
| `pageCoverage.forceCommon` | `[]` | Selector ຫຼື class ທີ່ບັງຄັບໃຫ້ຢູ່ໃນ common CSS. |
| `sizeBudget.enabled` | `true` | ເປີດໃຊ້ການແບ່ງຕາມ byte budget. |
| `sizeBudget.maxChunkSize` | `30 * 1024` | ຂະໜາດ byte ສູງສຸດຕໍ່ chunk ທີ່ສ້າງອອກ. |
| `sizeBudget.isolateVariables` | `true` | ແຍກຕົວປ່ຽນ `:root` ແລະ `@theme` ອອກກ່ອນ. |
| `minify` | production | ບີບອັດ CSS ທີ່ສ້າງອອກດ້ວຍ LightningCSS. |
| `report` | `true` | ພິມຜົນການວິເຄາະ coverage ແລະ chunk. |

## Safety and limitations

- ແລ່ນສະເພາະສຳລັບ production client build ເທົ່ານັ້ນ; Nitro SSR ບໍ່ຖືກແກ້ໄຂ.
- Vue scoped styles ຈະຖືກຂ້າມ ແລະ common chunk ຈະຖືກໂຫຼດຜ່ານຄຳສັ່ງ `@import` ຕາມລຳດັບ.
- ຄ່າເລີ່ມຕົ້ນ `maxChunkSize` ຂອງໂມດູນ Nuxt ແມ່ນ `30 * 1024` byte.

## Full documentation

ເບິ່ງ[ພາບລວມໂຄງການ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) ແລະ [README](https://github.com/zealakit/css-doctor/blob/main/README.md) ສຳລັບລາຍລະອຽດເຕັມ.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
