"use client";

import { useState } from "react";

/**
 * The OpenStreetMap embed, framed like the other signs. It is always shown; `lazy` only waits until
 * the visitor scrolls near it. Until it is clicked the map ignores the wheel and swipes, so
 * scrolling down the page does not get caught in it.
 */
export function MapEmbed({ title, src }: { title: string; src: string }) {
  const [active, setActive] = useState(false);
  return (
    <div className="plate mt-6 p-2.5" onClick={() => setActive(true)} onMouseLeave={() => setActive(false)}>
      <iframe
        title={title}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`block h-80 w-full rounded border-0 bg-sand-100 sm:h-[26rem] ${active ? "" : "pointer-events-none"}`}
      />
    </div>
  );
}
