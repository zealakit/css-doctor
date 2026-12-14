import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/**
 * Best-effort browser open. Failures are returned, never thrown.
 */
export async function openBrowser(
  url: string,
  options?: { platform?: NodeJS.Platform },
): Promise<{ ok: true } | { ok: false; error: string }> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, error: `Invalid URL: ${url}` };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: `Unsupported URL protocol: ${parsed.protocol}`,
    };
  }

  const safeUrl = parsed.toString();

  try {
    const platform = options?.platform ?? process.platform;
    if (platform === "darwin") {
      await execFileAsync("open", [safeUrl]);
    } else if (platform === "win32") {
      if (/[\r\n"&|<>^%!]/.test(safeUrl)) {
        return { ok: false, error: "Unsafe characters in URL for Windows" };
      }
      await execFileAsync("cmd", ["/c", "start", "", safeUrl], {
        windowsHide: true,
      });
    } else {
      await execFileAsync("xdg-open", [safeUrl]);
    }
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}
