import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const title = process.argv.slice(2).join(" ").trim();
if (!title || title === "--help") {
  console.log('Usage: npm run new:thought -- "Your article title"');
  process.exitCode = title ? 0 : 1;
} else {
  const slug = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90).replace(/-$/g, "");
  if (!slug) throw new Error("Use a title containing at least one English letter or number.");
  const directory = path.join(process.cwd(), "content", "thoughts");
  await mkdir(directory, { recursive: true });
  const filename = path.join(directory, `${slug}.md`);
  const date = new Date().toISOString().slice(0, 10);
  const template = `---\ntitle: ${JSON.stringify(title)}\nexcerpt: "Add a short summary of your thought here."\ndate: "${date}"\ntags: ["Notes"]\ndraft: true\n# Optional: uncomment after adding your cover image.\n# coverImage: "/images/thoughts/${slug}/cover.jpg"\n# coverImageAlt: "Describe your cover image"\n---\n\nStart your thought here. Write in your own voice.\n\n<!-- Add images anywhere between paragraphs. Put the image file in public/images/thoughts/${slug}/, then use:\n![Describe what the image shows](/images/thoughts/${slug}/photo.webp "Optional caption")\n-->\n\n## A little more context\n\nAdd your story, ideas, or lessons learned. Markdown supports **bold text**, lists, and [links](https://example.com).\n`;
  try {
    await writeFile(filename, template, { flag: "wx" });
    await mkdir(path.join(process.cwd(), "public", "images", "thoughts", slug), { recursive: true });
    console.log(`Created content/thoughts/${slug}.md`);
    console.log(`Add images to public/images/thoughts/${slug}/ and insert their Markdown wherever you want them in the article.`);
    console.log(`Preview with npm run dev, then open http://localhost:3000/thoughts/${slug}`);
    console.log("When ready, set draft: false, build, and deploy. Existing files are never overwritten.");
  } catch (error) {
    if (error.code === "EEXIST") throw new Error(`A thought named "${slug}" already exists. Choose another title.`);
    throw error;
  }
}
