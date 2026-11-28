import type { MetadataRoute } from "next";
import { experiments } from "./lab/experiments";
import { SITE_URL } from "./_meta/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/resume", priority: 0.8 },
    { path: "/lab", priority: 0.6 },
    ...experiments.map((e) => ({ path: `/lab/${e.slug}`, priority: 0.5 })),
  ];
  const lastModified = new Date();
  return routes.map(({ path, priority }) => ({
    url: new URL(path, SITE_URL).toString(),
    lastModified,
    changeFrequency: "monthly",
    priority,
  }));
}
