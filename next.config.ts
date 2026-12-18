import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The two assignment hubs are plain HTML pages in public/. Serve them at /hub and /submission.
  async rewrites() {
    return [
      { source: "/hub", destination: "/hub/index.html" },
      { source: "/submission", destination: "/submission/index.html" },
    ];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
