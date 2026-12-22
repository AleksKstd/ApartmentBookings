"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { fmt, type Dictionary } from "@/i18n";

/** Amenities shown before "Show all": three rows of three on phones, one row on wide screens. */
const FIRST = 9;

/** All amenities are in the page's HTML; the ones after the first nine are shown with the button. */
export function AmenityGrid({ items, t }: { items: { key: string; label: string; picture: ReactNode }[]; t: Dictionary["home"] }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul id="amenities" className="mt-12 grid grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 xl:grid-cols-9 xl:gap-x-5">
        {items.map(({ key, label, picture }, i) => (
          <li key={key} hidden={!all && i >= FIRST} data-more={i >= FIRST || undefined} className="cloth-item" style={{ "--i": i, "--col": i % 3 } as CSSProperties}>
            <span className="grid h-[72px] place-items-end sm:h-20">{picture}</span>
            {label}
          </li>
        ))}
      </ul>
      {items.length > FIRST && (
        <button type="button" className="btn btn-cotton mt-12 px-6 py-3 text-lg text-sea-700" aria-expanded={all} aria-controls="amenities" onClick={() => setAll(!all)}>
          {all ? t.fewer : fmt(t.allAmenities, { n: items.length })}
        </button>
      )}
    </>
  );
}
