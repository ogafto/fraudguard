import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  serverExternalPackages: ["@electric-sql/pglite"],
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/api/plugin/*": ["./plugin-code/**/*"],
    "/api/download": ["./plugin-code/**/*"],
    "/admin/wydania": ["./plugin-code/**/*"],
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
