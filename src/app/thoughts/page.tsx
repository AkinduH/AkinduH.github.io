import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock3, PenLine } from "lucide-react";
import { Selection } from "@/components/design";
import { formatThoughtDate, getThoughts } from "@/lib/thoughts";
import { ThoughtLoveCount, ThoughtLoveCounts } from "@/components/thought-love";

const title = "Thoughts by me";
const description = "Short articles and personal reflections on building, learning, leadership, and life along the way.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/thoughts" },
  openGraph: { title, description, type: "website", url: "/thoughts", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title, description },
};

export default async function ThoughtsPage() {
  const thoughts = await getThoughts();
  return <div className="thoughts-page shell">
    <header className="thoughts-heading">
      <span className="thoughts-mark" aria-hidden="true"><PenLine size={25} strokeWidth={1.5} /></span>
      <h1>A few <Selection>thoughts.</Selection></h1>
      <p>Notes on building, learning, and everything in between.</p>
    </header>
    <ThoughtLoveCounts slugs={thoughts.filter(thought => !thought.draft).map(thought => thought.slug)}>
    <div className="thought-list">
      {thoughts.map(thought => <article className="thought-entry" key={thought.slug}>
        <div className="thought-entry-date"><time dateTime={thought.date}>{formatThoughtDate(thought.date)}</time><span><Clock3 size={13} />{thought.readingMinutes} min read</span>{!thought.draft ? <ThoughtLoveCount slug={thought.slug} /> : null}</div>
        <div className="thought-entry-content">
          <div className="thought-tags">{thought.draft ? <span className="draft-badge">Draft preview</span> : null}{thought.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          <h2><Link href={`/thoughts/${thought.slug}`}>{thought.title}<ArrowUpRight size={23} /></Link></h2>
          <p>{thought.excerpt}</p>
          <Link className="thought-read-link" href={`/thoughts/${thought.slug}`}>Read the thought <ArrowUpRight size={16} /><span className="sr-only">: {thought.title}</span></Link>
        </div>
      </article>)}
      {!thoughts.length ? <p className="thought-empty">A little quiet here for now. New thoughts are on their way.</p> : null}
    </div>
    </ThoughtLoveCounts>
    <p className="thoughts-endnote">Still learning. Always curious.</p>
  </div>;
}
