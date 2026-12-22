/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Resized and converted by Cloudflare Images (imagesOptimizer in vite.config.ts).
    formats: ["image/avif", "image/webp"],
    // unavatar.io: podcast guests' X profile photos, cached through the optimiser
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "unavatar.io" },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/Incentiv',
        destination: 'https://incentiv-dashboard.vercel.app/Incentiv',
      },
      {
        source: '/Incentiv/:path*',
        destination: 'https://incentiv-dashboard.vercel.app/Incentiv/:path*',
      },
      // SparkLend Terminal — proxy /sparklend/* through to the dedicated
      // spark-dashboard-next project (basePath is set to "/sparklend" there
      // so internal links / assets emit the same prefix and survive this
      // rewrite). This replaces the old iframe wrapper: cross-origin
      // iframes to *.vercel.app get silently blocked in some browser
      // configurations (Chrome tracking-protection / third-party-cookie
      // partitioning), so we serve it from the same origin instead.
      {
        source: '/sparklend',
        destination: 'https://spark-dashboard-next.datumlabs.workers.dev/sparklend',
      },
      {
        source: '/sparklend/:path*',
        destination: 'https://spark-dashboard-next.datumlabs.workers.dev/sparklend/:path*',
      },
    ];
  },
  async redirects() {
    return [
      // Apex (no-www) → www, the canonical host. Matches host exactly so it
      // never loops on www.datumlab.xyz.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'datumlab.xyz' }],
        destination: 'https://www.datumlab.xyz/:path*',
        permanent: true,
      },
      // The research index moved to /research; article and report URLs
      // under /resources/* are unchanged.
      { source: '/resources', destination: '/research', permanent: false },
    ];
  },
}

export default nextConfig
