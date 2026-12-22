import type { Localized } from "@/lib/types";
import { langFor } from "@/lib/utils";

/** The enamel street plaque: the place in Cyrillic first, its Latin name in a tracked line beneath. */
export function StreetSign({ place }: { place: Localized }) {
  const name = place.bg || place.en;
  if (!name.trim()) return null;
  return (
    <div className="plate w-fit min-w-[min(13rem,100%)] max-w-full -rotate-[1.5deg] hang">
      <div className="plate-face px-7 pb-4 pt-3.5 text-center">
        <p lang={langFor(name)} className="font-display text-[2.5rem] font-extrabold leading-none">{name}</p>
        {place.en && place.en !== name && (
          <p lang="en" className="mt-1.5 font-display text-base font-bold uppercase tracking-[0.16em] text-sea-100">{place.en}</p>
        )}
      </div>
    </div>
  );
}
