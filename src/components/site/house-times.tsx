import type { Dictionary } from "@/i18n";
import { ClockFace } from "./clock-face";

/** Check-in and check-out, as the enamel plate by a front door would give them. */
export function HouseTimes({ checkIn, checkOut, t }: { checkIn: string; checkOut: string; t: Dictionary }) {
  const times = [
    { label: t.common.checkIn, when: t.common.after, time: checkIn },
    { label: t.common.checkOut, when: t.common.before, time: checkOut },
  ];
  return (
    <div className="plate glint glint-on-view">
      <div className="plate-face px-6 py-6 sm:px-9 sm:py-8">
        <h2 className="text-3xl text-white sm:text-4xl">{t.apartment.timesTitle}</h2>
        <dl className="mt-6 grid grid-cols-2 gap-4">
          {times.map(({ label, when, time }) => (
            <div key={label} className="text-center">
              <ClockFace time={time} className="mx-auto h-28 w-28 sm:h-36 sm:w-36" />
              <dt className="mt-3 text-base text-sea-100 sm:text-lg">{label}</dt>
              <dd className="font-display text-4xl font-extrabold leading-none tabular-nums sm:text-5xl">
                <span className="mr-1 text-lg font-bold text-sea-100 sm:text-xl">{when}</span> {time}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
