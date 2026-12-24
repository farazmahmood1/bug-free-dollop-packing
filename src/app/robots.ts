import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

/** Tells search engines which pages to leave out. Those pages are also protected or marked noindex. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/cart", "/checkout", "/invoice/", "/portal"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
