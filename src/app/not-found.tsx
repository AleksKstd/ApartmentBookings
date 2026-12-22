import Link from "next/link";
import { headers } from "next/headers";
import { getDictionary, isLocale } from "@/i18n";

export default async function NotFound() {
  const raw = (await headers()).get("x-locale");
  const locale = isLocale(raw) ? raw : "bg";
  const t = getDictionary(locale);
  return (
    <main className="grid flex-1 overflow-x-clip place-items-center px-4 py-24 text-center">
      <title>{t.notFound.title}</title>
      <div>
        <p className="plate loose-plate">404</p>
        <h1 className="mt-20 text-5xl sm:text-6xl">{t.notFound.sign}</h1>
        <p className="mt-4 text-lg text-ink-muted">{t.notFound.title}</p>
        <Link href={`/${locale}`} className="btn-primary mt-8">
          {t.notFound.back}
        </Link>
      </div>
    </main>
  );
}
