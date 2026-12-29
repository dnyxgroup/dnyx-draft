import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';

const BASE_URL = 'https://app.draft.dnyxgroup.com';

const EXPECTED_LOCALES = [
  'zh',
  'ja',
  'ko',
  'fr',
  'de',
  'es',
  'pt-BR',
  'ru',
  'ar',
  'hi',
  'bg',
  'tr',
  'it',
];

describe('sitemap()', () => {
  it('returns exactly 16 entries (3 static + 13 locale alternates)', () => {
    const entries = sitemap();
    // 3 static pages + 13 non-English locales (en is the canonical base)
    expect(entries).toHaveLength(16);
  });

  it('includes the canonical root URL with priority 1.0', () => {
    const entries = sitemap();
    const root = entries.find((e) => e.url === BASE_URL);
    expect(root).toBeDefined();
    expect(root?.priority).toBe(1.0);
    expect(root?.changeFrequency).toBe('weekly');
  });

  it('includes /readme-builder with priority 0.8', () => {
    const entries = sitemap();
    const builder = entries.find((e) => e.url === `${BASE_URL}/readme-builder`);
    expect(builder).toBeDefined();
    expect(builder?.priority).toBe(0.8);
    expect(builder?.changeFrequency).toBe('monthly');
  });

  it('includes a localized entry for every non-English locale', () => {
    const entries = sitemap();
    for (const lang of EXPECTED_LOCALES) {
      const found = entries.some((e) => e.url === `${BASE_URL}/${lang}`);
      expect(found, `missing locale entry for ${lang}`).toBe(true);
    }
  });

  it('does NOT include a duplicate English URL (en uses canonical)', () => {
    const entries = sitemap();
    const enLocale = entries.find((e) => e.url === `${BASE_URL}/en`);
    expect(enLocale).toBeUndefined();
  });

  it('all locale entries have priority 0.7', () => {
    const entries = sitemap();
    const localeEntries = entries.filter(
      (e) =>
        e.url !== BASE_URL && !e.url.endsWith('/readme-builder') && !e.url.endsWith('/svg-editor'),
    );
    expect(localeEntries.length).toBe(13);
    for (const entry of localeEntries) {
      expect(entry.priority).toBe(0.7);
    }
  });

  it('all locale entries use changeFrequency "monthly"', () => {
    const entries = sitemap();
    const localeEntries = entries.filter(
      (e) =>
        e.url !== BASE_URL && !e.url.endsWith('/readme-builder') && !e.url.endsWith('/svg-editor'),
    );
    for (const entry of localeEntries) {
      expect(entry.changeFrequency).toBe('monthly');
    }
  });

  it('all entries have a lastModified date', () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });

  it('all URLs are absolute and start with the base URL', () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(entry.url.startsWith(BASE_URL)).toBe(true);
    }
  });

  it('lists the SVG editor and omits private routes', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(BASE_URL + '/svg-editor');
    expect(urls.some((url) => /\/(live|s|api)\//.test(url))).toBe(false);
  });
  it('no duplicate URLs', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    const unique = new Set(urls);
    expect(unique.size).toBe(urls.length);
  });
});
