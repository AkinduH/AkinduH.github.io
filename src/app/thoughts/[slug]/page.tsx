import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleMarkdown } from "@/components/article-markdown";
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
  return {
    title,
    description: thought.excerpt,
    alternates: { canonical: `/thoughts/${slug}` },
    robots: thought.draft ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { type: "article", title, description: thought.excerpt, url: `/thoughts/${slug}`, publishedTime: thought.date, authors: ["Akindu Himan"], tags: thought.tags, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description: thought.excerpt },
  };
}

export default async function ThoughtPage({ params }: Props) {
  const { slug } = await params;
  const thought = await getThought(slug);
  if (!thought) notFound();
  return <article className="thought-article shell">
    <Link href="/thoughts" className="thought-back"><ArrowLeft size={17} />All thoughts</Link>
    <header className="article-heading">
      <div className="thought-tags">{thought.draft ? <span className="draft-badge">Draft preview · Not published</span> : null}{thought.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      <h1>{thought.title}</h1>
      <div className="article-meta"><span>By Akindu Himan</span><time dateTime={thought.date}>{formatThoughtDate(thought.date)}</time><span><Clock3 size={14} />{thought.readingMinutes} min read</span></div>
      {thought.originalUrl ? <a className="article-original" href={thought.originalUrl} target="_blank" rel="noreferrer">Originally shared on LinkedIn<ArrowUpRight size={15} /><span className="sr-only"> (opens in a new tab)</span></a> : null}
    </header>
    <div className="article-prose">
      <ArticleMarkdown content={thought.content} />
    </div>
    <footer className="article-footer"><span>Thanks for reading.</span><Link href="/thoughts">More thoughts<ArrowUpRight size={17} /></Link></footer>
  </article>;
}
