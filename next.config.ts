import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/analysis/:slug*',
        destination: '/',
        permanent: false,
      },
      {
        source: '/forensic',
        destination: '/',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
