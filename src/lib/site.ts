import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { getRepository, isDemoMode } from "@/lib/data";

/** Everything the public pages render, loaded once per request. Always dynamic (admin-editable). */
export const getSiteData = cache(async () => {
  await connection();
  const repo = getRepository();
  const [settings, media, seasons] = await Promise.all([repo.getSettings(), repo.listMedia(), repo.listSeasonalRates()]);
  const p = settings.pricing;
  const nightly = [p.baseNightly, p.weekendNightly ?? p.baseNightly, ...seasons.map((s) => s.nightly)];
  const lowestNightly = Math.min(...nightly);
  return {
    ...settings,
    media,
    seasons,
    carousel: media.filter((m) => m.inCarousel),
    gallery: media.filter((m) => m.inGallery),
    lowestNightly,
    /** Every night costs the same, so the price is not shown as "from". */
    flatPrice: lowestNightly === Math.max(...nightly),
    demo: isDemoMode(),
  };
});
