import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { alternates: { canonical: "/" } } : {}),
  title: "Akindu Himan — AI & Software Engineer",
  description: "Building intelligent systems with real-world impact. Explore Akindu Himan’s work in agentic AI, large language models, RAG, and software engineering.",
  applicationName: "Akindu Himan Portfolio",
  authors: [{ name: "Akindu Himan" }],
  keywords: ["Akindu Himan", "AI engineer", "LLM", "Agentic AI", "University of Moratuwa", "WSO2"],
  openGraph: {
    title: "Akindu Himan — AI & Software Engineer",
    description: "Thoughtful engineering. Intelligent possibilities. Selected AI projects, research, and experience.",
    type: "website",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Akindu Himan — AI & Software Engineer" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#222222" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={poppins.variable}><body>{children}</body></html>;
}
