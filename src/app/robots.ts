import type { MetadataRoute } from "next";
import { indexingAllowed } from "@/lib/indexing";
import { siteUrl } from "@/lib/site-url";

/**
 * Crawling is allowed everywhere. Pages that must stay out of search results (test deployments, booking
 * confirmations) say so with a `noindex` tag, which a crawler can only obey if it may read the page.
 * Blocking them here would also stop X, Facebook and LinkedIn from showing a preview of a shared link.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/media/"], disallow: ["/admin", "/api/"] }],
    ...(indexingAllowed() ? { sitemap: `${siteUrl()}/sitemap.xml` } : {}),
  };
}
