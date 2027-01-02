import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Default is 1mb, too small for vendor product CSVs (importCSV in
      // src/app/vendor/import/actions.ts receives the file as a Server
      // Action FormData payload).
      bodySizeLimit: '10mb',
    },
  },
  async redirects() {
    // Old city-guide URLs still crawled by Google (GSC 404 report, Jan 2027);
    // the city guides now live under /ratgeber/vintage-shops.
    return [
      { source: '/ratgeber/city-guide', destination: '/ratgeber/vintage-shops', permanent: true },
      { source: '/ratgeber/shopping/city-guide', destination: '/ratgeber/vintage-shops', permanent: true },
    ]
  },
};

export default nextConfig;
