import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalText } from "@/components/site/legal-text";
import { fmt, getDictionary, isLocale, pick } from "@/i18n";
import { isSupabaseConfigured } from "@/lib/data";
import { isEmailConfigured } from "@/lib/email";
import { getSiteData } from "@/lib/site";
import { isStripeConfigured } from "@/lib/stripe";
import { isTurnstileConfigured } from "@/lib/turnstile";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).meta.privacy } : {};
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { property, legal } = await getSiteData();
  const privacyEmail = legal.privacyEmail || property.contactEmail;
  const showDate = (d: string) =>
    new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

  // Generated from the actual configuration, so the list cannot drift from what the site uses.
  const p = t.privacy.providers;
  const providers = [
    isSupabaseConfigured() && p.supabase,
    process.env.VERCEL && p.vercel,
    isStripeConfigured() && p.stripe,
    isEmailConfigured() && p.resend,
    isTurnstileConfigured() && p.turnstile,
    property.latitude != null && property.longitude != null && p.osm,
  ].filter((x): x is string => Boolean(x));
  const c = t.privacy.cookies;
  const cookies = [c.locale, c.admin, ...(isTurnstileConfigured() ? [c.turnstile] : []), ...(isStripeConfigured() ? [c.stripe] : [])];

  return (
    <section className="section">
      <div className="container max-w-3xl space-y-8">
        <div>
          <h1 className="text-4xl">{t.privacy.title}</h1>
          {legal.updatedOn && <p className="mt-2 text-sm text-ink-muted">{fmt(t.privacy.updated, { date: showDate(legal.updatedOn) })}</p>}
        </div>

        <div className="card space-y-1 p-6" data-testid="privacy-controller">
          <h2 className="mb-2 text-xl">{t.privacy.controllerTitle}</h2>
          <p className="font-semibold">{legal.controllerName || property.name}</p>
          {legal.controllerAddress && <p className="text-ink-muted">{legal.controllerAddress}</p>}
          {legal.controllerRegistration && <p className="text-ink-muted">{t.privacy.registration}: {legal.controllerRegistration}</p>}
          {legal.controllerVat && <p className="text-ink-muted">{t.privacy.vat}: {legal.controllerVat}</p>}
          {privacyEmail && (
            <p className="text-ink-muted">
              {t.privacy.privacyContact}: <a className="text-sea-700 underline" href={`mailto:${privacyEmail}`}>{privacyEmail}</a>
            </p>
          )}
        </div>

        <LegalText text={pick(legal.privacyPolicy, locale)} />

        {providers.length > 0 && (
          <div className="space-y-3">
            <h2 className="pt-4 text-2xl">{t.privacy.providersTitle}</h2>
            <p className="leading-relaxed text-ink-muted">{t.privacy.providersIntro}</p>
            <ul className="list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
              {providers.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        )}

        <div id="cookies" className="scroll-mt-24 space-y-3">
          <h2 className="pt-4 text-2xl">{t.privacy.cookiesTitle}</h2>
          <p className="leading-relaxed text-ink-muted">{t.privacy.cookiesIntro}</p>
          <ul className="list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            {cookies.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
