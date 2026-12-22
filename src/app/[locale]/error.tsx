"use client";

import { useParams } from "next/navigation";
import { ErrorView } from "@/components/site/error-view";

export default function LocaleError({ error, retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ locale?: string }>();
  const locale = params.locale === "en" ? "en" : "bg";
  return <ErrorView error={error} retry={retry} locale={locale} homeHref={`/${locale}`} />;
}
