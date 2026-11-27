import type { NextConfig } from 'next';

// Static export for Firebase Hosting: `next build` writes plain files to out/.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  experimental: { globalNotFound: true },
};

export default config;
