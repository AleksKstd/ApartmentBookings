"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck, TriangleAlert } from "lucide-react";
import { submitBooking, type BookingFormState } from "@/app/[locale]/booking/actions";
import { fmt, type Dictionary } from "@/i18n";
import { formatMoney } from "@/lib/pricing";
import type { Locale, PriceQuote } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AvailabilityCalendar } from "./availability-calendar";
import { GuestPicker } from "./guest-picker";
import { StayPlate } from "./stay-plate";
import { Stepper } from "./stepper";
import { TurnstileWidget } from "./turnstile-widget";

interface Props {
  locale: Locale;
  t: Dictionary;
  today: string;
  lastDay: string;
  occupied: string[];
  maxGuests: number;
  minNights: number;
  seasonMinNights: { startDate: string; endDate: string; minNights: number }[];
  paymentsEnabled: boolean;
  holdMinutes: number;
  checkInTime: string;
  checkOutTime: string;
  /** Cloudflare Turnstile site key; null when spam protection is not configured. */
  turnstileSiteKey?: string | null;
  /** Whether the owner has published booking terms (then the guest accepts them too). */
  hasTerms?: boolean;
  initial?: { checkIn?: string; checkOut?: string; guests?: number };
}

/** The second step's address, so that the browser's Back button returns to the dates. */
const DETAILS_HASH = "#details";

type QuoteState = { status: "idle" } | { status: "loading" } | { status: "ok"; quote: PriceQuote } | { status: "error"; message: string };

export function BookingWidget(props: Props) {
  const { locale, t, today, lastDay, maxGuests, paymentsEnabled } = props;
  const occupied = useMemo(() => new Set(props.occupied), [props.occupied]);
  const [checkIn, setCheckIn] = useState<string | null>(props.initial?.checkIn ?? null);
  const [checkOut, setCheckOut] = useState<string | null>(props.initial?.checkOut ?? null);
  const [guests, setGuests] = useState(Math.min(props.initial?.guests ?? 2, maxGuests));
  const [state, formAction, pending] = useActionState<BookingFormState, FormData>(submitBooking, {});

  const minNightsFor = (day: string) =>
    props.seasonMinNights.findLast((s) => day >= s.startDate && day <= s.endDate)?.minNights ?? props.minNights;

  // Quotes are fetched per (dates, guests) key; a stale result simply shows as "loading".
  const quoteKey = checkIn && checkOut ? `${checkIn}|${checkOut}|${guests}` : null;
  const [result, setResult] = useState<{ key: string; state: QuoteState } | null>(null);
  const quote: QuoteState = !quoteKey ? { status: "idle" } : result?.key === quoteKey ? result.state : { status: "loading" };

  useEffect(() => {
    if (!quoteKey) return;
    const [qIn, qOut] = quoteKey.split("|");
    const controller = new AbortController();
    fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checkIn: qIn, checkOut: qOut, guests, locale }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        setResult({
          key: quoteKey,
          state: res.ok ? { status: "ok", quote: data.quote } : { status: "error", message: data.message ?? t.booking.errors.server },
        });
      })
      .catch((e) => {
        if (e.name !== "AbortError") setResult({ key: quoteKey, state: { status: "error", message: t.booking.errors.server } });
      });
    return () => controller.abort();
  }, [quoteKey, guests, locale, t.booking.errors.server]);

  // Step 2 opens only with a valid price; losing it (other dates, other tab) leads back to step 1.
  const [wantsDetails, setWantsDetails] = useState(false);
  const ready = quote.status === "ok";
  const step = wantsDetails && ready ? 2 : 1;
  const top = useRef<HTMLDivElement>(null);
  const detailsTitle = useRef<HTMLHeadingElement>(null);
  const datesTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const onPop = () => setWantsDetails(window.location.hash === DETAILS_HASH);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const shownStep = useRef(1);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    (step === 2 ? detailsTitle : datesTitle).current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start" });
  }, [step]);

  function openDetails() {
    window.history.pushState(null, "", DETAILS_HASH);
    setWantsDetails(true);
  }
  function backToDates() {
    if (window.location.hash === DETAILS_HASH) window.history.back(); // popstate closes the step
    else setWantsDetails(false);
  }

  const dateFmt = new Intl.DateTimeFormat(locale === "bg" ? "bg-BG" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const showDate = (d: string) => dateFmt.format(new Date(`${d}T00:00:00Z`));
  const money = (cents: number) => formatMoney(cents, quote.status === "ok" ? quote.quote.currency : "EUR", locale);
  const lineLabel = (label: string, quantity: number) => fmt((t.booking.lines as Record<string, string>)[label] ?? label, { n: quantity });

  const steps = [t.booking.stepDates, t.booking.stepDetails, paymentsEnabled ? t.booking.stepPay : t.booking.stepConfirm];
  /** Shown beside the button on phones, where the plate is further down the page. */
  const footTotal = quote.status === "ok" && (
    <p className="font-display text-3xl font-extrabold leading-none tabular-nums text-sea-700 lg:hidden" aria-hidden>
      {money(quote.quote.total)}
      <span className="mt-1 block font-sans text-sm font-semibold text-ink-muted">
        {quote.quote.nights} {quote.quote.nights === 1 ? t.common.night : t.common.nights}
      </span>
    </p>
  );

  return (
    <div ref={top} className="scroll-mt-24">
      <Stepper steps={steps} step={step} label={t.booking.stepsLabel} />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start lg:gap-10">
        {/* Step 1 */}
        <div className="patch p-5 sm:p-8" hidden={step !== 1}>
          <div className="mb-5 flex min-h-10 flex-wrap items-center justify-between gap-x-3">
            <h2 ref={datesTitle} tabIndex={-1} className="text-2xl outline-none sm:text-3xl" aria-live="polite">
              {checkIn && checkOut ? t.booking.datesSelected : checkIn ? t.booking.selectCheckOut : t.booking.selectDates}
            </h2>
            {(checkIn || checkOut) && (
              <button type="button" className="btn-ghost -mr-3 px-3 py-2 underline underline-offset-4" onClick={() => { setCheckIn(null); setCheckOut(null); }}>
                {t.booking.clearDates}
              </button>
            )}
          </div>
          <AvailabilityCalendar
            locale={locale}
            today={today}
            lastDay={lastDay}
            occupied={occupied}
            checkIn={checkIn}
            checkOut={checkOut}
            minNightsFor={minNightsFor}
            onChange={(r) => {
              setCheckIn(r.checkIn);
              setCheckOut(r.checkOut);
            }}
            labels={t.booking}
          />
          <p className="mt-3 text-base text-ink-muted" aria-live="polite">
            {fmt(t.booking.minStayHint, { n: checkIn ? minNightsFor(checkIn) : props.minNights })}
          </p>

          <div className="thread-rule my-7" aria-hidden />
          <GuestPicker max={maxGuests} value={guests} onChange={setGuests} t={t} />

          {quote.status === "error" && <Problem className="mt-6">{quote.message}</Problem>}
          <div className="wizard-foot">
            {footTotal}
            <button type="button" className="btn-primary ml-auto min-h-14 px-6 text-xl font-extrabold" disabled={!ready} onClick={openDetails}>
              {quote.status === "loading" ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> : null}
              {t.booking.continue} <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Step 2. Always in the page, so what was typed survives a look back at the dates. */}
        <form action={formAction} className="patch flex flex-col gap-5 p-5 sm:p-8" hidden={step !== 2} aria-labelledby="details-title" noValidate>
          <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3">
            <h2 id="details-title" ref={detailsTitle} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">{t.booking.yourDetails}</h2>
            <button type="button" className="btn-ghost -mr-3 px-3 py-2 underline underline-offset-4" onClick={backToDates}>
              <ArrowLeft className="h-4 w-4" aria-hidden /> {t.booking.changeDates}
            </button>
          </div>
          <input type="hidden" name="checkIn" value={checkIn ?? ""} />
        <input type="hidden" name="checkOut" value={checkOut ?? ""} />
        <input type="hidden" name="guests" value={guests} />
        <input type="hidden" name="locale" value={locale} />
        <div className="hidden" aria-hidden>
          <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="guestName" label={t.booking.fullName} error={state.fieldErrors?.guestName} className="sm:col-span-2">
            <input id="guestName" name="guestName" className="input" autoComplete="name" defaultValue={state.values?.guestName} required minLength={2} maxLength={120} />
          </Field>
          <Field id="guestEmail" label={t.booking.email} error={state.fieldErrors?.guestEmail}>
            <input id="guestEmail" name="guestEmail" type="email" className="input" autoComplete="email" defaultValue={state.values?.guestEmail} required maxLength={254} />
          </Field>
          <Field id="guestPhone" label={t.booking.phone} error={state.fieldErrors?.guestPhone}>
            <input id="guestPhone" name="guestPhone" type="tel" className="input" autoComplete="tel" defaultValue={state.values?.guestPhone} required maxLength={40} />
          </Field>
        </div>
        <Field id="guestNote" label={t.booking.note}>
          <textarea id="guestNote" name="guestNote" rows={3} className="input" maxLength={2000} placeholder={t.booking.notePlaceholder} defaultValue={state.values?.guestNote} />
        </Field>
        <div className="border-y border-sand-300 py-4">
          <label className="flex items-start gap-3 text-base">
            <input type="checkbox" name="acceptTerms" className="stitch-check" required aria-describedby={state.fieldErrors?.acceptTerms ? "acceptTerms-error" : undefined} />
            <span>
              {(props.hasTerms ? t.booking.acceptTermsWithTerms : t.booking.acceptTerms).split(/(\{privacy\}|\{terms\})/).map((part, i) =>
                part === "{privacy}" ? (
                  <Link key={i} href={`/${locale}/privacy`} className="text-sea-700 underline" target="_blank">{t.booking.privacyLink}</Link>
                ) : part === "{terms}" ? (
                  <Link key={i} href={`/${locale}/terms`} className="text-sea-700 underline" target="_blank">{t.booking.termsLink}</Link>
                ) : (
                  part
                ),
              )}
            </span>
          </label>
          {state.fieldErrors?.acceptTerms && <p id="acceptTerms-error" className="mt-1 text-sm text-red-700">{state.fieldErrors.acceptTerms}</p>}
        </div>

        {props.turnstileSiteKey && <TurnstileWidget siteKey={props.turnstileSiteKey} locale={locale} resetKey={state} />}

        {state.error && <Problem>{state.error}</Problem>}

        <p className="flex items-start gap-2 text-base text-ink">
          <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-sea-600" aria-hidden />
          {paymentsEnabled ? fmt(t.booking.payInfo, { n: props.holdMinutes }) : t.booking.requestInfo}
        </p>
        <div className="wizard-foot">
          {footTotal}
          <button type="submit" className="btn-primary ml-auto min-h-14 px-6 text-xl font-extrabold" disabled={!ready || pending}>
            {pending && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />}
            {pending ? t.booking.submitting : paymentsEnabled ? t.booking.submitPay : t.booking.submitRequest}
          </button>
        </div>
      </form>

        {/* The stay: beside the steps on desktop (sticky), after them on phones. */}
        <section className="lg:sticky lg:top-24" aria-labelledby="summary-title">
          <h2 id="summary-title" className="sr-only">{t.booking.summaryTitle}</h2>
          <StayPlate locale={locale} t={t} checkIn={checkIn} checkOut={checkOut} checkInTime={props.checkInTime} checkOutTime={props.checkOutTime} />
          <div className="mt-5" aria-live="polite" aria-busy={quote.status === "loading"}>
            <p className="flex justify-between gap-4 border-b border-sand-300 py-3 text-lg">
              <span className="text-ink-muted">{t.common.guests}</span>
              <span className="font-display text-2xl font-extrabold leading-none tabular-nums text-sea-700">{guests}</span>
            </p>
            {quote.status === "ok" ? (
              <div key={quoteKey} className="receipt">
                <ul>
                  {quote.quote.lines.map((line) => (
                    <li key={line.label} className="flex justify-between gap-4 border-b border-sand-300 py-3 text-lg">
                      <span className="text-ink-muted">
                        {line.kind === "nights"
                          ? `${money(line.unitAmount)} × ${line.quantity} ${line.quantity === 1 ? t.common.night : t.common.nights}`
                          : lineLabel(line.label, line.quantity)}
                      </span>
                      <span className={cn("font-semibold tabular-nums", line.amount < 0 && "text-green-700")}>{money(line.amount)}</span>
                    </li>
                  ))}
                </ul>
                <p className="flex items-baseline justify-between gap-4 pt-4 font-display font-extrabold text-sea-700">
                  <span className="text-2xl">{t.booking.total}</span>
                  <span className="text-6xl leading-none tabular-nums" data-testid="quote-total">{money(quote.quote.total)}</span>
                </p>
                {/* Only worth showing when the nights differ in price. */}
                {new Set(quote.quote.nightly.map((n) => n.amount)).size > 1 && (
                  <details className="mt-4 text-base text-ink-muted">
                    <summary className="cursor-pointer">{t.booking.nightlyBreakdown}</summary>
                    <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
                      {quote.quote.nightly.map((n) => (
                        <li key={n.date} className="flex justify-between">
                          <span>{showDate(n.date)}</span>
                          <span className="tabular-nums">{money(n.amount)}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            ) : (
              <p className="flex items-center gap-2 py-3 text-lg text-ink-muted">
                {quote.status === "loading" && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />}
                {quote.status === "loading" ? t.common.loading : quote.status === "idle" ? t.booking.noDates : "—"}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Problem({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("flex items-start gap-2.5 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-base font-semibold text-red-800", className)} role="alert">
      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> {children}
    </p>
  );
}

function Field({ id, label, error, className, children }: { id: string; label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
