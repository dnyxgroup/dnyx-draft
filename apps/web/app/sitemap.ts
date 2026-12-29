import type { MetadataRoute } from 'next';
import { alternateLanguages, languages, site } from '@/lib/discovery';
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-30T00:00:00Z');
  return [
    {
      url: site,
      lastModified,
      priority: 1,
      changeFrequency: 'weekly',
      alternates: { languages: alternateLanguages },
    },
    ...['readme-builder', 'svg-editor'].map((path) => ({
      url: site + '/' + path,
      lastModified,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    })),
    ...languages
      .filter((lang) => lang !== 'en')
      .map((lang) => ({
        url: site + '/' + lang,
        lastModified,
        priority: 0.7,
        changeFrequency: 'monthly' as const,
        alternates: { languages: alternateLanguages },
      })),
  ];
}
