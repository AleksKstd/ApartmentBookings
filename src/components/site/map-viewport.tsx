"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";

const STEPS = [1, 1.6, 2.5, 4];
/** Where the visible part starts when the sheet is wider than its frame (phones): from the apartment to the beach. */
const START = 0.32;

/**
 * Zoom and movement for the city map. The frame is an ordinary scroll area, so touch, trackpad and the arrow
 * keys work by themselves; this adds the buttons, dragging with a mouse and a double click to zoom.
 * Before the first zoom nothing scrolls vertically, so the page is never caught in the map.
 */
export function MapViewport({ title, zoomIn, zoomOut, children }: { title: string; zoomIn: string; zoomOut: string; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const zoom = useRef(STEPS[0]);
  const animation = useRef(0);
  const grab = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const f = frame.current!;
    if (f.scrollWidth > f.clientWidth) f.scrollLeft = f.scrollWidth * START;
    return () => cancelAnimationFrame(animation.current);
  }, []);

  /** Moves to another zoom step, keeping one point of the frame in place: the given one, else the apartment, else the middle. */
  function zoomTo(next: number, at?: { x: number; y: number }) {
    if (next < 0 || next >= STEPS.length || next === step) return;
    setStep(next);
    const f = frame.current!;
    const home = f.querySelector<HTMLElement>(".map-home")!;
    const pin = { x: home.offsetLeft - f.scrollLeft, y: home.offsetTop - f.scrollTop };
    const pinShown = pin.x > 0 && pin.x < f.clientWidth && pin.y > 0 && pin.y < f.clientHeight;
    const { x, y } = at ?? (pinShown ? pin : { x: f.clientWidth / 2, y: f.clientHeight / 2 });
    const u = (f.scrollLeft + x) / f.scrollWidth;
    const v = (f.scrollTop + y) / f.scrollHeight;
    const from = zoom.current;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280;
    const begin = performance.now();
    cancelAnimationFrame(animation.current);
    const frameStep = (now: number) => {
      const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
      zoom.current = from + (STEPS[next] - from) * (1 - (1 - t) ** 3);
      sheet.current!.style.setProperty("--zoom", String(zoom.current));
      f.scrollLeft = u * f.scrollWidth - x;
      f.scrollTop = v * f.scrollHeight - y;
      if (t < 1) animation.current = requestAnimationFrame(frameStep);
    };
    animation.current = requestAnimationFrame(frameStep);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return; // touch scrolls by itself
    const f = e.currentTarget;
    f.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, y: e.clientY, left: f.scrollLeft, top: f.scrollTop };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!grab.current) return;
    e.currentTarget.scrollLeft = grab.current.left + grab.current.x - e.clientX;
    e.currentTarget.scrollTop = grab.current.top + grab.current.y - e.clientY;
  }

  const release = () => {
    grab.current = null;
  };

  return (
    <div className="relative">
      <div
        ref={frame}
        className="city-map"
        role="group"
        aria-label={title}
        tabIndex={0}
        data-zoomed={step > 0 || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onDoubleClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          zoomTo(step + 1, { x: e.clientX - box.left, y: e.clientY - box.top });
        }}
      >
        <div ref={sheet} className="city-map-sheet">
          {children}
        </div>
      </div>
      <div className="map-buttons absolute bottom-3 right-3 z-20 flex flex-col gap-2">
        <button type="button" className="carousel-btn disabled:text-sea-500 disabled:hover:bg-sea-700" aria-label={zoomIn} disabled={step === STEPS.length - 1} onClick={() => zoomTo(step + 1)}>
          <Plus className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" className="carousel-btn disabled:text-sea-500 disabled:hover:bg-sea-700" aria-label={zoomOut} disabled={step === 0} onClick={() => zoomTo(step - 1)}>
          <Minus className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
