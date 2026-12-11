---
name: readme-system
description: >-
  Use when creating, editing, translating, or reviewing css-doctor documentation across
  README.md, docs/overview/, docs/specs/, docs/releases/, docs/packages/, and
  packages/*/README.md npm cards. Enforces the 9-locale standard, unwrapped prose,
  absolute GitHub URLs, and scripts/check-readmes.mjs parity.
---

# README & 9-Locale Documentation System

`css-doctor` follows the Zealakit 9-locale documentation standard (`en-US`, `vi-VN`, `zh-CN`, `ru-RU`, `es-ES`, `ja-JP`, `lo-LA`, `fr-FR`, `de-DE`).

Read `scripts/check-readmes.mjs` before changing documentation structure. It is the source of truth; update it whenever the doc layout changes.

## Directory Structure

- `README.md` at repo root is a relative short overview at root `README.md`.
- `README.md` is the concise English landing page with cover image (`?raw=true`), status line, `> **Note**`, quick install, 1-language-per-line links to `docs/overview/overview.<locale>.md` (no `(locale)` suffix), package links, and links to `docs/specs/README.md` and `docs/releases/changelog.md`.
- `docs/overview/overview.<locale>.md` (9 files): full project overview in all 9 locales.
- `docs/specs/README.md` + `docs/specs/<spec>/<spec>.<locale>.md` (18 files): `report-contract` and `selector-analysis` across all 9 locales.
- `docs/releases/*.md` (6 files): English-only release history and checklists (`changelog.md`, `gui-changelog.md`, `gui-release-checklist.md`, `gui-release-readiness.md`, `release-candidate-audit.md`, `release-checklist.md`).
- `docs/packages/<pkg>/overview.<locale>.md` (81 files): full 9-locale package docs for all 9 subpackages (`binding`, `cli`, `css-doctor-gui`, `css-doctor-next`, `css-doctor-nuxt`, `css-doctor-remix`, `css-doctor-rsbuild`, `css-doctor-shared`, `css-doctor-vite`).
- `packages/<pkg>/README.md` (9 files): real (non-symlink) concise English npm cards linking to all 9 `docs/packages/<pkg>/overview.<locale>.md` URLs on GitHub. Legacy `README_VI.md` and `README_CN.md` files are forbidden.

## Formatting & Translation Rules

1. `.oxfmtrc.json` sets `"proseWrap": "never"`.
2. Every paragraph must be a single continuous line (no hard-wrapped paragraph lines).
3. Keep headings identical in English across all 9 locales in `overview/` and `specs/` so fragment anchors match.
4. Keep fenced code blocks, table column counts, and fixed inline-code/numeric table cells identical across locales.
5. Never translate programming keywords, code identifiers, Rust crate names, `@zealakit/*` package names, CLI flags, or file paths.
6. Use absolute `https://github.com/zealakit/css-doctor/blob/main/...` URLs everywhere outside `docs/specs/README.md`; append `?raw=true` to image URLs.

## Verification

Run `pnpm readme:check` (also wired into `pnpm check`) and `pnpm format:check` after any documentation change.
