import { notFound } from 'next/navigation';
import { alternateLanguages, site } from '@/lib/discovery';
import { t, translations } from '@/lib/i18n';
import type { AppLanguage } from '@/lib/store/useSettingsStore';
import { LocalizedWorkspace } from './workspace';
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(translations).map((locale) => ({ locale }));
}
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!Object.hasOwn(translations, locale)) notFound();
  const canonical = locale === 'en' ? site : site + '/' + locale;
  return {
    alternates: { canonical, languages: alternateLanguages },
    openGraph: {
      url: canonical,
      title: 'Dnyx Draft · ' + t('editor.placeholder', locale as AppLanguage),
      type: 'website',
    },
  };
}
export default async function LocalizedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!Object.hasOwn(translations, locale)) notFound();
  const language = locale as AppLanguage;
  return (
    <LocalizedWorkspace language={language}>
      <main className="p-8" lang={locale} dir="auto">
        <h1>Dnyx Draft</h1>
        <p>{t('editor.placeholder', language)}</p>
      </main>
    </LocalizedWorkspace>
  );
}
