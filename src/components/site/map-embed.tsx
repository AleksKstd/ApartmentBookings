"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/**
 * OpenStreetMap embed that loads only after the visitor asks for it, so no data is sent to a
 * third party just by opening the page.
 */
export function MapEmbed({ title, src, showLabel, notice }: { title: string; src: string; showLabel: string; notice: string }) {
  const [open, setOpen] = useState(false);
  if (open) {
    return <iframe title={title} className="mt-6 h-80 w-full rounded-2xl border-0 bg-sand-100 shadow-card" referrerPolicy="no-referrer" src={src} />;
  }
  return (
    <div className="mt-6 grid h-80 w-full place-items-center rounded-2xl bg-sand-100 p-6 text-center">
      <div className="max-w-md space-y-4">
        <MapPin className="mx-auto h-8 w-8 text-clay-500" aria-hidden />
        <p className="text-sm text-ink-muted">{notice}</p>
        <button type="button" className="btn-outline" onClick={() => setOpen(true)} data-testid="show-map">
          {showLabel}
        </button>
      </div>
    </div>
  );
}
