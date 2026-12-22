"use client";

import { ErrorView } from "@/components/site/error-view";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} locale="bg" homeHref="/admin" />;
}
