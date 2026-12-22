import type { Dictionary } from "@/i18n";
import { PICTOGRAMS } from "@/lib/pictograms";
import { AmenityGrid } from "./amenity-grid";
import { Pictogram } from "./pictogram";

/** The amenities embroidered in white on a cobalt cloth across the page. */
export function AmenityCloth({ amenities, t }: { amenities: string[]; t: Dictionary }) {
  const labels = t.amenities as Record<string, string>;
  const items = amenities
    .filter((a) => labels[a] && PICTOGRAMS[a])
    .map((key) => ({ key, label: labels[key], picture: <Pictogram rows={PICTOGRAMS[key]} className="sewn-picture h-auto w-[84px] sm:w-[92px]" /> }));
  if (items.length === 0) return null;
  return (
    <section className="blue-cloth">
      <div className="container">
        <h2 className="text-5xl text-white sm:text-6xl">{t.home.amenitiesTitle}</h2>
        <AmenityGrid items={items} t={t.home} />
      </div>
    </section>
  );
}
