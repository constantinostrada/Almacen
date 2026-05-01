import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Strict mode highlights potential issues during development
  reactStrictMode: true,

  // Enforce TypeScript path aliases at the framework level
  // (already declared in tsconfig.json; Next.js picks them up automatically)

  // Disallow builds with type errors
  typescript: {
    ignoreBuildErrors: false,
  },

  // Disallow builds with lint errors
  eslint: {
    ignoreDuringBuilds: false,
    dirs: ['src'],
  },
};

export default nextConfig;
