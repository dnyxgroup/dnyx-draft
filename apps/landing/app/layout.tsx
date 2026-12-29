import { IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import type { Metadata } from 'next';
import type React from 'react';
import '../styles/globals.css';
import { Providers } from './providers';

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const title = 'Dnyx Draft | Open-Source Markdown Editor with Live Preview';
const description =
  'Write Markdown in your browser, preview Mermaid diagrams and LaTeX math, and export to PDF or Word. Save drafts locally and collaborate by link.';
const site = 'https://draft.dnyxgroup.com';
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  keywords: [
    'open-source Markdown editor',
    'Markdown live preview',
    'Markdown to PDF',
    'GitHub README builder',
    'Mermaid diagrams',
    'LaTeX math',
    'local-first notes',
  ],
  authors: [{ name: 'Dnyx Tech', url: 'https://github.com/dnyxgroup' }],
  icons: { icon: '/assets/logo_trans.png', apple: '/assets/logo_trans.png' },
  openGraph: {
    type: 'website',
    title,
    description,
    siteName: 'Dnyx Draft',
    images: [{ url: '/assets/logo_with_name.png', alt: 'Dnyx Draft' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/assets/logo_with_name.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-primary/20 selection:text-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
