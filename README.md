# Akindu Himan — Portfolio

A reference-led personal portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, and Lucide.

## Local development

```sh
npm install
npm run dev
```

Open http://localhost:3000.

```sh
npm run typecheck
npm run build
npm start
```

## Content and design

- `src/lib/data.ts`: six projects, technical skills, six awards, publications, and verified CV links.
- `src/app/page.tsx`: hero, biography, experience, research, and contact content.
- `src/app/globals.css`: reference-matched design tokens and responsive layouts.
- `src/components/skills-strip.tsx`: continuous, pausable technical skills marquee with reduced-motion support.
- `public/brands/`: Hugging Face and Kaggle logos downloaded from their official sites.
- `public/Akindu_Himan_CV.pdf`: downloadable CV.

The hero uses `public/images/Image-Me.png`, framed with a reference-matched green-to-blue panel and four floating specialty labels. The source image is preserved; CSS crops transparent margins for the composition.

The site is static-rendered. Set `NEXT_PUBLIC_SITE_URL` to the final production origin when deploying (see `.env.example`). This configures absolute social images and the canonical URL. No production domain is assumed.

## Browser checks

```sh
npx playwright install chromium
npm run dev
npm run test:browser
```

Checks desktop/tablet/mobile layouts, project dialogs, navigation, CV download, reduced motion, and accessibility with axe. Screenshots are written to `test-results/`.

## Thoughts

Visit `/thoughts` for short articles. Each article is a Markdown file in `content/thoughts/`.

```sh
npm run new:thought -- "Your article title"
```

Write and preview with `npm run dev`, set `draft: false` when ready, then build and deploy. Drafts appear only in development and are excluded from production.

Add images anywhere in an article using `![Description](/images/thoughts/your-slug/photo.webp "Optional caption")`. Put the matching files in `public/images/thoughts/your-slug/`.

See [the publishing guide](docs/publishing-thoughts.md) for the complete workflow, including publishing through GitHub and Vercel.
