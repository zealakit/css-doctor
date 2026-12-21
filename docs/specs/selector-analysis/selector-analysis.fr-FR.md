# Selector analysis (static)

[English](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.en-US.md) | [Tiếng Việt](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.vi-VN.md) | [中文](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.zh-CN.md) | [Русский](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ru-RU.md) | [Español](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.es-ES.md) | [日本語](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.ja-JP.md) | [ລາວ](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.lo-LA.md) | [Français](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.fr-FR.md) | [Deutsch](https://github.com/zealakit/css-doctor/blob/main/docs/specs/selector-analysis/selector-analysis.de-DE.md)

Référence canonique pour l'analyse **statique** des sélecteurs de CSS Doctor (Phases 1–5). Il ne s'agit **pas** d'une correspondance à l'exécution dans le navigateur. Les pseudo-états tels que `:hover` peuvent s'attacher structurellement à un élément tout en restant signalés comme **partial**, jamais comme **confirmed**.

Source de vérité : Rust Core (`crates/core` → `analyze_css`, `match_selectors_against_markup`). La liaison NAPI expose fidèlement les résultats. `css-doctor-shared` / CLI / GUI assemblent et affichent le contrat `selectorAnalysis` de la Phase 4 ; ils ne refont **pas** la correspondance des sélecteurs.

Détails complets de l'enveloppe de rapport : [`report-contract.fr-FR.md`](https://github.com/zealakit/css-doctor/blob/main/docs/specs/report-contract/report-contract.fr-FR.md).

## Pipeline

```text
CLI `css-doctor gui` / `check` (bounded file read + TS markup/helper scan, symlinks refused)
        ↓
NAPI (`analyzeCss`, `matchSelectorsAgainstMarkup`, optional `deriveUsageVerdict`)
        ↓
Rust Core (LightningCSS parse, depth-bounded selector extraction, per-file markup match, metrics)
        ↓
Optional runtime coverage merge (`loadRuntimeEvidence` → `level` / `sources`) → JSON envelope
        ↓
GUI Selector Explorer (loopback-only HTTP server, presentation only)
```

Les adaptateurs de frameworks (Vite/Next/…) utilisent toujours des **jetons de classe `pageUsage`** pour le découpage par couverture de page. Ils ne produisent pas le rapport de sélecteurs GUI.

## Metric definitions

| Metric | Meaning |
| --- | --- |
| Total distinct selectors | Textes de sélecteurs uniques |
| Total definitions | Somme des occurrences de définition (pas les utilisations) |
| Confirmed usages | Somme des `usageOccurrences` où `confidence === "confirmed"` |
| Confirmed matched elements | Somme des `matchedElements` pour les lignes confirmées |
| Distinct usage files | Chemins uniques des correspondances (`confidence === "confirmed"`) `usageByFile` confirmées ; `0` / `null` uniquement si les chemins sont absents |
| Partial matches | Nombre de sélecteurs avec `status === "partial"` |
| Unresolved | Nombre de sélecteurs avec `status === "unknown"` |
| Unused | Nombre de sélecteurs avec `status === "unused"` |

Règles :

- Les définitions ne sont jamais comptées comme des utilisations.
- Les correspondances partielles ne sont jamais des utilisations confirmées.
- La correspondance des combinateurs ne traverse pas les fichiers source.
- Les composants en PascalCase ne sont pas des balises HTML natives.

## Selector category coverage

| Category | Example | Parsed | Static match | Typical status | Runtime needed | GUI |
| --- | --- | --- | --- | --- | --- | --- |
| Class | `.button` | Oui | Oui | used / unused | Non | Oui |
| ID | `#app` | Oui | Oui | used / unused | Non | Oui |
| Element | `button`, `h1` | Oui | Oui (balises natives) | used / unused / partial | Non | Oui |
| Attribute | `[disabled]` | Oui | Oui | used / unused | Non | Oui |
| Attribute value | `[type="text"]`, `[href^="/"]`, `[class*="btn"]` | Oui | Oui (`=`, `~=`, `|=`, `^=`, `*=`, `$=`) | used / unused | Non | Oui |
| Compound | `.card.active` | Oui | Oui (toutes les parties) | used / **partial** si incomplet | Non | Oui |
| Descendant | `.card p` | Oui | Oui (même fichier) | used / unused | Non | Oui |
| Child | `.menu > li` | Oui | Oui (même fichier) | used / unused | Non | Oui |
| Adjacent sibling | `.item + .item` | Oui | Oui (même fichier) | used / unused | Non | Oui |
| General sibling | `.item ~ .item` | Oui | Oui (même fichier) | used / unused | Non | Oui |
| Pseudo-class | `:hover`, `:focus` | Oui | Structurel uniquement | **partial** | Oui pour confirmé | Oui |
| Pseudo-element | `::before`, `::after` | Oui (LightningCSS peut émettre `:before`) | Non confirmé seul (runtime/pseudo seul → partial/non pris en charge) | **partial** / unknown | Oui | Oui |
| Functional | `:not()`, `:is()`, `:where()`, `:has()` | Oui | Pris en charge pour les cas statiques courants | used / partial / unknown | Dépend | Oui |

« Parsed » signifie que LightningCSS peut analyser le sélecteur. « Static match » signifie que Core peut confirmer l'utilisation à partir des preuves de balisage analysées sans navigateur.

## Source / framework coverage

| Surface | Selector-report source scan | Page-coverage split |
| --- | --- | --- |
| HTML | Oui (analyse CLI gui) | Via les adaptateurs lorsque des jetons de classe sont trouvés |
| JSX / TSX | Oui | Analyse de classes Vite / Next / Rsbuild |
| Vue SFC | Oui (statique + dynamiques non résolues) | Via Nuxt → plugin Vite (classes) |
| Svelte | Oui (statique + dynamiques non résolues) | Via analyse de classes Vite |
| Astro | Oui (attributs de template) | Via plugin Vite/Astro (classes) |
| Vite adapter | Pas de rapport de sélecteurs ; classe `pageUsage` | Oui |
| Next adapter | Pas de rapport de sélecteurs ; classe `pageUsage` | Oui |
| Nuxt module | Enveloppe le plugin Vite | Oui (classe) |
| Remix middleware | Chemin de budget de taille ; pas de couverture de page | Pas de couverture de page |
| Rsbuild adapter | Pas de rapport de sélecteurs ; classe `pageUsage` | Oui |


## Performance bounds, security & input safety

- **No symlink traversal:** `file.ts`, `collect-class-usage.ts`, and `load-file.ts` set `followSymbolicLinks: false` and enforce `lstat` checks.
- **File size & recursion caps:** `MAX_CSS_FILE_BYTES` (`20 MiB`), `MAX_SOURCE_FILE_BYTES` (`2 MiB`), `MAX_REPORT_FILE_BYTES` (`50 MiB`), `MAX_SELECTOR_RECURSION_DEPTH = 32`, `MAX_DEPTH = 24`, linear-time literal scanning.
- **Prototype-safe maps & loopback GUI:** `Object.create(null)` attribute/symbol maps and `req.socket.remoteAddress` loopback validation.

## Alternatives considered

| Rejected Alternative | Why Rejected |
| --- | --- |
| Headless browser / Playwright runtime-only matching | Kept optional via `loadRuntimeEvidence` + `deriveUsageVerdict` to keep default CLI checks fast. |
| Matching selectors inside each bundler adapter | Avoids duplicating matching logic across 5+ adapters. |
| Cross-file component/DOM tree reconstruction | High multi-framework maintenance cost and false-negative risk. |

## Known limitations

- `cn` / `clsx` / expressions dynamiques sont non résolus, pas confirmés.
- Les noms locaux CSS Modules ne sont pas entièrement résolus.
- Pas d'arbre DOM inter-fichiers pour les combinateurs.
- Les correspondances de chaînes `classList.*` mettent à jour les ensembles de symboles mais ne créent pas d'arbres d'éléments pour la correspondance Core (les ensembles peuvent diverger des lignes de correspondance).
- L'analyse des sources suit les liens symboliques sous le `cwd` du projet ; traitez les arborescences liées comme incluses dans le périmètre.
- Les adaptateurs n'émettent pas de JSON `selectorAnalysis` ; utilisez `css-doctor gui` / CLI.
- Les noms de fichiers avec hachage de contenu peuvent ne pas correspondre aux corps CSS réécrits (voir `AGENTS.md`).
