import { createServer as createHttpServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { realpathSync } from "node:fs";
import { resolve } from "node:path";

import {
  applySecurityHeaders,
  rejectDisallowedMutation,
  rejectNonLoopback,
} from "./middleware/security";
import { guiLog } from "./services/log";
import { handleHealth } from "./routes/health";
import { handleGetReport } from "./routes/report";
import { handleRuntimeInfo } from "./routes/runtime";
import {
  resolveSafePathAsync,
  sendSpaFallback,
  sendStaticFile,
} from "./services/static-files";

export type CreateGuiHttpServerOptions = {
  staticDir?: string;
  apiOnly?: boolean;
};

export function createGuiHttpServer(options: CreateGuiHttpServerOptions = {}) {
  const staticDir = options.staticDir
    ? canonicalizeStaticDir(options.staticDir)
    : undefined;
  const apiOnly = options.apiOnly === true;

  return createHttpServer((req, res) => {
    void handleRequest(req, res, { staticDir, apiOnly });
  });
}

function canonicalizeStaticDir(dir: string): string {
  const resolved = resolve(dir);
  try {
    return realpathSync(resolved);
  } catch {
    return resolved;
  }
}

async function handleRequest(
  req: IncomingMessage,
  res: ServerResponse,
  options: CreateGuiHttpServerOptions,
): Promise<void> {
  try {
    applySecurityHeaders(res);

    if (rejectNonLoopback(req, res)) {
      guiLog("warn", "rejected non-loopback host", {
        host: req.headers.host ?? "",
      });
      return;
    }

    if (rejectDisallowedMutation(req, res)) {
      guiLog("warn", "rejected disallowed mutation", {
        method: req.method ?? "",
        path: rawPathname(req.url),
      });
      return;
    }

    const method = req.method ?? "GET";
    const pathname = rawPathname(req.url);

    if (method === "GET" && pathname === "/api/health") {
      await handleHealth(req, res);
      return;
    }

    if (method === "GET" && pathname === "/api/runtime") {
      handleRuntimeInfo(req, res);
      return;
    }

    if (method === "GET" && pathname === "/api/report") {
      handleGetReport(req, res);
      return;
    }

    if (pathname.startsWith("/api/")) {
      res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: "Not found" }));
      return;
    }

    if (options.apiOnly || !options.staticDir) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, { allow: "GET, HEAD" });
      res.end("Method Not Allowed");
      return;
    }

    const targetPath = pathname === "/" ? "/index.html" : pathname;
    const safePath = await resolveSafePathAsync(options.staticDir, targetPath);
    if (!safePath) {
      res.writeHead(pathname === "/" ? 403 : 400, {
        "content-type": "text/plain; charset=utf-8",
      });
      res.end(pathname === "/" ? "Forbidden" : "Bad request");
      return;
    }

    if (await sendStaticFile(res, safePath, method)) {
      return;
    }

    const accept = req.headers.accept ?? "";
    const wantsHtml =
      accept.includes("text/html") || accept === "" || accept === "*/*";
    if (
      wantsHtml &&
      !pathname.includes(".") &&
      (await sendSpaFallback(res, options.staticDir, method))
    ) {
      return;
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    guiLog("error", "request handler failure", { message });
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    }
    res.end(JSON.stringify({ ok: false, error: "Internal server error" }));
  }
}

function rawPathname(requestUrl: string | undefined): string {
  const raw = requestUrl ?? "/";
  const pathOnly = raw.split("?")[0] ?? "/";
  return pathOnly.length > 0 ? pathOnly : "/";
}
