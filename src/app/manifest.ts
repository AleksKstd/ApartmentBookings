import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getDictionary, pick } from "@/i18n";
import { getSiteData } from "@/lib/site";

/** Name, colours and icons for a phone's home screen. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await connection(); // the name is the owner's to change
  const { property, homepage } = await getSiteData();
  return {
    name: property.name,
    short_name: property.name,
    description: pick(homepage.siteDescription, "bg") || getDictionary("bg").meta.siteDescription,
    lang: "bg",
    start_url: "/",
    display: "minimal-ui",
    background_color: "#f4f4f1",
    theme_color: "#1f3c88",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
