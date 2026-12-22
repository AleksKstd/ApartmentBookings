import "server-only";
import { isSupabaseConfigured, type SiteSettings } from "@/lib/data";
import { isEmailConfigured } from "@/lib/email";
import { siteUrl } from "@/lib/site-url";
import { isTurnstileConfigured } from "@/lib/turnstile";
import type { MediaItem } from "@/lib/types";

export type StripeMode = "off" | "test" | "live" | "unknown";

/** Derived from the key prefix (sk_test_/rk_test_ vs sk_live_/rk_live_); never exposes the key. */
export function stripeMode(): StripeMode {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return "off";
  if (/^(sk|rk)_test_/.test(key)) return "test";
  if (/^(sk|rk)_live_/.test(key)) return "live";
  return "unknown";
}

export interface IntegrationStatus {
  label: string;
  state: "ok" | "warn" | "off";
  detail: string;
}

/** What the admin dashboard shows about configuration. Only booleans/modes — no secret values. */
export function integrationStatuses(): IntegrationStatus[] {
  const stripe = stripeMode();
  const site = siteUrl();
  const exportToken = process.env.ICAL_EXPORT_TOKEN;
  return [
    isSupabaseConfigured()
      ? { label: "База данни", state: "ok", detail: "Supabase" }
      : { label: "База данни", state: "warn", detail: "Демо режим — данните са временни" },
    stripe === "off"
      ? { label: "Плащания", state: "off", detail: "Stripe не е настроен — резервациите са запитвания" }
      : stripe === "test"
        ? { label: "Плащания", state: "warn", detail: "Stripe ТЕСТОВ режим — не се теглят реални пари" }
        : stripe === "live"
          ? { label: "Плащания", state: "ok", detail: "Stripe РЕАЛЕН режим — реални плащания" }
          : { label: "Плащания", state: "warn", detail: "Неразпознат STRIPE_SECRET_KEY" },
    ...(stripe !== "off" && !process.env.STRIPE_WEBHOOK_SECRET
      ? [{ label: "Stripe webhook", state: "warn" as const, detail: "Липсва STRIPE_WEBHOOK_SECRET — плащанията се потвърждават само при връщане на госта" }]
      : []),
    isEmailConfigured()
      ? { label: "Имейли", state: "ok", detail: `Resend (${process.env.EMAIL_FROM})` }
      : { label: "Имейли", state: "warn", detail: "Само дневник — имейлите не се изпращат" },
    exportToken && exportToken.length >= 16
      ? { label: "iCal износ", state: "ok", detail: "Включен" }
      : { label: "iCal износ", state: "off", detail: "Задайте ICAL_EXPORT_TOKEN" },
    process.env.CRON_SECRET
      ? { label: "Автоматична синхронизация", state: "ok", detail: "CRON_SECRET е зададен" }
      : { label: "Автоматична синхронизация", state: "warn", detail: "Задайте CRON_SECRET" },
    isTurnstileConfigured()
      ? { label: "Защита от спам", state: "ok", detail: "Cloudflare Turnstile" }
      : { label: "Защита от спам", state: "off", detail: "Само скрито поле и ограничение на опитите" },
    site.startsWith("https://")
      ? { label: "Адрес на сайта", state: "ok", detail: site }
      : { label: "Адрес на сайта", state: "warn", detail: `${site} — задайте NEXT_PUBLIC_SITE_URL` },
  ];
}

/** Placeholder content that must be replaced before a public launch. */
export function contentStatuses(settings: SiteSettings, media: MediaItem[], expiredEmails = 0): IntegrationStatus[] {
  const { property, legal } = settings;
  const out: IntegrationStatus[] = [];
  if (expiredEmails > 0) {
    out.push({ label: "Стари имейли", state: "warn", detail: `${expiredEmails} имейла са по-стари от 100 дни — изтрийте ги от „Имейли“` });
  }
  if (!property.contactEmail) {
    out.push({ label: "Имейл за контакт", state: "warn", detail: "Липсва — добавете го в „Съдържание“ (там отиват и известията за резервации)" });
  } else if (/@example\.(com|org|net)$/i.test(property.contactEmail)) {
    out.push({ label: "Имейл за контакт", state: "warn", detail: `${property.contactEmail} е примерен — сменете го в „Съдържание“ (там отиват и известията)` });
  }
  if (/Примерна/i.test(property.address)) {
    out.push({ label: "Адрес", state: "warn", detail: "Адресът е примерен — сменете го в „Съдържание“" });
  }
  if (media.some((m) => m.url.startsWith("/demo/"))) {
    out.push({ label: "Снимки", state: "warn", detail: "Има примерни снимки — заменете ги в „Снимки“" });
  }
  out.push(
    legal.controllerName
      ? { label: "Администратор на данни", state: "ok", detail: legal.controllerName }
      : { label: "Администратор на данни", state: "warn", detail: "Попълнете „Правна информация“" },
  );
  out.push(
    legal.terms.bg.trim()
      ? { label: "Условия за резервация", state: "ok", detail: "Публикувани" }
      : { label: "Условия за резервация", state: "warn", detail: "Не са публикувани — попълнете „Правна информация“" },
  );
  return out;
}
