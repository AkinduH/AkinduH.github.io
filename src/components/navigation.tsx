"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const links = [{ name: "about", href: "/#about" }, { name: "experience", href: "/#experience" }, { name: "projects", href: "/#projects" }, { name: "research", href: "/#research" }, { name: "thoughts", href: "/thoughts" }];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const linkHref = (href: string) => isHome && href.startsWith("/#") ? href.slice(1) : href;
  const isCurrent = (href: string) => href === "/thoughts" && pathname.startsWith("/thoughts");
  useEffect(() => {
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return <header className="site-header shell">
    <Link href="/#top" scroll className="wordmark" aria-label="Akindu Himan home" onClick={() => setOpen(false)}>AKINDU<span>®</span></Link>
    <nav aria-label="Main navigation" className="desktop-nav">{links.map(link => <Link key={link.href} href={linkHref(link.href)} aria-current={isCurrent(link.href) ? "page" : undefined}>{link.name}</Link>)}</nav>
    <Link className="button header-contact" href={linkHref("/#contact")}>Get in touch <span className="status-dot" /></Link>
    <button className="menu-button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    {open ? <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">{links.map(link => <Link key={link.href} href={linkHref(link.href)} aria-current={isCurrent(link.href) ? "page" : undefined} onClick={() => setOpen(false)}>{link.name}</Link>)}<Link href={linkHref("/#contact")} onClick={() => setOpen(false)}>Get in touch</Link></nav> : null}
  </header>;
}
