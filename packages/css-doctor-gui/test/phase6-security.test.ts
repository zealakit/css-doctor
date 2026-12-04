import assert from "node:assert/strict";
import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  createGuiHttpServer,
  listenGuiServer,
  openBrowser,
  resolveDesktopApp,
  setCurrentReport,
} from "../server/index";
import {
  isLoopbackWebOrigin,
  rejectDisallowedMutation,
} from "../server/middleware/security";
import { redactPath } from "../server/services/log";
import { resolveSafePath } from "../server/services/static-files";
import { ADAPTER_DIRS, buildTargets } from "../../../scripts/publish-npm";

test("loopback origin helper accepts only local web origins", () => {
  assert.equal(isLoopbackWebOrigin("http://127.0.0.1:4193"), true);
  assert.equal(isLoopbackWebOrigin("http://localhost:4193/"), true);
  assert.equal(isLoopbackWebOrigin("https://example.com"), false);
  assert.equal(isLoopbackWebOrigin("file:///tmp/x"), false);
});

test("path redaction keeps basename only", () => {
  assert.equal(redactPath("/Users/me/project/report.json"), "…/report.json");
  assert.equal(redactPath("report.json"), "report.json");
});

test("mutating API rejects non-loopback Origin", async () => {
  setCurrentReport(null);
  const server = createGuiHttpServer({ apiOnly: true });
  const listened = await listenGuiServer(server, {
    port: 4281,
    open: false,
  });

  try {
    const response = await fetch(`${listened.url}api/report/load`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "https://evil.example",
      },
      body: JSON.stringify({ path: "/tmp/x.json" }),
    });
    assert.equal(response.status, 403);
    const body = (await response.json()) as { code?: string };
    assert.equal(body.code, "forbidden");
  } finally {
    await listened.close();
    setCurrentReport(null);
  }
});

test("removed mutation routes return 404 for loopback callers", async () => {
  setCurrentReport(null);
  const server = createGuiHttpServer({ apiOnly: true });
  const listened = await listenGuiServer(server, {
    port: 4282,
    open: false,
  });

  try {
    const response = await fetch(`${listened.url}api/report/load`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://127.0.0.1:4282",
      },
      body: JSON.stringify({ path: "/tmp/x.json" }),
    });
    assert.equal(response.status, 404);
  } finally {
    await listened.close();
    setCurrentReport(null);
  }
});

test("desktop resolver fails clearly when app is not built", () => {
  const previous = process.env.CSS_DOCTOR_GUI_DESKTOP;
  process.env.CSS_DOCTOR_GUI_DESKTOP =
    "/tmp/css-doctor-gui-missing-desktop-app.app";
  try {
    const result = resolveDesktopApp();
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.code, "not_found");
    }
  } finally {
    if (previous === undefined) {
      delete process.env.CSS_DOCTOR_GUI_DESKTOP;
    } else {
      process.env.CSS_DOCTOR_GUI_DESKTOP = previous;
    }
  }
});

test("rejectDisallowedMutation blocks cross-site fetch metadata", () => {
  const req = {
    method: "POST",
    headers: {
      host: "127.0.0.1:4193",
      "sec-fetch-site": "cross-site",
    },
  };
  const chunks: Buffer[] = [];
  const res = {
    headersSent: false,
    writeHead() {
      return res;
    },
    end(payload: string) {
      chunks.push(Buffer.from(payload));
    },
  };
  const blocked = rejectDisallowedMutation(req as never, res as never);
  assert.equal(blocked, true);
  assert.match(Buffer.concat(chunks).toString("utf8"), /Forbidden/);
});

test("malformed percent-encoding returns HTTP 400 and symlink escape is rejected", async () => {
  const root = await mkdtemp(join(tmpdir(), "cssd-gui-static-"));
  const outside = await mkdtemp(join(tmpdir(), "cssd-gui-outside-"));
  try {
    await writeFile(join(root, "index.html"), "<h1>ok</h1>");
    await writeFile(join(outside, "secret.txt"), "secret");
    await symlink(join(outside, "secret.txt"), join(root, "leak.txt")).catch(
      () => undefined,
    );

    assert.equal(resolveSafePath(root, "/%E0%A4%A"), null);
    assert.equal(resolveSafePath(root, "/leak.txt"), null);

    const server = createGuiHttpServer({ staticDir: root });
    const listened = await listenGuiServer(server, {
      port: 4282,
      open: false,
    });
    try {
      const response = await fetch(`${listened.url}/%E0%A4%A`);
      assert.equal(response.status, 400);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("openBrowser rejects non-http protocols and publish-npm includes css-doctor-gui", async () => {
  const blockedJs = await openBrowser("javascript:alert(1)");
  assert.equal(blockedJs.ok, false);
  const blockedFile = await openBrowser("file:///etc/passwd");
  assert.equal(blockedFile.ok, false);

  assert.ok(ADAPTER_DIRS.includes("css-doctor-gui"));
  const targets = buildTargets("adapters");
  assert.ok(targets.some((t) => t.id === "css-doctor-gui"));
});
