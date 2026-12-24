import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/projects/kazzi-soda",
        destination: "/projects/side-projects",
        permanent: true,
      },
      {
        source: "/work/kazzi-soda",
        destination: "/projects/side-projects",
        permanent: true,
      },
      { source: "/proposal", destination: "/proposal/new", permanent: false },
    ];
  },
  // Standalone static prototypes in /public, served at a clean URL.
  async rewrites() {
    return [
      { source: "/jamba", destination: "/jamba/index.html" },
      { source: "/proposal/old", destination: "/proposal/old/index.html" },
      { source: "/proposal/new", destination: "/proposal/new/index.html" },
    ];
  },
};

export default nextConfig;
