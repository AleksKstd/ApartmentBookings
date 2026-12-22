import { stitchPath } from "@/lib/stitch";
import type { Dictionary } from "@/i18n";

// Two dancers from a horo, the chain dance: the hands at the edges meet those of the neighbours.
const DANCERS = [
  ["..xxxxx..", "...xxx...", "....x....", "..xxxxx..", ".x.xxx.x.", "x..xxx..x", "...xxx...", "..xxxxx..", "...xxx...", "...x.x...", "...x.x...", "...x.x...", "..xx.xx.."],
  ["...xxx...", "..xxxxx..", "....x....", "..xxxxx..", ".x.xxx.x.", "x..xxx..x", "...xxx...", "..xxxxx..", "..x.x.x..", ".xxxxxxx.", ".x.x.x.x.", ".xxxxxxx.", "...x.x..."],
].map((rows) => stitchPath(rows));

/** Number of guests as an embroidered chain of dancers: choosing the nth sews the first n. Real radio buttons underneath. */
export function GuestPicker({ max, value, onChange, t }: { max: number; value: number; onChange: (n: number) => void; t: Dictionary }) {
  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between gap-4 font-display text-2xl font-extrabold text-sea-700">
        {t.booking.guestsQuestion}
      </legend>
      <div className="mt-4 flex flex-wrap gap-y-3">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <label key={n} className="dancer" data-in={n <= value || undefined} style={{ "--n": n } as React.CSSProperties}>
            <input
              type="radio"
              name="guests-choice"
              value={n}
              checked={n === value}
              onChange={() => onChange(n)}
              aria-label={`${n} ${n === 1 ? t.common.guest : t.common.guestsPlural}`}
            />
            <svg viewBox="0 0 36 52" width="36" height="52" aria-hidden>
              <path d={DANCERS[(n - 1) % 2]} fill="none" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="dancer-number" aria-hidden>{n}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
