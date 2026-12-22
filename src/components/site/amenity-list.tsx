import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n";
import { AmenityIcon } from "./amenity-icon";

export function AmenityList({ amenities, t, limit }: { amenities: string[]; t: Dictionary; limit?: number }) {
  const labels = t.amenities as Record<string, string>;
  const items = amenities.filter((a) => labels[a]).slice(0, limit);
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((key, i) => (
        <li key={key} className="amenity flex items-center gap-3.5 text-lg text-ink" style={{ "--i": i % 3 } as CSSProperties}>
          <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sea-100 text-sea-700">
            {/* The outline is an SVG so that it can be sewn around, like the icon inside it. */}
            <svg viewBox="0 0 48 48" className="amenity-ring absolute inset-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="24" cy="24" r="23" pathLength={64} transform="rotate(-90 24 24)" />
            </svg>
            <AmenityIcon name={key} className="sewn-icon h-6 w-6" />
          </span>
          {labels[key]}
        </li>
      ))}
    </ul>
  );
}
