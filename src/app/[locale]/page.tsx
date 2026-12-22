import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AddressPlate } from "@/components/site/address-plate";
import { AmenityList } from "@/components/site/amenity-list";
import { Facts } from "@/components/site/facts";
import { Gallery } from "@/components/site/gallery";
import { HeroCarousel } from "@/components/site/hero-carousel";
import { SectionHeading } from "@/components/site/section-heading";
import { Signpost } from "@/components/site/signpost";
import { StitchBand } from "@/components/site/stitch-band";
import { StreetSign } from "@/components/site/street-sign";
import { WebSiteStructuredData } from "@/components/site/structured-data";
import { getDictionary, isLocale, pick } from "@/i18n";
import { formatMoney } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { getSiteData } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(await getSiteData(), locale, "home", "") : {};
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { property, homepage, pricing, carousel, gallery, lowestNightly, flatPrice } = await getSiteData();
  const slides = (carousel.length ? carousel : gallery.slice(0, 1)).map((m) => ({ id: m.id, url: m.url, alt: pick(m.alt, locale) }));

  return (
    <>
      <WebSiteStructuredData name={property.name} />
      <HeroCarousel
        slides={slides}
        title={pick(homepage.heroTitle, locale)}
        subtitle={pick(homepage.heroSubtitle, locale)}
        primaryCta={{ href: `/${locale}/booking`, label: t.common.checkAvailability }}
        secondaryCta={{ href: `/${locale}/apartment`, label: t.common.learnMore }}
        price={
          <p className="font-display text-lg font-bold text-sea-100">
            {flatPrice ? t.apartment.price : t.apartment.pricesFrom} <span className="text-4xl font-extrabold tabular-nums text-white">{formatMoney(lowestNightly, pricing.currency, locale)}</span> / {t.common.night}
          </p>
        }
        sign={<StreetSign place={property.city} />}
        t={t.carousel}
      />

      <StitchBand />

      <section className="section">
        <div className="container grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <h2 className="text-4xl sm:text-5xl">{pick(homepage.introTitle, locale)}</h2>
            <p className="mt-5 max-w-prose whitespace-pre-line text-lg leading-relaxed text-ink-muted">{pick(homepage.introText, locale)}</p>
          </div>
          <div>
            <h3 className="sr-only">{t.home.factsTitle}</h3>
            <Facts property={property} pricing={pricing} t={t} compact />
          </div>
        </div>
      </section>

      {homepage.highlights.length > 0 && (
        <section className="section">
          <div className="container grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <h2 className="text-5xl sm:text-6xl">{t.home.highlightsTitle}</h2>
            <Signpost label={t.home.highlightsTitle} items={homepage.highlights.map((h) => ({ title: pick(h.title, locale), text: pick(h.text, locale) }))} />
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading title={t.home.galleryTitle} />
            <Link href={`/${locale}/gallery`} className="btn-outline mb-8 sm:mb-10">
              {t.common.viewAll}
            </Link>
          </div>
          <Gallery
            variant="preview"
            photos={gallery.slice(0, 5).map((m) => ({ id: m.id, url: m.url, alt: pick(m.alt, locale) }))}
            t={t.galleryPage}
            carouselT={t.carousel}
            closeLabel={t.common.close}
          />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading title={t.home.amenitiesTitle} />
          <AmenityList amenities={property.amenities} t={t} limit={9} />
          <Link href={`/${locale}/apartment`} className="btn-outline mt-8">
            {t.common.learnMore}
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title={pick(homepage.locationTitle, locale)} text={pick(homepage.locationText, locale)} />
            <AddressPlate address={property.address} />
            {property.mapUrl && (
              <div className="mt-6">
                <a href={property.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
                  {t.common.openMap}
                </a>
              </div>
            )}
          </div>
          <div className="plate glint glint-on-view">
            <div className="plate-face p-8 sm:p-12">
              <h2 className="text-4xl text-white sm:text-5xl">{pick(homepage.ctaTitle, locale)}</h2>
              <p className="mt-3 text-lg text-sea-100">{pick(homepage.ctaText, locale)}</p>
              <Link href={`/${locale}/booking`} className="btn btn-cotton mt-8 px-6 py-3 text-lg text-sea-700">
                {t.common.checkAvailability} <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
