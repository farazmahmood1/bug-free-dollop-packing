import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve images directly in development, so replaced photos show up on refresh.
  images: { unoptimized: process.env.NODE_ENV === "development" },
  experimental: {
    // Room for the 4 MB file on the contact form.
    serverActions: { bodySizeLimit: "5mb" },
    // One "page not found" page for the whole site, because the admin pages have their own layout.
    globalNotFound: true,
  },
  // Pages live in app/[lang]. English addresses have no language in them: /shop shows /en/shop.
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path*", destination: "/:path*", permanent: true },
  ],
  rewrites: async () => [
    { source: "/", destination: "/en" },
    { source: "/:path((?!(?:en|ur|es|zh|admin|api|_next)(?:/|$)).*)", destination: "/en/:path" },
  ],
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
