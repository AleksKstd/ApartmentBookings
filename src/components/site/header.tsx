"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Header({ locale, t, siteName }: { locale: Locale; t: Dictionary["nav"]; siteName: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const otherLocale: Locale = locale === "bg" ? "en" : "bg";
  const switchHref = `/${otherLocale}${pathname.replace(/^\/(bg|en)(?=\/|$)/, "")}`;
  const links = [
    { href: `/${locale}`, label: t.home },
    { href: `/${locale}/apartment`, label: t.apartment },
    { href: `/${locale}/gallery`, label: t.gallery },
    { href: `/${locale}/contact`, label: t.contact },
  ];
  const isActive = (href: string) => (href === `/${locale}` ? pathname === href : pathname.startsWith(href));

  const rememberLocale = () => {
    document.cookie = `NEXT_LOCALE=${otherLocale}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <header className="cotton hem sticky top-0 z-40 bg-sand-50 shadow-[0_6px_16px_-12px_rgba(17,31,71,.45)]">
      <div className="container flex min-h-16 items-center justify-between gap-3 pb-3 pt-2 lg:gap-4">
        {/* The name on its own small enamel plate. */}
        <Link href={`/${locale}`} className="plate min-w-0 shrink">
          <span className="plate-face block px-4 py-2 font-display text-xl font-extrabold leading-tight lg:text-2xl">{siteName}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-2 py-2 text-sm font-semibold text-ink-muted underline-offset-[6px] hover:text-sea-700 lg:px-3 lg:text-[0.9375rem]",
                isActive(l.href) && "text-sea-700 underline decoration-2",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* Plain <a>: a full load re-renders the root layout so <html lang> and metadata follow the language. */}
          <a
            href={switchHref}
            onClick={rememberLocale}
            hrefLang={otherLocale}
            lang={otherLocale}
            className="group flex rounded-lg p-1 font-display text-base font-bold leading-none ring-2 ring-inset ring-sea-700"
            aria-label={`${t.language}: ${t.switchTo}`}
          >
            {/* БГ | EN: both languages visible, the current one filled; the whole control switches to the other. */}
            {(["bg", "en"] as const).map((l) => (
              <span
                key={l}
                aria-hidden
                className={cn(
                  "grid h-8 min-w-[2.25rem] place-items-center rounded-md px-1.5 transition-colors sm:min-w-[2.75rem] sm:px-2",
                  l === locale ? "bg-sea-700 text-white" : "text-sea-700 group-hover:bg-sea-50",
                )}
              >
                {l === "bg" ? "БГ" : "EN"}
              </span>
            ))}
          </a>
          <Link href={`/${locale}/booking`} className="btn-primary hidden sm:inline-flex">
            {t.bookNow}
          </Link>
          <button
            type="button"
            className="btn-ghost px-2.5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.closeMenu : t.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="cotton animate-fade-in border-t border-sea-900/5 bg-sand-50 md:hidden">
          <ul className="container flex flex-col py-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="block rounded-xl px-3 py-3 text-base font-semibold text-sea-900 hover:bg-sea-50"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 px-3 pb-2">
              <Link href={`/${locale}/booking`} onClick={() => setOpen(false)} className="btn-primary w-full">
                {t.bookNow}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
