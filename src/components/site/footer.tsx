import Link from "next/link";
import type { CSSProperties } from "react";
import { Mail, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { pick } from "@/i18n";
import { addressLines } from "@/lib/address";
import { activeListings } from "@/lib/listings";
import { BOAT } from "@/lib/pictograms";
import type { HomepageContent, Locale, PropertyInfo } from "@/lib/types";
import { langFor } from "@/lib/utils";
import { Pictogram } from "./pictogram";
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
  const [street, town] = addressLines(property.address);
  return (
    <footer className="mt-auto">
      <StitchBand closing />
      <div className="sea-foot text-sea-100">
        {street && (
          <address className="container pt-12 not-italic sm:pt-16">
            <span lang={langFor(street)} className="foot-street" style={{ "--len": Math.max(street.length, 12) } as CSSProperties}>{street}</span>
            {town && <span lang={langFor(town)} className="mt-3 block font-display text-2xl font-bold sm:text-3xl">{town}</span>}
          </address>
        )}
        <div className="container flex flex-wrap justify-between gap-x-16 gap-y-10 pb-6 pt-12">
          <div>
            <p className="font-display text-3xl font-extrabold text-white">{property.name}</p>
            <p className="mt-2 text-base text-sea-100">{tagline}</p>
            {listings.length > 0 && (
              <p className="mt-4 text-base text-sea-100">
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
          {(property.contactEmail || property.contactPhone) && (
          <ul className="space-y-3 text-base">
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
          )}
          <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-12 gap-y-2.5 text-base">
            <Link href={`/${locale}/apartment`} className="hover:text-white">{t.nav.apartment}</Link>
            <Link href={`/${locale}/gallery`} className="hover:text-white">{t.nav.gallery}</Link>
            <Link href={`/${locale}/booking`} className="hover:text-white">{t.nav.booking}</Link>
            <Link href={`/${locale}/contact`} className="hover:text-white">{t.nav.contact}</Link>
            {hasTerms && <Link href={`/${locale}/terms`} className="hover:text-white">{t.footer.terms}</Link>}
            <Link href={`/${locale}/privacy`} className="hover:text-white">{t.meta.privacy}</Link>
            <Link href={`/${locale}/privacy#cookies`} className="hover:text-white">{t.footer.cookies}</Link>
          </nav>
        </div>
        <div className="sea-waves" aria-hidden>
          <Pictogram rows={BOAT} under="M30 40L62 0L98 38L112 42L96 56H28L14 42Z" className="sea-boat" />
        </div>
        <div className="bg-sea-900">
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
