import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
const title = "My Journey with CSE Hit the Grounds";
const slug = "my-journey-with-cse-hit-the-grounds";
const results = [];
try {
  for (const [name, width, height] of [["desktop", 1440, 1000], ["tablet", 768, 1024], ["mobile", 390, 844], ["small-mobile", 320, 740]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width <= 768, isMobile: width <= 430, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto("http://127.0.0.1:3000/thoughts", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveTitle("Thoughts — Akindu Himan");
    assert.equal(await page.locator(".thought-entry").count(), 1);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    assert.equal(await page.locator(".thought-entry time").getAttribute("datetime"), "2026-11-26");
    if (width > 700) {
      await expect(page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "thoughts" })).toHaveAttribute("aria-current", "page");
    } else {
      await page.getByRole("button", { name: "Open navigation" }).click();
      const navigation = page.getByRole("navigation", { name: "Mobile navigation" });
      await expect(navigation.getByRole("link", { name: "thoughts" })).toHaveAttribute("aria-current", "page");
      await expect(navigation.getByRole("link", { name: "about" })).toHaveAttribute("href", "/#about");
      await page.keyboard.press("Escape");
    }
    for (const route of ["index", "article"]) {
      if (route === "article") {
        await page.getByRole("heading", { name: title, exact: true }).getByRole("link").click();
        await expect(page).toHaveURL(new RegExp(`/thoughts/${slug}$`));
        await expect(page).toHaveTitle(`${title} — Akindu Himan`);
        await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
        await expect(page.getByText("When our 20th batch seniors", { exact: false })).toBeVisible();
        await expect(page.locator(".article-prose").getByText("GTN Tech", { exact: false })).toBeVisible();
        assert.equal(await page.locator(".article-prose li").count(), 3);
        assert.equal(await page.locator('meta[property="og:type"]').getAttribute("content"), "article");
        assert.ok((await page.locator('link[rel="canonical"]').getAttribute("href")).endsWith(`/thoughts/${slug}`));
        await expect(page.getByRole("link", { name: /Originally shared on LinkedIn/ })).toHaveAttribute("href", /linkedin\.com\/posts\/akinduh/);
      }
      assert.equal(await page.locator("h1").count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name}: ${route} must not overflow`);
      const violations = (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations;
      assert.deepEqual(violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), [], `${name}: ${route} accessibility`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `test-results/thoughts-${name}-${route}.png`, fullPage: true });
      results.push({ viewport: name, page: route, accessibilityViolations: violations.length, horizontalOverflow: false });
    }
    await page.getByRole("link", { name: "All thoughts", exact: true }).click();
    await expect(page).toHaveURL("http://127.0.0.1:3000/thoughts");
    await page.getByRole("link", { name: "Akindu Himan home", exact: true }).click();
    await expect(page).toHaveURL("http://127.0.0.1:3000/#top");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator("#hero-title")).toBeInViewport();
    if (width <= 700) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "thoughts", exact: true }).click();
    } else {
      await page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "thoughts", exact: true }).click();
    }
    await expect(page).toHaveURL("http://127.0.0.1:3000/thoughts");
    const missing = await page.request.get("http://127.0.0.1:3000/thoughts/not-a-published-thought");
    assert.equal(missing.status(), 404);
    const draft = await page.request.get("http://127.0.0.1:3000/thoughts/publishing-test-unpublished-draft");
    assert.equal(draft.status(), 404);
    assert.deepEqual(errors, [], `${name}: browser errors`);
    await context.close();
  }
  await writeFile("test-results/thoughts-report.json", JSON.stringify({ results }, null, 2));
  console.log(JSON.stringify({ results }, null, 2));
} finally {
  await browser.close();
}
