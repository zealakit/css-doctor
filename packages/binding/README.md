# @zealakit/css-doctor-binding

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.vi-VN.md) · [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.zh-CN.md) · [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ru-RU.md) · [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.es-ES.md) · [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.lo-LA.md) · [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.de-DE.md)

Native NAPI-RS bindings for the `css-doctor` LightningCSS engine with prebuilt binaries for macOS (`darwin-arm64`, `darwin-x64`), Linux (`linux-x64-gnu`, `linux-x64-musl`), and Windows (`win32-x64-msvc`).

> **Note**
> `@zealakit/css-doctor-binding` is a low-level native Node.js addon. For terminal diagnostics, use `@zealakit/css-doctor-cli`; for build-time CSS chunk emission, use a framework adapter such as `@zealakit/css-doctor-vite` or `@zealakit/css-doctor-next`.

## Quick Install & Usage

```bash
pnpm add @zealakit/css-doctor-binding
```

```ts
import { analyzeCss } from "@zealakit/css-doctor-binding";

const analysis = analyzeCss(".card { color: red; }");
console.log(analysis.stats.selectorCount);
```

---

### 👉 [Read full documentation](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.en-US.md)

---

## License

MIT. See [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
