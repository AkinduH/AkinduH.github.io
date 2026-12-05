import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";

await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
try {
  for (const [width, height] of [[1536, 864], [1366, 768], [1280, 600], [1440, 900], [844, 390], [390, 844], [375, 667], [320, 568]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width <= 700, hasTouch: width <= 844, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/#top", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const portrait = page.getByRole("img", { name: "Akindu Himan", exact: true });
    await portrait.evaluate(image => image.decode());
    assert.ok(await portrait.evaluate(image => image.naturalWidth > 0));
    assert.equal(await page.locator(".portrait-label").count(), 4);
    for (const label of ["AI Engineering", "Machine Learning", "Data Science", "Software Engineering"]) {
      await expect(page.locator(".portrait-label").filter({ hasText: label })).toBeVisible();
    }
    await expect(page.locator("#hero-title")).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Download CV" })).toBeInViewport({ ratio: 1 });
    assert.equal(await page.evaluate(() => scrollY), 0);
    const strip = await page.locator(".skills-scroll").boundingBox();
    if (width > 700) {
      assert.ok(strip.y < height - 10 && strip.y + strip.height > 0, `${width}×${height}: skills strip should peek into the first viewport`);
      assert.ok(strip.y + strip.height / 2 < height, `${width}×${height}: at least the center of the skills strip should be visible`);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    if (width <= 700) {
      const copy = await page.locator(".hero-copy").boundingBox();
      const label = await page.locator(".portrait-label-ai").boundingBox();
      assert.ok(label.y >= copy.y + copy.height, "Portrait labels should not overlap hero text");
    }
    await page.screenshot({ path: `test-results/hero-peek-${width}x${height}.png` });
    console.log(width <= 700
      ? `${width}×${height}: mobile portrait, labels, and hero spacing fit.`
      : `${width}×${height}: hero and skills strip visible without scrolling.`);
    await context.close();
  }
} finally {
  await browser.close();
}
