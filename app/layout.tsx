import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { env } from "@/lib/env";

/**
 * Self-hosted fonts (latin subsets in app/fonts). No runtime dependency on
 * Google Fonts — cold compiles and production builds never touch the network
 * for type, so the site can never silently fall back to system fonts again.
 */
const serif = localFont({
  src: [
    { path: "./fonts/cg-500-normal-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/cg-600-normal-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cg-400-italic-latin.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const sans = localFont({
  src: [
    { path: "./fonts/inter-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-500-normal-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-600-normal-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

/**
 * The shout face — one ultra-bold condensed grotesque, used for exactly one
 * moment sitewide: the homepage hero wordmark. A deliberate exception,
 * never a default.
 */
const shout = localFont({
  src: [{ path: "./fonts/anton-400-normal-latin.woff2", weight: "400", style: "normal" }],
  variable: "--font-shout",
  display: "swap",
  fallback: ["Arial Narrow", "Impact", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "NOT THERE YET. — a personal travel archive",
    template: "%s — NOT THERE YET.",
  },
  description:
    "A personal record of places, people, and everything in between. Not everywhere yet.",
  openGraph: {
    title: "NOT THERE YET.",
    description: "A personal record of places, people, and everything in between.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F1EEE6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${shout.variable}`}>
      <body className="paper-grain">
        <SkipLink />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}