import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { writeFile, unlink, mkdir } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const ownedFiles = [];
let server;
let browser;
const results = [];
const slug = "thought-image-placement-test";
function build() {
  const result = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } });
  assert.equal(result.status, 0, "Production build should pass");
}
async function fixture(filename, content) {
  await writeFile(filename, content, { flag: "wx" });
  ownedFiles.push(filename);
}
try {
  await mkdir("test-results", { recursive: true });
  await fixture(`content/thoughts/${slug}.md`, '---\ntitle: "Article image placement test"\nexcerpt: "Temporary fixture for responsive image checks."\ndate: "2026-12-06"\ntags: ["Testing"]\ndraft: false\n---\n\nBefore the first image.\n\n![A wide landscape illustration](/thought-image-test-wide.svg "A visible image caption.")\n\nBetween the two images.\n\n## Another section\n\n![A portrait illustration](/thought-image-test-tall.svg)\n\nAfter the second image.\n');
  await fixture("public/thought-image-test-wide.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><rect width="1200" height="675" fill="#35594e"/><circle cx="900" cy="200" r="90" fill="#a4e1b9"/><path d="M0 675L450 250L850 675Z" fill="#699e87"/></svg>');
  await fixture("public/thought-image-test-tall.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640"><rect width="480" height="640" fill="#3b5b7b"/><rect x="90" y="100" width="300" height="440" rx="35" fill="#91c0de"/></svg>');
  build();
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1"], { stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((resolve, reject) => {
    server.stdout.on("data", chunk => { if (chunk.toString().includes("Ready")) resolve(); });
    server.stderr.on("data", chunk => process.stderr.write(chunk));
    server.once("error", reject);
    server.once("exit", code => reject(new Error(`Preview exited: ${code}`)));
  });
  browser = await chromium.launch();
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width < 700, isMobile: width < 700, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(`http://127.0.0.1:3000/thoughts/${slug}`, { waitUntil: "networkidle" });
    const images = page.locator(".article-prose img");
    assert.equal(await images.count(), 2);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(el => el.decode());
      assert.equal(await image.getAttribute("loading"), "lazy");
      assert.equal(await image.getAttribute("decoding"), "async");
      assert.ok(await image.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const prose = document.querySelector(".article-prose").getBoundingClientRect();
        return el.naturalWidth > 0 && bounds.width <= prose.width + 1 && bounds.left >= 0 && bounds.right <= innerWidth + 1 && Math.abs(bounds.width / bounds.height - el.naturalWidth / el.naturalHeight) < .01;
      }), `${width}: images should fit and preserve their proportions`);
    }
    await expect(page.getByText("A visible image caption.", { exact: true })).toBeVisible();
    assert.equal(await page.locator(".article-image-caption").count(), 1);
    assert.equal(await images.first().getAttribute("alt"), "A wide landscape illustration");
    const order = await page.locator(".article-prose").evaluate(el => {
      const paragraph = text => [...el.querySelectorAll("p")].find(p => p.textContent === text).getBoundingClientRect().top;
      const images = el.querySelectorAll("img");
      return paragraph("Before the first image.") < images[0].getBoundingClientRect().top &&
        images[0].getBoundingClientRect().bottom < paragraph("Between the two images.") &&
        paragraph("Between the two images.") < images[1].getBoundingClientRect().top &&
        images[1].getBoundingClientRect().bottom < paragraph("After the second image.");
    });
    assert.equal(order, true, "Images should appear at their exact Markdown positions");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const violations = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations;
    assert.deepEqual(violations.map(v => v.id), []);
    assert.deepEqual(errors, [], "Images should render without browser or hydration errors");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `test-results/thought-images-${width}.png`, fullPage: true });
    results.push({ width, images: 2, placementCorrect: true, responsive: true, accessibilityViolations: 0 });
    await context.close();
  }
  console.log(JSON.stringify({ results }, null, 2));
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
  for (const filename of ownedFiles.reverse()) await unlink(filename);
  // Do not leave a test article in the production output.
  if (ownedFiles.length) build();
  console.log("Temporary image fixtures removed; preview stopped.");
}
