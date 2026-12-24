import type { MetadataRoute } from "next";
import { articles } from "@/content/articles";
import { products } from "@/content/products";
import { rewards, waitlist } from "@/content/resources";
import { solutions } from "@/content/solutions";
import { type Lang, languages, localLink } from "@/lib/lang";
import { siteUrl } from "@/lib/site-url";

/** The list of pages for search engines, at /sitemap.xml. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shop", "/company", "/contact", "/b2b-portal", "/blog", "/faq", "/track-order", "/privacy-policy", "/terms-conditions"];
  if (waitlist.open) pages.push("/waitlist");
  if (rewards.open) pages.push("/rewards");
  pages.push(...products.map((p) => `/shop/${p.slug}`), ...solutions.map((s) => `/solutions/${s.slug}`), ...articles.map((a) => `/blog/${a.slug}`));
  // Every page names its other languages, so search engines show people the right one.
  const at = (lang: Lang, path: string) => `${siteUrl()}${localLink(lang, path || "/").replace(/\/$/, "")}`;
  return pages.flatMap((path) => {
    const english = /^\/(blog|privacy-policy|terms-conditions)/.test(path);
    if (english) return [{ url: at("en", path) }];
    const alternates = { languages: Object.fromEntries(languages.map((l) => [l.code, at(l.code, path)])) };
    return languages.map((l) => ({ url: at(l.code, path), alternates }));
  });
}
