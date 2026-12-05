import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ThoughtNotFound() {
  return <div className="thought-not-found shell"><h1>This thought isn&apos;t here.</h1><p>It may still be a draft, or the link may have changed.</p><Link href="/thoughts" className="button"><ArrowLeft size={17} />Back to thoughts</Link></div>;
}
