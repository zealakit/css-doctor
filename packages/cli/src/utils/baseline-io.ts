import { lstat, readFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";

import packageJson from "../../package.json";
import { atomicWriteFile } from "./atomic-write";
import { loadBinding } from "./binding";
import {
  describeError,
  isDirectory,
  readCssFile,
  resolveCssFiles,
  toDisplayPath,
} from "./file";
import { readGitMetadata } from "./git-metadata";
import { assertContainedRealPath } from "./path-guard";

export type BaselineDocumentJson = {
  schemaVersion: number;
  toolVersion: string;
  createdAt: string;
  health: {
    overall: number;
    grade: string;
    status: string;
    files: number;
    rules: number;
    selectors: number;
    declarations: number;
    sizeBytes: number;
  };
  files: Array<{ path: string; sizeBytes: number; contentHash: string }>;
  diagnostics: unknown[];
};

export type CreateBaselineSnapshotOptions = {
  cwd: string;
  patterns: string[];
  threshold?: number | null;
  createdAt?: string;
  includeGit?: boolean;
};

export type CreateBaselineSnapshotResult =
  | {
      ok: true;
      json: string;
      document: BaselineDocumentJson;
      files: number;
    }
  | {
      ok: false;
      errors: string[];
    };

/** Builds a baseline JSON document from matched CSS files. */
export async function createBaselineSnapshot(
  options: CreateBaselineSnapshotOptions,
): Promise<CreateBaselineSnapshotResult> {
  const cwd = options.cwd;
  const errors: string[] = [];

  if (options.patterns.length === 0) {
    return {
      ok: false,
      errors: [
        'No CSS files or glob patterns were provided. Example: css-doctor baseline create "src/**/*.css"',
      ],
    };
  }

  if (!(await isDirectory(cwd))) {
    return {
      ok: false,
      errors: [
        `Working directory does not exist or is not a directory: ${cwd}`,
      ],
    };
  }

  let files: string[] = [];
  try {
    files = await resolveCssFiles(options.patterns, cwd);
  } catch (error) {
    return {
      ok: false,
      errors: [`Failed to resolve CSS files: ${describeError(error)}`],
    };
  }

  if (files.length === 0) {
    return {
      ok: false,
      errors: [`No CSS files matched: ${options.patterns.join(", ")}`],
    };
  }

  try {
    const binding = loadBinding();
    const batchFiles = [];

    for (const file of files) {
      const read = await readCssFile(file);
      if (!read.ok) {
        errors.push(`${toDisplayPath(file, cwd)}: ${read.error}`);
        continue;
      }

      batchFiles.push({
        path: toDisplayPath(file, cwd),
        cssContent: read.content,
        sizeBytes: read.sizeBytes,
      });
    }

    // Partial reads must fail the whole create — a baseline that silently
    // omits unreadable files is not trustworthy for regression compare.
    if (errors.length > 0) {
      return {
        ok: false,
        errors: [
          "Baseline create aborted because one or more CSS files could not be read:",
          ...errors,
        ],
      };
    }

    if (batchFiles.length === 0) {
      return {
        ok: false,
        errors: ["No CSS files could be read for baseline creation."],
      };
    }

    const git = options.includeGit === false ? undefined : readGitMetadata(cwd);
    const json = binding.createBaseline({
      files: batchFiles,
      toolVersion: packageJson.version,
      createdAt: options.createdAt ?? new Date().toISOString(),
      patterns: options.patterns,
      threshold: options.threshold ?? undefined,
      project: {
        root: ".",
      },
      git,
    });

    const document = JSON.parse(json) as BaselineDocumentJson;
    return {
      ok: true,
      json,
      document,
      files: batchFiles.length,
    };
  } catch (error) {
    return {
      ok: false,
      errors: [...errors, describeError(error)],
    };
  }
}

export type BaselineIoOptions = {
  cwd?: string;
};

export async function readBaselineFile(
  absolutePath: string,
  options: BaselineIoOptions = {},
): Promise<{ ok: true; json: string } | { ok: false; error: string }> {
  try {
    const safePath =
      options.cwd !== undefined
        ? await assertContainedRealPath(absolutePath, {
            rootDir: resolve(options.cwd),
            allowSymlinks: false,
          })
        : absolutePath;
    const stats = await lstat(safePath);
    if (stats.isSymbolicLink()) {
      return {
        ok: false,
        error: `Refusing to read symlink baseline: ${absolutePath}`,
      };
    }
    if (!stats.isFile()) {
      return {
        ok: false,
        error: `Baseline path is not a regular file: ${absolutePath}`,
      };
    }
    const json = await readFile(safePath, "utf8");
    return { ok: true, json };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "ENOENT"
    ) {
      return {
        ok: false,
        error: `Baseline not found at ${absolutePath}. Create one with \`css-doctor baseline create\`.`,
      };
    }

    return {
      ok: false,
      error: `Failed to read baseline ${absolutePath}: ${describeError(error)}`,
    };
  }
}

export async function writeBaselineFile(
  absolutePath: string,
  json: string,
  options: BaselineIoOptions = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const written = await atomicWriteFile(absolutePath, `${json.trimEnd()}\n`, {
    policy:
      options.cwd !== undefined
        ? { rootDir: resolve(options.cwd), allowSymlinks: false }
        : undefined,
  });
  if (!written.ok) {
    return {
      ok: false,
      error: `Failed to write baseline ${absolutePath}: ${written.error.replace(/^Failed to write [^:]+: /, "")}`,
    };
  }
  return { ok: true };
}

export async function removeBaselineFile(
  absolutePath: string,
  options: BaselineIoOptions = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const safePath =
      options.cwd !== undefined
        ? await assertContainedRealPath(absolutePath, {
            rootDir: resolve(options.cwd),
            allowSymlinks: false,
          })
        : absolutePath;
    const stats = await lstat(safePath);
    if (stats.isSymbolicLink()) {
      return {
        ok: false,
        error: `Refusing to remove symlink baseline: ${absolutePath}`,
      };
    }
    if (!stats.isFile()) {
      return {
        ok: false,
        error: `Refusing to remove non-regular baseline path: ${absolutePath}`,
      };
    }
    await unlink(safePath);
    return { ok: true };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "ENOENT"
    ) {
      return {
        ok: false,
        error: `Baseline not found at ${absolutePath}.`,
      };
    }

    return {
      ok: false,
      error: `Failed to remove baseline ${absolutePath}: ${describeError(error)}`,
    };
  }
}

export function validateBaselineJson(
  json: string,
  toolVersion = packageJson.version,
): { status: string; message?: string | null } {
  const binding = loadBinding();
  return binding.validateBaseline(json, toolVersion);
}
