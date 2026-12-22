import Image from "next/image";
import type { Locale } from "@/lib/types";
import { MAP_PLACES, MAP_SIZE, mapPosition, type MapPlace } from "@/lib/map";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };
const KIND: Record<MapPlace["kind"], string> = { area: "", dot: "map-dot", "dot-below": "map-dot-below", street: "map-street" };
const place = ({ x, y }: Point) => ({ left: `${x}%`, top: `${y}%` });

/**
 * Map of central Burgas, drawn from OpenStreetMap data and served from this site: it is shown without a
 * click and no other company receives the visitor's IP address, so it needs no consent.
 * Phones see the middle part, from the main street to the beach.
 */
export function CityMap({ locale, title, pin, home, credit }: { locale: Locale; title: string; pin: Point; home: string; credit: string }) {
  return (
    <figure className="mt-6">
      <div className="plate p-2.5">
        <div className="city-map" role="group" aria-label={title}>
          <div className="city-map-sheet">
            <Image src="/map/burgas.svg" alt="" width={MAP_SIZE.width} height={MAP_SIZE.height} unoptimized className="block h-auto w-full" />
            <ul>
              {MAP_PLACES.map((p) => (
                <li
                  key={p.name.en}
                  className={cn("map-name", KIND[p.kind], p.onSea && "map-on-sea", p.wide && "max-sm:hidden")}
                  style={{ ...place(mapPosition(...p.at)!), rotate: p.angle ? `${p.angle}deg` : undefined }}
                >
                  {p.name[locale]}
                </li>
              ))}
              <li className="map-home" style={place(pin)} data-testid="map-home">
                <span className="plate">{home}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-sm text-ink-muted">
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
          {credit}
        </a>
      </figcaption>
    </figure>
  );
}
