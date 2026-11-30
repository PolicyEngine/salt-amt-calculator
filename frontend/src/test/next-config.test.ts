import { afterEach, expect, it, vi } from 'vitest';

const publicUrl = 'https://www.policyengine.org/us/salternative';
const has = [
  { type: 'header', key: 'x-forwarded-host', value: 'salt-amt-calculator\\.vercel\\.app' },
];

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  { override: undefined, basePath: '/us/salternative' },
  { override: '', basePath: undefined },
])('loads the direct-host redirects with NEXT_PUBLIC_BASE_PATH=$override', async ({ override, basePath }) => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', override);
  vi.resetModules();
  const { default: config } = await import('../../next.config');

  expect(config.basePath).toBe(basePath);
  expect(await config.redirects?.()).toStrictEqual([
    { source: '/', basePath: false, has, destination: publicUrl, permanent: true },
    { source: '/', has, destination: publicUrl, permanent: true },
    { source: '/:path*', has, destination: `${publicUrl}/:path*`, permanent: true },
  ]);
});
