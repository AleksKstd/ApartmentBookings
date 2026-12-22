"use client";

import "./globals.css";
import { ErrorView } from "@/components/site/error-view";

// Replaces the root layout when it fails, so it renders its own document.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="bg">
      <body className="flex min-h-screen flex-col">
        <title>Грешка</title>
        <ErrorView error={error} retry={retry} locale="bg" homeHref="/" />
      </body>
    </html>
  );
}
