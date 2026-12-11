# @zealakit/css-doctor-cli

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/cli/overview.de-DE.md)

![css doctor](https://github.com/zealakit/css-doctor/blob/main/assets/images/css-doctor-cover.jpg?raw=true)

Diagnostics en ligne de commande pour les fichiers CSS à l'aide du moteur natif `css-doctor`.

> **Note**
> `@zealakit/css-doctor-cli` fournit l'exécutable `css-doctor` pour les diagnostics en terminal, le Health Score, les seuils baseline/régression et les aperçus d'optimisation. L'émission de chunks CSS au moment du build pour les bundles de production est gérée par les adaptateurs de framework (`@zealakit/css-doctor-vite`, `@zealakit/css-doctor-next`, `@zealakit/css-doctor-nuxt`, `@zealakit/css-doctor-remix`, `@zealakit/css-doctor-rsbuild`).

## What it does

`css-doctor check` lit un ou plusieurs fichiers CSS, les analyse avec le moteur natif LightningCSS et affiche un rapport dans le terminal (ou du JSON pour la CI).

C'est un outil de **diagnostic**. Il ne réécrit **pas** les fichiers, ne minifie pas le CSS et ne découpe pas les feuilles de style par page. Utilisez les adaptateurs Vite / Next / Nuxt / Rsbuild / Remix pour l'optimisation au build.

La CLI signale :

| Kind | Meaning |
| --- | --- |
| `syntax` | Avertissements d'analyseur / syntaxe provenant de LightningCSS |
| `empty-rule` | Règles sans déclarations ni règles imbriquées (candidates au code mort) |
| `duplicate-selector` | Le même texte de sélecteur apparaît dans plusieurs règles |
| `threshold` | Le nombre de sélecteurs dans un fichier dépasse `--threshold` |

## Requirements

- Node.js **≥ 18**
- Un binaire natif `@zealakit/css-doctor-binding` pris en charge (téléchargé avec le paquet sur macOS / Linux / Windows x64)

## Installation

### One-off run (no install)

```bash
npx @zealakit/css-doctor-cli check "src/**/*.css"
```

### Project dependency

```bash
pnpm add -D @zealakit/css-doctor-cli

# or
npm install -D @zealakit/css-doctor-cli
yarn add -D @zealakit/css-doctor-cli
```

Après installation, le binaire `css-doctor` est disponible via :

```bash
pnpm exec css-doctor --help
# npm
npx css-doctor --help
```

### package.json script

```json
{
  "scripts": {
    "css:check": "css-doctor check \"src/**/*.css\"",
    "css:check:ci": "css-doctor check \"src/**/*.css\" --json --threshold 500"
  }
}
```

```bash
pnpm css:check
```

## Quick start

```bash
# Help / version
css-doctor --help
css-doctor --version
css-doctor check --help
css-doctor health --help

# Single file
css-doctor check src/styles/app.css

# Multiple files
css-doctor check src/a.css src/b.css

# Glob — quote the pattern so the shell does not expand it first
css-doctor check "src/**/*.css"

# Mix paths and globs
css-doctor check styles/global.css "components/**/*.css"

# CSS Health Score (polished report)
css-doctor health "src/**/*.css"
css-doctor health "src/**/*.css" --json
css-doctor health "src/**/*.css" --fail-under 80
css-doctor check "src/**/*.css" --fail-under 85

# Baseline + regression
css-doctor baseline create "src/**/*.css"
css-doctor baseline show
css-doctor diff "src/**/*.css" --fail-on-regression

# Optimization intelligence
css-doctor optimize "src/**/*.css" --dry-run --explain --json
css-doctor split "src/**/*.css" --dry-run
css-doctor fix --list
css-doctor fix "src/**/*.css" --dry-run --rule dead.empty-rule

# Local report viewer (optional package)
pnpm add -D @zealakit/css-doctor-gui
css-doctor gui
css-doctor gui --port 4173 --no-open --strict-port
css-doctor gui --desktop
```

## Command: `gui`

Ouvre la visionneuse de rapports optionnelle **css-doctor-gui**. La CLI n'analyse pas le CSS pour cette commande ; elle charge un rapport déjà produit (ou vous permet d'en ouvrir un dans l'interface).

### Install (optional)

```bash
pnpm add -D @zealakit/css-doctor-gui
# npm: npm install -D @zealakit/css-doctor-gui
```

`@zealakit/css-doctor-gui` est une dépendance peer **optionnelle** de `@zealakit/css-doctor-cli`. Les commandes existantes (`check`, `health`, …) fonctionnent sans elle.

### Usage

```bash
css-doctor gui
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --report ./report.json
css-doctor gui --desktop
```

| Option | Behavior |
| --- | --- |
| `-p, --port <number>` | Demande un port d'écoute (par défaut `4193` avec repli) |
| `--host <host>` | Hôte de liaison (par défaut `127.0.0.1`) |
| `--no-open` | Ne pas ouvrir de navigateur |
| `--strict-port` | Échouer si le port demandé est occupé |
| `-r, --report <path>` | Précharger un rapport JSON CLI (mode Web) |
| `--desktop` | Lancer l'application Desktop optionnelle (sans repli Web) |

**Web** est le runtime par défaut et ne nécessite ni Tauri ni Rust. **Desktop** nécessite un build desktop préalable (ou `CSS_DOCTOR_GUI_DESKTOP`).

Conservez l'analyse pour la visionneuse avec `--save` / `--out` de la CLI (voir [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md)).

## Command: `check`

```text
css-doctor check [patterns...] [options]
```

| Argument / option | Description |
| --- | --- |
| `patterns...` | Un ou plusieurs chemins de fichiers CSS ou motifs glob. **Requis.** |
| `-j, --json` | Affiche un document JSON `CheckReport` structuré sur stdout |
| `--threshold <n>` | Avertit lorsqu'un fichier contient plus de `<n>` sélecteurs (`n` entier ≥ 0) |
| `--fail-under <n>` | Quitte avec `1` lorsque le Health Score global est inférieur à `<n>` (0–100) |
| `-v, --version` | Affiche la version de la CLI (option globale) |
| `-h, --help` | Affiche l'aide |

### Glob tips

- Mettez les globs entre guillemets : `"src/**/*.css"`. Un `*` non protégé peut être développé par votre shell avant que `css-doctor` ne voie le motif.
- `node_modules` et `.git` sont ignorés automatiquement.
- Les chemins littéraux contenant des caractères glob (par exemple `src/[slug].css`) fonctionnent toujours lorsqu'ils sont passés comme chemin de fichier existant.

### Class helpers and unknown evidence

L'analyse des sources résout les appels à `clsx`, `cn`, `cx`, `classnames`, `classNames`, `twMerge`, `twJoin`, `cva` et `tv`. Définissez `classHelpers` dans `.css-doctor/config.json` pour utiliser vos propres noms :

```json
{ "classHelpers": ["cn", "tw"] }
```

Les littéraux de chaîne, parties statiques de gabarits et tableaux sont confirmés comme utilisés. Les clés d'objet (`{ "is-active": on }`) comptent comme utilisation possible. Les identifiants, appels et noms interpolés ne peuvent pas être résolus et sont signalés par fichier comme *unknown evidence* (`classUsage.unknownEvidenceByFile`). L'accès dynamique aux CSS Modules (`styles[x]`) est signalé de la même façon.

### Runtime coverage (`coverage import`)

Importez la couverture CSS du navigateur comme preuve d'exécution :

```bash
css-doctor coverage import coverage/*.json \
  --route-map routes.json --build-id "$GIT_SHA"
```

Entrées acceptées : export Chrome DevTools Coverage, sortie `page.coverage.stopCSSCoverage()` de Puppeteer/Playwright (`text` de la feuille de style requis), les fichiers propres du helper Playwright, et l'utilisation de règles CDP avec `styleSheets`. `routes.json` associe des motifs d'URL aux routes de l'application (`*`, `:id` et `[id]` correspondent à un segment, `**` au reste) : `{ "/blog/*": "/blog/[id]" }`.

Les résultats sont fusionnés dans `.css-doctor/coverage.json` par route + build id. Un sélecteur est *used* si au moins une exécution importée l'a utilisé, et *never used* uniquement si toutes les exécutions couvertes l'ont manqué. Les entrées d'un autre build id ou dont la feuille de style a changé sont signalées comme avertissements périmés et ne sont jamais appliquées silencieusement. Les plages sont associées aux règles en localisant les règles dans le texte CSS compilé (sans source maps).

Activez-le dans `.css-doctor/config.json` (`"coverage": true`, ou un chemin personnalisé). `css-doctor gui` combine alors les preuves d'exécution avec la correspondance statique via les règles de verdict du Core : un hit d'exécution rend un sélecteur `used` (confiance élevée), un sélecteur qu'aucune route couverte n'a atteint devient `unused` (confiance élevée au lieu de moyenne), et chaque ligne de sélecteur liste ses `sources` (`static`, `runtime`). `check`, `health` et `optimize` ne consomment pas encore la couverture.

Enregistrez la couverture depuis les tests Playwright :

```ts
import { collectCssCoverage } from "@zealakit/css-doctor-cli/playwright";

await collectCssCoverage(page, async () => {
  await page.goto("http://localhost:3000/blog/42");
});
```

### Example terminal output

```text
css-doctor v1.0.0 · check
patterns src/**/*.css
────────────────────────────────────────────────────────────────
 SUCCESS  src/styles/app.css · 12.4 KB
  selectors 184 · rules 132 · declarations 421
  analysis 3.2 ms · read 0.8 ms · total 4.0 ms
  Top selectors
    #app .card:hover
    .nav-link.is-active
    …

 WARNING  src/legacy.css · 48.1 KB
  selectors 612 · rules 540 · declarations 1 204
  Diagnostics
    • empty-rule — Rule ".unused" has no declarations…
    • duplicate-selector — Selector ".btn" is defined in multiple rules…
────────────────────────────────────────────────────────────────
 files 2 · analyzed 2 · issues 2 · …
```

Badges de statut :

| Status | When |
| --- | --- |
| `SUCCESS` | Fichier analysé ; aucun problème |
| `WARNING` | Fichier analysé ; problèmes syntax / empty-rule / duplicate / threshold détectés |
| `ERROR` | Impossible de lire ou d'analyser le fichier, ou échec d'initialisation |

## CI and JSON output

```bash
css-doctor check "src/**/*.css" --json
css-doctor check "src/**/*.css" -j --threshold 500
```

`--json` affiche un `CheckReport` stable (`schemaVersion: 1`) avec :

- `success` — `true` uniquement lorsque l'initialisation a réussi et que chaque fichier correspondant a été analysé
- `errors` — messages d'erreur fatale d'initialisation (aucun motif, aucune correspondance, échec de chargement du binding, …)
- `files[]` — chemin, taille, durées, `issues` et `result` natif lorsque `ok` par fichier
- `summary` — compteurs agrégés (fichiers, sélecteurs, avertissements, durées, …)

Redirigez ou enregistrez le rapport :

```bash
css-doctor check "src/**/*.css" --json > css-doctor-report.json
```

### Exit codes (`check`)

| Code | Meaning |
| --- | --- |
| `0` | Initialisation OK et chaque fichier correspondant lu + analysé (avertissements autorisés) |
| `1` | Erreur fatale d'initialisation, aucune correspondance, binding natif impossible à charger, échec de lecture/analyse d'un fichier ou échec de `--fail-under` |

Les avertissements et indications **ne** font pas échouer le processus sauf si vous définissez aussi `--fail-under`. Utilisez `--json` et inspectez `summary.issues` / `files[].issues` pour des seuils CI sur les avertissements.

`check --json` inclut également un champ agrégé `health` (CSS Health Score).

## Command: `health`

```text
css-doctor health [patterns...] [options]
```

Évalue un **CSS Health Score** déterministe (0–100) selon cinq dimensions :

| Dimension | Weight | Measures |
| --- | ---: | --- |
| Selector Complexity | 20% | Spécificité élevée, combinateurs/imbrication profonds, chaînes longues |
| Duplicate Rules | 20% | Sélecteurs répétés / déclarations dupliquées dans une règle |
| CSS Size Efficiency | 20% | Feuilles volumineuses, règles lourdes, pression du nombre de sélecteurs |
| Dead CSS | 25% | Règles vides, rejets syntaxiques récupérables |
| Variable Consistency | 15% | Doublons / manque d'usage de `var()`, mélange de nommage (heuristique) |

Notes : **A** 90–100 · **B** 80–89 · **C** 70–79 · **D** 60–69 · **F** 0–59.

| Option | Description |
| --- | --- |
| `-j, --json` | JSON de santé stable (`schemaVersion: 1`) |
| `--threshold <n>` | Correspond à la pression de taille native `manySelectors` |
| `--fail-under <n>` | Quitte avec `1` lorsque le score global est `< n` (seuil CI) |

Le score ne garantit **pas** l'exactitude visuelle. Les constats sur les variables inutilisées et les `var()` inter-fichiers sont marqués `heuristic` lorsque les preuves statiques sont incomplètes. Le CSS mort par utilisation de page nécessite toujours les adaptateurs / `pageUsage`.

### GitHub Actions sketch

```yaml
- name: CSS diagnostics
  run: pnpm exec css-doctor check "src/**/*.css" --json --threshold 800

- name: CSS health gate
  run: pnpm exec css-doctor health "src/**/*.css" --fail-under 80

- name: CSS regression gate
  run: pnpm exec css-doctor diff "src/**/*.css" --fail-on-regression --fail-on-new-errors
```

Initialisez et committez `.css-doctor/baseline.json` sur la branche par défaut avant d'activer le seuil de régression. Gardez `.css-doctor/config.json` committable lorsqu'il est partagé ; ne committez **pas** `.css-doctor/reports/` (généré par `--save` / `css-doctor gui` — déjà couvert par le `.gitignore` du dépôt).

## Command: `baseline`

```text
css-doctor baseline create|show|validate|remove [options]
```

Crée une baseline JSON versionnée (par défaut `.css-doctor/baseline.json`) contenant :

- versions du schéma / de l'outil et horodatage de création ;
- Health Scores global et par dimension ;
- compteurs agrégés de taille / règles / déclarations ;
- empreintes de contenu par fichier (aucun source CSS stocké) ;
- empreintes de diagnostic ignorant le décalage des numéros de ligne.

| Subcommand | Purpose |
| --- | --- |
| `create [patterns...]` | Analyse le CSS et écrit la baseline (`-o/--output` pour un chemin personnalisé) |
| `show` | Affiche les métadonnées et scores de la baseline |
| `validate` | Vérifie la compatibilité du schéma (échec strict vs avertissement souple de version d'outil) |
| `remove` | Supprime le fichier baseline |

## Command: `diff`

```text
css-doctor diff [patterns...] [options]
```

Compare l'analyse actuelle à une baseline enregistrée et classe le statut en `healthy` | `improved` | `regressed` | `mixed` | `inconclusive`.

| Option | Description |
| --- | --- |
| `-b, --baseline <path>` | Chemin de la baseline (par défaut `.css-doctor/baseline.json`) |
| `--fail-on-regression` | Quitte avec `1` lorsque le statut est `regressed` ou `mixed` |
| `--fail-on-new-errors` | Quitte avec `1` lorsque de nouveaux diagnostics d'erreur apparaissent |
| `--fail-on-new-diagnostics` | Quitte avec `1` lorsqu'un nouveau diagnostic apparaît |
| `--max-size-increase <n%>` | Échoue lorsque les octets CSS totaux augmentent au-delà du pourcentage |
| `--max-new-errors <n>` | Échoue lorsque le nombre de nouvelles erreurs dépasse `<n>` |
| `--max-new-warnings <n>` | Échoue lorsque le nombre de nouveaux avertissements dépasse `<n>` |
| `--min-score <n>` | Échoue lorsque le score global actuel est inférieur à `<n>` |
| `--score-tolerance <n>` | Ignore les écarts de score dans la tolérance absolue |
| `-v, --verbose` | Listes de fichiers / diagnostics plus longues |
| `-j, --json` | JSON de régression stable (`schemaVersion: 1`) |

La correspondance des diagnostics utilise les empreintes `code|path|selector|severity` afin que l'insertion de lignes en haut d'un fichier ne marque pas chaque constat ultérieur comme nouveau.

### Project config

`.css-doctor/config.json` optionnel :

```json
{
  "baseline": ".css-doctor/baseline.json",
  "patterns": ["src/**/*.css"],
  "regression": {
    "enabled": true,
    "scoreTolerance": 1,
    "sizeIncreasePercent": 10,
    "maxNewErrors": 0,
    "maxNewWarnings": 5
  },
  "qualityGates": {
    "minScore": 85,
    "maxSizeIncreasePercent": 10,
    "failOnRegression": true
  }
}
```

**Priorité :** options CLI > fichier de configuration > valeurs par défaut intégrées.

### Exit codes (`diff` / `baseline`)

| Code | Meaning |
| --- | --- |
| `0` | Commande réussie et seuils de qualité configurés respectés |
| `1` | Baseline manquante/invalide, échec d'analyse ou seuil de qualité non respecté |

## Command: `optimize` / `split`

```text
css-doctor optimize|split [patterns...] [options]
```

Exécute le pipeline natif à deux niveaux (couverture par page → budget de taille) et affiche un **rapport d'optimisation** avec des décisions structurées.

| Option | Description |
| --- | --- |
| `--dry-run` | Aperçu uniquement (par défaut sauf `--write`) |
| `--write --out-dir <dir>` | Émet les fichiers CSS de chunks sous `<dir>` |
| `--explain` / `-v` | Affiche plus de détails sur les décisions |
| `--diff` | Diff unifié concis entre source et CSS émis |
| `--page-usage <json>` | Carte Route → class pour couverture / DCE |
| `--min-page-ratio <n>` | Seuil commun (0–1) |
| `--max-chunk-size <bytes>` | Budget de taille |
| `--no-page-coverage` / `--no-size-budget` / `--no-isolate-variables` / `--no-minify` | Désactive des étapes |
| `-j, --json` / `--report <path>` | JSON stable (`schemaVersion: 1`) |

**Métriques :** `bytesEliminated` est mesuré par rapport à une charge utile de référence (équivalent commun / minifié). `redistributedBytes` comptabilise la duplication due au découpage — la somme des chunks par rapport à l'entrée n'est **pas** présentée comme une économie.

## Command: `fix`

```text
css-doctor fix [patterns...] [options]
css-doctor fix --list
```

| Option | Description |
| --- | --- |
| `--list` | Affiche le catalogue de correctifs avec les niveaux de sûreté |
| `--dry-run` | Aperçu (par défaut sauf `--write`) |
| `--write` | Applique atomiquement les correctifs Safe aux fichiers sources |
| `--rule <id>` | Limite aux identifiants de règle sélectionnés (répétable) |
| `--backup` | Écrit `.bak` avant modification |
| `--diff` | Aperçu diff unifié |
| `-j, --json` | JSON stable |

### Autofix safety

| Level | Default | Examples |
| --- | --- | --- |
| Safe | Appliqué avec `--write` | `dead.empty-rule`, `duplicate.declaration` |
| Review | Jamais silencieux | `duplicate.selector` |
| Unsafe | Jamais appliqué | `variable.unused-definition` |

Les transformations Safe utilisent des réécritures AST LightningCSS et préservent la cascade dans les conditions documentées.

## Safety and limitations

- Nom du binaire : `css-doctor` (champ `bin` du paquet).
- La CLI **analyse** et **note** le CSS. Le découpage par couverture de page, les budgets de taille et l'isolation des variables pour les bundles de production relèvent des adaptateurs de framework.
- Les CSS Modules / l'utilisation dynamique de classes sont hors du champ des vérifications statiques ; ils concernent les plugins de build.
- Le binding natif doit se résoudre pour votre plateforme ; aucune toolchain Rust n'est requise lorsqu'un binaire précompilé est disponible.

## Full documentation

Consultez la [documentation du projet](https://github.com/zealakit/css-doctor/blob/main/README.md) et l'[aperçu complet](https://github.com/zealakit/css-doctor/blob/main/docs/overview/overview.fr-FR.md).
