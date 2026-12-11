# @zealakit/css-doctor-remix

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Middleware ສຳລັບ Remix 3 asset server ເພື່ອປັບປຸງ CSS ໃນເວລາ runtime.

> **Note**
> Remix 3 ບໍ່ມີ route-to-CSS graph ໃນເວລາ build, ດັ່ງນັ້ນ `pageCoverage` ຈຶ່ງບໍ່ຮອງຮັບ. ການແບ່ງຕາມ size-budget ອາດສ້າງຫຼາຍ chunk ພາຍໃນ, ແຕ່ `withCssDoctorAssets` ຍັງສົ່ງຄືນ CSS response ດຽວທີ່ເຊື່ອມຕໍ່ກັນສຳລັບ URL ທີ່ຮ້ອງຂໍ.

## Installation

```bash
pnpm add @zealakit/css-doctor-remix
```

## Usage

```ts
import { createAssetServer } from "remix/assets";
import { withCssDoctorAssets } from "@zealakit/css-doctor-remix";

const baseAssets = createAssetServer({
  basePath: "/assets",
  rootDir: process.cwd(),
  allowFiles: ["app/**/public/**", "app/routes.ts"],
  allowPackages: ["remix"],
});

export const assets = withCssDoctorAssets(baseAssets, {
  sizeBudget: {
    enabled: true,
    maxChunkSize: 30 * 1024,
    isolateVariables: true,
  },
  minify: process.env.NODE_ENV === "production",
  cache: { enabled: true, maxEntries: 100 },
  exclude: [/\.module\.(css|scss)$/],
});
```

## Options

| ຕົວເລືອກ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- |
| `sizeBudget.enabled` | `true` | ເປີດໃຊ້ການແບ່ງຕາມ byte budget. |
| `sizeBudget.maxChunkSize` | `60 * 1024` | ຂະໜາດ byte ສູງສຸດຕໍ່ chunk ທີ່ສ້າງອອກ. |
| `sizeBudget.isolateVariables` | `true` | ແຍກຕົວປ່ຽນ `:root` ແລະ `@theme` ອອກກ່ອນ. |
| `minify` | production | ບີບອັດ CSS ທີ່ສ້າງອອກດ້ວຍ LightningCSS. |

## Safety and limitations

- ບໍ່ມີ `pageCoverage`: Remix 3 ບໍ່ມີ route-to-CSS graph ໃນເວລາ build.
- ການແບ່ງຕາມ size-budget ອາດສ້າງຫຼາຍ chunk ພາຍໃນ, ແຕ່ middleware ຍັງສົ່ງຄືນ **CSS response ດຽວທີ່ເຊື່ອມຕໍ່ກັນ** ສຳລັບ URL ທີ່ຮ້ອງຂໍ (variables + body parts). ລູກຂ່າຍຈະບໍ່ໄດ້ຮັບ HTTP URL ແຍກຕ່າງຫາກຕໍ່ແຕ່ລະສ່ວນ.
- ປັບປຸງ response `text/css` GET ທີ່ສຳເລັດ ແລະ fallback ກັບໄປຫາ response ເດີມເມື່ອເກີດຂໍ້ຜິດພາດ.
- ໃຊ້ LRU cache ຕາມ URL, ETag ຕົ້ນສະບັບ ແລະ content hash.
- ໂຫຼດ stylesheet module ສະເພາະໜ້າຈາກ controller actions, ບໍ່ແມ່ນໃນ document head ທົ່ວໄປ.

## Full documentation

ເບິ່ງ[ພາບລວມໂຄງການ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) ແລະ [README](https://github.com/zealakit/css-doctor/blob/main/README.md) ສຳລັບລາຍລະອຽດເຕັມ.

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
