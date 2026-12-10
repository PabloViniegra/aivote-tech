import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async redirects() {
    return [
      "/",
      "/login",
      "/register",
      "/profile",
      "/dashboard/:path*",
      "/p/:path*",
    ].map((source) => ({
      source,
      destination: source === "/" ? "/en" : `/en${source}`,
      permanent: false,
    }));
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
