import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const config: NextConfig = {
  async redirects() {
    return [
      { source: "/shop/:id", destination: "/products/:id", permanent: true },
      { source: "/old-help/:path*", destination: "/help/:path*", permanent: false },
    ];
  },
  async rewrites() {
    return [{ source: "/s/:slug", destination: "/vendors/:slug" }];
  },
};

export default withBundleAnalyzer(config);