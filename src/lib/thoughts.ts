import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { imageSize } from "image-size";

type ThoughtCover = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type Thought = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  draft: boolean;
  originalUrl?: string;
  coverImage?: ThoughtCover;
  content: string;
  readingMinutes: number;
};

const directory = path.join(process.cwd(), "content", "thoughts");

export const getThoughts = cache(async (): Promise<Thought[]> => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = entries.filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith(".md"));
  const thoughts = await Promise.all(files.map(async file => {
    const slug = file.name.slice(0, -3);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Invalid thought filename: ${file.name}. Use lowercase words separated by hyphens.`);
    const { data, content } = matter(await readFile(path.join(directory, file.name), "utf8"));
    const fail = (field: string): never => { throw new Error(`Invalid "${field}" in content/thoughts/${file.name}. See docs/publishing-thoughts.md.`); };
    if (typeof data.title !== "string" || !data.title.trim()) fail("title");
    if (typeof data.excerpt !== "string" || !data.excerpt.trim() || data.excerpt.length > 300) fail("excerpt");
    if (typeof data.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) fail("date");
    const parsedDate = new Date(`${data.date}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== data.date) fail("date");
    if (typeof data.draft !== "boolean") fail("draft");
    if (!Array.isArray(data.tags) || !data.tags.length || !data.tags.every((tag: unknown) => typeof tag === "string" && tag.trim())) fail("tags");
    if (data.originalUrl !== undefined) {
      try {
        if (typeof data.originalUrl !== "string" || new URL(data.originalUrl).protocol !== "https:") fail("originalUrl");
      } catch { fail("originalUrl"); }
    }
    let coverImage: ThoughtCover | undefined;
    if (data.coverImage !== undefined) {
      if (typeof data.coverImage !== "string" || !data.coverImage.startsWith("/images/") || /[\\?#]/.test(data.coverImage)) fail("coverImage");
      const publicDirectory = path.join(process.cwd(), "public");
      const filename = path.resolve(publicDirectory, `.${data.coverImage}`);
      const relative = path.relative(publicDirectory, filename);
      if (relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) fail("coverImage");
      if (data.coverImageAlt !== undefined && (typeof data.coverImageAlt !== "string" || !data.coverImageAlt.trim())) fail("coverImageAlt");
      try {
        const dimensions = imageSize(await readFile(filename));
        if (!dimensions.width || !dimensions.height) fail("coverImage");
        coverImage = {
          url: data.coverImage,
          alt: data.coverImageAlt?.trim() || data.title.trim(),
          width: dimensions.width,
          height: dimensions.height,
        };
      } catch {
        throw new Error(`Cannot read coverImage "${data.coverImage}" in content/thoughts/${file.name}. Use an existing image under public/images/.`);
      }
    } else if (data.coverImageAlt !== undefined) {
      fail("coverImageAlt (requires coverImage)");
    }
    if (!content.trim()) fail("content");
    return {
      slug,
      title: data.title.trim(),
      excerpt: data.excerpt.trim(),
      date: data.date,
      tags: data.tags as string[],
      draft: data.draft,
      originalUrl: data.originalUrl as string | undefined,
      coverImage,
      content: content.trim(),
      readingMinutes: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 220)),
    } satisfies Thought;
  }));
  return thoughts
    .filter(thought => !thought.draft || process.env.NODE_ENV === "development")
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
});

export const getThought = cache(async (slug: string) => (await getThoughts()).find(thought => thought.slug === slug));

export function formatThoughtDate(date: string) {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
