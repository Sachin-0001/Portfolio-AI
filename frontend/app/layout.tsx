import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Oswald } from "next/font/google";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

// Body text: Oswald is condensed and tiring to read at paragraph sizes, so it is kept for headings
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Code in blog posts; preload is off because other pages never use it
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

// Absolute base for Open Graph URLs: explicit override, else Vercel's production domain, else local dev
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const description =
  "Sachin Suresh builds agentic AI systems, RAG pipelines and ML-driven products end to end. Explore the work, or ask the portfolio's AI assistant.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sachin Suresh | AI / ML Engineer",
  description,
  openGraph: {
    type: "website",
    siteName: "Sachin Suresh",
    title: "Sachin Suresh | AI / ML Engineer",
    description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sachin Suresh | AI / ML Engineer",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#08090b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${oswald.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
