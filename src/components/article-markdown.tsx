import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function ArticleMarkdown({ content }: { content: string }) {
  return <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
    h1: ({ children }) => <h2>{children}</h2>,
    a: ({ href, children }) => <a href={href} {...(href?.startsWith("https://") || href?.startsWith("http://") ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a>,
    img: ({ src, alt, title }) => {
      if (typeof src !== "string" || !src) return null;
      // Markdown images can occur inside paragraphs or links. Phrasing elements
      // keep that HTML valid while CSS presents the image and caption as a block.
      return <span className="article-image">
        {/* Dimensions are author-dependent; preserve the image's natural ratio. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
        {title ? <span className="article-image-caption">{title}</span> : null}
      </span>;
    },
  }}>{content}</Markdown>;
}
