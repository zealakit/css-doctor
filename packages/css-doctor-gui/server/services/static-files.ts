import { constants, existsSync, lstatSync, realpathSync } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import type { ServerResponse } from "node:http";

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8",
};

/**
 * Resolves a URL pathname to a file under `rootDir`, rejecting traversal.
 */
export function resolveSafePath(
  rootDir: string,
  requestPath: string,
): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(requestPath.split("?")[0] ?? "/");
  } catch {
    return null;
  }

  if (decoded.includes("\0")) {
    return null;
  }

  const root = resolve(rootDir);
  const relative = decoded.replace(/^\/+/, "");
  const candidate = normalize(join(root, relative));

  if (candidate !== root && !candidate.startsWith(root + sep)) {
    return null;
  }

  const realRoot = existsSync(root) ? realpathSync(root) : root;
  try {
    lstatSync(candidate);
    const realCandidate = realpathSync(candidate);
    if (
      realCandidate !== realRoot &&
      !realCandidate.startsWith(realRoot + sep)
    ) {
      return null;
    }
    return realCandidate;
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : "";
    if (code === "ENOENT") {
      // If `candidate` is a dangling symlink, `lstatSync` succeeded and `realpathSync` threw ENOENT.
      try {
        if (lstatSync(candidate).isSymbolicLink()) {
          return null;
        }
      } catch {
        // Not a symlink; path simply doesn't exist yet.
      }
      return candidate;
    }
    return null;
  }
}

/**
 * Async variant of `resolveSafePath` using non-blocking `fs/promises`.
 */
export async function resolveSafePathAsync(
  rootDir: string,
  requestPath: string,
): Promise<string | null> {
  let decoded: string;
  try {
    decoded = decodeURIComponent(requestPath.split("?")[0] ?? "/");
  } catch {
    return null;
  }

  if (decoded.includes("\0")) {
    return null;
  }

  const root = resolve(rootDir);
  const relative = decoded.replace(/^\/+/, "");
  const candidate = normalize(join(root, relative));

  if (candidate !== root && !candidate.startsWith(root + sep)) {
    return null;
  }

  let realRoot = root;
  try {
    realRoot = await realpath(root);
  } catch {
    // Keep resolved root when directory does not exist yet.
  }

  try {
    await lstat(candidate);
    const realCandidate = await realpath(candidate);
    if (
      realCandidate !== realRoot &&
      !realCandidate.startsWith(realRoot + sep)
    ) {
      return null;
    }
    return realCandidate;
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : "";
    if (code === "ENOENT") {
      try {
        if ((await lstat(candidate)).isSymbolicLink()) {
          return null;
        }
      } catch {
        // Not a symlink; path simply doesn't exist yet.
      }
      return candidate;
    }
    return null;
  }
}

export async function sendStaticFile(
  res: ServerResponse,
  absolutePath: string,
  method = "GET",
): Promise<boolean> {
  const flags = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0);
  let handle;
  try {
    handle = await open(absolutePath, flags);
  } catch {
    return false;
  }

  try {
    const stats = await handle.stat();
    if (!stats.isFile()) {
      await handle.close();
      return false;
    }

    const type =
      CONTENT_TYPES[extname(absolutePath).toLowerCase()] ??
      "application/octet-stream";
    res.writeHead(200, {
      "content-type": type,
      "content-length": stats.size,
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff",
    });

    if (method.toUpperCase() === "HEAD") {
      await handle.close();
      res.end();
      return true;
    }

    const stream = handle.createReadStream();
    res.on("close", () => {
      if (!res.writableEnded) {
        stream.destroy();
      }
    });
    stream.on("error", (error) => {
      if (!res.headersSent) {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
        res.end("Internal server error");
      } else if (!res.destroyed) {
        res.destroy(error);
      }
    });
    stream.pipe(res);
    return true;
  } catch {
    await handle.close().catch(() => undefined);
    return false;
  }
}

export async function sendSpaFallback(
  res: ServerResponse,
  staticDir: string,
  method = "GET",
): Promise<boolean> {
  const safeIndex = await resolveSafePathAsync(staticDir, "/index.html");
  if (!safeIndex) {
    return false;
  }
  return sendStaticFile(res, safeIndex, method);
}
