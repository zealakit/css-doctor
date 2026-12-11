# @zealakit/css-doctor-shared

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-shared/overview.de-DE.md)

ຕົວຊ່ວຍບໍລິສຸດສຳລັບໃຊ້ພາຍໃນເທົ່ານັ້ນ ທີ່ແບ່ງປັນໂດຍ framework adapters ຂອງ `css-doctor`.

> **Note**
> ແພັກເກັດນີ້ບໍ່ໄດ້ເຜີຍແຜ່ໄປຍັງ npm. ມັນເປັນ workspace package ສ່ວນຕົວ: ການ build ໃນ monorepo ໃຊ້ `workspace:*`, ແລະແພັກເກັດທີ່ເຜີຍແຜ່ໄດ້ (CLI, Vite, Next, Rsbuild) ຈະລວມຕົວຊ່ວຍເຫຼົ່ານີ້ເຂົ້າໃນ `dist/` ຂອງຕົນເອງ. ຜູ້ໃຊ້ປາຍທາງບໍ່ຈຳເປັນຕ້ອງ resolve `@zealakit/css-doctor-shared`.

## Overview

ແພັກເກັດນີ້ **ບໍ່** hook ເຂົ້າກັບ bundler ແລະ **ບໍ່** ເອີ້ນ native binding. ມັນເກັບໄວ້ພຽງແຕ່ logic ທີ່ Vite, Next, ແລະ Rsbuild ໃຊ້ຮ່ວມກັນຢູ່ແລ້ວ:

- ການສະແກນ literal `class` / `className` / `classList`
- ການຈັບຄູ່ຮູບແບບ include/exclude
- ການຈຳກັດຂອບເຂດ `minPageRatio` / `maxChunkSize`
- ການແປງຂໍ້ຜິດພາດເປັນຂໍ້ຄວາມ

ແພັກເກັດ adapter ຍັງຄົງເປັນເຈົ້າຂອງ lifecycle, ການສ້າງ asset, ແລະ route graphs.

## Development

```bash
pnpm --filter @zealakit/css-doctor-shared build
pnpm --filter @zealakit/css-doctor-shared test
```

ຜູ້ໃຊ້ລະບຸແພັກເກັດນີ້ໃນ `devDependencies` (`workspace:*`) ແລະໝາຍເປັນ `noExternal` ໃນ `tsup` ເພື່ອໃຫ້ production bundles ສົມບູນໃນຕົວເອງ.

## License

MIT. ເບິ່ງ [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
