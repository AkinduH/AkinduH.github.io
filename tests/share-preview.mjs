import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
import matter from "gray-matter";
import { imageSize } from "image-size";

const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://akinduh.github.io";
const entries = await readdir("content/thoughts");
let checked = 0;
for (const filename of entries.filter(name => name.toLowerCase().endsWith(".md"))) {
  const { data } = matter(await readFile(path.join("content/thoughts", filename), "utf8"));
  if (data.draft || !data.coverImage) continue;
  const slug = filename.slice(0, -3);
  const html = await readFile(path.join("out", "thoughts", slug, "index.html"), "utf8");
  const tags = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])));
  const meta = name => tags.filter(tag => tag.property === name || tag.name === name).map(tag => tag.content);
  const image = data.coverImage;
  const alt = data.coverImageAlt || data.title;
  const expectedImage = new URL(image, origin).href;
  const imageBytes = await readFile(path.join("public", image.slice(1)));
  const size = imageSize(imageBytes);
  assert.deepEqual(meta("og:image"), [expectedImage], "Open Graph should use the article cover, not the inherited default");
  assert.deepEqual(meta("twitter:image"), [expectedImage]);
  assert.deepEqual(meta("twitter:card"), ["summary_large_image"]);
  assert.deepEqual(meta("og:image:width"), [String(size.width)]);
  assert.deepEqual(meta("og:image:height"), [String(size.height)]);
  assert.deepEqual(meta("og:image:alt"), [alt]);
  assert.deepEqual(meta("twitter:image:alt"), [alt]);
  assert.deepEqual(meta("og:url"), [new URL(`/thoughts/${slug}/`, origin).href]);
  assert.ok(!expectedImage.includes("localhost"), "Share images must use a public production URL");
  if (data.coverImage) {
    const cover = html.match(/<div class="article-cover">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(cover?.includes(`src="${data.coverImage}"`), "The sharing image must also be the visible article cover");
    assert.ok((await stat(path.join("out", data.coverImage.slice(1)))).size > 0, "The cover must be exported");
  }
  assert.deepEqual(await readFile(path.join("out", image.slice(1))), imageBytes, "The sharing image must be exported unchanged");
  if (slug === "my-journey-with-cse-hit-the-grounds") {
    assert.equal(size.width, 1200);
    assert.equal(size.height, 630);
    assert.equal(size.type, "jpg");
    assert.ok(imageBytes.length < 300 * 1024, "The optimized preview should stay below 300 KB");
  }
  if (slug === "battlebots-behind-the-scenes-of-robogames-2024-25") {
    assert.equal(size.width, 1200);
    assert.equal(size.height, 675);
    assert.ok(!size.orientation || size.orientation === 1, "Cover pixels must be upright without relying on EXIF rotation");
    assert.ok(imageBytes.length < 300 * 1024, "The upright cover should remain lightweight");
  }
  checked++;
  console.log(`${slug}: absolute Open Graph and X/Twitter image URLs, alt text, dimensions, top cover, and exported file verified.`);
}
assert.ok(checked > 0, "At least one article with a cover should be checked");
