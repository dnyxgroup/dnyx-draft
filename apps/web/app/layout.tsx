import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import {
  alternateLanguages as LOCALE_ALTERNATES,
  languages,
  site as SITE_URL,
} from '@/lib/discovery';
import { version } from '../package.json';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap',
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  preload: true,
});

const APP_NAME = 'Dnyx Draft';
const APP_TITLE = 'Dnyx Draft — Online Markdown Editor & Live Preview';
const APP_DESCRIPTION =
  'Write Markdown online with live preview, Mermaid diagrams and LaTeX math. Keep drafts in your browser, import from GitHub and export to PDF, Word or ZIP.';
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#090d16' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: APP_TITLE,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  authors: [{ name: 'Dnyx Tech', url: 'https://github.com/dnyxgroup' }],
  generator: 'Next.js',
  keywords: [
    'Markdown editor',
    'Markdown viewer',
    'GitHub Flavored Markdown',
    'Mermaid diagrams',
    'LaTeX preview',
    'Markdown to PDF',
    'Markdown to Word',
    'local-first editor',
  ],
  referrer: 'origin-when-cross-origin',
  creator: 'Dnyx Tech',
  publisher: 'Dnyx Tech',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: '/',
    languages: LOCALE_ALTERNATES,
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/assets/logo_trans.png',
    apple: '/assets/logo_trans.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: [
      'zh_CN',
      'ja_JP',
      'ko_KR',
      'fr_FR',
      'de_DE',
      'es_ES',
      'pt_BR',
      'ru_RU',
      'ar_SA',
      'hi_IN',
      'bg_BG',
      'tr_TR',
      'it_IT',
    ],
    url: SITE_URL,
    siteName: APP_NAME,
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: [
      {
        url: '/assets/logo_with_name.png',
        width: 2000,
        height: 2000,
        alt: 'Dnyx Draft Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: ['/assets/logo_with_name.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your Google Search Console verification token here.
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? '',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: APP_NAME,
  url: SITE_URL,
  description: APP_DESCRIPTION,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  inLanguage: languages,
  softwareVersion: version,
  license: 'https://github.com/dnyxgroup/dnyx-draft/blob/main/LICENSE',
  sameAs: 'https://github.com/dnyxgroup/dnyx-draft',
  isAccessibleForFree: true,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Live GitHub Flavored Markdown (GFM) preview',
    'LaTeX math preview with KaTeX',
    'Interactive Mermaid diagram rendering',
    'Local-first offline storage via IndexedDB',
    'Optional document encryption with AES-256-GCM',
    'Multi-document tab manager & folder explorer',
    'Export to Markdown, HTML, PDF, DOCX, and PNG',
    'Expiring snapshots with optional editing',
    'Live collaborative editing',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* suppressHydrationWarning prevents false positives from browser extensions injecting scripts */}
      <head suppressHydrationWarning>
        {/* Critical font preloads for LCP */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Structured data */}
        <script
          suppressHydrationWarning
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-500/20 selection:text-blue-600 dark:selection:text-blue-400`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
