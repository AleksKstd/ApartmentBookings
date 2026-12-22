import type { CSSProperties } from "react";
import Image from "next/image";
import { MapViewport } from "@/components/site/map-viewport";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/lib/types";
import { MAP_PLACES, MAP_SIZE, MAP_WALKS, mapPosition, type MapPlace } from "@/lib/map";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };
const KIND: Record<MapPlace["kind"], string> = { area: "", dot: "map-dot", "dot-below": "map-dot-below", street: "map-street" };
const place = ({ x, y }: Point) => ({ left: `${x}%`, top: `${y}%` });

/**
 * Map of central Burgas, drawn from OpenStreetMap data and served from this site: it is shown without a
 * click and no other company receives the visitor's IP address, so it needs no consent.
 */
export function CityMap({ locale, t, pin }: { locale: Locale; t: Dictionary["apartment"]; pin: Point }) {
  return (
    <figure className="map-scene mt-6">
      <div className="plate p-2.5">
        <MapViewport title={t.mapTitle} zoomIn={t.mapZoomIn} zoomOut={t.mapZoomOut}>
          <Image src="/map/burgas.svg" alt="" width={MAP_SIZE.width} height={MAP_SIZE.height} unoptimized draggable={false} className="block h-auto w-full max-w-none" />
          <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {MAP_WALKS.map((d, i) => (
              <g key={i}>
                <mask id={`walk-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={MAP_SIZE.width} height={MAP_SIZE.height}>
                  <path d={d} pathLength={1} stroke="#fff" strokeWidth="22" className="map-walk" style={{ "--i": i } as CSSProperties} />
                </mask>
                <g mask={`url(#walk-${i})`}>
                  <path d={d} stroke="#fff" strokeWidth="20" />
                  <path d={d} stroke="#1f3c88" strokeWidth="15" />
                  <path d={d} stroke="#fff" strokeWidth="2.6" strokeDasharray="11 10" />
                </g>
              </g>
            ))}
          </svg>
          <ul>
            {MAP_PLACES.map((p, i) => (
              <li
                key={p.name.en}
                className={cn("map-name", KIND[p.kind], p.onSea && "map-on-sea")}
                style={{ ...place(mapPosition(...p.at)!), rotate: p.angle ? `${p.angle}deg` : undefined, "--i": i } as CSSProperties}
              >
                {p.name[locale]}
              </li>
            ))}
            <li className="map-home" style={place(pin)} data-testid="map-home">
              <span className="plate">{t.mapHome}</span>
            </li>
          </ul>
        </MapViewport>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-ink-muted">
        <span className="flex items-center gap-2">
          <span className="map-walk-key" aria-hidden /> {t.mapWalking}
        </span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
          {t.mapCredit}
        </a>
      </figcaption>
    </figure>
  );
}
