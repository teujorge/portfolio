import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
  // Old URLs from the previous site, so existing links and search results keep working.
  async redirects() {
    return [
      { source: "/easter-eggs", destination: "/lab", permanent: true },
      { source: "/easter-eggs/boids", destination: "/lab/boids", permanent: true },
      { source: "/easter-eggs/bubbles-bg", destination: "/lab/bubbles", permanent: true },
      { source: "/easter-eggs/monty-hall", destination: "/lab/monty-hall", permanent: true },
      { source: "/easter-eggs/sierpinski-triangle", destination: "/lab/sierpinski", permanent: true },
      { source: "/easter-eggs/snake-game", destination: "/lab/snake", permanent: true },
      { source: "/v2", destination: "/", permanent: true },
      { source: "/email-success", destination: "/", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
