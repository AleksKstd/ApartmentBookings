import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { AutoRefresh } from "@/components/booking/auto-refresh";
import { StayPlate } from "@/components/booking/stay-plate";
import { Stepper } from "@/components/booking/stepper";
import { fmt, getDictionary, isLocale } from "@/i18n";
import { reconcileWithStripe } from "@/lib/booking-service";
import { getRepository } from "@/lib/data";
import { formatMoney } from "@/lib/pricing";
import { getSiteData } from "@/lib/site";
import { tokenMatches } from "@/lib/tokens";
import { retryBooking } from "./actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/booking/confirmation/[reference]">): Promise<Metadata> {
  const { locale } = await params;
  // The address holds the guest's private key: no search results, and no referrer to other sites.
  return { title: getDictionary(isLocale(locale) ? locale : "bg").meta.confirmation, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function ConfirmationPage({ params, searchParams }: PageProps<"/[locale]/booking/confirmation/[reference]">) {
  const { locale, reference } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const t = getDictionary(locale);
  const { property } = await getSiteData();

  const found = /^AB-[A-Z0-9]{6}$/.test(reference) ? await getRepository().getBookingByReference(reference) : null;
  if (!found || !tokenMatches(query.t, found.accessToken)) {
    return (
      <section className="section">
        <div className="container max-w-xl text-center">
          <h1 className="text-3xl">{t.confirmation.notFound}</h1>
          <Link href={`/${locale}/booking`} className="btn-primary mt-8">{t.confirmation.tryAgain}</Link>
        </div>
      </section>
    );
  }

  const booking = await reconcileWithStripe(found);
  const cancelledCheckout = query.cancelled === "1" && booking.status !== "confirmed";
  // Paying (just returned from Stripe) or a delayed payment method that Stripe is still settling.
  const processing =
    booking.status === "awaiting_payment" && !cancelledCheckout && (typeof query.session_id === "string" || booking.holdExpiresAt === null);

  let Icon = Clock;
  let title = t.confirmation.requestTitle;
  let text = fmt(t.confirmation.requestText, { email: booking.guestEmail });
  let tone = "text-sea-700";
  if (booking.status === "confirmed") {
    Icon = CircleCheck;
    title = t.confirmation.paidTitle;
    text = fmt(t.confirmation.paidText, { email: booking.guestEmail });
    tone = "text-green-700";
  } else if (processing && booking.holdExpiresAt === null) {
    title = t.confirmation.delayedTitle;
    text = t.confirmation.delayedText;
  } else if (processing) {
    title = t.confirmation.processingTitle;
    text = t.confirmation.processingText;
  } else if (booking.status === "cancelled" || cancelledCheckout || booking.status === "awaiting_payment") {
    Icon = TriangleAlert;
    title = t.confirmation.cancelledTitle;
    text = t.confirmation.cancelledText;
    tone = "text-amber-700";
  }

  const steps = [t.booking.stepDates, t.booking.stepDetails, booking.stripeSessionId ? t.booking.stepPay : t.booking.stepConfirm];

  return (
    <section className="section">
      {processing && booking.holdExpiresAt !== null && <AutoRefresh seconds={4} />}
      <div className="container">
        <Stepper steps={steps} step={booking.status === "confirmed" ? 4 : 3} label={t.booking.stepsLabel} />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start lg:gap-10">
          <div className="patch p-6 sm:p-10">
            <Icon className={`h-12 w-12 ${tone}`} strokeWidth={1.75} aria-hidden />
            <h1 className="mt-4 text-4xl sm:text-5xl" data-testid="confirmation-title">{title}</h1>
            <p className="mt-4 text-lg text-ink-muted">{text}</p>

            <dl className="mt-8 border-t-2 border-sea-700 text-lg">
              {[
                [t.confirmation.reference, <span key="r" className="font-display text-2xl font-extrabold leading-none tabular-nums tracking-wide text-sea-700" data-testid="booking-reference">{booking.reference}</span>],
                [t.confirmation.status, t.confirmation.statuses[booking.status]],
                [t.common.guests, booking.guests],
                [t.booking.total, `${formatMoney(booking.totalAmount, booking.currency, locale)}${booking.paymentStatus === "paid" ? `, ${t.confirmation.paid.toLowerCase()}` : ""}`],
              ].map(([k, v], i) => (
                <div key={i} className="flex items-baseline justify-between gap-4 border-b border-sand-300 py-3">
                  <dt className="shrink-0 text-ink-muted">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              {(booking.status === "cancelled" || cancelledCheckout) && (
                <form action={retryBooking}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="reference" value={booking.reference} />
                  <input type="hidden" name="token" value={booking.accessToken} />
                  <button type="submit" className="btn-primary">{t.confirmation.retryPayment}</button>
                </form>
              )}
              <Link href={`/${locale}`} className="btn-outline">{t.notFound.back}</Link>
            </div>
          </div>
          <StayPlate locale={locale} t={t} checkIn={booking.checkIn} checkOut={booking.checkOut} checkInTime={property.checkInTime} checkOutTime={property.checkOutTime} />
        </div>
      </div>
    </section>
  );
}
