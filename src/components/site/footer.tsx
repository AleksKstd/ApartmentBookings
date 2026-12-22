import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { pick } from "@/i18n";
import { activeListings } from "@/lib/listings";
import type { HomepageContent, Locale, PropertyInfo } from "@/lib/types";
import { langFor } from "@/lib/utils";
import { StitchBand } from "./stitch-band";

export function Footer({
  locale,
  t,
  property,
  homepage,
  hasTerms,
}: {
  locale: Locale;
  t: Dictionary;
  property: PropertyInfo;
  homepage: HomepageContent;
  hasTerms: boolean;
}) {
  const tagline = pick(homepage.footerTagline, locale) || t.footer.directBooking;
  const listings = activeListings(property.listings);
  return (
    <footer className="mt-auto">
      <StitchBand closing />
      <div className="bg-sea-900 text-sea-100">
        <div className="container grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-extrabold text-white">{property.name}</p>
            <p className="mt-2 text-sm text-sea-200">{tagline}</p>
            {listings.length > 0 && (
              <p className="mt-4 text-sm text-sea-200">
                {t.footer.alsoOn}:{" "}
                {listings.map((l, i) => (
                  <span key={l.key}>
                    {i > 0 && " · "}
                    <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-white">{l.name}</a>
                  </span>
                ))}
              </p>
            )}
          </div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-clay-400" aria-hidden />
              <span lang={langFor(property.address)}>{property.address}</span>
            </li>
            {property.contactEmail && (
              <li className="flex gap-3">
                <Mail className="h-5 w-5 shrink-0 text-clay-400" aria-hidden />
                <a href={`mailto:${property.contactEmail}`} className="hover:text-white">
                  {property.contactEmail}
                </a>
              </li>
            )}
            {property.contactPhone && (
              <li className="flex gap-3">
                <Phone className="h-5 w-5 shrink-0 text-clay-400" aria-hidden />
                <a href={`tel:${property.contactPhone.replace(/\s/g, "")}`} className="hover:text-white">
                  {property.contactPhone}
                </a>
              </li>
            )}
          </ul>
          <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
            <Link href={`/${locale}/apartment`} className="hover:text-white">{t.nav.apartment}</Link>
            <Link href={`/${locale}/gallery`} className="hover:text-white">{t.nav.gallery}</Link>
            <Link href={`/${locale}/booking`} className="hover:text-white">{t.nav.booking}</Link>
            <Link href={`/${locale}/contact`} className="hover:text-white">{t.nav.contact}</Link>
            {hasTerms && <Link href={`/${locale}/terms`} className="hover:text-white">{t.footer.terms}</Link>}
            <Link href={`/${locale}/privacy`} className="hover:text-white">{t.meta.privacy}</Link>
            <Link href={`/${locale}/privacy#cookies`} className="hover:text-white">{t.footer.cookies}</Link>
          </nav>
        </div>
        <div className="border-t border-white/10">
          <div className="container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
            <p className="text-sm text-sea-200">
              © {new Date().getFullYear()} {property.name}. {t.footer.rights}
            </p>
            {/* The maker's label, sewn into the seam of the page. */}
            <p lang="en" className="maker-label">Made by <strong>KSD</strong></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
