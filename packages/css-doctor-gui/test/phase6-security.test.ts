import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import test from "node:test";

import {
  createGuiHttpServer,
  listenGuiServer,
  openBrowser,
  resolveDesktopApp,
  setCurrentReport,
} from "../server/index";
import {
  isLoopbackHost,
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

  const blockedTemp = await openBrowser("http://127.0.0.1:4193/%TEMP%", {
    platform: "win32",
  });
  assert.equal(blockedTemp.ok, false);
  const blockedBang = await openBrowser("http://127.0.0.1:4193/!VAR!", {
    platform: "win32",
  });
  assert.equal(blockedBang.ok, false);
});

test("isLoopbackHost accepts IPv6 [::1]:4193", () => {
  assert.equal(isLoopbackHost("[::1]:4193"), true);
  assert.equal(isLoopbackHost("127.0.0.1:4193"), true);
  assert.equal(isLoopbackHost("localhost:4193"), true);
  assert.equal(isLoopbackHost("evil.com:4193"), false);
  assert.equal(isLoopbackHost("user@127.0.0.1:4193"), false);
});

test("GUI server blocks symlinked index.html and SPA fallback, handles HEAD /, and supports relative staticDir", async () => {
  const root = await mkdtemp(join(tmpdir(), "cssd-gui-rel-"));
  const outside = await mkdtemp(join(tmpdir(), "cssd-gui-out-"));
  try {
    await writeFile(join(outside, "secret.html"), "<h1>secret</h1>");
    await symlink(join(outside, "secret.html"), join(root, "index.html"));
    await mkdir(join(root, "assets"), { recursive: true });
    await writeFile(join(root, "assets", "app.js"), "console.log('ok');");

    const relDir = relative(process.cwd(), root);
    const server = createGuiHttpServer({ staticDir: relDir });
    const listened = await listenGuiServer(server, {
      port: 4283,
      open: false,
    });
    try {
      const rootRes = await fetch(`${listened.url}/`);
      assert.ok(rootRes.status === 403 || rootRes.status === 404);

      const spaRes = await fetch(`${listened.url}/dashboard`, {
        headers: { accept: "text/html" },
      });
      assert.ok(spaRes.status === 403 || spaRes.status === 404);

      const assetRes = await fetch(`${listened.url}/assets/app.js`);
      assert.equal(assetRes.status, 200);
      assert.equal(await assetRes.text(), "console.log('ok');");

      const headAssetRes = await fetch(`${listened.url}/assets/app.js`, {
        method: "HEAD",
      });
      assert.equal(headAssetRes.status, 200);
      assert.equal(await headAssetRes.text(), "");
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("GUI server HEAD / returns empty body and missing file does not crash", async () => {
  const root = await mkdtemp(join(tmpdir(), "cssd-gui-head-"));
  try {
    await writeFile(join(root, "index.html"), "<h1>hello</h1>");
    const server = createGuiHttpServer({ staticDir: root });
    const listened = await listenGuiServer(server, {
      port: 4284,
      open: false,
    });
    try {
      const headRes = await fetch(`${listened.url}/`, { method: "HEAD" });
      assert.equal(headRes.status, 200);
      assert.equal(await headRes.text(), "");

      await rm(join(root, "index.html"));
      const missingRes = await fetch(`${listened.url}/`);
      assert.equal(missingRes.status, 404);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
