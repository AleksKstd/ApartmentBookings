"use client";

import { useEffect } from "react";

const TEXT = {
  bg: { title: "Нещо се обърка", text: "Възникна неочаквана грешка. Опитайте отново след малко.", retry: "Опитай отново", home: "Към началната страница", code: "Код на грешката" },
  en: { title: "Something went wrong", text: "An unexpected error occurred. Please try again in a moment.", retry: "Try again", home: "Back to the homepage", code: "Error code" },
} as const;

/** Shared fallback UI for error boundaries. Shows only the error digest, never the message. */
export function ErrorView({ error, retry, locale, homeHref }: { error: unknown; retry: () => void; locale: "bg" | "en"; homeHref: string }) {
  const t = TEXT[locale];
  const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="grid flex-1 place-items-center px-4 py-24 text-center" role="alert">
      <div>
        <h1 className="text-3xl">{t.title}</h1>
        <p className="mt-3 text-ink-muted">{t.text}</p>
        {digest && <p className="mt-2 text-xs text-ink-muted">{t.code}: <code>{digest}</code></p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" onClick={() => retry()}>{t.retry}</button>
          {/* A full page load recovers from errors that a client-side retry cannot. */}
          <a href={homeHref} className="btn-secondary">{t.home}</a>
        </div>
      </div>
    </main>
  );
}
