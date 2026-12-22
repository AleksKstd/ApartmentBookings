"use client";

import { useEffect, useRef, useState } from "react";
import { fmt, type Dictionary } from "@/i18n";
import { BOAT } from "@/lib/pictograms";
import { signText } from "@/lib/sign-text";
import { cn } from "@/lib/utils";
import { Pictogram } from "./pictogram";

/** Signs on the post before "Show all". */
const FIRST = 8;

/**
 * Places as a signpost: direction plates on both sides of one post, nearest facts large ("10 min walk").
 * All places are in the page's HTML; the ones after the first eight are shown with the button.
 */
export function Signpost({ items, label, t }: { items: { title: string; text: string }[]; label: string; t: Dictionary["home"] }) {
  const root = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);

  // Plates are visible in the server HTML; only the script hides the ones still out of sight.
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arms = [...root.current.querySelectorAll<HTMLElement>("[data-sign]")];
    const plateOf = (arm: Element) => arm.querySelector<HTMLElement>(".sign");
    const observer = new IntersectionObserver(
      (entries) => {
        // Plates that appear together swing one after the other.
        entries
          .filter((e) => e.isIntersecting)
          .forEach(({ target }, order) => {
            const plate = plateOf(target);
            if (plate) {
              plate.style.animationDelay = `${order * 90}ms`;
              plate.dataset.state = "in";
            }
            observer.unobserve(target);
          });
      },
      { threshold: 0.2 },
    );
    for (const arm of arms) {
      const plate = plateOf(arm);
      if (plate) plate.dataset.state = "waiting";
      observer.observe(arm);
    }
    return () => {
      observer.disconnect();
      for (const arm of arms) plateOf(arm)?.removeAttribute("data-state");
    };
  }, [items.length]);

  function toggle() {
    // Closing takes away what the visitor is looking at: bring the post back into view.
    if (all) root.current?.scrollIntoView({ block: "start" });
    setAll(!all);
  }

  return (
    <div ref={root} data-testid="signpost" className="scroll-mt-24">
      <ul id="signs" aria-label={label} className="post">
        {items.map((item, i) => {
          const { minutes, unit, boat, text } = signText(item.text);
          return (
            <li key={i} data-sign hidden={!all && i >= FIRST} className={cn("post-arm", i % 2 === 0 ? "post-left" : "post-right")}>
              <div className="plate sign">
                <div className="plate-face">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-2xl font-extrabold leading-none text-white sm:text-[1.7rem]">{item.title}</h3>
                    {text && <p className="mt-1.5 text-base leading-snug text-sea-100">{text}</p>}
                  </div>
                  {minutes ? (
                    <p className="post-minutes">
                      <b>{minutes}</b> {unit}
                    </p>
                  ) : (
                    boat && <Pictogram rows={BOAT} className="w-20 shrink-0 sm:w-24" />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {items.length > FIRST && (
        <p className="post-more mt-8 text-center">
          <button type="button" className="btn-outline text-lg" aria-expanded={all} aria-controls="signs" onClick={toggle}>
            {all ? t.fewerSigns : fmt(t.allSigns, { n: items.length })}
          </button>
        </p>
      )}
    </div>
  );
}
