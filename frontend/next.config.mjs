/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@sparkfest/shared'],
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      }
    ],
  },
  async redirects() {
    return [
      {
        source: '/admin/:path*',
        destination: 'http://localhost:3001/:path*',
        permanent: false,
      },
    ];
  },
};
export default nextConfig;