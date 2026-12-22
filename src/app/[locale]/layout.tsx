import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { getDictionary, isLocale, pick } from "@/i18n";
import { indexingAllowed } from "@/lib/indexing";
import { getSiteData } from "@/lib/site";

/** Defaults for pages without their own (booking confirmation, 404); the rest is in lib/seo.ts. */
export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { property } = await getSiteData();
  return {
    title: { default: property.name, template: `%s | ${property.name}` },
    applicationName: property.name,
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
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        {t.nav.skipToContent}
      </a>
      {demo && (
        <div className="bg-clay-600 px-4 py-1.5 text-center text-xs font-semibold text-white" role="note">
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
