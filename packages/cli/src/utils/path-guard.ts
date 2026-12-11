import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, readlink, realpath } from "node:fs/promises";
import {
  dirname,
  isAbsolute,
  join,
  parse,
  relative,
  resolve,
  sep,
} from "node:path";

export type SafePathPolicy = {
  readonly rootDir: string;
  readonly allowOutsideRoot?: boolean;
  readonly allowSymlinks?: boolean;
};

export type VerifiedFileIdentity = {
  readonly realPath: string;
  readonly dev: number;
  readonly ino: number;
  readonly mtimeMs: number;
  readonly mode: number;
  readonly content: string;
  readonly sizeBytes: number;
  readonly sha256: string;
};

const MAX_SYMLINK_HOPS = 40;

function getErrorCode(error: unknown): string | null {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
    ? (error as { code: string }).code
    : null;
}

export function isWithinRoot(realRoot: string, realCandidate: string): boolean {
  const rel = relative(realRoot, realCandidate);
  return (
    rel === "" ||
    (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
  );
}

async function resolveWithExistingAncestor(
  targetPath: string,
): Promise<string> {
  const abs = resolve(targetPath);
  const missingSegments: string[] = [];
  let cursor = abs;
  let symlinkHops = 0;

  while (true) {
    try {
      const resolved = await realpath(cursor);
      return missingSegments.length === 0
        ? resolved
        : join(resolved, ...missingSegments.reverse());
    } catch (error) {
      if (getErrorCode(error) !== "ENOENT") {
        throw error;
      }

      try {
        const stats = await lstat(cursor);
        if (stats.isSymbolicLink()) {
          symlinkHops += 1;
          if (symlinkHops > MAX_SYMLINK_HOPS) {
            throw new Error(`Too many levels of symbolic links: ${targetPath}`);
          }
          const linkTarget = await readlink(cursor);
          cursor = resolve(dirname(cursor), linkTarget);
          continue;
        }
      } catch (lstatError) {
        if (getErrorCode(lstatError) !== "ENOENT") {
          throw lstatError;
        }
      }

      const parent = dirname(cursor);
      if (parent === cursor) {
        return missingSegments.length === 0
          ? cursor
          : join(cursor, ...missingSegments.reverse());
      }
      missingSegments.push(cursor.slice(parent.length).replace(/^[/\\]+/, ""));
      cursor = parent;
    }
  }
}

function commonAncestorDir(left: string, right: string): string | null {
  const leftParsed = parse(left);
  const rightParsed = parse(right);
  if (leftParsed.root !== rightParsed.root) {
    return null;
  }
  const leftParts = left
    .slice(leftParsed.root.length)
    .split(sep)
    .filter(Boolean);
  const rightParts = right
    .slice(rightParsed.root.length)
    .split(sep)
    .filter(Boolean);
  const shared: string[] = [];
  const limit = Math.min(leftParts.length, rightParts.length);
  for (let i = 0; i < limit; i += 1) {
    const segment = leftParts[i];
    if (segment === undefined || segment !== rightParts[i]) {
      break;
    }
    shared.push(segment);
  }
  return shared.length === 0
    ? leftParsed.root
    : join(leftParsed.root, ...shared);
}

export async function assertNoSymlinkChain(
  targetPath: string,
  rootDir: string,
): Promise<void> {
  const absTarget = resolve(targetPath);
  const absRoot = resolve(rootDir);
  const realRoot = await resolveWithExistingAncestor(absRoot);

  let start: string;
  let rel: string;

  if (isWithinRoot(absRoot, absTarget)) {
    start = realRoot;
    rel = relative(absRoot, absTarget);
  } else if (isWithinRoot(realRoot, absTarget)) {
    start = realRoot;
    rel = relative(realRoot, absTarget);
  } else {
    const commonAbs = commonAncestorDir(absRoot, absTarget);
    const commonReal = commonAncestorDir(realRoot, absTarget);
    const common =
      commonAbs !== null &&
      (commonReal === null || commonAbs.length >= commonReal.length)
        ? commonAbs
        : commonReal;

    if (common !== null && common !== parse(absTarget).root) {
      start = await resolveWithExistingAncestor(common);
      rel = relative(common, absTarget);
    } else {
      start = parse(absTarget).root;
      rel = relative(start, absTarget);
    }
  }

  const parts = rel === "" ? [] : rel.split(sep).filter(Boolean);
  let current = start;
  const checkSegment = async (segmentPath: string): Promise<void> => {
    try {
      const stats = await lstat(segmentPath);
      if (stats.isSymbolicLink()) {
        throw new Error(`Refusing symlink path component: ${segmentPath}`);
      }
    } catch (error) {
      if (getErrorCode(error) !== "ENOENT") {
        throw error;
      }
    }
  };

  for (const part of parts) {
    current = join(current, part);
    await checkSegment(current);
  }
}

export async function assertContainedRealPath(
  candidatePath: string,
  policy: SafePathPolicy,
): Promise<string> {
  const absCandidate = resolve(candidatePath);
  if (policy.allowSymlinks !== true) {
    await assertNoSymlinkChain(absCandidate, policy.rootDir);
  }
  const realRoot = await resolveWithExistingAncestor(policy.rootDir);
  const realCandidate = await resolveWithExistingAncestor(absCandidate);

  if (
    policy.allowOutsideRoot !== true &&
    !isWithinRoot(realRoot, realCandidate)
  ) {
    throw new Error(
      `Path escapes workspace root (${policy.rootDir}): ${candidatePath}`,
    );
  }

  return realCandidate;
}

export async function captureFileIdentity(
  filePath: string,
): Promise<VerifiedFileIdentity> {
  const linkStats = await lstat(filePath);
  if (linkStats.isSymbolicLink()) {
    throw new Error(`Refusing symlink file: ${filePath}`);
  }
  if (!linkStats.isFile()) {
    throw new Error(`Expected regular file: ${filePath}`);
  }

  const flags =
    constants.O_RDONLY | (constants.O_NOFOLLOW ? constants.O_NOFOLLOW : 0);
  const handle = await open(filePath, flags);
  try {
    const stats = await handle.stat();
    if (!stats.isFile()) {
      throw new Error(`Expected regular file: ${filePath}`);
    }
    const buffer = await handle.readFile();
    const realPath = await realpath(filePath);
    const sha256 = createHash("sha256").update(buffer).digest("hex");
    return {
      realPath,
      dev: stats.dev,
      ino: stats.ino,
      mtimeMs: stats.mtimeMs,
      mode: stats.mode,
      content: buffer.toString("utf8"),
      sizeBytes: buffer.byteLength,
      sha256,
    };
  } finally {
    await handle.close();
  }
}
