import type { MetadataRoute } from "next";
import { absoluteUrl, siteConfig } from "@/lib/site";

/** robots.txt : fermé tant que le site n'est pas déclaré indexable ; le CMS n'est jamais indexé. */
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/styleguide"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
