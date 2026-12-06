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
  const expectedImage = new URL(data.coverImage, origin).href;
  const size = imageSize(await readFile(path.join("public", data.coverImage.slice(1))));
  assert.deepEqual(meta("og:image"), [expectedImage], "Open Graph should use only the selected article cover, not the inherited default");
  assert.deepEqual(meta("twitter:image"), [expectedImage]);
  assert.deepEqual(meta("twitter:card"), ["summary_large_image"]);
  assert.deepEqual(meta("og:image:width"), [String(size.width)]);
  assert.deepEqual(meta("og:image:height"), [String(size.height)]);
  assert.deepEqual(meta("og:image:alt"), [data.coverImageAlt || data.title]);
  assert.deepEqual(meta("twitter:image:alt"), [data.coverImageAlt || data.title]);
  assert.deepEqual(meta("og:url"), [new URL(`/thoughts/${slug}/`, origin).href]);
  assert.ok(!expectedImage.includes("localhost"), "Share images must use a public production URL");
  assert.ok(html.includes('class="article-cover"'), "The selected photo should also appear at the top of the article");
  assert.ok((await stat(path.join("out", data.coverImage.slice(1)))).size > 0, "The cover file must be included in the GitHub Pages export");
  checked++;
  console.log(`${slug}: absolute Open Graph and X/Twitter image URLs, alt text, dimensions, top cover, and exported file verified.`);
}
assert.ok(checked > 0, "At least one article with a cover should be checked");
