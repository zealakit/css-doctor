# CSS Doctor report contract (Phase 7)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.de-DE.md)

Contrat partagé entre les exécutions d'analyse de la CLI et la visionneuse GUI. Privilégie la réutilisation des enveloppes JSON CLI existantes plutôt qu'un second schéma.

## 1. Architecture (audited + implemented)

### Pipeline

```
Adapters (Vite/Next/…)  →  pageUsage / CSS assets  →  Core via binding
CLI `check` / other     →  Core via binding         →  JSON/terminal stdout
                                                  →  optional --save / --out
CLI `gui`               →  runCheck once            →  check-gui-startup.json
                        →  startGuiServer(reportPath)
GUI                     →  GET /api/report (session) →  normalize → GuiReport
```

| Layer | Role |
| --- | --- |
| Adapters | Optimisation/découpage à la compilation ; **n'écrivent pas** de fichiers de rapport GUI/CLI |
| Core | Moteur unique d'analyse CSS / santé / optimisation / régression |
| Binding | Exposition NAPI des résultats de Core |
| CLI | Orchestre les exécutions (y compris la vérification automatique `gui`) ; persistance atomique optionnelle |
| GUI | Visionneuse en lecture seule du rapport préchargé par la CLI ; ne réanalyse pas |

### Persistence

| Artifact | Path | Writer | Atomic? | Git |
| --- | --- | --- | --- | --- |
| Baseline fingerprint | `.css-doctor/baseline.json` | `baseline create` | Oui | Commiter pour les portes de régression |
| CLI config | `.css-doctor/config.json` | utilisateur / outillage | N/A | Commit optionnel |
| Latest analysis envelope | `.css-doctor/reports/<command>-latest.json` | CLI `--save` en cas de succès | Oui | Ignoré (`**/.css-doctor/reports/`) |
| GUI startup envelope | `.css-doctor/reports/check-gui-startup.json` | `css-doctor gui` (chaque exécution) | Oui | Ignoré |
| Explicit run envelope | chemin via `--out` / optimize `--report` | CLI | Oui | Dépend du chemin |
| GuiReport session | session HTTP en mémoire | Préchargement du serveur GUI | N/A | N/A |

**Ne pas** mettre tout le répertoire `.css-doctor/` dans `.gitignore` : les lignes de base et la configuration sont des entrées intentionnelles du projet. Seuls les `reports/` générés (et les fichiers temporaires/de sauvegarde associés) appartiennent à `.gitignore`.

## 2. Shared contract (reuse)

**Source canonique pour la GUI :** Enveloppes JSON CLI avec :

- `schemaVersion` (nombre ; actuellement `1`)
- `command` (`check` | `health` | `optimize` | `split` | `diff`)
- Charges utiles dérivées de Core déjà présentes sur ces enveloppes

**Projection de présentation :** `GuiReport` (`GUI_REPORT_SCHEMA_VERSION = 1`) via `normalizeUnknownReport` dans `packages/css-doctor-gui/shared/`. C'est une projection, pas un second schéma d'analyse.

Les formats des commandes diffèrent (pas un méga-rapport unique) :

- `check` — fichiers + résultats `analyzeCss` + `health` agrégé optionnel
- `health` — enveloppe de santé (+ fail-under optionnel)
- `optimize` / `split` — rapports d'optimisation par fichier + chunks
- `diff` — charge utile de régression par rapport à la baseline
- `baseline` / `fix` — non chargés par la normalisation GUI aujourd'hui

### Missing / empty / unavailable

| Case | Representation |
| --- | --- |
| Section absente de cette commande | Champ `GuiReport` à `null` |
| Présente mais liste vide | `[]` / objet vide depuis Core/CLI |
| Schéma CLI non pris en charge | erreur de chargement `incompatible_schema` / `unsupported_format` |
| Fichier incomplet / illisible | erreur de chargement ; session précédente conservée |

### Compatibility policy

- La GUI accepte uniquement `schemaVersion === 1` de la CLI.
- Les versions futures inconnues échouent de manière fermée (pas de migration silencieuse).
- Les anciennes enveloppes sans sections optionnelles restent consultables avec des sections à `null`.
- `schemaVersion` de la CLI et `schemaVersion` de présentation GUI sont des espaces de noms distincts (tous deux actuellement à `1`).

## 3. Write lifecycle

`packages/cli/src/utils/report-io.ts` + `atomic-write.ts` :

1. Sérialiser l'enveloppe JSON.
2. Écrire un fichier temporaire sur le même système de fichiers.
3. Renommer à l'emplacement cible.
4. `--out` écrit les enveloppes de succès **ou** d'échec.
5. `--save` actualise `<command>-latest.json` **uniquement lorsque** `success === true` (les exécutions échouées n'écrasent pas le dernier bon résultat).

Le comportement de stdout est inchangé sauf si `--json` est défini. La persistance est optionnelle (opt-in).

## 4. GUI startup & read

- `css-doctor gui` résout les motifs CSS comme les autres commandes CLI sensibles au projet (arguments CLI → `patterns` de `.css-doctor/config.json` → `config.patterns` de la baseline), puis sonde les candidats documentés via `resolveCssFiles` uniquement lorsqu'ils correspondent à de vraies feuilles de style.
- La CLI exécute `runCheck` une fois, écrit `check-gui-startup.json`, met à jour `check-latest.json` uniquement en cas de succès, puis démarre la GUI avec ce chemin.
- La GUI expose `GET /api/report` uniquement pour la session préchargée.
- Les routes manuelles de chargement/téléversement/génération/découverte ne font pas partie de l'API de la visionneuse.
- L'actualisation du navigateur récupère à nouveau la session ; elle ne relance pas `check`.

## 5. CLI ↔ GUI package integration (Phase 8)

- Exécutable : `css-doctor` depuis `@zealakit/css-doctor-cli`.
- Paquet optionnel : `@zealakit/css-doctor-gui` (peerDependency de la CLI, optionnel).
- `css-doctor gui` résout `@zealakit/css-doctor-gui/server` depuis le `node_modules` du **projet** (puis les répertoires parents / emplacement de la CLI). Aucun chemin monorepo codé en dur.
- Paquet manquant → conseil d'installation (`pnpm add -D @zealakit/css-doctor-gui`, adapté au gestionnaire de paquets).
- La GUI n'est chargée que lorsque la commande `gui` s'exécute.

## 6. Selector analysis contract (Phase 4)

Imbriqué sous les enveloppes `check` en tant que `selectorAnalysis` (indépendant de `schemaVersion` de la CLI) :

| Field | Notes |
| --- | --- |
| `schemaVersion` | Actuellement `1` (`SELECTOR_ANALYSIS_SCHEMA_VERSION`) |
| `completeness` | `full` \| `symbols-only` \| `legacy-class-only` \| `absent` |
| `metrics` | Compteurs agrégés issus des lignes de correspondance Core (voir ci-dessous) |
| `selectors[]` | Enregistrements de définition + utilisation par sélecteur (indépendants) |
| `symbols` | Ensembles optionnels class/id/tag/attribute pour les colonnes GUI |
| `scannedFiles` / `elementsScanned` / `notes` | Contexte d'analyse |

### Metric counting rules

- **totalSelectors** — textes de sélecteurs distincts.
- **totalDefinitions** — somme des occurrences de définition (pas les utilisations).
- **confirmedUsages** / **confirmedMatchedElements** — uniquement `confidence === "confirmed"` ; partial/unresolved/unused contribuent 0.
- **distinctUsageFiles** — chemins uniques depuis `usageByFile` ; `null` lorsque les chemins par fichier sont indisponibles.
- **partialMatches** / **unresolvedSelectors** / **unusedSelectors** — nombres de sélecteurs par `status`.
- Les définitions ne sont jamais comptées comme des utilisations. Les correspondances partielles ne sont jamais des utilisations confirmées. Une occurrence source n'est pas comptée deux fois par des extracteurs qui se chevauchent.

### Compatibility

| Envelope | GUI behavior |
| --- | --- |
| Contient `selectorAnalysis` v1 | Normaliser dans `GuiCssAnalysis.selectorAnalysis` |
| Contient uniquement `classUsage.byClass` | `completeness: "legacy-class-only"` ; `selectors[]` vide |
| Les deux absents | `selectorAnalysis: null` |
| Futur `selectorAnalysis.schemaVersion` | Échec fermé : `completeness: "absent"`, note actionnable, aucune ligne inventée |

Les utilitaires TypeScript canoniques résident dans `@zealakit/css-doctor-shared` (`buildSelectorAnalysisReport`, `parseSelectorAnalysis`). Rust Core reste la source de vérité pour la correspondance ; CLI/GUI ne doivent pas refaire la correspondance.

### Adapters

Vite / Next / Rsbuild / Remix / Nuxt passent toujours le **jeton de classe** `pageUsage` à `optimizeCss` / `splitCssByPages` pour le découpage par couverture de page. Ce chemin est intentionnellement basé sur les classes et **n'écrit pas** de rapports de sélecteurs CLI/GUI. Aucune correspondance de sélecteurs locale aux adaptateurs n'a été ajoutée en Phase 4.

## 7. GUI Selector Explorer (Phase 5)

Le tableau de bord GUI projette `selectorAnalysis` dans un Selector Explorer :

- Les métriques de vue d'ensemble proviennent de `metrics` canonique (pas de recalcul React).
- Un tableau unifié : Selector, Type, Status, Usages, Files, Created In, Used In.
- Détails de ligne extensibles pour les notes partial/unresolved et les limitations.
- Recherche côté client / filtres de catégorie / statut et colonnes triables.
- Les anciens rapports `classUsage` uniquement restent consultables avec `completeness: "legacy-class-only"` et une bannière explicite de couverture limitée.
- L'actualisation récupère uniquement le rapport de session ; elle ne relance pas l'analyse.

## 8. Validation notes (Phase 6)

- `selectorAnalysis.metrics` agrégé doit concorder avec les lignes par sélecteur (utilisations confirmées uniquement lorsque `confidence === "confirmed"`).
- Core émet les chemins `usageByFile` pour les correspondances confirmées ; `distinctUsageFiles` agrégé est dérivé de ces chemins (`null` uniquement lorsque les chemins sont absents).
- Les adaptateurs ne sont pas tenus d'émettre `selectorAnalysis` ; le démarrage GUI le fait.

Matrices de couverture : [`selector-analysis.fr-FR.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md).

## 9. Non-goals (Phase 7–8 / Phase 4–5)

- Nouvelles pages GUI / éditeur / exécution de correction automatique
- Options GUI des adaptateurs (`gui.enabled`, hooks, …)
- Remplacement du JSON CLI par un nouveau méga-schéma
- Exigence de Tauri pour le Web
- Base de données ou service de rapport en arrière-plan
- Faire de la GUI une dépendance obligatoire de la CLI
- Migration du découpage par couverture de page hors des jetons de classe dans cette phase
