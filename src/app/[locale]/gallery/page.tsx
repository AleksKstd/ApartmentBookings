import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/site/gallery";
import { BreadcrumbStructuredData } from "@/components/site/structured-data";
import { getDictionary, isLocale, pick } from "@/i18n";
import { pageMetadata } from "@/lib/seo";
import { getSiteData } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/gallery">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(await getSiteData(), locale, "gallery", "/gallery") : {};
}

export default async function GalleryPage({ params }: PageProps<"/[locale]/gallery">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { gallery } = await getSiteData();

  return (
    <section className="section">
      <BreadcrumbStructuredData locale={locale} page="gallery" />
      <div className="container">
        <h1 className="enter text-4xl sm:text-5xl">{t.galleryPage.title}</h1>
        <p className="enter mb-10 mt-3 [--i:2] text-lg text-ink-muted">{t.galleryPage.subtitle}</p>
        <Gallery
          photos={gallery.map((m) => ({ id: m.id, url: m.url, alt: pick(m.alt, locale) }))}
          t={t.galleryPage}
          carouselT={t.carousel}
          closeLabel={t.common.close}
        />
      </div>
    </section>
  );
}
