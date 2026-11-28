"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Skips pages under /embed: the bubbles frame reloads on every settings change and is not a real visit. */
const isEmbed = (url: string) => new URL(url, "http://x").pathname.startsWith("/embed/");

export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={(e) => (isEmbed(e.url) ? null : e)} />
      <SpeedInsights beforeSend={(e) => (isEmbed(e.url) ? null : e)} />
    </>
  );
}
