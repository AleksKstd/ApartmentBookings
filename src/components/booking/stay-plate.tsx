import type { Dictionary } from "@/i18n";
import { diffDays } from "@/lib/dates";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

const at = (day: string) => new Date(`${day}T00:00:00Z`);

/**
 * The stay as an enamel plate: arrival and departure in house-number numerals, joined by a thread
 * with one stitch per night. Before the dates are chosen it is a bare, unpainted plate.
 */
export function StayPlate({
  locale,
  t,
  checkIn,
  checkOut,
  checkInTime,
  checkOutTime,
}: {
  locale: Locale;
  t: Dictionary;
  checkIn: string | null;
  checkOut: string | null;
  checkInTime: string;
  checkOutTime: string;
}) {
  const intl = locale === "bg" ? "bg-BG" : "en-GB";
  const weekday = new Intl.DateTimeFormat(intl, { weekday: "long", timeZone: "UTC" });
  const month = new Intl.DateTimeFormat(intl, { month: "long", timeZone: "UTC" });
  const full = new Intl.DateTimeFormat(intl, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const nights = checkIn && checkOut ? diffDays(checkIn, checkOut) : 0;

  const side = (day: string | null, label: string, time: string, id: string) => (
    <div className="min-w-0 text-center">
      <dt className="text-base text-sea-100">{label}</dt>
      <dd data-testid={id}>
        {day ? (
          <time dateTime={day} aria-label={full.format(at(day))} key={day} className="stamp block">
            <span className="block font-display text-7xl font-extrabold leading-[0.95] tabular-nums">{at(day).getUTCDate()}</span>
            <span className="block font-display text-xl font-bold leading-tight">{month.format(at(day))}</span>
            <span className="block text-base text-sea-100">{weekday.format(at(day))}</span>
          </time>
        ) : (
          <>
            <span className="sr-only">—</span>
            <span aria-hidden className="mx-auto my-2 block h-[4.25rem] w-20 rounded-lg border-2 border-dashed border-white/45" />
          </>
        )}
        <span className="mt-1.5 block text-base text-sea-100">{time}</span>
      </dd>
    </div>
  );

  return (
    <div className="plate">
      <div className="plate-face px-5 pb-5 pt-4 sm:px-6">
        <dl className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          {side(checkIn, t.common.checkIn, `${t.common.after} ${checkInTime}`, "summary-checkin")}
          <div className="w-16 self-center pt-1 text-center sm:w-20" aria-hidden={!nights}>
            <dt className="sr-only">{t.booking.stayLength}</dt>
            <dd>
              <span className={cn("night-thread", nights > 0 && "night-thread-sewn")} key={nights} style={{ "--nights": Math.min(Math.max(nights, 1), 7) } as React.CSSProperties} aria-hidden />
              <span className="mt-1.5 block min-h-5 font-display text-base font-bold leading-tight">
                {nights > 0 && `${nights} ${nights === 1 ? t.common.night : t.common.nights}`}
              </span>
            </dd>
          </div>
          {side(checkOut, t.common.checkOut, `${t.common.before} ${checkOutTime}`, "summary-checkout")}
        </dl>
      </div>
    </div>
  );
}
