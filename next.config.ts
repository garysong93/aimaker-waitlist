import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pg'],
  experimental: {
    serverComponentsExternalPackages: ['pg'],
  },
};

export default nextConfig;
