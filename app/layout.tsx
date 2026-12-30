import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "./content";
import "./globals.css";

const display = localFont({ src: "./fonts/familjen.woff2", variable: "--display", weight: "400 700" });
const text = localFont({ src: "./fonts/atkinson.woff2", variable: "--text", weight: "200 800" });

const { title, description } = site.me;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://alankarsaraf.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", siteName: site.me.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffc928" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
