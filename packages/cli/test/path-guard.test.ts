import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { atomicWriteFile } from "../src/utils/atomic-write";
import {
  readBaselineFile,
  removeBaselineFile,
  writeBaselineFile,
} from "../src/utils/baseline-io";
import { readCssFile, resolveCssFiles } from "../src/utils/file";
import {
  assertContainedRealPath,
  captureFileIdentity,
  isWithinRoot,
} from "../src/utils/path-guard";
import { persistCliReport } from "../src/utils/report-io";

test("resolveCssFiles blocks workspace escapes and symlinks by default", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-guard-"));
  const cwd = join(root, "project");
  const outside = join(root, "outside.css");
  const inside = join(cwd, "app.css");
  const linked = join(cwd, "linked.css");

  try {
    await mkdir(cwd, { recursive: true });
    await writeFile(outside, "a { color: red; }", "utf8");
    await writeFile(inside, "b { color: blue; }", "utf8");
    await symlink(outside, linked);

    await assert.rejects(
      () => resolveCssFiles(["../outside.css"], cwd),
      /escapes workspace root/i,
    );

    const allowed = await resolveCssFiles(["../outside.css"], cwd, {
      allowOutsideCwd: true,
    });
    assert.deepEqual(allowed, [outside]);

    // Symlinked file inside cwd is skipped/rejected in literal path resolution.
    const resolved = await resolveCssFiles(["linked.css"], cwd);
    assert.deepEqual(resolved, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("atomicWriteFile enforces TOCTOU and symlink backup checks", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-atomic-"));
  const cwd = join(root, "project");
  const target = join(cwd, "main.css");
  const outside = join(root, "victim.txt");

  try {
    await mkdir(cwd, { recursive: true });
    await writeFile(target, "a {}", "utf8");
    await writeFile(outside, "keep", "utf8");

    const identity = await captureFileIdentity(target);
    await writeFile(target, "a { color: red; }", "utf8");

    const toctou = await atomicWriteFile(target, "b {}", {
      policy: { rootDir: cwd, allowSymlinks: false },
      requireExisting: true,
      expectedIno: identity.ino,
      expectedSha256: identity.sha256,
    });
    assert.equal(toctou.ok, false);
    assert.match(toctou.error, /TOCTOU/i);

    // Pre-existing .bak symlink must be rejected.
    await symlink(outside, `${target}.bak`);
    const fresh = await captureFileIdentity(target);
    const bakFail = await atomicWriteFile(target, "b {}", {
      backup: true,
      policy: { rootDir: cwd, allowSymlinks: false },
      requireExisting: true,
      expectedIno: fresh.ino,
      expectedSha256: fresh.sha256,
    });
    assert.equal(bakFail.ok, false);
    assert.match(bakFail.error, /symlink/i);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("atomicWriteFile and persistCliReport prevent symlink + .. escape", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-symdotdot-"));
  const cwd = join(root, "project");
  const outsideDir = join(root, "outside");
  const outsideSub = join(outsideDir, "nested");
  const victim = join(outsideDir, "victim.txt");
  const sym = join(cwd, "sym");

  try {
    await mkdir(cwd, { recursive: true });
    await mkdir(outsideSub, { recursive: true });
    await writeFile(victim, "untouched", "utf8");
    await symlink(outsideSub, sym);

    // Raw unnormalized path containing `sym/..`: OS would traverse sym -> outsideSub -> outsideDir/victim.txt
    // whereas lexical resolve collapses `sym/..` to `cwd/victim.txt`.
    const trickyPath = `${cwd}/sym/../victim.txt`;
    const res = await atomicWriteFile(trickyPath, "in-workspace", {
      policy: { rootDir: cwd, allowSymlinks: false },
    });
    assert.equal(res.ok, true);
    assert.equal(await readFile(victim, "utf8"), "untouched");
    assert.equal(
      await readFile(join(cwd, "victim.txt"), "utf8"),
      "in-workspace",
    );

    // Same for persistCliReport with an absolute unnormalized --out path.
    const reportOut = `${cwd}/sym/../report.json`;
    const persisted = await persistCliReport(
      { schemaVersion: 1, command: "check", success: true },
      { out: reportOut, cwd },
    );
    assert.equal(persisted.ok, true);
    assert.match(
      await readFile(join(cwd, "report.json"), "utf8"),
      /"command": "check"/,
    );
    await assert.rejects(() => readFile(join(outsideDir, "report.json")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("isWithinRoot allows ..foo.css filenames inside root", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-dotdotname-"));
  const cwd = join(root, "project");
  const dotDotFile = join(cwd, "..foo.css");

  try {
    await mkdir(cwd, { recursive: true });
    await writeFile(dotDotFile, ".a { color: red; }", "utf8");

    assert.equal(isWithinRoot(cwd, dotDotFile), true);
    assert.equal(isWithinRoot(cwd, join(root, "outside.css")), false);

    const resolved = await assertContainedRealPath(dotDotFile, {
      rootDir: cwd,
      allowSymlinks: false,
    });
    assert.equal(resolved.endsWith("..foo.css"), true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("assertContainedRealPath allows symlinked rootDir while blocking nested symlinks", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-symroot-"));
  const realCwd = join(root, "real-project");
  const linkedCwd = join(root, "linked-project");
  const outside = join(root, "outside.css");

  try {
    await mkdir(realCwd, { recursive: true });
    await writeFile(join(realCwd, "app.css"), ".a {}", "utf8");
    await writeFile(outside, ".b {}", "utf8");
    await symlink(realCwd, linkedCwd);
    await symlink(outside, join(realCwd, "nested-link.css"));

    const safe = await assertContainedRealPath(join(linkedCwd, "app.css"), {
      rootDir: linkedCwd,
      allowSymlinks: false,
    });
    assert.equal(safe.endsWith("app.css"), true);

    await assert.rejects(
      () =>
        assertContainedRealPath(join(linkedCwd, "nested-link.css"), {
          rootDir: linkedCwd,
          allowSymlinks: false,
        }),
      /symlink/i,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("assertContainedRealPath blocks outside-root intermediate symlink ancestors", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-outside-sym-"));
  const cwd = join(root, "project");
  const targetDir = join(root, "real-outside", "deep");
  const symDir = join(root, "sym-outside");

  try {
    await mkdir(cwd, { recursive: true });
    await mkdir(targetDir, { recursive: true });
    await writeFile(join(targetDir, "a.css"), ".a {}", "utf8");
    await symlink(join(root, "real-outside"), symDir);

    await assert.rejects(
      () =>
        assertContainedRealPath(join(symDir, "deep", "a.css"), {
          rootDir: cwd,
          allowOutsideRoot: true,
          allowSymlinks: false,
        }),
      /symlink/i,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("assertContainedRealPath blocks dangling symlink escape", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-dangling-"));
  const cwd = join(root, "project");
  const danglingFile = join(cwd, "dangling.css");
  const danglingDir = join(cwd, "dangling-dir");

  try {
    await mkdir(cwd, { recursive: true });
    await symlink(join(root, "nonexistent.css"), danglingFile);
    await symlink(join(root, "nonexistent-dir"), danglingDir);

    // Even when allowSymlinks is true, dangling symlinks pointing outside root must be rejected.
    await assert.rejects(
      () =>
        assertContainedRealPath(danglingFile, {
          rootDir: cwd,
          allowSymlinks: true,
        }),
      /escapes workspace root/i,
    );
    await assert.rejects(
      () =>
        assertContainedRealPath(join(danglingDir, "sub", "out.css"), {
          rootDir: cwd,
          allowSymlinks: true,
        }),
      /escapes workspace root/i,
    );

    // And with allowSymlinks: false, symlink check rejects it too.
    await assert.rejects(
      () =>
        assertContainedRealPath(danglingFile, {
          rootDir: cwd,
          allowSymlinks: false,
        }),
      /symlink/i,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("resolveCssFiles blocks mid-path traversal globs", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-midpath-"));
  const cwd = join(root, "project");

  try {
    await mkdir(join(cwd, "src"), { recursive: true });
    await assert.rejects(
      () => resolveCssFiles(["src/../../outside/*.css"], cwd),
      /escapes workspace root/i,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("readCssFile refuses symlink files", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-readcss-"));
  const realFile = join(root, "real.css");
  const linkFile = join(root, "link.css");

  try {
    await writeFile(realFile, ".a { color: red; }", "utf8");
    await symlink(realFile, linkFile);
    const result = await readCssFile(linkFile);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /symlink/i);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("atomicWriteFile refuses existing symlink even when requireExisting is omitted", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-atomic-sym-"));
  const realFile = join(root, "real.json");
  const linkFile = join(root, "link.json");

  try {
    await writeFile(realFile, '{"ok":true}', "utf8");
    await symlink(realFile, linkFile);
    const result = await atomicWriteFile(linkFile, '{"ok":false}');
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.match(result.error, /symlink/i);
    }
    assert.equal(await readFile(realFile, "utf8"), '{"ok":true}');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("baseline-io enforces root containment and symlink checks when cwd is provided", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-baseline-io-"));
  const cwd = join(root, "project");
  const outside = join(root, "outside.json");
  const linkedDir = join(cwd, ".css-doctor");

  try {
    await mkdir(cwd, { recursive: true });
    await writeFile(outside, '{"v":1}', "utf8");
    await symlink(root, linkedDir);

    const writeEscape = await writeBaselineFile(outside, '{"v":2}', { cwd });
    assert.equal(writeEscape.ok, false);

    const writeSym = await writeBaselineFile(
      join(linkedDir, "baseline.json"),
      '{"v":2}',
      { cwd },
    );
    assert.equal(writeSym.ok, false);

    const readEscape = await readBaselineFile(outside, { cwd });
    assert.equal(readEscape.ok, false);

    const removeEscape = await removeBaselineFile(outside, { cwd });
    assert.equal(removeEscape.ok, false);

    assert.equal(await readFile(outside, "utf8"), '{"v":1}');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("captureFileIdentity returns content, sizeBytes, mode and rejects symlinks/directories", async () => {
  const root = await mkdtemp(join(tmpdir(), "css-doctor-identity-"));
  const file = join(root, "a.css");
  const link = join(root, "link.css");

  try {
    await writeFile(file, ".a { color: red; }\n", "utf8");
    await symlink(file, link);

    const id = await captureFileIdentity(file);
    assert.equal(id.content, ".a { color: red; }\n");
    assert.equal(id.sizeBytes, Buffer.byteLength(".a { color: red; }\n"));
    assert.equal(typeof id.mode, "number");

    await assert.rejects(() => captureFileIdentity(link), /symlink/i);
    await assert.rejects(() => captureFileIdentity(root), /regular file/i);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
