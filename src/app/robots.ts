import type { MetadataRoute } from "next";
import { indexingAllowed } from "@/lib/indexing";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  if (!indexingAllowed()) {
    // Test/preview deployments stay out of search results.
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/*/booking/confirmation"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
