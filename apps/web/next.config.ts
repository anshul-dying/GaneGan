import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'c.saavncdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'c.sop.saavncdn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.jiosaavn.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'static.saavncdn.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
