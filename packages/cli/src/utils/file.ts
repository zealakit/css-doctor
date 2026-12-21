import { lstat, readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

import fastGlob from "fast-glob";

import { assertContainedRealPath, isWithinRoot } from "./path-guard";

const DEFAULT_IGNORES = ["**/node_modules/**", "**/.git/**"];

/** Successful stylesheet read. */
export type CssFileReadSuccess = {
  ok: true;
  content: string;
  sizeBytes: number;
};

/** Failed stylesheet read. */
export type CssFileReadFailure = {
  ok: false;
  error: string;
};

export type CssFileReadResult = CssFileReadSuccess | CssFileReadFailure;

async function isFile(filePath: string): Promise<boolean> {
  try {
    const stats = await lstat(filePath);
    return !stats.isSymbolicLink() && stats.isFile();
  } catch {
    return false;
  }
}

/** Returns `true` when the path exists and is a directory. */
export async function isDirectory(directoryPath: string): Promise<boolean> {
  try {
    return (await stat(directoryPath)).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Resolves literal paths and glob patterns into a sorted, de-duplicated list of
 * absolute CSS file paths.
 *
 * Literal paths are checked with `stat` first so filenames containing glob
 * metacharacters (for example `src/[slug].css`) still work when passed
 * directly. Globs automatically ignore `node_modules` and `.git`.
 */
export async function resolveCssFiles(
  patterns: string[],
  cwd: string,
  options: { allowOutsideCwd?: boolean } = {},
): Promise<string[]> {
  const files = new Set<string>();
  const globPatterns: string[] = [];
  const allowOutsideRoot = options.allowOutsideCwd === true;
  const policy = { rootDir: cwd, allowOutsideRoot, allowSymlinks: false };
  const lexicalRoot = resolve(cwd);
  let realRoot = lexicalRoot;
  try {
    realRoot = await realpath(lexicalRoot);
  } catch {
    // Fall back to lexical root if cwd cannot be realpath-resolved.
  }

  for (const pattern of patterns) {
    const absolutePath = isAbsolute(pattern) ? pattern : resolve(cwd, pattern);
    if (await isFile(absolutePath)) {
      await assertContainedRealPath(absolutePath, policy);
      files.add(resolve(absolutePath));
    } else {
      if (!allowOutsideRoot) {
        const resolvedPattern = isAbsolute(pattern)
          ? resolve(pattern)
          : resolve(cwd, pattern);
        if (
          !isWithinRoot(lexicalRoot, resolvedPattern) &&
          !isWithinRoot(realRoot, resolvedPattern)
        ) {
          throw new Error(
            `Pattern escapes workspace root (${cwd}): ${pattern}`,
          );
        }
      }
      globPatterns.push(pattern);
    }
  }

  if (globPatterns.length > 0) {
    const matches = await fastGlob(globPatterns, {
      cwd,
      absolute: true,
      onlyFiles: true,
      unique: true,
      dot: false,
      followSymbolicLinks: false,
      ignore: DEFAULT_IGNORES,
    });

    for (const match of matches) {
      const resolved = resolve(match);
      await assertContainedRealPath(resolved, policy);
      files.add(resolved);
    }
  }

  return [...files].sort((left, right) => left.localeCompare(right));
}

/**
 * Reads a stylesheet as UTF-8 and reports its exact byte size.
 *
 * Filesystem errors are returned as data instead of being thrown, allowing the
 * `check` command to report a bad file without aborting the whole run.
 */
const MAX_CSS_FILE_BYTES = 20 * 1024 * 1024;

export async function readCssFile(
  filePath: string,
): Promise<CssFileReadResult> {
  try {
    const stats = await lstat(filePath);
    if (stats.isSymbolicLink()) {
      return {
        ok: false,
        error: `Refusing symlink file "${filePath}".`,
      };
    }
    if (!stats.isFile()) {
      return {
        ok: false,
        error: `Expected regular file "${filePath}".`,
      };
    }
    if (stats.size > MAX_CSS_FILE_BYTES) {
      return {
        ok: false,
        error: `CSS file "${filePath}" exceeds maximum size of ${MAX_CSS_FILE_BYTES} bytes.`,
      };
    }
    const buffer = await readFile(filePath);
    return {
      ok: true,
      content: buffer.toString("utf8"),
      sizeBytes: buffer.byteLength,
    };
  } catch (error) {
    return {
      ok: false,
      error: `Failed to read "${filePath}": ${describeError(error)}`,
    };
  }
}

/** Returns a stable, forward-slash path for terminal and JSON output. */
export function toDisplayPath(filePath: string, cwd: string): string {
  const relativePath = relative(cwd, filePath);
  const displayPath = relativePath.length > 0 ? relativePath : filePath;
  return displayPath.split(sep).join("/");
}

/** Converts an unknown thrown value into a readable string. */
export function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
