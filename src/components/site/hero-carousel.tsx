"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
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

/**
 * The opening: headline and street sign, the long enamel plate with the price and the two actions,
 * then the photo band. The band's controls sit below the photo, so no scrim is needed over it.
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
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [hovered, setHovered] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (!playing || hovered || count < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [playing, hovered, count]);

  return (
    <section
      className="container pb-14 pt-10 sm:pb-20 sm:pt-14"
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
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
        <div>
          <h1 className="max-w-[11ch] text-[clamp(2.75rem,7.2vw,6.25rem)]">{title}</h1>
          <p className="mt-5 max-w-[38ch] text-xl text-ink-muted">{subtitle}</p>
        </div>
        {sign}
      </div>

      <div className="plate mt-10">
        <div className="plate-face flex flex-col gap-4 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:py-4 sm:pl-7 sm:pr-4">
          {price}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={primaryCta.href} className="btn min-h-14 bg-white px-6 text-xl font-extrabold text-sea-700 hover:bg-sea-50">
              {primaryCta.label} <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
            <Link href={secondaryCta.href} className="btn min-h-14 border-2 border-white/35 px-6 text-xl text-white hover:bg-sea-800">
              {secondaryCta.label}
            </Link>
          </div>
        </div>
      </div>

      <div className="relative isolate mt-10 h-[42svh] min-h-[240px] overflow-hidden rounded-xl bg-sea-900 sm:h-[52svh] sm:max-h-[560px]">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={fmt(t.slide, { n: i + 1, total: count })}
            aria-hidden={i !== index}
            className={cn("absolute inset-0 transition-opacity duration-1000 ease-out", i === index ? "opacity-100" : "opacity-0")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded images from storage */}
            <img
              src={slide.url}
              alt={slide.alt}
              className="h-full w-full object-cover"
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1">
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
                <span className={cn("block h-1.5 rounded-sm transition-all", i === index ? "w-8 bg-sea-700" : "w-4 bg-sand-400 group-hover:bg-sea-500")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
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
