import type { NextConfig } from 'next';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH !== undefined
  ? process.env.NEXT_PUBLIC_BASE_PATH
  : '/us/salternative';

const PUBLIC_URL = 'https://www.policyengine.org/us/salternative';
// Vercel sets x-forwarded-host to the visitor's host, including for proxied requests.
const directVisit = [
  { type: 'header' as const, key: 'x-forwarded-host', value: 'salt-amt-calculator\\.vercel\\.app' },
];

const nextConfig: NextConfig = {
  ...(basePath ? { basePath } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  async redirects() {
    return [
      // Match the host root outside the base path.
      { source: '/', basePath: false, has: directVisit, destination: PUBLIC_URL, permanent: true },
      // Match the bare base path without adding a trailing slash to the destination.
      { source: '/', has: directVisit, destination: PUBLIC_URL, permanent: true },
      { source: '/:path*', has: directVisit, destination: `${PUBLIC_URL}/:path*`, permanent: true },
    ];
  },
  // Mantine ships CJS interop; transpiling avoids ESM/CJS mismatch errors.
  transpilePackages: ['@mantine/core', '@mantine/hooks'],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
