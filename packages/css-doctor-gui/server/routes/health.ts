import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";

import type { GuiHealthResponse } from "../types";

let cachedVersion: string | null = null;

async function readPackageVersion(): Promise<string> {
  if (cachedVersion !== null) {
    return cachedVersion;
  }

  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "../package.json"),
    join(here, "../../package.json"),
    join(here, "package.json"),
  ];

  for (const candidate of candidates) {
    try {
      const raw = await readFile(candidate, "utf8");
      const pkg = JSON.parse(raw) as {
        name?: string;
        version?: string;
      };
      if (
        pkg.name === "@zealakit/css-doctor-gui" &&
        typeof pkg.version === "string"
      ) {
        cachedVersion = pkg.version;
        return cachedVersion;
      }
    } catch {
      // try next
    }
  }

  cachedVersion = "0.0.0";
  return cachedVersion;
}

export async function handleHealth(
  _req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const body: GuiHealthResponse = {
    ok: true,
    service: "css-doctor-gui",
    mode: "web",
    version: await readPackageVersion(),
    now: new Date().toISOString(),
  };
  const payload = JSON.stringify(body);
  const headers: Record<string, string | number> = {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
  };
  const healthToken = process.env.CSS_DOCTOR_GUI_HEALTH_TOKEN;
  if (healthToken) {
    headers["x-css-doctor-token"] = healthToken;
  }
  res.writeHead(200, headers);
  res.end(payload);
}
