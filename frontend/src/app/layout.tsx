import { PolicyEngineShell } from "@policyengine/ui-kit/layout";
import "@policyengine/ui-kit/styles.css";

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-inter',
});

// The canonical address: policyengine.org serves this app through a zone
// rewrite, so links and link previews name it, not the Vercel deployment.
const SITE_URL = 'https://policyengine.org/us/salternative';
const TITLE = 'SALT AMT Calculator | PolicyEngine';
const DESCRIPTION =
  'Interactive calculator for the State and Local Tax (SALT) deduction interaction with the Alternative Minimum Tax (AMT).';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  // Pages reached from here must not get the household in the address.
  referrer: 'strict-origin',
  authors: [{ name: 'PolicyEngine' }],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'PolicyEngine',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    site: '@ThePolicyEngine',
  },
};

export const viewport: Viewport = {
  themeColor: '#2C6496',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <PolicyEngineShell country="us" headerProps={{ countries: [] }}>
        {children}
              </PolicyEngineShell>
      </body>
    </html>
  );
}
