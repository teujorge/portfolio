import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { DEFAULT_DESCRIPTION } from "./_meta/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: "mj",
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#090a0f",
    theme_color: "#090a0f",
    icons: [{ src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
