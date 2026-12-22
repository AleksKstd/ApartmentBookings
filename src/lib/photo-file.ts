import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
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
