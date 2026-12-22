import { configuredSiteUrl } from "@/lib/site-url";

/**
 * Search engines may index the site only on the real public domain: not on Vercel preview
 * deployments, not on a *.vercel.app test address and not on localhost. The decision follows
 * NEXT_PUBLIC_SITE_URL, so setting it to your own domain (and redeploying) turns indexing on.
 */
export function indexingAllowed(url: string = configuredSiteUrl(), vercelEnv: string | undefined = process.env.VERCEL_ENV): boolean {
  if (vercelEnv && vercelEnv !== "production") return false;
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  return !(host === "localhost" || host.endsWith(".vercel.app") || host.endsWith(".local") || /^[\d.]+$/.test(host) || host.startsWith("["));
}
