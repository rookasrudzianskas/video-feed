import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@video-feed/db",
    "@video-feed/media",
    "@video-feed/queue",
    "@video-feed/search",
    "@video-feed/shared",
    "@video-feed/storage",
  ],
  experimental: {
    typedRoutes: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
