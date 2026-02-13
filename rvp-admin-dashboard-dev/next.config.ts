import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    serverActions: {
      allowedOrigins: ["admin.farmlokal.com", "dev-admin.farmlokal.com"],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.meadowkart.com",
      },
      {
        protocol: "https",
        hostname: "static.wixstatic.com",
      },
      {
        protocol: "https",
        hostname: "www.himalayangatherer.in",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "cdn.dotpe.in",
      },
      {
        protocol: "https",
        hostname: "cdn.justgotochef.com",
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
      },
      {
        protocol: "https",
        hostname: "d10i8ghbmk7qrh.cloudfront.net",
      },
      {
        protocol: "https",
        hostname: "utfs.io",
      },
      {
        protocol: "https",
        hostname: "api.github.com",
      },
      {
        protocol: "https",
        hostname: "*.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.ufs.sh",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
    ],
    unoptimized: true,
  },
};

export default nextConfig;
