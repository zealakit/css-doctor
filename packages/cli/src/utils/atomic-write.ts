import { createHash, randomBytes } from "node:crypto";
import { constants } from "node:fs";
import {
  chmod,
  copyFile,
  lstat,
  mkdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { describeError } from "./file";
import { assertContainedRealPath, type SafePathPolicy } from "./path-guard";

export type AtomicWriteOptions = {
  mode?: number;
  backup?: boolean;
  policy?: SafePathPolicy;
  requireExisting?: boolean;
  expectedIno?: number;
  expectedSha256?: string;
};

function getErrorCode(error: unknown): string | null {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
    ? (error as { code: string }).code
    : null;
}

async function verifyPrecondition(
  absolutePath: string,
  options: AtomicWriteOptions,
): Promise<void> {
  if (
    options.requireExisting !== true &&
    options.expectedIno === undefined &&
    options.expectedSha256 === undefined
  ) {
    return;
  }

  const stats = await lstat(absolutePath);
  if (stats.isSymbolicLink()) {
    throw new Error(`Refusing to overwrite symlink: ${absolutePath}`);
  }
  if (!stats.isFile()) {
    throw new Error(`Target is not a regular file: ${absolutePath}`);
  }
  if (options.expectedIno !== undefined && stats.ino !== options.expectedIno) {
    throw new Error(
      `File inode changed before write (TOCTOU): ${absolutePath}`,
    );
  }
  if (options.expectedSha256 !== undefined) {
    const currentHash = createHash("sha256")
      .update(await readFile(absolutePath))
      .digest("hex");
    if (currentHash !== options.expectedSha256) {
      throw new Error(
        `File contents changed before write (TOCTOU): ${absolutePath}`,
      );
    }
  }
}

async function createSafeBackup(absolutePath: string): Promise<void> {
  const primaryBak = `${absolutePath}.bak`;
  const checkNotSymlink = async (candidate: string): Promise<void> => {
    try {
      const stats = await lstat(candidate);
      if (stats.isSymbolicLink()) {
        throw new Error(`Refusing symlink backup target: ${candidate}`);
      }
    } catch (error) {
      if (getErrorCode(error) !== "ENOENT") {
        throw error;
      }
    }
  };

  await checkNotSymlink(primaryBak);
  try {
    await copyFile(absolutePath, primaryBak, constants.COPYFILE_EXCL);
    return;
  } catch (error) {
    const code = getErrorCode(error);
    if (code === "ENOENT") {
      return;
    }
    if (code !== "EEXIST") {
      throw error;
    }
  }

  const stampedBak = `${absolutePath}.${Date.now()}-${randomBytes(4).toString("hex")}.bak`;
  await checkNotSymlink(stampedBak);
  await copyFile(absolutePath, stampedBak, constants.COPYFILE_EXCL);
}

/**
 * Writes `content` via a sibling temp file then renames into place.
 */
export async function atomicWriteFile(
  absolutePath: string,
  content: string,
  options: AtomicWriteOptions = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  let tempPath: string | null = null;

  try {
    const safeTarget =
      options.policy !== undefined
        ? await assertContainedRealPath(absolutePath, options.policy)
        : resolve(absolutePath);
    const directory = dirname(safeTarget);
    tempPath = join(
      directory,
      `.css-doctor-${randomBytes(8).toString("hex")}.tmp`,
    );

    if (options.requireExisting !== true) {
      await mkdir(directory, { recursive: true });
    }

    await verifyPrecondition(safeTarget, options);

    if (options.backup === true) {
      try {
        await createSafeBackup(safeTarget);
      } catch (error) {
        return {
          ok: false,
          error: `Failed to create backup for ${safeTarget}: ${describeError(error)}`,
        };
      }
    }

    await writeFile(tempPath, content, {
      encoding: "utf8",
      flag: "wx",
      mode: options.mode ?? 0o600,
    });
    if (options.mode !== undefined) {
      await chmod(tempPath, options.mode);
    }
    await verifyPrecondition(safeTarget, options);
    await rename(tempPath, safeTarget);
    return { ok: true };
  } catch (error) {
    if (tempPath !== null) {
      try {
        await unlink(tempPath);
      } catch {
        // ignore
      }
    }
    return {
      ok: false,
      error: `Failed to write ${absolutePath}: ${describeError(error)}`,
    };
  }
}
