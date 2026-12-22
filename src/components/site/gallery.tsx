"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { fmt, type Dictionary } from "@/i18n";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

interface GalleryPhoto {
  id: string;
  url: string;
  alt: string;
}

export function Gallery({
  photos,
  t,
  carouselT,
  closeLabel,
  ending,
}: {
  photos: GalleryPhoto[];
  t: Dictionary["galleryPage"];
  carouselT: Dictionary["carousel"];
  closeLabel: string;
  /** Fills what the last row leaves empty, or a row of its own, so no photo is stretched. */
  ending?: ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const count = photos.length;

  const show = useCallback((i: number) => setOpen(((i % count) + count) % count), [count]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open !== null && !dialog.open) dialog.showModal();
    if (open === null && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") show(open + 1);
      if (e.key === "ArrowLeft") show(open - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, show]);

  if (count === 0) return <p className="text-ink-muted">{t.empty}</p>;

  const openFrom = (i: number) => (e: MouseEvent<HTMLButtonElement>) => {
    lastTrigger.current = e.currentTarget;
    show(i);
  };

  return (
    <>
      <ul
        className="laid grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3"
      >
        {photos.map((photo, i) => {
          const big = i === 0;
          return (
            <li
              key={photo.id}
              className={cn(
                big && count >= 3 && "col-span-2 md:row-span-2",
                // Phones have two columns: a last photo on its own takes the row.
                !big && i === count - 1 && (count >= 3 ? count % 2 === 0 : count % 2 === 1) && "max-md:col-span-2",
              )}
            >
              <button
                type="button"
                onClick={openFrom(i)}
                className="print group"
                aria-label={fmt(t.open, { n: i + 1 })}
              >
                <span className="print-photo">
                  <Photo
                  src={photo.url}
                  alt={photo.alt}
                  sizes={big ? "(min-width: 1200px) 770px, (min-width: 768px) 66vw, 100vw"  : "(min-width: 1200px) 380px, (min-width: 768px) 33vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  {...(big ? { preload: true, fetchPriority: "high" as const } : {})}
                  />
                </span>
              </button>
            </li>
          );
        })}
        {ending && <li className={cn("gallery-ending col-span-2", ["md:col-span-3", "md:col-span-2", "md:col-span-1"][count % 3])}>{ending}</li>}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={t.lightbox}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-sea-900/95"
        onClose={() => {
          setOpen(null);
          lastTrigger.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
      >
        {open !== null && (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-4" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <div className="relative min-h-0 w-full flex-1">
              <Photo key={photos[open].id} src={photos[open].url} alt={photos[open].alt} sizes="100vw" loading="eager" className="rounded-xl object-contain" />
            </div>
            <p className="text-center text-sm text-sea-100">
              {photos[open].alt} · {fmt(carouselT.slide, { n: open + 1, total: count })}
            </p>
            <div className="flex gap-3">
              <button type="button" className="carousel-btn" onClick={() => show(open - 1)} aria-label={carouselT.previous}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" className="carousel-btn" onClick={() => setOpen(null)} aria-label={closeLabel} autoFocus>
                <X className="h-5 w-5" />
              </button>
              <button type="button" className="carousel-btn" onClick={() => show(open + 1)} aria-label={carouselT.next}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
