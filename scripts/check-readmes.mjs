#!/usr/bin/env node
// Verifies the 9-locale documentation system, root README.md, subpackage npm cards, specs, and unwrapped prose.
import { existsSync, lstatSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://github.com/zealakit/css-doctor/blob/main";
const locales = [
  "en-US",
  "vi-VN",
  "zh-CN",
  "ru-RU",
  "es-ES",
  "ja-JP",
  "lo-LA",
  "fr-FR",
  "de-DE",
];
const overviewFiles = locales.map(
  (locale) => `docs/overview/overview.${locale}.md`,
);
const specNames = ["report-contract", "selector-analysis"];
const packages = [
  "binding",
  "cli",
  "css-doctor-gui",
  "css-doctor-next",
  "css-doctor-nuxt",
  "css-doctor-remix",
  "css-doctor-rsbuild",
  "css-doctor-shared",
  "css-doctor-vite",
];
const releaseFiles = [
  "docs/releases/changelog.md",
  "docs/releases/gui-changelog.md",
  "docs/releases/gui-release-checklist.md",
  "docs/releases/gui-release-readiness.md",
  "docs/releases/release-candidate-audit.md",
  "docs/releases/release-checklist.md",
];

const errors = [];
const fail = (message) => errors.push(message);

const lstatSafe = (filePath) => {
  try {
    return lstatSync(filePath);
  } catch {
    return null;
  }
};

const strip = (text) =>
  text.replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ""));

const headings = (text) =>
  [...text.matchAll(/^(#{1,6}) (.+)$/gm)].map(
    (match) => `${match[1]} ${match[2]}`,
  );

const codeBlocks = (text) =>
  [...text.matchAll(/```([^\n]*)\n([\s\S]*?)```/g)].map((m) => m[0]);

const tableShapes = (text) =>
  strip(text)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => (line.match(/(?<!\\)\|/g) ?? []).length);

const STATUS_LINE =
  /^(Status:|Trạng thái:|状态：|Статус:|Estado:|ステータス:|ສະຖານະ:|Statut\s*:)/;
const FIXED_CELL = /^[\s\p{N}\p{P}]*$/u;
const codeSpans = (text) =>
  [...text.matchAll(/`([^`]*)`/g)].map((match) => match[1]);

const tableCells = (text) =>
  strip(text)
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .map((line) => {
      const masked = line.replace(/`[^`]*`/g, (span) =>
        span.replace(/\|/g, "\u0000"),
      );
      const cells = masked
        .split(/(?<!\\)\|/)
        .slice(1, -1)
        .map((cell) => cell.replaceAll("\u0000", "|").trim());
      return cells.map((cell) => {
        const spans = codeSpans(cell).sort();
        const rest = cell.replace(/`[^`]*`/g, "");
        return FIXED_CELL.test(rest) ? { fixed: cell } : { spans };
      });
    });

const statusCodeSpans = (text) => {
  const lines = strip(text).split("\n");
  const start = lines.findIndex((line) => STATUS_LINE.test(line));
  if (start === -1) return null;
  const paragraph = [];
  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined || (index > start && line.trim() === "")) break;
    paragraph.push(line);
  }
  return codeSpans(paragraph.join("\n"));
};

const isStructuralLine = (line) => {
  const trimmed = line.trim();
  if (trimmed === "") return true;
  if (
    /^(#{1,6}\s|>|\||[-*+]\s|\d+\.\s|<|!\[|---+$|\*\*\*+$|___+$)/.test(trimmed)
  )
    return true;
  return false;
};

function checkNoWrappedParagraphs(file, text) {
  const lines = strip(text).split("\n");
  for (let i = 1; i < lines.length; i += 1) {
    const prev = lines[i - 1];
    const curr = lines[i];
    if (!prev || !curr) continue;
    if (!isStructuralLine(prev) && !isStructuralLine(curr)) {
      if (prev.endsWith("  ")) continue;
      fail(`${file}:${i + 1}: hard-wrapped paragraph line detected`);
      return;
    }
  }
}

function checkCommon(
  file,
  text,
  { expectedH1, requireNote = false, allowRelative = false } = {},
) {
  const prose = strip(text);
  if (expectedH1 && !text.startsWith(`# ${expectedH1}`)) {
    fail(`${file}: H1 must start with "# ${expectedH1}"`);
  }
  if (!allowRelative && /\]\((?!https?:\/\/|#|mailto:)/.test(prose)) {
    fail(`${file}: relative link found`);
  }
  if (/!\[[^\]]*\]\((?!https?:\/\/)/.test(prose)) {
    fail(`${file}: image must use an absolute URL`);
  }
  if (
    /\]\(https:\/\/github\.com\/zealakit\/css-doctor\/blob\/main[^)]*\.(png|jpe?g|gif|svg)(?!\?raw=true)/.test(
      prose,
    )
  ) {
    fail(`${file}: image URL must end with ?raw=true`);
  }
  if (requireNote && !prose.includes("> **Note**")) {
    fail(`${file}: missing > **Note**`);
  }
  if (/\bTODO\b/.test(prose)) {
    fail(`${file}: contains TODO`);
  }
  checkNoWrappedParagraphs(file, text);
}

function checkTranslatedGroup(
  groupName,
  files,
  sourceFile,
  {
    expectedH1,
    checkStatus = false,
    requireNote = false,
    checkSwitcher = true,
  } = {},
) {
  const texts = {};
  for (const file of files) {
    const path = join(root, file);
    if (!existsSync(path)) {
      fail(`${file} is missing`);
      continue;
    }
    texts[file] = readFileSync(path, "utf8");
  }

  const source = texts[sourceFile];
  if (!source) return;

  for (const file of files) {
    const text = texts[file];
    if (!text) continue;
    const prose = strip(text);
    checkCommon(file, text, { expectedH1, requireNote });

    if (checkSwitcher) {
      for (const target of files) {
        if (!text.includes(`](${base}/${target})`)) {
          fail(`${file}: language switcher misses ${target}`);
        }
      }
    }

    if (file === sourceFile) continue;

    const same = (label, left, right) => {
      if (JSON.stringify(left) !== JSON.stringify(right)) {
        fail(`${file}: ${label} differ from ${sourceFile}`);
      }
    };
    same("headings", headings(strip(source)), headings(prose));
    same("code blocks", codeBlocks(source), codeBlocks(text));
    same("table shapes", tableShapes(source), tableShapes(prose));

    const sourceRows = tableCells(source);
    const rows = tableCells(text);
    if (sourceRows.length !== rows.length) {
      fail(`${file}: table row count differs from ${sourceFile}`);
    }
    for (const [index, sourceRow] of sourceRows.entries()) {
      const row = rows[index];
      if (!row) continue;
      if (sourceRow.length !== row.length) {
        fail(
          `${file}: table row ${index + 1} cell count differs from ${sourceFile}`,
        );
        continue;
      }
      for (const [cellIndex, sourceCell] of sourceRow.entries()) {
        const cell = row[cellIndex];
        if (!cell) continue;
        if (JSON.stringify(sourceCell) !== JSON.stringify(cell)) {
          fail(
            `${file}: table row ${index + 1} cell ${cellIndex + 1} differs from ${sourceFile}`,
          );
        }
      }
    }

    if (checkStatus) {
      const sourceStatus = statusCodeSpans(source);
      const status = statusCodeSpans(text);
      if (JSON.stringify(sourceStatus) !== JSON.stringify(status)) {
        fail(`${file}: status line inline code differs from ${sourceFile}`);
      }
    }
  }
}

function checkSingleLineSwitcher(file, text, targets) {
  const line = text
    .split("\n")
    .find((candidate) =>
      targets.every((target) => candidate.includes(`](${base}/${target})`)),
    );
  if (!line) {
    fail(`${file}: language links must be on a single line`);
    return;
  }
  const expectedSeparatorCount = targets.length - 1;
  const actualSeparatorCount = (line.match(/ · /g) ?? []).length;
  if (actualSeparatorCount < expectedSeparatorCount) {
    fail(`${file}: language links on switcher line must be separated by " · "`);
  }
}

// 1. Root README.md regular file (no docs/README.md) & no legacy README_{VI,CN}.md
for (const legacy of ["README_VI.md", "README_CN.md"]) {
  if (lstatSafe(join(root, legacy))) {
    fail(`${legacy} must be removed`);
  }
}

if (lstatSafe(join(root, "docs/README.md"))) {
  fail("docs/README.md must not exist (keep README.md at root only)");
}

const rootReadme = join(root, "README.md");
const rootStat = lstatSafe(rootReadme);
if (!rootStat) {
  fail("README.md is missing");
} else if (rootStat.isSymbolicLink() || !rootStat.isFile()) {
  fail("README.md must be a regular file at root (not a symlink)");
} else {
  const readmeText = readFileSync(rootReadme, "utf8");
  checkCommon("README.md", readmeText, {
    expectedH1: "css-doctor",
    requireNote: true,
  });
  for (const file of overviewFiles) {
    if (!readmeText.includes(`](${base}/${file})`)) {
      fail(`README.md: missing link to ${file}`);
    }
  }
  checkSingleLineSwitcher("README.md", readmeText, overviewFiles);
  if (!readmeText.includes(`](${base}/docs/specs/README.md)`)) {
    fail("README.md: missing link to docs/specs/README.md");
  }
}

// 2. Root Overview 9-locale parity
checkTranslatedGroup(
  "overview",
  overviewFiles,
  "docs/overview/overview.en-US.md",
  {
    expectedH1: "css-doctor",
    checkStatus: true,
    requireNote: true,
  },
);

// 3. Specs 9-locale presence, index & parity
const specReadmePath = join(root, "docs/specs/README.md");
if (!existsSync(specReadmePath)) {
  fail("docs/specs/README.md is missing");
} else {
  const specReadme = readFileSync(specReadmePath, "utf8");
  checkNoWrappedParagraphs("docs/specs/README.md", specReadme);
  for (const spec of specNames) {
    const specFiles = locales.map(
      (locale) => `docs/specs/${spec}/${spec}.${locale}.md`,
    );
    checkTranslatedGroup(
      spec,
      specFiles,
      `docs/specs/${spec}/${spec}.en-US.md`,
    );
    for (const locale of locales) {
      if (!specReadme.includes(`(${spec}/${spec}.${locale}.md)`)) {
        fail(
          `docs/specs/README.md: missing link to ${spec}/${spec}.${locale}.md`,
        );
      }
    }
  }
}

for (const flatSpec of [
  "docs/report-contract.md",
  "docs/selector-analysis.md",
]) {
  if (existsSync(join(root, flatSpec))) {
    fail(`${flatSpec} must be removed (migrated to docs/specs/)`);
  }
}

// 4. Release docs (English-only, unwrapped)
for (const rel of releaseFiles) {
  const abs = join(root, rel);
  if (!existsSync(abs)) {
    fail(`${rel} is missing`);
  } else {
    checkNoWrappedParagraphs(rel, readFileSync(abs, "utf8"));
  }
}

// 5. All 9 subpackages: docs/packages/<pkg>/overview.<locale>.md + real packages/<pkg>/README.md + package.json
for (const pkg of packages) {
  const pkgJsonPath = join(root, "packages", pkg, "package.json");
  const pkgJson = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
  const pkgName = pkgJson.name;

  if (Array.isArray(pkgJson.files)) {
    if (!pkgJson.files.includes("README.md")) {
      fail(`packages/${pkg}/package.json: "files" must include README.md`);
    }
    for (const legacy of ["README_VI.md", "README_CN.md"]) {
      if (pkgJson.files.includes(legacy)) {
        fail(
          `packages/${pkg}/package.json: "files" must not include ${legacy}`,
        );
      }
    }
  }

  for (const legacy of ["README_VI.md", "README_CN.md"]) {
    if (lstatSafe(join(root, "packages", pkg, legacy))) {
      fail(`packages/${pkg}/${legacy} must be removed`);
    }
  }

  const pkgOverviews = locales.map(
    (locale) => `docs/packages/${pkg}/overview.${locale}.md`,
  );
  checkTranslatedGroup(
    pkg,
    pkgOverviews,
    `docs/packages/${pkg}/overview.en-US.md`,
    {
      expectedH1: pkgName,
      requireNote: true,
    },
  );

  const pkgReadmeRel = `packages/${pkg}/README.md`;
  const pkgReadmeAbs = join(root, pkgReadmeRel);
  const pkgStat = lstatSafe(pkgReadmeAbs);
  if (!pkgStat) {
    fail(`${pkgReadmeRel} is missing`);
  } else if (pkgStat.isSymbolicLink() || !pkgStat.isFile()) {
    fail(`${pkgReadmeRel} must be a real file, not a symlink`);
  } else {
    const cardText = readFileSync(pkgReadmeAbs, "utf8");
    checkCommon(pkgReadmeRel, cardText, {
      expectedH1: pkgName,
      requireNote: true,
    });
    for (const target of pkgOverviews) {
      if (!cardText.includes(`](${base}/${target})`)) {
        fail(`${pkgReadmeRel}: missing link to ${target}`);
      }
    }
    checkSingleLineSwitcher(pkgReadmeRel, cardText, pkgOverviews);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  `README & docs check passed (${overviewFiles.length} root overviews, ${specNames.length * locales.length} specs, ${packages.length * locales.length} package overviews, ${packages.length} npm cards, ${releaseFiles.length} release docs, root README.md).`,
);
