import { getDictionary, pick } from "@/i18n";
import { activeListings } from "@/lib/listings";
import { formatMoney } from "@/lib/pricing";
import type { getSiteData } from "@/lib/site";
import { siteUrl } from "@/lib/site-url";
import type { Locale } from "@/lib/types";

const isPlaceholder = (value: string) => !value || /@example\.(com|org|net)$/i.test(value) || /Примерна/i.test(value);
const absolute = (url: string) => new URL(url, siteUrl()).toString();

/** The names Google knows for the amenities we have a key for. The rest are left out rather than guessed. */
const AMENITIES: Record<string, string> = {
  wifi: "wifi",
  ac: "ac",
  heating: "heating",
  kitchen: "kitchen",
  tv: "tv",
  balcony: "balcony",
  crib: "crib",
  iron: "ironingBoard",
  elevator: "elevator",
  selfCheckIn: "selfCheckinCheckout",
};

/** "ул. „Лермонтов“ 29, 8000 Бургас, България" in its parts; an address in another form is given whole. */
export function postalAddress(address: string) {
  const [, street, code, city] = address.match(/^(.+?),\s*(\d{4})\s+([^,]+)/) ?? [];
  return {
    "@type": "PostalAddress",
    streetAddress: street ?? address,
    ...(code ? { postalCode: code, addressLocality: city.trim() } : {}),
    addressCountry: "BG",
  };
}

function JsonLd({ data }: { data: object }) {
  // Escape "<" so content can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** schema.org data for search engines, built only from what the owner entered in the admin panel. */
export function RentalStructuredData({ site, locale }: { site: Awaited<ReturnType<typeof getSiteData>>; locale: Locale }) {
  const { property, pricing, gallery, lowestNightly } = site;
  const base = siteUrl();
  const listings = activeListings(property.listings).map((l) => l.url);
  const located = Number.isFinite(property.latitude) && Number.isFinite(property.longitude);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "VacationRental",
        "@id": `${base}/#rental`,
        additionalType: "Apartment",
        identifier: new URL(base).hostname,
        name: property.name,
        description: pick(property.description, locale),
        url: `${base}/${locale}/apartment`,
        image: gallery.map((m) => absolute(m.url)),
        checkinTime: `${property.checkInTime}:00`,
        checkoutTime: `${property.checkOutTime}:00`,
        priceRange: `${formatMoney(lowestNightly, pricing.currency, locale)}${site.flatPrice ? "" : "+"}`,
        ...(isPlaceholder(property.address) ? {} : { address: postalAddress(property.address) }),
        ...(located ? { latitude: property.latitude, longitude: property.longitude } : {}),
        ...(property.mapUrl ? { hasMap: property.mapUrl } : {}),
        ...(isPlaceholder(property.contactEmail) ? {} : { email: property.contactEmail }),
        ...(property.contactPhone && property.contactPhone !== "+359 88 123 4567" ? { telephone: property.contactPhone } : {}),
        ...(listings.length ? { sameAs: listings } : {}),
        containsPlace: {
          "@type": "Accommodation",
          additionalType: "EntirePlace",
          occupancy: { "@type": "QuantitativeValue", value: pricing.maxGuests },
          numberOfBedrooms: property.bedrooms,
          numberOfBathroomsTotal: property.bathrooms,
          floorSize: { "@type": "QuantitativeValue", value: property.areaSqm, unitCode: "MTK" },
          bed: [{ "@type": "BedDetails", numberOfBeds: property.beds }],
          amenityFeature: property.amenities
            .filter((key) => AMENITIES[key])
            .map((key) => ({ "@type": "LocationFeatureSpecification", name: AMENITIES[key], value: true })),
        },
      }}
    />
  );
}

/** Tells search engines the site's name, which they show above the page title. */
export function WebSiteStructuredData({ name }: { name: string }) {
  return <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name, url: `${siteUrl()}/`, inLanguage: ["bg", "en"] }} />;
}

export function BreadcrumbStructuredData({ locale, page }: { locale: Locale; page: "apartment" | "gallery" | "booking" | "contact" }) {
  const t = getDictionary(locale);
  const base = `${siteUrl()}/${locale}`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.nav.home, item: base },
          { "@type": "ListItem", position: 2, name: t.nav[page], item: `${base}/${page}` },
        ],
      }}
    />
  );
}
