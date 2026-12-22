"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { fmt, type Dictionary } from "@/i18n";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

interface GalleryPhoto {
  id: string;
  url: string;
  alt: string;
  /** Width divided by height; needed on the line, where photos keep their own shape. */
  ratio?: number;
}

export function Gallery({
  photos,
  t,
  carouselT,
  closeLabel,
  variant = "full",
}: {
  photos: GalleryPhoto[];
  t: Dictionary["galleryPage"];
  carouselT: Dictionary["carousel"];
  closeLabel: string;
  /** "line": the photos hang pegged on a clothesline that runs across the page and scrolls sideways. */
  variant?: "full" | "preview" | "line";
}) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const line = useRef<HTMLUListElement>(null);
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
  const pull = (direction: 1 | -1) => line.current?.scrollBy({ left: direction * line.current.clientWidth * 0.6, behavior: "smooth" });

  return (
    <>
      {variant === "line" ? (
        <div className="line-scene">
          <ul ref={line} className="line" tabIndex={0} role="group" aria-label={carouselT.label}>
            {photos.map((photo, i) => (
              <li key={photo.id} style={{ "--ratio": photo.ratio ?? 4 / 3, "--i": i } as CSSProperties}>
                <div className="line-print">
                  <button type="button" onClick={openFrom(i)} aria-label={fmt(t.open, { n: i + 1 })}>
                    <Photo
                      src={photo.url}
                      alt={photo.alt}
                      sizes={`(min-width: 640px) ${Math.round(416 * (photo.ratio ?? 4 / 3))}px, ${Math.round(288 * (photo.ratio ?? 4 / 3))}px`}
                      draggable={false}
                      className="object-cover"
                      {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : {})}
                    />
                  </button>
                  <p aria-hidden>{photo.alt}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="container mt-2 flex justify-end gap-2">
            <button type="button" className="carousel-btn" onClick={() => pull(-1)} aria-label={carouselT.previous}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className="carousel-btn" onClick={() => pull(1)} aria-label={carouselT.next}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : (
        <ul
          className={cn(
            "laid grid gap-3 sm:gap-4",
            variant === "preview" ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3",
          )}
        >
          {photos.map((photo, i) => {
            const big = i === 0;
            return (
              <li
                key={photo.id}
                className={cn(variant === "preview" && big && "col-span-2 row-span-2", variant === "full" && fullSpan(i, count))}
              >
                <button
                  type="button"
                  onClick={openFrom(i)}
                  className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-2xl bg-sand-200"
                  aria-label={fmt(t.open, { n: i + 1 })}
                >
                  <Photo
                    src={photo.url}
                    alt={photo.alt}
                    sizes={big ? "(min-width: 1200px) 770px, (min-width: 768px) 66vw, 100vw" : variant === "preview" ? "(min-width: 1200px) 280px, (min-width: 768px) 25vw, 50vw" : "(min-width: 1200px) 380px, (min-width: 768px) 33vw, 50vw"}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    {...(variant === "full" && big ? { preload: true, fetchPriority: "high" as const } : {})}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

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

/**
 * Full gallery layout that never leaves holes: the first photo is large (2×2 on a 3-column grid), and
 * the last photo widens to close an incomplete final row (on phones too, where the grid has 2 columns).
 */
function fullSpan(i: number, count: number): string {
  const classes: string[] = [];
  const last = i === count - 1;
  if (last && count % 2 === 1 && !(count >= 3 && i === 0)) classes.push("col-span-2");
  if (count >= 3 && i === 0) classes.push("md:col-span-2 md:row-span-2");
  else if (last && count >= 3) {
    const rest = (count - 3) % 3; // photos after the first two rows
    if (rest === 1) classes.push("md:col-span-3");
    else if (rest === 2) classes.push("md:col-span-2");
    else if (count % 2 === 1) classes.push("md:col-span-1");
  }
  return classes.join(" ");
}
