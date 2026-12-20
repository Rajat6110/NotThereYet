import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { env } from "@/lib/env";

/**
 * Self-hosted type (latin subsets in app/fonts) — builds never reach out to
 * a font CDN.
 *  · Newsreader: the diary voice — headings, memories, quotes.
 *  · Schibsted Grotesk: everything you read to get around.
 *  · Anton: the wordmark only.
 */
const serif = localFont({
  src: [
    { path: "./fonts/nr-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/nr-400-italic-latin.woff2", weight: "400", style: "italic" },
    { path: "./fonts/nr-500-normal-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/nr-500-italic-latin.woff2", weight: "500", style: "italic" },
    { path: "./fonts/nr-600-normal-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const sans = localFont({
  src: [
    { path: "./fonts/sg-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/sg-500-normal-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/sg-600-normal-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const shout = localFont({
  src: [{ path: "./fonts/anton-400-normal-latin.woff2", weight: "400", style: "normal" }],
  variable: "--font-shout",
  display: "swap",
  fallback: ["Arial Narrow", "Impact", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "Not There Yet — a personal travel archive",
    template: "%s — Not There Yet",
  },
  description:
    "A personal record of places, people, and everything in between. Not everywhere yet.",
  openGraph: {
    title: "Not There Yet",
    description: "A personal record of places, people, and everything in between.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B1422",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${shout.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
