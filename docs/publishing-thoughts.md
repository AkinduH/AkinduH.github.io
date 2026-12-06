# Writing and publishing Thoughts

Articles live in `content/thoughts/` as Markdown files. You can write them in VS Code or edit them on GitHub. No database, CMS account, or public admin login is needed.

## 1. Create a draft

From the project directory:

```sh
npm run new:thought -- "What building AI agents taught me"
```

This creates `content/thoughts/what-building-ai-agents-taught-me.md`. The filename becomes its permanent URL. Existing files are never overwritten.

## 2. Write

Edit the details at the top of the file:

```yaml
---
title: "What building AI agents taught me"
excerpt: "A short summary for the Thoughts page and search results."
date: "2026-12-06"
tags: ["AI", "Engineering"]
draft: true
---
```

Write the article below the second `---`. Use paragraphs, `## headings`, **bold**, lists, links, blockquotes, fenced code blocks, or Markdown tables. The page supplies the main title, so start the body with a paragraph rather than another `# title`.

Dates must be quoted and use `YYYY-MM-DD`. The date is displayed as the publication date; it is not a scheduling mechanism. Excerpts must be 1–300 characters. Keep the filename in lowercase, with hyphens between words.

For a republished LinkedIn post, optionally add:

```yaml
originalUrl: "https://www.linkedin.com/posts/your-post"
```

This adds an “Originally shared on LinkedIn” link. Omit `originalUrl` for original writing.

Raw HTML and executable MDX are not enabled. Markdown is rendered as content, not code.

### Choose the cover and link-preview image

Add these optional fields at the top of the article, inside its `---` block:

```yaml
coverImage: "/images/thoughts/my-journey-with-cse-hit-the-grounds/HTG-1.jpeg"
coverImageAlt: "The Hit the Grounds 2026 organising committee on the cricket ground"
```

The selected photo appears beneath the article title and is used for Open Graph previews (LinkedIn, Facebook, WhatsApp, and other services) and large-image X/Twitter cards. Each article can choose its own image.

Use a file under `public/images/` and reference it without `/public`. Its dimensions are detected automatically; a missing or invalid file fails the build with an explanatory error. An ordinary JPG or PNG is recommended for the widest social-platform compatibility. Prefer a landscape photo at least 1,200 pixels wide; individual platforms may crop it differently.

Rebuild and deploy after changing the setting. Sharing services cache previews: an already-shared link may continue showing the old image until the service refreshes it. LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) can request a new scrape.

The production origin defaults to `https://akinduh.github.io`. If the site moves, set `NEXT_PUBLIC_SITE_URL` before building so the generated `og:image`, `twitter:image`, and canonical URLs stay absolute and correct. No JavaScript is required for social crawlers to read these tags.

If `coverImage` is omitted, the article keeps the site's default social image and no cover photo is added to the page. Images within the article body work independently.

### Add images anywhere in the article

Images appear exactly where you put their Markdown: before or after any paragraph, between sections, or at the end. You are not limited to a cover image. You can add multiple images.

1. Copy your image into `public/images/thoughts/<article-slug>/`. The new-article command creates this folder for you.
2. Put an image line wherever you want it to appear in the article body:

```markdown
This paragraph appears before the photo.

![Our organizing team at the tournament](/images/thoughts/my-journey-with-cse-hit-the-grounds/team.webp)

This paragraph appears after the photo.
```

To display a caption, add it in double quotes after the image path:

```markdown
![The tournament's opening ceremony](/images/thoughts/my-journey-with-cse-hit-the-grounds/opening.jpg "A memorable start to Hit the Grounds 2026.")
```

The description in `![...]` is **alt text** for accessibility; the optional quoted text becomes a visible caption. Give each meaningful image a useful description.

- Use `/images/...` in Markdown, **not** `/public/images/...` or a Windows file path.
- WebP, AVIF, JPG, PNG, GIF, and SVG work. Images keep their original proportions and shrink to fit mobile screens without cropping.
- Prefer compressed images around 1,200–1,600 pixels wide. Resize large camera photos before publishing.
- An externally hosted image also works with a direct HTTPS image URL: `![Description](https://example.com/photo.webp "Caption")`. A web page or Google Drive sharing link is not a direct image URL. Local images are more reliable and do not depend on another site's permissions.
- Start and end the image line with a blank line for predictable paragraph spacing.
- Commit both the `.md` article **and its image files** before deploying. An empty image folder alone will not be included by Git.
- Keep private information out of images. Files under `public/` are publicly accessible after deployment, even if the article itself is still a draft.

## 3. Preview locally

```sh
npm run dev
```

Visit `/thoughts`. Drafts appear with a **Draft preview** badge in development. Drafts are excluded from the production listing, article routes, and static build, even if you know their URLs.

## 4. Publish

1. Change `draft: true` to `draft: false`.
2. Run `npm run build` to validate the content and generate article pages.
3. Deploy the new build.

**Recommended:** put this project in your GitHub repository and connect it to Vercel. Then committing a published Markdown file to your deployment branch triggers a new build and publishes it. That hosting connection is not configured by this project.

You can also create or edit `.md` files directly through GitHub’s web editor. Use a pull request if you want to review the writing before publishing.

Without automatic deployment, rebuild and deploy after each article change. Saving a Markdown file does not update an already-running production server.

Set `NEXT_PUBLIC_SITE_URL` to your actual production origin before building, so article canonical URLs and social links use your domain.

## Edit or unpublish

- Edit the same file and redeploy to keep its URL.
- Set `draft: true` and redeploy to unpublish it (the URL then returns 404).
- Avoid renaming an already-published file unless you also add a redirect.
- Never commit passwords, private information, or secrets in articles, including drafts. Development-only draft visibility is not encryption; files still exist in your repository and deployment source.
