import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { siteUrl } from "@/lib/site-url";

/** The bytes of a published photo: starter photos from the project, uploads from where they are stored. */
export async function readPhoto(url: string): Promise<Buffer | null> {
  try {
    if (/^\/photos\/[\w-]+\.(jpg|png|webp)$/.test(url)) return await readFile(path.join(process.cwd(), "public", "photos", path.basename(url)));
    const res = await fetch(new URL(url, siteUrl()), { signal: AbortSignal.timeout(4000) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  } catch (error) {
    console.error("[photo]", url, error);
    return null;
  }
}

const ratios = new Map<string, Promise<number>>();

/** Width divided by height, as the photo is seen. Photos never change under the same address, so each is measured once. */
export function photoRatio(url: string): Promise<number> {
  let ratio = ratios.get(url);
  if (!ratio) {
    ratio = readPhoto(url).then(async (file) => {
      if (!file) return 4 / 3;
      const { width, height, orientation = 1 } = await sharp(file).metadata();
      if (!width || !height) return 4 / 3;
      return orientation >= 5 ? height / width : width / height;
    });
    ratio = ratio.catch(() => 4 / 3);
    ratios.set(url, ratio);
  }
  return ratio;
}
