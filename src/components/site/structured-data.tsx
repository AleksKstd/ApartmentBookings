import { pick } from "@/i18n";
import { siteUrl } from "@/lib/site-url";
import type { Locale, MediaItem, PropertyInfo } from "@/lib/types";

const isPlaceholder = (value: string) => !value || /@example\.(com|org|net)$/i.test(value) || /Примерна/i.test(value);
const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `${siteUrl()}${url.startsWith("/") ? "" : "/"}${url}`);

/** schema.org data for search engines, built only from what the owner entered in the admin panel. */
export function LodgingStructuredData({ property, media, locale }: { property: PropertyInfo; media: MediaItem[]; locale: Locale }) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: property.name,
    description: pick(property.description, locale),
    url: `${siteUrl()}/${locale}/apartment`,
    image: media.slice(0, 6).map((m) => absolute(m.url)),
    checkinTime: property.checkInTime,
    checkoutTime: property.checkOutTime,
    numberOfRooms: property.bedrooms,
  };
  if (!isPlaceholder(property.address)) data.address = property.address;
  if (Number.isFinite(property.latitude) && Number.isFinite(property.longitude)) {
    data.geo = { "@type": "GeoCoordinates", latitude: property.latitude, longitude: property.longitude };
  }
  if (!isPlaceholder(property.contactEmail)) data.email = property.contactEmail;
  if (property.contactPhone && property.contactPhone !== "+359 88 123 4567") data.telephone = property.contactPhone;
  // Escape "<" so content can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
