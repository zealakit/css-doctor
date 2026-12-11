# css-doctor

[English](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.de-DE.md)

![css-doctor cover](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Diagnostics CSS natifs, découpage intelligent et optimisation de niveau production pour les applications web modernes.

Statut : **`1.2.2` — version stable.**

> **Note**
> `css-doctor` exécute les diagnostics CSS statiques, le Health Score, les seuils baseline/régression et les aperçus d'optimisation via `@zealakit/css-doctor-cli`, tandis que l'émission de chunks CSS au moment du build est gérée par les adaptateurs de framework. Les binaires natifs précompilés dans `@zealakit/css-doctor-binding` couvrent macOS, Linux et Windows sans nécessiter de chaîne d'outils Rust.

## Overview

`css-doctor` est une boîte à outils d'analyse et d'optimisation CSS construite sur un cœur natif Rust utilisant **LightningCSS AST** et exposée à Node.js via **NAPI-RS**.

Elle est conçue pour les équipes qui ont besoin de plus que la minification : détecter les sélecteurs problématiques, trouver le CSS mort, comprendre la couverture par page, isoler les variables et découper les feuilles de style trop volumineuses sans casser les styles scopés des frameworks.

Le projet fournit une CLI sans configuration, un binding natif et des adaptateurs de premier ordre pour Vite, Next.js, Nuxt, Remix et Rsbuild.

## Features

### Native Rust performance

L'analyse syntaxique CSS, l'extraction de sélecteurs, les diagnostics et le découpage s'exécutent dans le cœur Rust. La surface Node.js est un pont NAPI-RS léger, de sorte que l'analyse reste rapide même sur de grandes feuilles de style.

### Zero-config CLI

Exécutez `css-doctor` immédiatement avec `npx`, ou installez-le comme dépendance de développement. La CLI publiée embarque ses dépendances JavaScript (y compris les utilitaires internes `@zealakit/css-doctor-shared`) ; seul le binding natif reste un `require` dynamique à l'exécution. `css-doctor-shared` lui-même n'est jamais publié sur npm.

### Comprehensive diagnostics + CSS Health Score

La CLI signale :

- les avertissements de syntaxe ;
- les règles vides ou mortes ;
- les sélecteurs en double ;
- les feuilles de style trop volumineuses et les seuils de nombre de sélecteurs ;
- le nombre de sélecteurs, de règles, de déclarations et le temps d'analyse ;
- un **CSS Health Score** déterministe (0–100) sur cinq dimensions pondérées ;
- **les lignes de base et la détection de régression** (`baseline` / `diff`) pour les portes de qualité CI ;
- **l'intelligence d'optimisation** (`optimize` / `split` / `fix`) avec explications, aperçus dry-run et corrections automatiques Safe ;
- une sortie JSON structurée pour les pipelines CI (`check`, `health`, `baseline`, `diff`, `optimize`, `fix`).

### Cross-platform native binaries

`@zealakit/css-doctor-binding` résout les binaires NAPI précompilés pour :

| Plateforme | Architecture | Target |
| --- | --- | --- |
| macOS | Apple Silicon | `darwin-arm64` |
| macOS | Intel | `darwin-x64` |
| Linux | x64 glibc | `linux-x64-gnu` |
| Linux | x64 musl | `linux-x64-musl` |
| Windows | x64 MSVC | `win32-x64-msvc` |

Aucune chaîne d'outils Rust n'est requise sur les plateformes prises en charge.

### Framework-aware CSS optimization

Les paquets d'intégration prennent en charge le découpage par couverture de page, les budgets de taille, l'isolation des variables CSS, l'élimination du code mort et la gestion sûre des CSS Modules et des styles scopés des frameworks.

## Quick start — CLI

La CLI couvre les **diagnostics statiques**, le Health Score, les baselines/régressions, les aperçus d'optimisation dry-run et les corrections automatiques Safe. L'**émission CSS au moment du build** (injection HTML/JS des chunks) reste du ressort des adaptateurs de framework.

Guide complet de la CLI : [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md).

### Run without installing

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Install as a dev dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
```

Scripts `package.json` optionnels :

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

### Local report viewer (GUI)

```bash
# Optional package — not required for check/health/optimize/…
pnpm add -D @zealakit/css-doctor-gui @zealakit/css-doctor-cli

css-doctor check "src/**/*.css" --json --save
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop   # optional; requires desktop build
```

Le mode Web (par défaut) sert la console de rapports React sur `127.0.0.1:4193` (avec port de repli) et ne nécessite **pas** Tauri ni Rust. Le mode Desktop lance un shell Tauri compilé uniquement lorsque `--desktop` est passé — voir [`@zealakit/css-doctor-gui`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md), [Report Contract](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) et [GUI Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/gui-release-checklist.md).

### Command cheat sheet

```bash
# Help and version
css-doctor --help
css-doctor --version
css-doctor check --help

# Local GUI (Web report viewer)
css-doctor gui
css-doctor gui --port 4200 --no-open
css-doctor gui --desktop   # requires prior desktop:build

# Single file or multiple paths
css-doctor check src/styles/app.css
css-doctor check src/a.css src/b.css

# Glob — always quote so the shell does not expand first
css-doctor check "src/**/*.css"

# Mix a file and a glob
css-doctor check styles/global.css "components/**/*.css"

# CI: machine-readable JSON (+ optional selector budget)
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500

# CSS Health Score
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression (commit the baseline on main)
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression --max-size-increase 10%

# Optimization intelligence (dry-run by default)
css-doctor optimize "src/**/*.css" --dry-run --explain
css-doctor split "src/**/*.css" --dry-run --page-usage '{"home":["btn"]}'
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule
```

| Option | Rôle |
| --- | --- |
| `-j, --json` | Émettre un document JSON stable (`check`, `health`, `baseline`, `diff`) |
| `--threshold <n>` | Avertir / signaler une pression de taille lorsqu'un fichier dépasse `<n>` sélecteurs |
| `--fail-under <n>` | (`check` / `health`) Quitter avec le code `1` si le score global est inférieur à `<n>` |
| `--fail-on-regression` | (`diff`) Quitter avec le code `1` si le statut est `regressed` ou `mixed` |
| `--max-size-increase <n%>` | (`diff`) Échouer lorsque la taille CSS totale augmente au-delà de la limite |
| `-v, --version` | Afficher la version de la CLI |
| `-h, --help` | Afficher l'aide |

Ce que `check` signale : `syntax`, `empty-rule`, `duplicate-selector`, les problèmes optionnels de `threshold`, plus un score `health` agrégé. Code de sortie `0` lorsque chaque fichier correspondant a été analysé (avertissements autorisés) ; `1` en cas d'erreur de configuration/lecture/analyse ou d'échec du seuil `--fail-under`.

`health` évalue la complexité des sélecteurs, les doublons, l'efficacité de la taille, le CSS mort et la cohérence des variables. C'est un signal de qualité — pas une garantie d'exactitude à l'exécution ou visuelle.

### Baselines and regression

Enregistrez un instantané versionné dans `.css-doctor/baseline.json` (sans code source CSS), puis comparez les pull requests avec `css-doctor diff` :

1. Sur `main` : `css-doctor baseline create "src/**/*.css"` et commitez le fichier.
2. Sur les PRs : `css-doctor diff --fail-on-regression --fail-on-new-errors`.
3. Après des changements CSS intentionnels : recréez et commitez une baseline mise à jour.

Configuration de projet optionnelle : `.css-doctor/config.json` (les options CLI remplacent la config, la config remplace les valeurs par défaut). Les adaptateurs de framework continuent d'utiliser le moteur de santé partagé ; la persistance de la baseline reste du ressort de la CLI/CI.

### Optimization intelligence

`optimize` / `split` expliquent les décisions du pipeline (couverture de page, budget de taille, isolation des variables, suppression du code mort, minification) à partir de métadonnées mesurées — jamais de couverture fabriquée. Les métriques séparent les octets **éliminés** des octets **redistribués** causés par le découpage. `fix` applique uniquement les transformations AST **Safe** par défaut (`dead.empty-rule`, `duplicate.declaration`) ; les règles Review/Unsafe sont listées mais jamais appliquées silencieusement. Dry-run n'écrit jamais de fichiers source ni d'artefacts de build.

Exemple de sortie terminal :

```text
css-doctor v1.2.2 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
```

## Framework integrations

| Framework / outil | Paquet | Installation |
| --- | --- | --- |
| Vite, React, Vue, Svelte, TanStack | [`@zealakit/css-doctor-vite`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-vite/overview.fr-FR.md) | `pnpm add -D @zealakit/css-doctor-vite` |
| Next.js App/Pages Router | [`@zealakit/css-doctor-next`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-next/overview.fr-FR.md) | `pnpm add -D @zealakit/css-doctor-next` |
| Nuxt 4 | [`@zealakit/css-doctor-nuxt`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-nuxt/overview.fr-FR.md) | `pnpm add -D @zealakit/css-doctor-nuxt` |
| Remix 3 | [`@zealakit/css-doctor-remix`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-remix/overview.fr-FR.md) | `pnpm add @zealakit/css-doctor-remix` |
| Rsbuild / Rspack | [`@zealakit/css-doctor-rsbuild`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-rsbuild/overview.fr-FR.md) | `pnpm add -D @zealakit/css-doctor-rsbuild` |
| CLI | [`@zealakit/css-doctor-cli`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | `pnpm add -D @zealakit/css-doctor-cli` |
| Native binding | [`@zealakit/css-doctor-binding`](https://github.com/zealakit/css-doctor/blob/main/docs/packages/binding/overview.fr-FR.md) | Installé transitivement |

Chaque paquet dispose d'une documentation complète en 9 langues dans `docs/packages/<pkg>/overview.<locale>.md` et d'une fiche npm concise dans `packages/<pkg>/README.md`.

### Vite

```ts
// vite.config.ts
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
      minify: true,
      report: true,
    }),
  ],
});
```

### Next.js

```js
// next.config.mjs
import { withCssDoctor } from "@zealakit/css-doctor-next";

export default withCssDoctor(
  {
    reactStrictMode: true,
  },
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
    minify: true,
    report: true,
  },
);
```

### Adapter capabilities

| Adaptateur | Page coverage | Size budget | Variables isolation | Dead code |
| --- | --- | --- | --- | --- |
| Vite / Astro / TanStack | Oui | Oui | Oui | Oui |
| Next.js | Oui | Oui | Oui | Oui |
| Nuxt 4 | Oui | Oui | Oui | Oui |
| Rsbuild / Rspack | Oui | Oui | Oui | Oui |
| Remix 3 runtime | Non | Oui | Oui | Non |

Remix 3 ne possède pas de graphe de dépendances page-to-CSS au moment du build. Son middleware utilise `sizeBudget`, `isolateVariables`, `minify` et un cache de réponse au lieu de la couverture de page à l'exécution.

### Selector analysis (GUI)

`css-doctor gui` exécute une vérification, attache une section `selectorAnalysis` versionnée (correspondance de base) et ouvre le Selector Explorer. Il s'agit d'une analyse **statique** — voir [Selector Analysis](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) pour la couverture des catégories, les définitions de métriques et les limitations. Le JSON standard de `css-doctor check` reste inchangé à moins qu'un appelant n'attache la section.

### Known limitations

- Les helpers de classes (`cn`, `clsx`, `cva`, `tv`, `twMerge`, ... — définissez `classHelpers` pour ajouter les vôtres) sont résolus lorsque leurs arguments sont des littéraux ; les identifiants et noms interpolés sont signalés comme preuves inconnues. Fournissez `pageUsage` / `forceCommon` pour ces cas.
- Les CSS Modules sont découpés selon l'usage dans Vite, Next et Rsbuild lorsque le bundler expose la table de correspondance classe locale -> émise (`cssModules: false` le désactive). Les ressources dont toutes les classes scopées ne peuvent pas être mappées (par exemple les CSS Modules natifs de Rspack) restent ignorées.
- Les alias de chemin Next proviennent de `paths` dans `tsconfig`/`jsconfig` et des `exports` du workspace ; d'autres alias personnalisés nécessitent un `pageUsage` explicite.
- `pageCoverage.removeUnusedMinConfidence: "high"` supprime uniquement les sélecteurs que la couverture à l'exécution (`runtimeUnused`) a confirmés comme inutilisés ; la valeur par défaut `"medium"` conserve la suppression purement statique actuelle.
- `pageCoverage.matching: "precise"` supprime les sélecteurs composés (`.btn.primary`) sur les pages où il manque une classe requise. La valeur par défaut est `"conservative"`.
- Les réécritures de ressources CSS avec hachage de contenu peuvent laisser le hachage du nom de fichier d'origine obsolète après des mises à jour CSS sur place (les adaptateurs émettent des fichiers de chunk hachés supplémentaires pour la sortie découpée).
- `minify: false` désactive la minification LightningCSS dans css-doctor ; les minificateurs CSS du bundler hôte (Vite/Next/Rsbuild) peuvent toujours minifier sauf s'ils sont également désactivés.
- Les bindings natifs précompilés sont vérifiés pour les cinq triplets publiés listés ci-dessus ; la CI compile et teste actuellement le triplet hôte du runner Ubuntu.

Préparation de version : voir [Release Checklist](https://github.com/zealakit/css-doctor/blob/main/docs/releases/release-checklist.md).

## Configuration reference

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `pageCoverage.enabled` | `boolean` | `true` | Activer la classification de couverture par route. |
| `pageCoverage.minPageRatio` | `number` | `0.5` | Ratio minimal de pages (`0.0`–`1.0`) pour le CSS commun. |
| `pageCoverage.forceCommon` | `string[]` | `[]` | Sélecteurs ou classes forcés dans le chunk commun. |
| `sizeBudget.enabled` | `boolean` | `true` | Activer le découpage par budget d'octets. |
| `sizeBudget.maxChunkSize` | `number` | `60 * 1024` | Nombre maximal d'octets par chunk émis. |
| `sizeBudget.isolateVariables` | `boolean` | `true` | Extraire d'abord les variables `:root` et Tailwind `@theme`. |
| `pageCoverage.matching` | `"conservative" \| "precise"` | `"conservative"` | `"precise"` supprime les composés manquant une classe requise. |
| `pageCoverage.removeUnusedMinConfidence` | `"low" \| "medium" \| "high"` | `"medium"` | Confiance minimale pour supprimer le code mort (`"high"` requiert `runtimeUnused`). |
| `classHelpers` | `string[]` | `cn`, `clsx`, `cva`, … | Noms de fonctions résolus comme helpers de classes. |
| `cssModules` | `boolean` | `true` | Découper les CSS Modules par usage (Vite, Next, Rsbuild). |
| `minify` | `boolean` | production/build value | Minifier le CSS émis avec LightningCSS. |
| `report` | `boolean` | `true` | Afficher les diagnostics de couverture et de découpage. |
| `exclude` | `(string \| RegExp)[]` | CSS Modules safety rules | Ignorer les ressources correspondantes. |

Consultez la documentation générale de chaque adaptateur pour l'ensemble complet des options.

## License

MIT. Voir [LICENSE](https://github.com/zealakit/css-doctor/blob/main/LICENSE).
