import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'SVG Editor and Live Preview',
  description: 'Edit SVG source in the browser, preview changes and download a vector graphic.',
  alternates: { canonical: '/svg-editor' },
  openGraph: {
    title: 'SVG Editor and Live Preview',
    description: 'Edit SVG source in the browser, preview changes and download a vector graphic.',
    url: '/svg-editor',
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
