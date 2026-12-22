import type { Metadata } from "next";
import { fmt, getDictionary, pick } from "@/i18n";
import { formatMoney } from "@/lib/pricing";
import type { getSiteData } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import type { Locale } from "@/lib/types";

type SiteData = Awaited<ReturnType<typeof getSiteData>>;
type SeoPage = keyof ReturnType<typeof getDictionary>["seo"];

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const SHARE_SIZE = { width: 1200, height: 630 };

/** The two photos on the share card: one from inside, and the last in the gallery (the city, in the starter set). */
export function sharePhotos({ carousel, gallery }: Pick<SiteData, "carousel" | "gallery">) {
  const inside = carousel[1] ?? carousel[0] ?? gallery[0];
  const last = gallery.at(-1);
  return [inside, last?.id === inside?.id ? undefined : last].filter((m) => m !== undefined);
}

/** Everything the card shows. Its hash is in the image address, because Facebook and Viber keep an image for as long as the address stays the same. */
export function shareCard(site: SiteData, locale: Locale) {
  const t = getDictionary(locale);
  const { property, pricing } = site;
  return {
    place: property.city,
    title: pick(property.tagline, locale) || property.name,
    name: property.name,
    facts: [
      sentence(`${t.common.upTo} ${pricing.maxGuests} ${t.common.guestsPlural}`),
      `${property.areaSqm} ${t.common.sqm}`,
      `${site.flatPrice ? "" : `${t.common.from} `}${formatMoney(site.lowestNightly, pricing.currency, locale)} ${t.common.perNight}`,
    ],
    photos: sharePhotos(site).map((m) => m.url),
  };
}

function versionOf(value: unknown): string {
  let h = 5381;
  for (const c of JSON.stringify(value)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

export function shareImage(site: SiteData, locale: Locale) {
  const card = shareCard(site, locale);
  return {
    url: `${siteUrl()}/${locale}/share.jpg?v=${versionOf(card)}`,
    ...SHARE_SIZE,
    type: "image/jpeg",
    alt: `${card.name}: ${card.title}`,
  };
}

/**
 * The complete head of one public page. Next merges metadata only at the top level, so every page
 * gives its whole Open Graph block rather than relying on the layout's.
 */
export function pageMetadata(site: SiteData, locale: Locale, page: SeoPage, path: string): Metadata {
  const t = getDictionary(locale);
  const { property, homepage, pricing } = site;
  const values = {
    name: property.name,
    city: pick(property.city, locale),
    address: property.address,
    rooms: property.bedrooms,
    guests: pricing.maxGuests,
    sqm: property.areaSqm,
    price: formatMoney(site.lowestNightly, pricing.currency, locale),
    checkIn: property.checkInTime,
    checkOut: property.checkOutTime,
  };
  const title = fmt(t.seo[page].title, values);
  // The home page's description is the owner's own text, when there is one.
  const description = (page === "home" && pick(homepage.siteDescription, locale)) || fmt(t.seo[page].description, values);
  const base = siteUrl();
  const url = `${base}/${locale}${path}`;
  const image = shareImage(site, locale);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { bg: `${base}/bg${path}`, en: `${base}/en${path}`, "x-default": `${base}/en${path}` },
    },
    openGraph: {
      type: "website",
      url,
      siteName: property.name,
      title,
      description,
      locale: locale === "bg" ? "bg_BG" : "en_GB",
      alternateLocale: locale === "bg" ? "en_GB" : "bg_BG",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image.url, alt: image.alt }] },
  };
}
