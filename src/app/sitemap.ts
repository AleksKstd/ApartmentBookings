import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { LOCALES } from "@/i18n";
import { getRepository } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

const PAGES = ["", "/apartment", "/gallery", "/booking", "/contact", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // the terms page appears once the owner publishes terms
  const base = siteUrl();
  let pages = PAGES;
  try {
    const { legal } = await getRepository().getSettings();
    if (legal.terms.bg.trim() || legal.terms.en.trim()) pages = [...PAGES, "/terms"];
  } catch (error) {
    console.error("[sitemap]", error);
  }
  return pages.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: `${base}/${locale}${page}`,
      changeFrequency: page === "/booking" ? ("daily" as const) : ("weekly" as const),
      priority: page === "" ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `${base}/${l}${page}`])) },
    })),
  );
}
