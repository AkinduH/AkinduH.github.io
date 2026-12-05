import { MousePointer2 } from "lucide-react";
import type { ReactNode } from "react";

export function Selection({ children, label }: { children: ReactNode; label?: string }) {
  return <span className="selection-box">
    {children}
    <span className="handle top-left" aria-hidden="true" />
    <span className="handle top-right" aria-hidden="true" />
    <span className="handle bottom-left" aria-hidden="true" />
    <span className="handle bottom-right" aria-hidden="true" />
    {label ? <span className="selection-label" aria-hidden="true"><MousePointer2 size={19} /><span>{label}</span></span> : null}
  </span>;
}

export function Ribbon({ children }: { children: ReactNode }) {
  return <span className="ribbon">{children}</span>;
}

export function Divider({ reverse = false }: { reverse?: boolean }) {
  return <div className={`section-divider ${reverse ? "reverse" : ""}`} aria-hidden="true" />;
}

export function Star({ className = "" }: { className?: string }) {
  return <svg className={className} width="22" height="26" viewBox="0 0 22 26" fill="none" aria-hidden="true">
    <path d="M11 0L14.3 9.1L22 13L14.3 16.9L11 26L7.7 16.9L0 13L7.7 9.1L11 0Z" fill="currentColor" />
  </svg>;
}
