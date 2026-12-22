import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LOCALES, getDictionary, isLocale, pick } from "@/i18n";
import { indexingAllowed } from "@/lib/indexing";
import { getSiteData } from "@/lib/site";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { property, homepage, carousel, gallery } = await getSiteData();
  const t = getDictionary(locale);
  const cover = carousel[0] ?? gallery[0]; // only published photos
  return {
    title: { default: `${property.name} — ${pick(property.tagline, locale)}`, template: `%s · ${property.name}` },
    description: pick(homepage.siteDescription, locale) || t.meta.siteDescription,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
    openGraph: {
      siteName: property.name,
      locale: locale === "bg" ? "bg_BG" : "en_GB",
      type: "website",
      ...(cover ? { images: [{ url: cover.url, alt: pick(cover.alt, locale) || property.name }] } : {}),
    },
    ...(indexingAllowed() ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { property, homepage, legal, demo } = await getSiteData();

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        {t.nav.skipToContent}
      </a>
      {demo && (
        <div className="bg-clay-600 px-4 py-1.5 text-center text-xs font-medium text-white" role="note">
          {t.demo.banner}
        </div>
      )}
      <Header locale={locale} t={t.nav} siteName={property.name} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} t={t} property={property} homepage={homepage} hasTerms={Boolean(pick(legal.terms, locale).trim())} />
    </>
  );
}
