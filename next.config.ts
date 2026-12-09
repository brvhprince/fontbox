import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  outputFileTracingRoot: import.meta.dirname,
  serverExternalPackages: ["fontkit"],
  experimental: {
    serverActions: { bodySizeLimit: "30mb" }
  }
};

export default config;
