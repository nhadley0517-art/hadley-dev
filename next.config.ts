import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the dev-mode route indicator. Compile and runtime errors still show.
  devIndicators: false,
};

export default nextConfig;
