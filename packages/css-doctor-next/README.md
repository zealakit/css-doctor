# @zealakit/css-doctor-next

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.de-DE.md)

Next.js App Router and Pages Router integration for `css-doctor` page-coverage CSS splitting and size-budget optimization.

> **Note**
> `withCssDoctor` preserves your existing `webpack` callback and applies only to the production client build. CSS Modules are skipped automatically, and Turbopack (`--turbopack`) is not supported yet.

## Quick Start

```bash
pnpm add -D @zealakit/css-doctor-next
```

```ts
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  { reactStrictMode: true },
  {
    pageCoverage: { enabled: true, minPageRatio: 0.5 },
    sizeBudget: { enabled: true, maxChunkSize: 40 * 1024, isolateVariables: true },
    report: true,
  },
);
```

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
