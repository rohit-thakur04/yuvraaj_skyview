const api = process.env.API_URL?.replace(/\/$/, ''), host = api && new URL(api);

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/webp'],
    qualities: [75, 85],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920],
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      ...(host ? [{ protocol: host.protocol.slice(0, -1), hostname: host.hostname, port: host.port, pathname: '/media/**' }] : []),
    ],
    dangerouslyAllowLocalIP: host?.hostname === 'localhost', // photos kept on this computer during local work
  },
  staticPageGenerationTimeout: 240, // the backend may have to wake up first
  // The browser only ever talks to this site, which passes these on to the backend. That keeps the admin's cookie on one domain.
  async rewrites() { return api ? [{ source: '/api/:path*', destination: `${api}/api/:path*` }, { source: '/media/:path*', destination: `${api}/media/:path*` }] : []; },
};

export default nextConfig;
