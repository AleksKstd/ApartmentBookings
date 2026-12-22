import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { CityMap } from "@/components/site/city-map";
import { DoorSigns } from "@/components/site/door-signs";
import { BreadcrumbStructuredData } from "@/components/site/structured-data";
import { getDictionary, isLocale, pick } from "@/i18n";
import { mapPosition } from "@/lib/map";
import { pageMetadata } from "@/lib/seo";
import { getSiteData } from "@/lib/site";
import { langFor } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(await getSiteData(), locale, "contact", "/contact") : {};
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { property, homepage } = await getSiteData();
  const items = [
    { icon: Mail, label: t.common.email, value: property.contactEmail, href: `mailto:${property.contactEmail}` },
    { icon: Phone, label: t.common.phone, value: property.contactPhone, href: `tel:${property.contactPhone.replace(/\s/g, "")}` },
    { icon: MapPin, label: t.common.address, value: property.address, href: property.mapUrl || undefined },
  ].filter((item) => item.value.trim());
  const pin = property.latitude != null && property.longitude != null ? mapPosition(property.latitude, property.longitude) : null;
  const reachable = Boolean(property.contactEmail || property.contactPhone);

  return (
    <section className="section">
      <BreadcrumbStructuredData locale={locale} page="contact" />
      <div className="container">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
          <div>
        <h1 className="enter text-4xl sm:text-5xl">{t.contact.title}</h1>
        <p className="enter mt-3 text-lg text-ink-muted [--i:2]">{pick(homepage.contactSubtitle, locale) || (reachable ? t.contact.subtitle : t.contact.viaBooking)}</p>
        <ul className="enter mt-10 grid [--i:4] grid-cols-1 border-t-2 border-sea-700">
          {items.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="flex items-center gap-4 border-b border-sand-300 py-5">
              <span className="plate grid h-12 w-12 shrink-0 place-items-center">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-ink-muted">{label}</p>
                {href ? (
                  <a href={href} lang={langFor(value)} className="text-lg [overflow-wrap:anywhere] font-semibold text-sea-800 hover:underline" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {value}
                  </a>
                ) : (
                  <p lang={langFor(value)} className="text-lg font-semibold">{value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {reachable && <p className="mt-6 text-lg text-ink">{pick(homepage.contactResponseTime, locale) || t.contact.responseTime}</p>}
        <Link href={`/${locale}/booking`} className="btn-primary mt-8 px-6 py-3 text-base">
          {t.common.checkAvailability}
        </Link>
          </div>
          <div className="lg:pt-4">
            <DoorSigns address={property.address} city={property.city} />
          </div>
        </div>
        {pin && (
          <div className="mt-10">
            <CityMap locale={locale} t={t.apartment} pin={pin} />
          </div>
        )}
      </div>
    </section>
  );
}
