import type { MetadataRoute } from 'next';
import { getPortfolio } from '@/lib/content';
import { locales } from '@/lib/schema';
import { siteUrl } from '@/lib/seo';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPortfolio();
  return locales.flatMap((locale) =>
    ['', ...data.projects.filter((p) => p.visible).map((p) => '/projects/' + p.slug)].map(
      (path) => ({
        url: siteUrl() + '/' + locale + path,
        alternates: {
          languages: Object.fromEntries(locales.map((l) => [l, siteUrl() + '/' + l + path])),
        },
      }),
    ),
  );
}
