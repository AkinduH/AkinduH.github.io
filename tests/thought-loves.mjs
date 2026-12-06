import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";

const port = 3113;
const baseURL = `http://127.0.0.1:${port}`;
const slug = "battlebots-behind-the-scenes-of-robogames-2024-25";
const server = spawn("python", ["-u", "-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", "out"], { stdio: ["ignore", "pipe", "pipe"] });
let browser;
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Static preview startup timed out")), 15000);
    server.stdout.on("data", data => {
      if (data.toString().includes("Serving HTTP")) { clearTimeout(timeout); resolve(); }
    });
    server.once("error", error => { clearTimeout(timeout); reject(error); });
    server.once("exit", code => { clearTimeout(timeout); reject(new Error(`Preview exited: ${code}`)); });
  });
  browser = await chromium.launch();
  await mkdir("test-results", { recursive: true });
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    let loved = false;
    let signups = 0;
    let reads = 0;
    let writes = 0;
    let failWrite = false;
    let failRead = false;
    const id = "33333333-3333-4333-8333-333333333333";
    const jwt = [ { alg: "HS256", typ: "JWT" }, { sub: id, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 }, "test-signature" ]
      .map(value => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url")).join(".");
    await context.route("https://*.supabase.co/**", async route => {
      const request = route.request();
      const url = new URL(request.url());
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
      const reply = (body, status = 200) => route.fulfill({ status, headers, contentType: "application/json", body: JSON.stringify(body) });
      if (request.method() === "OPTIONS") return reply({});
      if (url.pathname.endsWith("/auth/v1/signup")) {
        signups++;
        return reply({ access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "test-refresh", user: { id, aud: "authenticated", role: "authenticated", is_anonymous: true, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() } });
      }
      if (url.pathname.endsWith("/rpc/get_thought_loves")) {
        reads++;
        if (failRead) return reply({ code: "PGRST000", message: "Unavailable" }, 503);
        return reply(request.postDataJSON().p_slugs.map(value => ({ slug: value, love_count: value === slug && loved ? 1 : 0, loved: value === slug && loved })));
      }
      if (url.pathname.endsWith("/rpc/set_thought_love")) {
        writes++;
        assert.equal(request.headers().authorization, `Bearer ${jwt}`);
        if (failWrite) return reply({ code: "P0001", message: "Please wait before voting again" }, 400);
        loved = request.postDataJSON().p_loved;
        return reply([{ slug, love_count: loved ? 1 : 0, loved }]);
      }
      throw new Error(`Unexpected Supabase request: ${url.pathname}`);
    });

    await page.goto(`${baseURL}/thoughts/${slug}/`);
    const button = page.locator(".article-meta .thought-love-button");
    const footerButton = page.locator(".article-footer .thought-love-button");
    await expect(button).toBeEnabled();
    await expect(button).toHaveAccessibleName("Send some love, 0 loves");
    assert.equal(signups, 0, "Reading must not create users");
    assert.equal(await page.locator(".thought-love-button").count(), 2);
    assert.ok(await button.evaluate(el => el.closest(".article-meta") !== null), "Header heart must be beside the article metadata");
    assert.ok(await footerButton.evaluate(el => el.closest(".article-footer-thanks")?.textContent.includes("Thanks for reading.")), "Footer heart must be beside the thank-you message");
    assert.ok(await button.evaluate(el => el.getBoundingClientRect().width < 90), "Heart must remain compact");
    assert.ok(await button.evaluate(el => el.getBoundingClientRect().height >= 44));
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(footerButton).toHaveAttribute("aria-pressed", "true");
    for (const control of [button, footerButton]) {
      assert.equal(await control.locator("svg").evaluate(el => getComputedStyle(el).fill === getComputedStyle(el).color), true, "Loved hearts must be filled");
    }
    await expect(footerButton).toContainText("1");
    await expect(button).toContainText("1");
    assert.equal(signups, 1);
    assert.equal(writes, 1);

    await page.reload();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    assert.equal(signups, 1, "A reload must reuse the saved anonymous session");
    failWrite = true;
    await button.click();
    await expect(page.getByRole("status")).toContainText("wait a few seconds");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    failWrite = false;
    await footerButton.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(footerButton).toHaveAttribute("aria-pressed", "false");
    for (const control of [button, footerButton]) {
      await expect(control.locator("svg")).toHaveCSS("fill", "none");
    }
    await expect(button.locator(".thought-love-total")).toHaveText("0");
    assert.equal(signups, 1);

    const violations = (await new AxeBuilder({ page }).include(".article-heading").include(".article-footer").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations;
    assert.deepEqual(violations.map(v => v.id), [], "Heart and header accessibility");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `test-results/thought-loves-${width}.png` });
    await page.locator(".article-footer").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `test-results/thought-loves-footer-${width}.png` });
    const beforeList = reads;
    await page.goto(`${baseURL}/thoughts/`);
    await expect(page.locator(".thought-love-count").first()).toHaveAttribute("aria-label", "0 loves");
    assert.equal(reads - beforeList, 1, "Listing should batch counts in one request");
    assert.equal(signups, 1);
    failRead = true;
    await page.goto(`${baseURL}/thoughts/${slug}/`);
    await expect(button).toHaveAccessibleName("Retry loves");
    failRead = false;
    await button.click();
    await expect(button).toHaveAccessibleName("Send some love, 0 loves");
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`${width}px: anonymous vote, persistence, removal, throttling feedback, read retry, batched counts, accessibility, and responsive layout passed (mocked API).`);
  }
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const stopped = once(server, "exit");
    server.kill();
    await stopped;
  }
}
