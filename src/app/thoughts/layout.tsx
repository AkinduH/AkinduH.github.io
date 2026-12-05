import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/navigation";

export default function ThoughtsLayout({ children }: { children: React.ReactNode }) {
  return <div className="hero-wrap thoughts-wrap">
    <a className="skip-link" href="#main">Skip to content</a>
    <Navigation />
    <main id="main">{children}</main>
    <footer className="site-footer shell thoughts-footer">
      <span>© {new Date().getFullYear()} Akindu Himan</span>
      <Link href="/">Back to portfolio <ArrowUpRight size={14} /></Link>
    </footer>
  </div>;
}
