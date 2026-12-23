import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Put CSS inside the HTML so pages never show up unstyled on slow/filtered networks
    inlineCss: true,
  },
};

export default nextConfig;
