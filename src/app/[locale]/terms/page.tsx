import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalText } from "@/components/site/legal-text";
import { fmt, getDictionary, isLocale, pick } from "@/i18n";
import { pageMetadata } from "@/lib/seo";
import { getSiteData } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(await getSiteData(), locale, "terms", "/terms") : {};
}

/** Booking terms written by the owner in the admin area; 404 until they exist. */
export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { legal } = await getSiteData();
  const text = pick(legal.terms, locale).trim();
  if (!text) notFound();
  const showDate = (d: string) =>
    new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

  return (
    <section className="section">
      <div className="container max-w-3xl space-y-8">
        <div>
          <h1 className="text-4xl">{t.terms.title}</h1>
          {legal.updatedOn && <p className="mt-2 text-sm text-ink-muted">{fmt(t.privacy.updated, { date: showDate(legal.updatedOn) })}</p>}
        </div>
        <LegalText text={text} />
      </div>
    </section>
  );
}
