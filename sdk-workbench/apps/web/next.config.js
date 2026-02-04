/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@workbench/types",
    "@workbench/sdk-bridge",
    "@workbench/mock-api",
    "@workbench/ai-assistant",
    "@workbench/ui",
  ],
  experimental: {
    // Enable server actions for AI assistant features
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

module.exports = nextConfig;
