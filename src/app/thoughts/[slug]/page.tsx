import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleMarkdown } from "@/components/article-markdown";
import { ThoughtLoveButton, ThoughtLoveProvider } from "@/components/thought-love";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { formatThoughtDate, getThought, getThoughts } from "@/lib/thoughts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getThoughts()).map(thought => ({ slug: thought.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) notFound();
  const title = `${thought.title} — Akindu Himan`;
  const image = thought.coverImage ?? { url: "/opengraph-image", alt: "Akindu Himan — Thoughts", width: 1200, height: 630 };
  return {
    title,
    description: thought.excerpt,
    alternates: { canonical: `/thoughts/${slug}/` },
    robots: thought.draft ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { type: "article", title, description: thought.excerpt, url: `/thoughts/${slug}/`, publishedTime: thought.date, authors: ["Akindu Himan"], tags: thought.tags, images: [image] },
    twitter: { card: "summary_large_image", title, description: thought.excerpt, images: [{ url: image.url, alt: image.alt }] },
  };
}

export default async function ThoughtPage({ params }: Props) {
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) notFound();
  return <ThoughtLoveProvider key={thought.slug} slug={thought.slug} draft={thought.draft}><article className="thought-article shell">
    <Link href="/thoughts" className="thought-back"><ArrowLeft size={17} />All thoughts</Link>
    <header className="article-heading">
      <div className="thought-tags">{thought.draft ? <span className="draft-badge">Draft preview · Not published</span> : null}{thought.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      <h1>{thought.title}</h1>
      <div className="article-meta"><span>By Akindu Himan</span><time dateTime={thought.date}>{formatThoughtDate(thought.date)}</time><span className="article-reading-time"><Clock3 size={14} />{thought.readingMinutes} min read</span><ThoughtLoveButton /></div>
      {thought.originalUrl ? <a className="article-original" href={thought.originalUrl} target="_blank" rel="noreferrer">Originally shared on LinkedIn<ArrowUpRight size={15} /><span className="sr-only"> (opens in a new tab)</span></a> : null}
    </header>
    {thought.coverImage ? <div className="article-cover">
      <Image
        src={thought.coverImage.url}
        alt={thought.coverImage.alt}
        width={thought.coverImage.width}
        height={thought.coverImage.height}
        sizes="(max-width: 700px) calc(100vw - 44px), 790px"
        preload
      />
    </div> : null}
    <div className="article-prose">
      <ArticleMarkdown content={thought.content} />
    </div>
    <footer className="article-footer"><div className="article-footer-thanks"><span>Thanks for reading.</span><ThoughtLoveButton /></div><Link href="/thoughts">More thoughts<ArrowUpRight size={17} /></Link></footer>
  </article></ThoughtLoveProvider>;
}
