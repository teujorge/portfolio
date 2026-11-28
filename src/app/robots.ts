import type { MetadataRoute } from "next";
import { SITE_URL } from "./_meta/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // /embed holds iframe-only pages, like the bubbles frame on /lab/bubbles.
    rules: { userAgent: "*", allow: "/", disallow: "/embed/" },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
    host: SITE_URL,
  };
}
