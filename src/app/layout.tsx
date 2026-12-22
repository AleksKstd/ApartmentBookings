import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { preload } from "react-dom";
import { htmlLang, isLocale } from "@/i18n";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // favicon.ico, apple-icon.png and the manifest are added by Next from this folder.
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" } },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#1f3c88",
  width: "device-width",
  initialScale: 1,
};

// The two faces above the fold in each language, the same files globals.css uses. Fetching them early
// keeps the headline from changing width once the page is already on screen.
const FONTS = {
  bg: [
    new URL("../../node_modules/@fontsource/sofia-sans-condensed/files/sofia-sans-condensed-cyrillic-800-normal.woff2", import.meta.url),
    new URL("../../node_modules/@fontsource/sofia-sans/files/sofia-sans-cyrillic-400-normal.woff2", import.meta.url),
  ],
  en: [
    new URL("../../node_modules/@fontsource/sofia-sans-condensed/files/sofia-sans-condensed-latin-800-normal.woff2", import.meta.url),
    new URL("../../node_modules/@fontsource/sofia-sans/files/sofia-sans-latin-400-normal.woff2", import.meta.url),
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requested = (await headers()).get("x-locale");
  const locale = isLocale(requested) ? requested : "bg";
  for (const font of FONTS[locale]) preload(font.pathname, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={htmlLang(locale)}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
