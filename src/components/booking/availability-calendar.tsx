"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, addMonths, daysInMonth, diffDays, parseDay, startOfMonth, weekday } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface CalendarLabels {
  calendarLabel: string;
  prevMonth: string;
  nextMonth: string;
  available: string;
  unavailable: string;
  selected: string;
}

interface Props {
  locale: "bg" | "en";
  today: string;
  lastDay: string; // last selectable check-out day
  occupied: Set<string>;
  checkIn: string | null;
  checkOut: string | null;
  minNightsFor: (checkIn: string) => number;
  onChange: (range: { checkIn: string | null; checkOut: string | null }) => void;
  labels: CalendarLabels;
  months?: number;
}

/** First occupied night at or after `from` — the latest possible check-out for a stay starting at `from`. */
function nextOccupied(from: string, occupied: Set<string>, lastDay: string): string {
  for (let d = from; d <= lastDay; d = addDays(d, 1)) if (occupied.has(d)) return d;
  return lastDay;
}

export function AvailabilityCalendar({
  locale,
  today,
  lastDay,
  occupied,
  checkIn,
  checkOut,
  minNightsFor,
  onChange,
  labels,
  months = 2,
}: Props) {
  const [month, setMonth] = useState(() => startOfMonth(checkIn ?? today));
  /** The day under the pointer or the focus, to show the stay it would make. */
  const [hint, setHint] = useState<string | null>(null);
  const intlLocale = locale === "bg" ? "bg-BG" : "en-GB";
  const firstMonth = startOfMonth(today);
  const lastMonth = startOfMonth(lastDay);

  const monthFmt = useMemo(() => new Intl.DateTimeFormat(intlLocale, { month: "long", year: "numeric", timeZone: "UTC" }), [intlLocale]);
  const dayFmt = useMemo(() => new Intl.DateTimeFormat(intlLocale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), [intlLocale]);
  const weekdayNames = useMemo(() => {
    const f = new Intl.DateTimeFormat(intlLocale, { weekday: "short", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => f.format(parseDay(addDays("2024-01-01", i)))); // 2024-01-01 is a Monday
  }, [intlLocale]);

  const picking = checkIn && !checkOut;
  const checkoutLimit = picking ? nextOccupied(checkIn, occupied, lastDay) : null;
  const minCheckout = picking ? addDays(checkIn, minNightsFor(checkIn)) : null;

  function dayState(day: string) {
    const past = day < today || day > lastDay;
    const isOccupied = occupied.has(day);
    if (picking) {
      const validCheckout = day > checkIn! && day <= checkoutLimit! && day >= minCheckout!;
      const canRestart = !past && !isOccupied && day !== checkIn;
      return { selectable: validCheckout || canRestart, isOccupied, past, validCheckout };
    }
    return { selectable: !past && !isOccupied && day < lastDay, isOccupied, past, validCheckout: false };
  }

  function select(day: string) {
    const state = dayState(day);
    if (!state.selectable) return;
    if (picking && state.validCheckout) onChange({ checkIn, checkOut: day });
    else onChange({ checkIn: day, checkOut: null });
  }

  const hinted = picking && hint && dayState(hint).validCheckout ? hint : null;
  const end = checkOut ?? hinted;

  return (
    <div aria-label={labels.calendarLabel} role="group" className="relative" onMouseLeave={() => setHint(null)}>
      <div className="absolute inset-x-0 top-0 flex items-center justify-between">
        <button
          type="button"
          className="cal-nav"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          disabled={month <= firstMonth}
          aria-label={labels.prevMonth}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="cal-nav"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          disabled={addMonths(month, months - 1) >= lastMonth}
          aria-label={labels.nextMonth}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className={cn("grid gap-8", months > 1 && "md:grid-cols-2")}>
        {Array.from({ length: months }, (_, i) => addMonths(month, i)).map((m, mi) => {
          const offset = (weekday(m) + 6) % 7; // Monday-first grid
          const total = daysInMonth(m);
          return (
            <div key={m} className={cn("cal-month", mi > 0 && "hidden md:block")}>
              <h3 className="mb-3 flex h-11 items-center justify-center text-2xl font-extrabold leading-none text-sea-700" aria-live="polite">
                <span className="inline-block first-letter:uppercase">{monthFmt.format(parseDay(m))}</span>
              </h3>
              <div className="grid grid-cols-7 border-b-2 border-sea-700 text-center text-sm font-semibold text-ink-muted" aria-hidden>
                {weekdayNames.map((w) => (
                  <div key={w} className="py-1.5">{w}</div>
                ))}
              </div>
              <div className="mt-1.5 grid grid-cols-7 gap-y-1.5">
                {Array.from({ length: offset }, (_, k) => (
                  <div key={`pad-${k}`} />
                ))}
                {Array.from({ length: total }, (_, d) => {
                  const day = addDays(m, d);
                  const s = dayState(day);
                  const isStart = day === checkIn;
                  const isEnd = day === checkOut;
                  const stitched = Boolean(checkIn && end && day >= checkIn && day <= end);
                  const status = isStart || isEnd ? labels.selected : s.isOccupied ? labels.unavailable : s.past ? "" : labels.available;
                  return (
                    <div
                      key={day}
                      className={cn(
                        "cal-cell",
                        stitched && "cal-sewn",
                        stitched && !checkOut && "cal-tacked",
                        isStart && "cal-from",
                        day === end && "cal-to",
                      )}
                      style={stitched && checkOut ? ({ "--n": Math.min(diffDays(checkIn!, day), 30) } as CSSProperties) : undefined}
                    >
                      <button
                        type="button"
                        data-day={day}
                        onClick={() => select(day)}
                        onMouseEnter={() => setHint(day)}
                        onFocus={() => setHint(day)}
                        disabled={!s.selectable}
                        aria-pressed={isStart || isEnd}
                        aria-label={`${dayFmt.format(parseDay(day))}${status ? `, ${status}` : ""}`}
                        className={cn(
                          "cal-day",
                          s.isOccupied && !s.past && "cal-booked",
                          day === today && "cal-today",
                          (isStart || isEnd) && "cal-end",
                        )}
                      >
                        <span>{d + 1}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base text-ink-muted" aria-hidden>
        <span className="flex items-center gap-2"><span className="cal-key bg-white ring-1 ring-inset ring-sand-400" />{labels.available}</span>
        <span className="flex items-center gap-2"><span className="cal-key cal-hatch" />{labels.unavailable}</span>
        <span className="flex items-center gap-2"><span className="cal-key cal-key-sewn" />{labels.selected}</span>
      </div>
    </div>
  );
}
