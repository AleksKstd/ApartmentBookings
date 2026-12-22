import { headers } from "next/headers";
import { sendTestEmail } from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/form-kit";
import { PageHeader, Panel } from "@/components/admin/ui";
import { getRepository, type HealthCheck } from "@/lib/data";
import { siteChecks, stripeChecks, STRIPE_WEBHOOK_EVENTS, webhookUrl } from "@/lib/diagnostics";
import { isEmailConfigured } from "@/lib/email";
import { siteUrl } from "@/lib/site-url";

export const metadata = { title: "Диагностика" };

const DOT = { ok: "bg-green-500", warn: "bg-amber-500", error: "bg-red-500" } as const;

function Checks({ items }: { items: HealthCheck[] }) {
  return (
    <ul className="space-y-3">
      {items.map((c) => (
        <li key={c.label} className="flex items-start gap-3 text-sm" data-state={c.state}>
          <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${DOT[c.state]}`} aria-hidden />
          <span>
            <span className="font-semibold">{c.label}</span>
            <span className="sr-only"> ({c.state === "ok" ? "наред" : c.state === "warn" ? "внимание" : "грешка"})</span>
            <span className="block text-ink-muted [overflow-wrap:anywhere]">{c.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function DiagnosticsPage() {
  const host = (await headers()).get("host");
  const [database, stripe] = await Promise.all([
    getRepository().healthCheck().catch((e: unknown) => [{ label: "База данни", state: "error" as const, detail: e instanceof Error ? e.message : String(e) }]),
    stripeChecks(),
  ]);
  const site = siteUrl();
  return (
    <>
      <PageHeader title="Диагностика" description="Проверка на връзките след настройка или промяна на променливите във Vercel. Не показва тайни ключове." />
      <div className="grid gap-6 lg:grid-cols-2" data-testid="diagnostics">
        <Panel title="Сайт">
          <Checks items={siteChecks(host)} />
        </Panel>
        <Panel title="База данни и снимки (Supabase)">
          <Checks items={database} />
        </Panel>
        <Panel title="Плащания (Stripe)">
          <Checks items={stripe} />
          <p className="mt-4 text-xs text-ink-muted [overflow-wrap:anywhere]">
            Webhook адрес: <code>{webhookUrl()}</code>
            <br />
            Събития: {STRIPE_WEBHOOK_EVENTS.join(", ")}
          </p>
        </Panel>
        <Panel title="Имейли (Resend)">
          <p className="mb-3 text-sm text-ink-muted">
            {isEmailConfigured() ? `Настроен — подател ${process.env.EMAIL_FROM}.` : "Не е настроен — имейлите само се записват в „Имейли“."}
          </p>
          {isEmailConfigured() && <ActionButton action={sendTestEmail}>Изпрати тестов имейл до мен</ActionButton>}
        </Panel>
        <Panel title="Календари (Airbnb / Booking.com)">
          <p className="text-sm text-ink-muted [overflow-wrap:anywhere]">
            Внос: добавете iCal адресите в „Синхронизация“ и натиснете „Синхронизирай“. Износ: копирайте адреса за износ от „Синхронизация“ в Airbnb и Booking.com.
            Адресът на сайта е <code>{site}</code>.
          </p>
        </Panel>
      </div>
    </>
  );
}
