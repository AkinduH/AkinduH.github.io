import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";
import matter from "gray-matter";

const project = process.cwd();
const base = process.platform === "win32" && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Temp", "opencode") : os.tmpdir();
await mkdir(base, { recursive: true });
const temporary = await mkdtemp(path.join(base, "thoughts-publishing-"));
const draftFile = path.join(project, "content", "thoughts", "publishing-test-unpublished-draft.md");
let ownsDraft = false;
try {
  const script = path.join(project, "scripts", "new-thought.mjs");
  const result = spawnSync(process.execPath, [script, "A small thought worth sharing"], { cwd: temporary, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const filename = path.join(temporary, "content", "thoughts", "a-small-thought-worth-sharing.md");
  const initial = await readFile(filename, "utf8");
  const parsed = matter(initial);
  assert.equal(parsed.data.draft, true);
  assert.equal(parsed.data.title, "A small thought worth sharing");
  assert.match(parsed.data.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(parsed.content.trim());
  assert.ok(parsed.content.includes('![Describe what the image shows](/images/thoughts/a-small-thought-worth-sharing/photo.webp "Optional caption")'));
  const duplicate = spawnSync(process.execPath, [script, "A small thought worth sharing"], { cwd: temporary, encoding: "utf8" });
  assert.notEqual(duplicate.status, 0);
  assert.equal(await readFile(filename, "utf8"), initial, "Existing articles must not be overwritten");
  await writeFile(draftFile, '---\ntitle: "Unpublished test draft"\nexcerpt: "This fixture must never appear in a production build."\ndate: "2026-12-06"\ntags: ["Testing"]\ndraft: true\n---\n\nUnpublished content for the production visibility test.\n', { flag: "wx" });
  ownsDraft = true;
  const build = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { cwd: project, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } });
  assert.equal(build.status, 0, "Production build must pass");
  const manifest = JSON.parse(await readFile(path.join(project, ".next", "prerender-manifest.json"), "utf8"));
  assert.ok(manifest.routes["/thoughts/my-journey-with-cse-hit-the-grounds"]);
  assert.equal(manifest.routes["/thoughts/publishing-test-unpublished-draft"], undefined, "Drafts must not be generated");
  const index = await readFile(path.join(project, ".next", "server", "app", "thoughts.html"), "utf8");
  assert.ok(!index.includes("Unpublished test draft"), "Drafts must not appear in the listing or its serialized data");
  console.log("Publishing checks passed: draft creation, overwrite protection, static article generation, and production draft exclusion.");
} finally {
  if (ownsDraft) await unlink(draftFile);
  await rm(temporary, { recursive: true, force: true });
}
