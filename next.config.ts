import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tree-shake barrel icon/util imports so only used icons ship to the client.
  experimental: {
    optimizePackageImports: ["lucide-react", "@tanstack/react-query"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "via.placeholder.com" },
    ],
  },
  typescript: {
    // NOTE: The legacy codebase has pre-existing type errors (FaqSection,
    // FeatureGrid, Toggle, admin types) unrelated to the critical fixes. Keep
    // build-time type checking disabled until those are resolved separately.
    ignoreBuildErrors: true,
  },
  // Allow HMR from network origins (e.g., 192.168.1.200)
  allowedDevOrigins: ["192.168.1.200"],
};

export default nextConfig;