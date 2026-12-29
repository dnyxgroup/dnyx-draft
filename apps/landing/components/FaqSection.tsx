'use client';

import {
  Database,
  DollarSign,
  FileCode2,
  FolderOpen,
  GitCompare,
  Globe,
  Lock,
  Mic,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Section, SectionHeader } from './ui/Section';

interface FaqItem {
  question: string;
  answer: string;
  icon: LucideIcon;
}

const FAQS: FaqItem[] = [
  {
    icon: Database,
    question: 'Where is my data stored? Does it touch any servers?',
    answer:
      'Draft saves notes in IndexedDB in the current browser. Sharing sends content to a server. GitHub import, AI actions, remote diagrams and embedded media can contact other services.',
  },
  {
    icon: Lock,
    question: 'How does client-side AES-256 password encryption work?',
    answer:
      'Your browser encrypts the current contents and packaged attachments with your password. Titles, earlier revisions, existing asset copies and external originals may remain readable.',
  },
  {
    icon: FileCode2,
    question: 'Can I export my notes to Microsoft Word or a ZIP archive?',
    answer:
      'Choose Export for Word or ZIP. Restore a Dnyx backup adds a new folder without overwriting your existing notes. Include locked documents explicitly.',
  },
  {
    icon: GitCompare,
    question: 'How does Document Version History and Diff comparison work?',
    answer:
      'You can create version snapshots with custom descriptions at any milestone. The built-in diff viewer provides a Git-style line-by-line comparison with green added and red deleted highlights, with instant one-click rollback.',
  },
  {
    icon: Mic,
    question: 'Is voice-to-text dictation really free with no subscription?',
    answer:
      'Yes. Voice dictation is powered entirely by the browser’s built-in Web Speech API. There are no API keys, no subscription tiers, and no cloud service fees required.',
  },
  {
    icon: FolderOpen,
    question: 'Can I open directories from my local hard drive?',
    answer:
      'In supported browsers, use Open Local Folder to link Markdown files or import copies. Save to original checks for external changes before writing.',
  },
  {
    icon: FileCode2,
    question: 'Which syntax formats and diagram types are supported?',
    answer:
      'Dnyx Draft supports standard GitHub Flavored Markdown (GFM), inline and block LaTeX math formulas via KaTeX ($...$ and $$...$$), 12+ diagram engines (Mermaid, Markmap, Vega-Lite, PlantUML, Graphviz/DOT, D2, WaveDrom, ERD, Pikchr, ABC notation, GeoJSON maps, and 3D STL models), syntax-highlighted code blocks, and WikiLinks ([[Document Title]]).',
  },
  {
    icon: Sparkles,
    question: 'How does the AI writing assistant work, and is it really private?',
    answer:
      'Dnyx Draft is bring-your-own-key (BYOK): you add your own Anthropic (Claude) or OpenAI API key, which is AES-GCM encrypted and stored locally, unlocked per session with a passphrase. When you use an AI action — summarize, fix grammar, rewrite, shorten, or generate a diagram — the request goes directly from your browser to the provider. Dnyx Draft has no backend in the loop and never sees your key, prompts, or documents.',
  },
  {
    icon: Users,
    question: 'How does Live Share collaboration work without an account?',
    answer:
      'Start a room, choose view or edit access and send the invitation link. Guests publish their changes. The host can stop sharing. Rooms expire after six hours and can end earlier if the server restarts.',
  },
  {
    icon: FileCode2,
    question: 'What is the README Builder?',
    answer:
      'A dedicated wizard at /readme-builder that generates a polished, exportable README section by section — title, description, features, tech stack, install steps, folder structure, API reference, FAQ, and more. Point it at a GitHub repo (using an encrypted personal access token vault) to pull in live metadata automatically.',
  },
  {
    icon: DollarSign,
    question: 'Is Dnyx Draft really free? What about Notion, Obsidian, and other alternatives?',
    answer:
      'Dnyx Draft is free and open source under the MIT license. Optional AI features use your own provider account and may incur provider charges.',
  },
  {
    icon: Globe,
    question: 'Does Dnyx Draft work offline and in other languages?',
    answer:
      'Local editing uses browser storage. Network features need a connection. There are 14 language entry pages, including French, Japanese and Hindi. Some controls remain in English.',
  },
];

export const FaqSection: React.FC = () => {
  return (
    <Section id="faq" tone="default" containerClassName="max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          }).replaceAll('<', '\\u003c'),
        }}
      />
      <SectionHeader
        align="center"
        title="Frequently asked questions"
        description="Everything you need to know about privacy, storage, and engine capabilities."
      />

      <Accordion type="single" collapsible defaultValue="item-0" className="space-y-3">
        {FAQS.map((faq, idx) => (
          <AccordionItem key={faq.question} value={`item-${idx}`}>
            <AccordionTrigger>
              <span className="flex items-center gap-3">
                <faq.icon className="h-4 w-4 text-primary shrink-0" />
                <span>{faq.question}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  );
};
