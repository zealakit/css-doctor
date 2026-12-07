import { createHash } from "node:crypto";

import { optimizeCssAsync } from "@zealakit/css-doctor-binding";
import type { JsChunkOutput } from "@zealakit/css-doctor-binding";

import { CssCacheManager } from "./cache-manager";
import type {
  CssCacheEntry,
  CssDoctorRemixOptions,
  RemixAssetServerLike,
  SizeBudgetOptions,
} from "./types";

const DEFAULT_MAX_CHUNK_SIZE = 60 * 1_024;
const DEFAULT_CACHE_ENTRIES = 100;
const MAX_CSS_RESPONSE_BYTES = 5 * 1024 * 1024;
const CSS_MODULE_PATTERN = /\.module\.css$/i;

type ResolvedOptions = {
  sizeBudget: Required<SizeBudgetOptions>;
  minify: boolean;
  cacheEnabled: boolean;
  cache: CssCacheManager;
  exclude: Array<string | RegExp>;
};

/**
 * Wraps a Remix 3 AssetServer and optimizes CSS responses lazily.
 *
 * The original server remains the source of truth for every asset. The wrapper
 * only intercepts successful `text/css` GET responses, and falls back to the
 * original Response for every error or unsupported request.
 */
export const withCssDoctorAssets = <T extends RemixAssetServerLike>(
  assetServer: T,
  options: CssDoctorRemixOptions = {},
): T => {
  const resolved = resolveOptions(options);
  const inFlight = new Map<string, Promise<CssCacheEntry | null>>();
  const wrappedFetch = async (request: Request): Promise<Response | null> => {
    let pathname: string;

    try {
      pathname = new URL(request.url).pathname;
    } catch {
      return assetServer.fetch(request);
    }

    if (
      request.method !== "GET" ||
      !pathname.toLowerCase().endsWith(".css") ||
      shouldSkipPath(pathname, resolved.exclude)
    ) {
      return assetServer.fetch(request);
    }

    const response = await assetServer.fetch(request);

    if (!response || response.status !== 200) {
      return response;
    }

    const contentType = response.headers.get("content-type") ?? "";

    if (!contentType.toLowerCase().startsWith("text/css")) {
      return response;
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader !== null) {
      const declaredBytes = Number(contentLengthHeader);
      if (
        Number.isFinite(declaredBytes) &&
        declaredBytes > MAX_CSS_RESPONSE_BYTES
      ) {
        return response;
      }
    }

    const originalCss = await readTextWithByteLimit(
      response.clone(),
      MAX_CSS_RESPONSE_BYTES,
    );

    if (originalCss === null) {
      return response;
    }

    const contentHash = hash(originalCss);
    const etag = response.headers.get("etag") ?? "";
    const cacheKey = `${pathname}|${etag}|${contentHash}`;

    if (resolved.cacheEnabled) {
      const cached = resolved.cache.get(cacheKey);

      if (cached) {
        return createCachedResponse(request, cached);
      }
    }

    let pending = inFlight.get(cacheKey);

    if (!pending) {
      pending = (async (): Promise<CssCacheEntry | null> => {
        try {
          const pipeline = await optimizeCssAsync({
            cssContent: originalCss,
            pageUsage: {},
            pageCoverage: {
              enabled: false,
              minPageRatio: 0.5,
              forceCommon: [],
            },
            sizeBudget: {
              enabled: resolved.sizeBudget.enabled,
              maxChunkSize: resolved.sizeBudget.maxChunkSize,
              isolateVariables: resolved.sizeBudget.isolateVariables,
            },
            minify: resolved.minify,
          });
          // Remix middleware cannot emit separate chunk URLs; concatenate for a
          // single response. This is minify/variable isolation, not network splitting.
          const optimizedCss = pipeline.chunks
            .filter((chunk: JsChunkOutput) => chunk.page === undefined)
            .map((chunk: JsChunkOutput) => chunk.css)
            .join("\n");

          if (optimizedCss.length === 0) {
            return null;
          }

          const optimizedHash = hash(optimizedCss);
          const headers = new Headers(response.headers);

          headers.delete("content-encoding");
          headers.delete("transfer-encoding");
          headers.set("content-type", "text/css; charset=utf-8");
          headers.set(
            "content-length",
            String(Buffer.byteLength(optimizedCss, "utf8")),
          );
          headers.set("etag", `W/"cssd-${optimizedHash.slice(0, 16)}"`);

          const headerEntries: Array<[string, string]> = [];
          headers.forEach((value, key) => {
            headerEntries.push([key, value]);
          });

          const entry: CssCacheEntry = {
            body: optimizedCss,
            etag: headers.get("etag") ?? "",
            headers: headerEntries,
            sizeBytes: Buffer.byteLength(optimizedCss, "utf8"),
          };

          if (resolved.cacheEnabled) {
            resolved.cache.set(cacheKey, entry);
          }

          return entry;
        } catch (error) {
          console.warn(
            `[css-doctor:remix] failed to optimize ${pathname}; serving the original asset: ${describeError(error)}`,
          );
          return null;
        } finally {
          inFlight.delete(cacheKey);
        }
      })();
      inFlight.set(cacheKey, pending);
    }

    const entry = await pending;
    return entry ? createCachedResponse(request, entry) : response;
  };

  return new Proxy(assetServer, {
    get(target, property) {
      if (property === "fetch") {
        return wrappedFetch;
      }

      const value = Reflect.get(target, property, target);

      return typeof value === "function" ? value.bind(target) : value;
    },
  }) as T;
};

function resolveOptions(options: CssDoctorRemixOptions): ResolvedOptions {
  const maxChunkSize =
    options.sizeBudget?.maxChunkSize ?? DEFAULT_MAX_CHUNK_SIZE;
  const maxEntries = options.cache?.maxEntries ?? DEFAULT_CACHE_ENTRIES;

  return {
    sizeBudget: {
      enabled: options.sizeBudget?.enabled ?? true,
      maxChunkSize:
        Number.isInteger(maxChunkSize) && maxChunkSize > 0
          ? maxChunkSize
          : DEFAULT_MAX_CHUNK_SIZE,
      isolateVariables: options.sizeBudget?.isolateVariables ?? true,
    },
    minify: options.minify ?? process.env.NODE_ENV === "production",
    cacheEnabled: options.cache?.enabled ?? true,
    cache: new CssCacheManager(
      Number.isInteger(maxEntries) && maxEntries > 0
        ? maxEntries
        : DEFAULT_CACHE_ENTRIES,
    ),
    exclude: options.exclude ?? [],
  };
}

function shouldSkipPath(
  pathname: string,
  exclude: Array<string | RegExp>,
): boolean {
  if (CSS_MODULE_PATTERN.test(pathname)) {
    return true;
  }

  return exclude.some((pattern) =>
    typeof pattern === "string"
      ? pathname.includes(pattern)
      : pattern.test(pathname),
  );
}

function createCachedResponse(
  request: Request,
  entry: CssCacheEntry,
): Response {
  const headers = new Headers(entry.headers);
  const ifNoneMatch = request.headers.get("if-none-match");

  if (
    entry.etag &&
    ifNoneMatch &&
    ifNoneMatch
      .split(",")
      .map((value) => value.trim())
      .includes(entry.etag)
  ) {
    headers.delete("content-length");
    return new Response(null, {
      status: 304,
      statusText: "Not Modified",
      headers,
    });
  }

  return new Response(entry.body, {
    status: 200,
    statusText: "OK",
    headers,
  });
}

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function readTextWithByteLimit(
  response: Response,
  maxBytes: number,
): Promise<string | null> {
  if (!response.body) {
    try {
      const text = await response.text();
      return Buffer.byteLength(text, "utf8") <= maxBytes ? text : null;
    } catch {
      return null;
    }
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return null;
        }
        chunks.push(value);
      }
    }
    return Buffer.concat(chunks, totalBytes).toString("utf8");
  } catch {
    return null;
  }
}
