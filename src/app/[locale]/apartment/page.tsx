import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AddressPlate } from "@/components/site/address-plate";
import { AmenityList } from "@/components/site/amenity-list";
import { CityMap } from "@/components/site/city-map";
import { Facts } from "@/components/site/facts";
import { ListingLinks } from "@/components/site/listing-links";
import { SectionHeading } from "@/components/site/section-heading";
import { StreetSign } from "@/components/site/street-sign";
import { LodgingStructuredData } from "@/components/site/structured-data";
import { getDictionary, isLocale, pick } from "@/i18n";
import { activeListings } from "@/lib/listings";
import { mapPosition } from "@/lib/map";
import { formatMoney } from "@/lib/pricing";
import { getSiteData } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/apartment">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { property } = await getSiteData();
  return { title: getDictionary(locale).meta.apartment, description: pick(property.description, locale).slice(0, 160) };
}

export default async function ApartmentPage({ params }: PageProps<"/[locale]/apartment">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { property, pricing, gallery, lowestNightly, flatPrice } = await getSiteData();
  // Null when the coordinates are missing or were moved off the drawn area; the address and link remain.
  const pin = property.latitude != null && property.longitude != null ? mapPosition(property.latitude, property.longitude) : null;
  const covers = gallery.slice(0, 2);
  const rules = pick(property.houseRules, locale).split("\n").map((r) => r.trim()).filter(Boolean);

  return (
    <>
      <LodgingStructuredData property={property} media={gallery} locale={locale} />
      <section className="container pb-6 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
          <div>
            <h1 className="enter max-w-[14ch] text-[clamp(2.5rem,6vw,5rem)]">{property.name}</h1>
            <p className="enter mt-4 max-w-[40ch] text-xl text-ink-muted [--i:2]">{pick(property.tagline, locale)}</p>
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
        {/* Two photos at their own shape rather than one cut to a strip; phones show the first. */}
        {covers.length > 0 && (
          <div className={cn("enter mt-10 grid gap-4 [--i:6]", covers.length > 1 && "sm:grid-cols-2")}>
            {covers.map((m, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded images from storage
              <img key={m.id} src={m.url} alt={pick(m.alt, locale)} className={cn("aspect-[4/3] w-full rounded-xl object-cover", i > 0 && "hidden sm:block")} />
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="container space-y-14">
          <Facts property={property} pricing={pricing} t={t} />

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <SectionHeading title={t.apartment.aboutTitle} />
              <p className="whitespace-pre-line text-lg leading-relaxed text-ink-muted">{pick(property.description, locale)}</p>
            </div>
            <aside className="space-y-10">
              {/* The hours, as the enamel plate by a front door would give them. */}
              <div className="plate">
                <div className="plate-face px-6 py-5">
                  <h2 className="text-2xl text-white">{t.apartment.timesTitle}</h2>
                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="font-display text-sm font-bold uppercase tracking-[0.14em] text-sea-100">{t.common.checkIn}</dt>
                      <dd className="mt-1 font-display text-4xl font-extrabold tabular-nums">
                        <span className="mr-1.5 text-lg font-bold text-sea-100">{t.common.after}</span>{" "}
                        {property.checkInTime}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-display text-sm font-bold uppercase tracking-[0.14em] text-sea-100">{t.common.checkOut}</dt>
                      <dd className="mt-1 font-display text-4xl font-extrabold tabular-nums">
                        <span className="mr-1.5 text-lg font-bold text-sea-100">{t.common.before}</span>{" "}
                        {property.checkOutTime}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
              {rules.length > 0 && (
                <div>
                  <h2 className="text-3xl">{t.apartment.rulesTitle}</h2>
                  <ul className="mt-4 border-t-2 border-sea-700">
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
            <AddressPlate address={property.address} />
            {pin && (
              <CityMap locale={locale} title={t.apartment.mapTitle} pin={pin} home={t.apartment.mapHome} credit={t.apartment.mapCredit} />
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
