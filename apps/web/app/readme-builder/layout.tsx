import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'GitHub README Builder',
  description: 'Create a GitHub README with installation steps, badges and project documentation.',
  alternates: { canonical: '/readme-builder' },
  openGraph: {
    title: 'GitHub README Builder',
    description:
      'Create a GitHub README with installation steps, badges and project documentation.',
    url: '/readme-builder',
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
