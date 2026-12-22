/** The address the owner set, without a trailing slash; "" when there is none. "www.example.com" is read as https. */
export function configuredSiteUrl(): string {
  const url = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "").trim().replace(/\/+$/, "");
  return url && !/^https?:\/\//i.test(url) ? `https://${url}` : url;
}

/** Public base URL used in emails, Stripe redirects, shared links and the sitemap. */
export function siteUrl(): string {
  const configured = configuredSiteUrl();
  if (configured) return configured;
  // VERCEL_URL is the address of one deployment, which asks for a Vercel login: a link preview could
  // not load its picture from there. The live site has a public address of its own.
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT || 3000}`;
}
