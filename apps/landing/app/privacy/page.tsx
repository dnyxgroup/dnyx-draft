import {
  ArrowLeft,
  CheckCircle2,
  Database,
  EyeOff,
  Lock,
  ServerOff,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import type React from 'react';
import { Footer } from '../../components/Footer';
import { Navbar } from '../../components/Navbar';

export const metadata = { title: 'Privacy | Dnyx Draft', alternates: { canonical: '/privacy' } };
export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <h1 className="font-mono text-3xl sm:text-4xl font-medium tracking-tight text-foreground mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-muted-foreground">
            Last Updated:{' '}
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} &bull; Dnyx
            Tech (Dnyx Group)
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-primary/20 bg-primary/5 mb-10 flex items-start gap-4">
          <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-foreground leading-relaxed">
            <strong className="block font-bold mb-1">
              Our Core Privacy Commitment: Local-First &amp; Zero-Telemetry
            </strong>
            Editing and storage run in your browser. Sharing, external resources and optional
            integrations can transmit data.
          </div>
        </div>

        <div className="space-y-8 text-xs sm:text-sm text-foreground leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-medium text-foreground">
              1. Information We Do NOT Collect
            </h2>
            <p>
              Unlike traditional cloud-based note editors, Dnyx Draft does not operate a user
              tracking backend. Specifically:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
              <li>
                <strong>Local editing:</strong> Draft writes documents and attachments to browser
                storage.
              </li>
              <li>
                <strong>No Account Credentials:</strong> No email addresses, usernames, or passwords
                are ever requested or stored on any server.
              </li>
              <li>
                <strong>No Telemetry or Tracking Cookies:</strong> We do not use third-party
                analytics trackers, advertising beacons, or session recording tools.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-foreground">
              2. Local Browser Storage (IndexedDB)
            </h2>
            <p>
              Your documents, folders, custom templates, and editor preferences are persisted
              locally inside your web browser’s sandboxed <code>IndexedDB</code> database via
              Dexie.js. GitHub import contacts GitHub. AI actions send input to your selected
              provider. External media, remote diagrams and browser dictation may use third-party
              services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-foreground">
              3. Zero-Knowledge Document Encryption
            </h2>
            <p>
              When utilizing the Password Lock Vault feature, encryption is performed entirely in
              your browser using the native WebCrypto API (PBKDF2 with 100,000 rounds and
              AES-256-GCM). The lock covers the current document payload. Titles, older revisions,
              previously stored media and external originals may remain readable. Unlocking saves
              decrypted data locally.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-foreground">4. Snapshot Sharing</h2>
            <p>
              Snapshots and live rooms send content to temporary server memory. Anyone with a link
              can read the shared content and, if permitted, edit it. Rooms expire after six hours.
              Snapshots expire after the selected interval. Server restarts can end either earlier.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-medium text-foreground">5. Contact &amp; Governance</h2>
            <p>
              For inquiries regarding privacy, compliance, or open-source licensing, please contact:
            </p>
            <div className="p-4 rounded-xl border border-border bg-card space-y-1 text-xs">
              <div className="font-medium text-foreground">Dnyx Tech</div>
              <div className="text-muted-foreground">
                A Division of Dnyx Business Solutions Private Limited
              </div>
              <div className="text-muted-foreground">Dnyx Group Corporate Governance</div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
