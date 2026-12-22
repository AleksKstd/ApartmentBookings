"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { fmt, type Dictionary } from "@/i18n";
import { cn } from "@/lib/utils";

interface Slide {
  id: string;
  url: string;
  alt: string;
}

const INTERVAL_MS = 6000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Where a photo stands relative to the current one: 0 in the middle, -1 and 1 beside it. */
function placeOf(i: number, index: number, count: number) {
  const half = Math.floor(count / 2);
  return ((i - index + count + half) % count) - half;
}

/**
 * The opening: headline and street sign, the long enamel plate with the price and the two actions,
 * then the photos. Each photo is shown at its own 4:3 shape in the middle of the page, with the
 * previous and next ones on either side. The controls sit below, so no scrim is needed.
 */
export function HeroCarousel({
  slides,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  price,
  sign,
  t,
}: {
  slides: Slide[];
  title: string;
  subtitle: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  price: React.ReactNode;
  sign: React.ReactNode;
  t: Dictionary["carousel"];
}) {
  const [{ index, from }, setPosition] = useState({ index: 0, from: 0 });
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((next: number) => setPosition((p) => ({ index: ((next % count) + count) % count, from: p.index })), [count]);
  const running = playing && !hovered && count > 1;

  useEffect(() => {
    if (!running) return;
    // One timeout per photo, so choosing a photo by hand also gives it its full time.
    const id = window.setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [running, index, go]);

  return (
    <section
      className="overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-14"
      aria-roledescription="carousel"
      aria-label={t.label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="container grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
        <div>
          <h1 className="max-w-[11ch] text-[clamp(2.75rem,7.2vw,6.25rem)]">
            {title.split(" ").map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className="enter inline-block" style={{ "--i": i } as CSSProperties}>{word}</span>
              </Fragment>
            ))}
          </h1>
          <p className="enter mt-5 max-w-[38ch] text-xl text-ink-muted [--i:4]">{subtitle}</p>
        </div>
        {sign}
      </div>

      <div className="container enter [--i:6]">
        <div className="plate glint mt-10">
          <div className="plate-face flex flex-col gap-4 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:py-4 sm:pl-7 sm:pr-4">
            {price}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={primaryCta.href} className="btn btn-cotton min-h-14 px-6 text-xl font-extrabold text-sea-700">
                {primaryCta.label} <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link href={secondaryCta.href} className="btn min-h-14 border-2 border-white/35 px-6 text-xl text-white hover:bg-sea-800">
                {secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>

      </div>

      <div className="carousel-stage enter mt-10 [--i:9]">
        {slides.map((slide, i) => {
          const place = placeOf(i, index, count);
          // A photo that has to jump to the other end fades in there instead of crossing the page.
          const jumps = Math.abs(place - placeOf(i, from, count)) > 1;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={fmt(t.slide, { n: i + 1, total: count })}
              aria-hidden={i !== index}
              // A shortcut for the mouse; the buttons below do the same for everyone.
              onClick={place === 0 ? undefined : () => go(i)}
              className={cn("carousel-slide", jumps && "slide-appear !transition-none")}
              style={{ "--place": place, "--away": Math.min(Math.abs(place), 2) } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded images from storage */}
              <img
                src={slide.url}
                alt={slide.alt}
                draggable={false}
                className="h-full w-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="container mt-5 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 sm:grid-cols-[1fr_auto_1fr]">
          {/* The photo's description, already read out as its alt text. */}
          <p key={index} aria-hidden className="carousel-caption col-span-2 min-h-7 text-center font-display text-xl font-bold leading-7 text-sea-700 sm:order-2 sm:col-span-1">
            {slides[index].alt}
          </p>
          <div className="flex flex-wrap items-center gap-1 sm:order-1">
            {slides.map((s, i) => (
              // Each mark sits in a 24px hit area (WCAG 2.5.8).
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={fmt(t.slide, { n: i + 1, total: count })}
                aria-current={i === index}
                className="group grid h-6 place-items-center px-1"
              >
                <span className={cn("block h-1.5 overflow-hidden rounded-sm bg-sand-400 transition-all", i === index ? "w-8" : "w-4 group-hover:bg-sea-500")}>
                  {/* While the photos play, the mark fills up until the next one. */}
                  {i === index && (
                    <span
                      className={cn("block h-full origin-left bg-sea-700", running && "dot-fill")}
                      style={{ "--interval": `${INTERVAL_MS}ms` } as CSSProperties}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 sm:order-3">
            <button type="button" onClick={() => setPlayChoice(!playing)} className="carousel-btn" aria-label={playing ? t.pause : t.play}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => go(index - 1)} className="carousel-btn" aria-label={t.previous}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} className="carousel-btn" aria-label={t.next}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
