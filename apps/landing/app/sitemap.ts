import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', 'privacy', 'security', 'terms'].map((path) => ({
    url: 'https://draft.dnyxgroup.com/' + path,
  }));
}
