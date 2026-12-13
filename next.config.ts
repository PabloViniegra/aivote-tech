import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const authDomain =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "aivote-tech.firebaseapp.com";

// Nonces are incompatible with Cache Components prerendering, so inline scripts stay allowed.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://apis.google.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://firestore.googleapis.com${isDev && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === "demo-aivote" ? " http://127.0.0.1:9099 http://127.0.0.1:8080" : ""}`,
  `frame-src https://${authDomain} https://accounts.google.com`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // same-origin would break signInWithPopup.
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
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
