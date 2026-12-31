import { PolicyEngineShell } from "@policyengine/ui-kit/layout";
import "@policyengine/ui-kit/styles.css";

import type { Metadata, Viewport } from 'next';
import './globals.css';

// The canonical address: policyengine.org serves this app through a zone
// rewrite, so links and link previews name it, not the Vercel deployment.
const SITE_URL = 'https://policyengine.org/us/salternative';
const TITLE = 'SALTernative | PolicyEngine';
const DESCRIPTION =
  'Estimates from spring 2025, before that year\'s tax law, of how changes to the state and local tax (SALT) deduction and the alternative minimum tax (AMT) would affect the federal deficit and household incomes.';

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
    <html lang="en">
      <body>
        <PolicyEngineShell country="us" headerProps={{ countries: [] }}>
        {children}
              </PolicyEngineShell>
      </body>
    </html>
  );
}
