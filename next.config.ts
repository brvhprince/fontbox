import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // self-contained server bundle for the Docker image
  output: "standalone",
  devIndicators: false,
  outputFileTracingRoot: import.meta.dirname,
  serverExternalPackages: ["fontkit"],
  experimental: {
    serverActions: { bodySizeLimit: "30mb" }
  }
};

export default config;
