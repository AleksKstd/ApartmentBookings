import type { Localized } from "@/lib/types";
import { doorSigns } from "@/lib/address";
import { StreetSign } from "./street-sign";

/** The two plates at our corner: the street sign and the house number. An address written in another way gives the city sign. */
export function DoorSigns({ address, city }: { address: string; city: Localized }) {
  const signs = doorSigns(address);
  if (!signs) return <StreetSign place={city} />;
  return (
    <div className="door-signs">
      <div className="plate hang">
        <p className="plate-face door-street">
          <span lang="bg" className="text-xl text-sea-100 sm:text-2xl">{signs.kind}</span>
          <span lang="bg" className="door-name">{signs.name}</span>
          <span lang="en" className="text-lg text-sea-100 sm:text-xl">{signs.latin}</span>
        </p>
      </div>
      <p className="plate hang door-number">{signs.number}</p>
    </div>
  );
}
