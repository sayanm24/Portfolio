import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Next 16 requires an explicit allowlist. 90 is used for the hero portrait.
    qualities: [75, 90],
  },
  turbopack: {
    // Pin the workspace root (a stray package-lock.json higher up confuses root detection).
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
