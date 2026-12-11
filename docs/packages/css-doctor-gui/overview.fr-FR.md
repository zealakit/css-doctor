# @zealakit/css-doctor-gui

[English](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/packages/css-doctor-gui/overview.de-DE.md)

Visionneuse locale de **rapports d'utilisation des classes CSS** pour CSS Doctor.

Interface monopage centrée sur la fréquence des classes et le nombre d'occurrences par fichier à partir du JSON de `check` du CLI. Installez-la en option à côté de `@zealakit/css-doctor-cli`, puis ouvrez-la avec `css-doctor gui`. Voir [`docs/report-contract.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md).

> **Note**
> Il n'existe **aucun** paquet npm nommé `css-doctor`. Le nom de l'exécutable est `css-doctor`, fourni par `@zealakit/css-doctor-cli`.

## Install

```bash
pnpm add -D @zealakit/css-doctor-gui
# with the CLI executable:
pnpm add -D @zealakit/css-doctor-cli @zealakit/css-doctor-gui
```

## Usage

```bash
css-doctor gui
css-doctor gui "src/**/*.css"
css-doctor gui --port 4173
css-doctor gui --no-open
css-doctor gui --strict-port
css-doctor gui --desktop
```

`css-doctor gui` exécute toujours le `check` CLI existant une fois (sauf si vous passez `--report` pour précharger un fichier JSON sans analyser), puis ouvre la visionneuse avec le rapport de cette exécution.

### CSS pattern resolution

Même contrat adapté au projet que les autres commandes CLI lisant la configuration, puis découverte des fichiers via le helper `resolveCssFiles` existant :

1. Motifs passés à `css-doctor gui …`
2. Sinon `patterns` dans `.css-doctor/config.json`
3. Sinon `config.patterns` stocké dans la baseline du projet (si présent)
4. Sinon le premier candidat documenté qui correspond à des fichiers : `src/**/*.css`, `styles/**/*.css`, `*.css`, puis `**/*.css` (mêmes exclusions que `check` : `node_modules`, `.git`)

Si rien ne correspond encore, la vérification au démarrage échoue avec une erreur actionnable. Le tableau de bord affiche cette erreur — il n'affiche pas silencieusement un ancien rapport comme exécution courante.

Vous pouvez aussi exécuter directement le binaire du paquet (visionneuse uniquement ; pas de vérification automatique) :

```bash
pnpm exec css-doctor-gui --help
```

## Architecture

```text
css-doctor gui (CLI)
  → runCheck once
  → write .css-doctor/reports/check-gui-startup.json (+ check-latest on success; gitignored)
  → startGuiServer({ reportPath })
       → React SPA reads GET /api/report
```

- Le frontend n'importe jamais les API Node, NAPI ou Tauri.
- L'interface graphique ne génère ni ne téléverse aucun rapport.
- Le mode Web ne nécessite **pas** Tauri.
- Le mode Desktop réutilise le même serveur Node de production + SPA ; l'analyse s'exécute toujours une seule fois dans le CLI avant le lancement.

### Public API (for CLI)

| Export | Role |
| --- | --- |
| `startGuiServer(options)` | Démarre le runtime Web ; retourne `{ url, host, port, close }` |
| `launchDesktopApp()` | Lance l'application/binaire Desktop une fois compilé |
| `resolveDesktopApp()` | Résout le chemin Desktop sans le lancer |

## Web mode (default)

```bash
pnpm --filter @zealakit/css-doctor-gui build   # monorepo
css-doctor gui "src/**/*.css"
css-doctor gui --port 4200 --no-open --strict-port
```

- Écoute sur `127.0.0.1` (port par défaut `4193`, repli `4194–4293` sauf mode strict ou port personnalisé).
- Sert `dist/` de production et les API JSON depuis `dist-server/`.
- Arrêt propre sur Ctrl+C.

## Desktop mode (optional)

```bash
pnpm --filter @zealakit/css-doctor-gui desktop:build
css-doctor gui "src/**/*.css" --desktop
```

- `--desktop` lance une application/un binaire compilé ; il ne bascule **pas** vers le Web.
- L'analyse s'exécute toujours une fois dans le CLI avant le lancement (pas de seconde vérification).

## Security model

- Hôte loopback requis.
- Pas de CORS (`Access-Control-Allow-Origin` jamais défini).
- Aucune API mutante exposée pour gérer les rapports.
- Traversée de chemin statique bloquée.
- Les journaux n'incluent jamais le contenu des rapports ; les chemins sont masqués au basename.

## Report table

| Column | Source |
| --- | --- |
| Selector / Type | Projection de symboles Core `classes` / `ids` / `tags` / `attributes` |
| Created In | Chemins des fichiers de définition `analyzeCss` (jamais déduits de l'usage) |
| Used In / Usages / Files | `classUsage.byClass|byId|byTag|byAttribute` issu du scan de balisage de `css-doctor gui` |

Les correspondances littérales de class / id / tag / attribute sont confirmées. Les pseudo-états (`:hover`, `:focus`), `cn`/`clsx` et les noms locaux CSS Modules ne sont pas comptés comme utilisation.

L'actualisation dans l'interface ne fait que récupérer à nouveau le rapport de session. Elle ne réanalyse pas le CSS.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `No CSS files or glob patterns were provided` | Passez des globs ou définissez `patterns` dans `.css-doctor/config.json` |
| `CSS Doctor GUI is not installed` | `pnpm add -D @zealakit/css-doctor-gui` |
| Frontend build not found | Recompilez/réinstallez pour que le dossier `dist/` empaqueté existe |
| Port in use | Omettez `--port` pour le repli, ou utilisez `--strict-port` et libérez le port |
| `--desktop` fails | Compilez l'application desktop ou omettez `--desktop` pour le Web |

## Compatibility

- JSON de rapport CLI `schemaVersion: 1` uniquement (les versions non prises en charge échouent de manière sûre).
- Associez-le à `@zealakit/css-doctor-cli` sur la même version mineure lorsque possible.
