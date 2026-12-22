import type { CSSProperties, ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import { PICTOGRAMS } from "@/lib/pictograms";
import { Pictogram } from "./pictogram";

/** The main amenities embroidered in white on a cobalt cloth across the page. */
export function AmenityCloth({ amenities, t, limit = 9, children }: { amenities: string[]; t: Dictionary; limit?: number; children?: ReactNode }) {
  const labels = t.amenities as Record<string, string>;
  const items = amenities.filter((a) => labels[a] && PICTOGRAMS[a]).slice(0, limit);
  if (items.length === 0) return null;
  return (
    <section className="blue-cloth">
      <div className="container">
        <h2 className="text-5xl text-white sm:text-6xl">{t.home.amenitiesTitle}</h2>
        <ul className="mt-12 grid grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 xl:grid-cols-9 xl:gap-x-5">
          {items.map((key, i) => (
            <li key={key} className="cloth-item" style={{ "--i": i, "--col": i % 3 } as CSSProperties}>
              <span className="grid h-[72px] place-items-end sm:h-20">
                <Pictogram rows={PICTOGRAMS[key]} className="sewn-picture h-auto w-[84px] sm:w-[92px]" />
              </span>
              {labels[key]}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}
