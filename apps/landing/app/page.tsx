import { AiSection } from '../components/AiSection';
import { ArchitectureSection } from '../components/ArchitectureSection';
import { ComparisonMatrix } from '../components/ComparisonMatrix';
import { FaqSection } from '../components/FaqSection';
import { FeatureGrid } from '../components/FeatureGrid';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { InteractiveDemo } from '../components/InteractiveDemo';
import { Navbar } from '../components/Navbar';
import { ToolsSpotlight } from '../components/ToolsSpotlight';
import { UseCasesSection } from '../components/UseCasesSection';

export const metadata = { alternates: { canonical: '/' } };
const product = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Dnyx Draft',
  url: 'https://app.draft.dnyxgroup.com',
  description:
    'Write Markdown in your browser, preview Mermaid diagrams and LaTeX math, and export to PDF or Word. Save drafts locally and collaborate by link.',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  license: 'https://github.com/dnyxgroup/dnyx-draft/blob/main/LICENSE',
  sameAs: 'https://github.com/dnyxgroup/dnyx-draft',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};
export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }}
      />
      <Navbar />
      <Hero />
      <UseCasesSection />
      <AiSection />
      <InteractiveDemo />
      <FeatureGrid />
      <ToolsSpotlight />
      <ArchitectureSection />
      <ComparisonMatrix />
      <FaqSection />
      <Footer />
    </main>
  );
}
