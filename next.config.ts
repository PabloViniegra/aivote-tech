import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      "/",
      "/login",
      "/register",
      "/profile",
      "/dashboard/:path*",
      "/p/:path*",
    ].flatMap((source) => {
      const suffix = source === "/" ? "" : source;

      return [
        {
          source,
          has: [
            {
              type: "header" as const,
              key: "accept-language",
              value: "es(?:[-_,;].*)?",
            },
          ],
          destination: `/es${suffix}`,
          permanent: false,
        },
        { source, destination: `/en${suffix}`, permanent: false },
      ];
    });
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
