import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AddressPlate } from "@/components/site/address-plate";
import { AmenityList } from "@/components/site/amenity-list";
import { CityMap } from "@/components/site/city-map";
import { ClockFace } from "@/components/site/clock-face";
import { Facts } from "@/components/site/facts";
import { Gallery } from "@/components/site/gallery";
import { ListingLinks } from "@/components/site/listing-links";
import { SectionHeading } from "@/components/site/section-heading";
import { StreetSign } from "@/components/site/street-sign";
import { BreadcrumbStructuredData, RentalStructuredData } from "@/components/site/structured-data";
import { getDictionary, isLocale, pick } from "@/i18n";
import { activeListings } from "@/lib/listings";
import { mapPosition } from "@/lib/map";
import { photoRatio } from "@/lib/photo-file";
import { formatMoney } from "@/lib/pricing";
import { pageMetadata } from "@/lib/seo";
import { getSiteData } from "@/lib/site";

/** Photos on the clothesline; the rest are in the gallery. */
const LINE_LENGTH = 10;

export async function generateMetadata({ params }: PageProps<"/[locale]/apartment">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(await getSiteData(), locale, "apartment", "/apartment") : {};
}

export default async function ApartmentPage({ params }: PageProps<"/[locale]/apartment">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const site = await getSiteData();
  const { property, pricing, gallery, lowestNightly, flatPrice } = site;
  // Null when the coordinates are missing or were moved off the drawn area; the address and link remain.
  const pin = property.latitude != null && property.longitude != null ? mapPosition(property.latitude, property.longitude) : null;
  const photos = await Promise.all(
    gallery.slice(0, LINE_LENGTH).map(async (m) => ({ id: m.id, url: m.url, alt: pick(m.alt, locale), ratio: await photoRatio(m.url) })),
  );
  const tagline = pick(property.tagline, locale);
  const rules = pick(property.houseRules, locale).split("\n").map((r) => r.trim()).filter(Boolean);

  return (
    <>
      <RentalStructuredData site={site} locale={locale} />
      <BreadcrumbStructuredData locale={locale} page="apartment" />
      <section className="container pb-6 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
          <div>
            <h1 className="max-w-[17ch] text-[clamp(2.5rem,6vw,5rem)]">
              {(tagline || property.name).split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="enter inline-block" style={{ "--i": i * 0.7 } as CSSProperties}>{word}</span>
                </Fragment>
              ))}
            </h1>
            <div className="enter mt-7 flex flex-wrap items-center [--i:4] gap-x-6 gap-y-4">
              <Link href={`/${locale}/booking`} className="btn-primary px-6 py-3 text-lg">
                {t.common.checkAvailability} <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <p className="text-ink-muted">
                {flatPrice ? t.apartment.price : t.apartment.pricesFrom} <span className="font-display text-2xl font-extrabold tabular-nums text-sea-700">{formatMoney(lowestNightly, pricing.currency, locale)}</span> / {t.common.night}
              </p>
            </div>
          </div>
          <StreetSign place={property.city} />
        </div>
      </section>

      {photos.length > 0 && (
        <Gallery variant="line" photos={photos} t={t.galleryPage} carouselT={t.carousel} closeLabel={t.common.close} />
      )}

      <section className="section">
        <div className="container space-y-14">
          <Facts property={property} pricing={pricing} t={t} />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <SectionHeading title={t.apartment.aboutTitle} />
              <p className="read-along whitespace-pre-line pl-6 text-lg leading-relaxed text-ink-muted">{pick(property.description, locale)}</p>
            </div>
            <aside className="space-y-10">
              {/* The hours, as the enamel plate by a front door would give them. */}
              <div className="plate glint glint-on-view">
                <div className="plate-face px-6 py-5">
                  <h2 className="text-2xl text-white">{t.apartment.timesTitle}</h2>
                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    {[
                      { label: t.common.checkIn, when: t.common.after, time: property.checkInTime },
                      { label: t.common.checkOut, when: t.common.before, time: property.checkOutTime },
                    ].map(({ label, when, time }) => (
                      <div key={label} className="text-center">
                        <ClockFace time={time} className="mx-auto h-28 w-28" />
                        <dt className="mt-3 text-base text-sea-100">{label}</dt>
                        <dd className="font-display text-4xl font-extrabold leading-none tabular-nums">
                          <span className="mr-1 text-lg font-bold text-sea-100">{when}</span> {time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
              {rules.length > 0 && (
                <div>
                  <h2 className="text-3xl">{t.apartment.rulesTitle}</h2>
                  <ul className="ruled mt-4 border-t-2 border-sea-700">
                    {rules.map((r) => (
                      <li key={r} className="border-b border-sand-300 py-3 text-lg text-ink">{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>

          <div>
            <SectionHeading title={t.apartment.amenitiesTitle} />
            <AmenityList amenities={property.amenities} t={t} />
          </div>

          {activeListings(property.listings).length > 0 && (
            <div>
              <SectionHeading title={t.apartment.listingsTitle} />
              <p className="mb-4 text-ink-muted">{t.apartment.listingsText}</p>
              <ListingLinks listings={property.listings} />
            </div>
          )}

          <div>
            <SectionHeading title={t.apartment.locationTitle} />
            <div className="swing-in">
              <AddressPlate address={property.address} />
            </div>
            {pin && (
              <CityMap locale={locale} t={t.apartment} pin={pin} />
            )}
            {property.mapUrl && (
              <a href={property.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4">
                {t.common.openMap}
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
