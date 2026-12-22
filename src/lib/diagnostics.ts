import "server-only";
import type { HealthCheck } from "@/lib/data";
import { indexingAllowed } from "@/lib/indexing";
import { stripeMode } from "@/lib/integrations";
import { siteUrl } from "@/lib/site-url";
import { getStripe } from "@/lib/stripe";

/** Events the webhook endpoint (src/app/api/stripe/webhook/route.ts) handles. */
export const STRIPE_WEBHOOK_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
  "charge.refunded",
] as const;

export function webhookUrl(): string {
  return `${siteUrl()}/api/stripe/webhook`;
}

export function siteChecks(requestHost: string | null): HealthCheck[] {
  const site = siteUrl();
  const out: HealthCheck[] = [];
  if (!process.env.NEXT_PUBLIC_SITE_URL) {
    out.push({ label: "NEXT_PUBLIC_SITE_URL", state: "warn", detail: `Не е зададен — използва се ${site}. Задайте точния публичен адрес и направете Redeploy.` });
  } else if (!site.startsWith("https://")) {
    out.push({ label: "NEXT_PUBLIC_SITE_URL", state: "error", detail: `${site} не започва с https://` });
  } else {
    out.push({ label: "NEXT_PUBLIC_SITE_URL", state: "ok", detail: site });
  }
  let siteHost = "";
  try {
    siteHost = new URL(site).host;
  } catch {
    /* reported above */
  }
  if (requestHost && siteHost && requestHost !== siteHost) {
    out.push({
      label: "Адрес на отваряне",
      state: "warn",
      detail: `Отваряте админа през ${requestHost}, а сайтът е настроен за ${siteHost}. Линковете в имейлите и Stripe ще водят към ${siteHost}.`,
    });
  }
  out.push(
    indexingAllowed()
      ? { label: "Търсачки", state: "ok", detail: "Сайтът може да бъде индексиран" }
      : { label: "Търсачки", state: "warn", detail: "Индексирането е изключено (тестов/vercel.app адрес). Включва се автоматично, когато NEXT_PUBLIC_SITE_URL е вашият домейн." },
  );
  out.push(
    process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 16
      ? { label: "CRON_SECRET", state: "ok", detail: "Зададен — дневната синхронизация на календарите е защитена" }
      : { label: "CRON_SECRET", state: "warn", detail: "Липсва или е по-кратък от 16 знака — автоматичната синхронизация няма да работи" },
  );
  return out;
}

/** Read-only Stripe checks: key mode and the webhook endpoint for this site. */
export async function stripeChecks(): Promise<HealthCheck[]> {
  const mode = stripeMode();
  if (mode === "off") return [{ label: "Stripe", state: "warn", detail: "Не е настроен — резервациите са запитвания без плащане" }];
  const out: HealthCheck[] = [];
  out.push(
    mode === "test"
      ? { label: "Stripe режим", state: "ok", detail: "ТЕСТОВ (sk_test_/rk_test_) — не се теглят реални пари" }
      : mode === "live"
        ? { label: "Stripe режим", state: "warn", detail: "РЕАЛЕН — плащанията са истински" }
        : { label: "Stripe режим", state: "error", detail: "STRIPE_SECRET_KEY не изглежда като Stripe ключ" },
  );
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  out.push(
    secret?.startsWith("whsec_")
      ? { label: "STRIPE_WEBHOOK_SECRET", state: "ok", detail: "Зададен" }
      : { label: "STRIPE_WEBHOOK_SECRET", state: "error", detail: "Липсва или не започва с whsec_" },
  );
  const url = webhookUrl();
  try {
    const endpoints = await getStripe().webhookEndpoints.list({ limit: 100 });
    const match = endpoints.data.find((e) => e.url === url);
    if (!match) {
      out.push({ label: "Stripe webhook", state: "error", detail: `Няма webhook за ${url} в този Stripe акаунт и режим. Създайте го (вижте docs/LAUNCH_GUIDE.md).` });
    } else {
      const events = match.enabled_events;
      const missing = events.includes("*") ? [] : STRIPE_WEBHOOK_EVENTS.filter((e) => !events.includes(e));
      if (match.status !== "enabled") out.push({ label: "Stripe webhook", state: "error", detail: `Webhook за ${url} е изключен` });
      else if (missing.length) out.push({ label: "Stripe webhook", state: "error", detail: `Липсващи събития: ${missing.join(", ")}` });
      else out.push({ label: "Stripe webhook", state: "ok", detail: `${url} — всички ${STRIPE_WEBHOOK_EVENTS.length} събития` });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    out.push({ label: "Stripe API", state: "error", detail: `Неуспешна заявка: ${message.slice(0, 200)}` });
  }
  return out;
}
