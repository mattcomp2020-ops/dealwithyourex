import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Cache Components (partial prerendering) are off: the Cloudflare adapter doesn't fully
  // support them yet and serves the static shell without the dynamic parts (e.g. the
  // signed-in header). Revisit once https://github.com/opennextjs/opennextjs-cloudflare/pull/1318 ships.
  // Serve the site (and its log-in cookies) from one address: www → bare domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dealwithyourex.com" }],
        destination: "https://dealwithyourex.com/:path*",
        permanent: true,
      },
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

// Gives `next dev` access to Cloudflare bindings (the local D1 database) via getCloudflareContext().
initOpenNextCloudflareForDev();
