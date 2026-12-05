import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
const failures = [];
const results = [];
try {
  for (const [name, width, height] of [["desktop", 1440, 1000], ["tablet", 768, 1024], ["tablet-wide", 1024, 768], ["mobile", 390, 844], ["small-mobile", 320, 740], ["mobile-360", 360, 800], ["mobile-large", 430, 932], ["mobile-landscape", 844, 390]]) {
    const context = await browser.newContext({ baseURL: "http://127.0.0.1:3000", viewport: { width, height }, reducedMotion: "reduce", hasTouch: width <= 1024, isMobile: name.includes("mobile") });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.title(), "Akindu Himan — AI & Software Engineer");
    assert.equal(await page.locator(".project-card").count(), 6);
    const carousel = page.getByRole("region", { name: "Selected projects; scroll horizontally to explore" });
    assert.ok(await carousel.evaluate(el => el.scrollWidth > el.clientWidth), `${name}: projects should scroll horizontally`);
    await expect(page.getByRole("button", { name: "Previous projects", exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "Next projects", exact: true }).click();
    await page.waitForFunction(() => document.querySelector("#project-carousel").scrollLeft > 100);
    await expect(page.getByRole("button", { name: "Previous projects", exact: true })).toBeEnabled();
    await carousel.evaluate(el => el.scrollTo({ left: 0, behavior: "instant" }));
    const leadershipColumns = await page.locator(".leadership-grid").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    assert.equal(leadershipColumns, width > 600 ? 2 : 1, `${name}: leadership columns`);
    if (name === "desktop") assert.ok(await page.locator(".project-card").first().evaluate(el => el.getBoundingClientRect().height < 380), "Project cards should be shorter than the old 380px layout");
    assert.equal(await page.locator(".project-preview, .project-card img").count(), 0);
    assert.equal(await page.locator(".awards > div").count(), 6);
    assert.equal(await page.getByText("My focus", { exact: true }).count(), 0);
    assert.equal(await page.getByText(/GPA:|Dean's Honors/).count(), 0);
    assert.equal(await page.getByText("Specialized in Data Science", { exact: true }).count(), 1);
    assert.equal(await page.locator(".leadership-org").count(), 4);
    assert.equal(await page.locator(".leadership-org").filter({ hasText: "CSE Hit the Grounds" }).getByText("Chairperson", { exact: false }).count(), 1);
    assert.equal(await page.locator(".leadership-org").filter({ hasText: "Data Crunch Competition by CSE Codejam 2024" }).getByText("Competition Lead", { exact: true }).count(), 1);
    assert.equal(await page.getByRole("heading", { name: "CSE Hit the Grounds 2026", exact: true }).count(), 1);
    assert.equal(await page.locator(".about-fact-group").count(), 2);
    for (const group of await page.locator(".about-fact-group").all()) {
      assert.equal(await group.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length), 1, "Education and Leadership should both place content below their headings");
    }
    assert.equal(await page.locator(".leadership-org").filter({ hasText: "Computer Society, IEEE UoM Student Branch" }).getByText("Events Committee Member", { exact: false }).count(), 1);
    for (const dates of ["Jul 2026 - Present", "Jul 2025 - Jun 2026", "Jan 2026 - Present", "Apr 2025 - Dec 2025"]) {
      assert.equal(await page.getByText(dates, { exact: true }).count(), 1);
    }
    assert.deepEqual(await page.locator(".social-links a").evaluateAll(links => links.map(link => link.getAttribute("aria-label")?.split(" (")[0])), ["GitHub", "LinkedIn", "Kaggle", "Hugging Face"]);
    assert.equal(await page.locator(".experience-employer").first().innerText(), "Choreo Labs (Formerly WSO2)");
    assert.equal(await page.locator(".experience-card").nth(1).getByRole("heading", { name: "Teaching Assistant", exact: true }).count(), 1);
    assert.ok(parseFloat(await page.locator(".about-intro").evaluate(el => getComputedStyle(el).fontSize)) >= 15);
    await page.locator(".social-links").scrollIntoViewIfNeeded();
    await page.locator(".social-links img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
    assert.ok(await page.locator(".social-links img").evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)), "Official brand icons should load");
    await page.evaluate(() => window.scrollTo(0, 0));
    const skills = await page.locator(".skills-group").first().innerText();
    for (const name of ["Python", "C++", "Java", "SQL", "TypeScript", "PostgreSQL", "MySQL", "Firebase", "SQLite", "Qdrant", "FAISS", "GCP", "Git", "Docker", "Kaggle", "Hugging Face", "n8n", "PyTorch", "TensorFlow", "LangChain", "LangGraph", "FastAPI", "Next.js"]) assert.ok(skills.includes(name), `Missing skill: ${name}`);
    assert.equal(await page.locator(".skills-track").evaluate(el => getComputedStyle(el).animationName), "none", "Marquee should respect reduced motion");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(overflow, false, `${name}: horizontal overflow`);
    for (const selector of [".about-facts", ".leadership-org", ".experience-card", ".project-card-copy", ".publication > div"]) {
      assert.ok(await page.locator(selector).evaluateAll(elements => elements.every(el => el.scrollWidth <= el.clientWidth + 1)), `${name}: content should wrap inside ${selector}`);
    }
    for (const selector of [".about-facts", ".leadership-org", ".experience-card", ".publication", ".site-header", ".contact-email"]) {
      assert.ok(await page.locator(selector).evaluateAll(elements => elements.every(el => {
        const bounds = el.getBoundingClientRect();
        return bounds.left >= -1 && bounds.right <= innerWidth + 1;
      })), `${name}: ${selector} should stay inside the viewport, not be clipped by an ancestor`);
    }
    await page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
    if (name === "desktop") await page.screenshot({ path: "test-results/desktop-viewport.png" });
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const violations = axe.violations.map(v => ({ id: v.id, description: v.description, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }));
    if (violations.length) failures.push({ viewport: name, violations });
    if (name === "desktop") {
      for (const title of ["Agentic Automated Patch Backporting Across Multiple Programming Languages", "Paradise Sri Lanka", "SmartCare", "GenieCart", "Qwen2.5-3B-Instruct Fine-Tuning", "Sri Lankan Prices & Indices Forecasting"]) {
        await page.getByRole("button", { name: `Explore ${title}`, exact: true }).click();
        const dialog = page.getByRole("dialog");
        await dialog.waitFor({ state: "visible" });
        assert.equal(await dialog.getByRole("heading", { name: title, exact: true }).count(), 1);
        if (title.startsWith("Agentic Automated")) assert.ok(await dialog.getByText("Research in progress.", { exact: false }).count());
        else assert.ok(await dialog.getByRole("link").count() >= 1);
        const dialogAxe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        if (dialogAxe.violations.length) failures.push({ dialog: title, violations: dialogAxe.violations });
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        assert.equal(await page.getByRole("button", { name: `Explore ${title}`, exact: true }).evaluate(el => el === document.activeElement), true, "Dialog should restore focus");
      }
      const download = page.waitForEvent("download");
      await page.getByRole("link", { name: "Download CV" }).click();
      assert.equal((await download).suggestedFilename(), "Akindu_Himan_CV.pdf");
      const pdf = await page.request.get("/Akindu_Himan_CV.pdf");
      assert.equal(pdf.status(), 200);
      assert.match(pdf.headers()["content-type"], /pdf/);
      await page.getByRole("navigation", { name: "Main navigation", exact: true }).getByRole("link", { name: "projects" }).click();
      await expect(page).toHaveURL(/#projects$/);
      const og = await page.request.get("/opengraph-image");
      assert.equal(og.status(), 200);
      assert.match(og.headers()["content-type"], /image\/png/);
    }
    if (name === "mobile") {
      const menu = page.getByRole("button", { name: "Open navigation" });
      await menu.click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "experience" }).click();
      assert.equal(await page.getByRole("button", { name: "Open navigation" }).getAttribute("aria-expanded"), "false");
      await expect(page).toHaveURL(/#experience$/);
      await page.getByRole("button", { name: "Explore SmartCare", exact: true }).click();
      await page.getByRole("dialog").waitFor({ state: "visible" });
      await page.screenshot({ path: "test-results/mobile-dialog.png" });
      await page.getByRole("button", { name: "Close project details" }).click();
      await page.getByRole("dialog").waitFor({ state: "detached" });
      const technologies = page.getByRole("region", { name: "Technical skills; scroll horizontally for more" });
      assert.ok(await technologies.evaluate(el => el.scrollWidth > el.clientWidth));
      await technologies.evaluate(el => { el.scrollLeft = 300; });
      assert.ok(await technologies.evaluate(el => el.scrollLeft > 0), "Mobile technology strip should scroll");
    }
    if (name.includes("mobile")) {
      await page.locator("#projects").screenshot({ path: `test-results/${name}-projects.png` });
      for (const label of ["Previous projects", "Next projects"]) {
        const size = await page.getByRole("button", { name: label, exact: true }).boundingBox();
        assert.ok(size.width >= 44 && size.height >= 44, `${name}: carousel needs touch-sized controls`);
      }
      await page.getByRole("button", { name: "Explore Agentic Automated Patch Backporting Across Multiple Programming Languages", exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor({ state: "visible" });
      assert.equal(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true, `${name}: dialog text should not overflow horizontally`);
      const bounds = await dialog.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1, `${name}: dialog should fit the viewport`);
      await dialog.evaluate(el => { el.scrollTop = el.scrollHeight; });
      await expect(page.getByRole("button", { name: "Close project details" })).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: `test-results/${name}-long-dialog.png` });
      await page.getByRole("button", { name: "Close project details" }).click();
      await dialog.waitFor({ state: "detached" });
      assert.equal(await page.evaluate(() => document.body.style.overflow), "", "Closing a dialog should restore page scrolling");
    }
    assert.deepEqual(errors, [], `${name}: browser errors`);
    results.push({ viewport: name, width, horizontalOverflow: overflow, accessibilityViolations: violations.length, browserErrors: errors.length });
    await context.close();
  }
  const motionContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  const motionPage = await motionContext.newPage();
  const motionErrors = [];
  motionPage.on("console", message => { if (message.type() === "error") motionErrors.push(message.text()); });
  await motionPage.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  assert.equal(await motionPage.locator(".skills-track").evaluate(el => getComputedStyle(el).animationPlayState), "running");
  const originalTransform = await motionPage.locator(".skills-track").evaluate(el => getComputedStyle(el).transform);
  await motionPage.waitForFunction(original => getComputedStyle(document.querySelector(".skills-track")).transform !== original, originalTransform);
  await motionPage.getByRole("button", { name: "Pause skills animation", exact: true }).click();
  assert.equal(await motionPage.getByRole("button", { name: "Play skills animation" }).getAttribute("aria-pressed"), "true");
  assert.equal(await motionPage.locator(".skills-track").evaluate(el => getComputedStyle(el).animationPlayState), "paused");
  await motionPage.getByRole("button", { name: "Play skills animation" }).click();
  await motionPage.keyboard.press("Tab");
  await motionPage.getByRole("heading", { name: "Hi I'm Akindu Himan." }).hover();
  assert.equal(await motionPage.locator(".skills-track").evaluate(el => getComputedStyle(el).animationPlayState), "running");
  await motionPage.getByRole("button", { name: "Explore Paradise Sri Lanka", exact: true }).click();
  await motionPage.getByRole("dialog").waitFor({ state: "visible" });
  for (let index = 0; index < 7; index++) {
    await motionPage.keyboard.press("Tab");
    assert.equal(await motionPage.evaluate(() => Boolean(document.activeElement?.closest("dialog"))), true, "Dialog focus should remain trapped");
  }
  await motionPage.keyboard.press("Escape");
  await motionPage.getByRole("dialog").waitFor({ state: "detached" });
  assert.deepEqual(motionErrors, [], "No hydration or animation errors with motion enabled");
  await motionContext.close();
  await writeFile("test-results/report.json", JSON.stringify({ results, failures }, null, 2));
  console.log(JSON.stringify({ results, failures }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
