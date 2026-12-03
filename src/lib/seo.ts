import type { Metadata } from 'next';
import type { Locale, Portfolio, Project } from './schema';
import { text } from './i18n';
export const siteUrl = () =>
  (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export function pageMetadata(data: Portfolio, locale: Locale, project?: Project): Metadata {
  const path = '/' + locale + (project ? '/projects/' + project.slug : '');
  const title = project
    ? project.name + ' — ' + text(project.kind, locale)
    : data.profile.name + ' — ' + text(data.profile.role, locale);
  const description = project ? text(project.summary, locale) : text(data.profile.intro, locale);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: {
        en: '/en' + (project ? '/projects/' + project.slug : ''),
        ro: '/ro' + (project ? '/projects/' + project.slug : ''),
        ru: '/ru' + (project ? '/projects/' + project.slug : ''),
        'x-default': '/en' + (project ? '/projects/' + project.slug : ''),
      },
    },
    openGraph: {
      type: 'website',
      title,
      description,
      url: path,
      siteName: data.profile.name,
      locale: { en: 'en_US', ro: 'ro_RO', ru: 'ru_RU' }[locale],
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: data.profile.name + ' — Frontend Developer',
        },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
  };
}
export function personJsonLd(data: Portfolio) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: data.profile.name,
    url: siteUrl() + '/en',
    jobTitle: data.profile.role.en,
    sameAs: [data.contact.github, data.contact.linkedin],
    knowsAbout: ['React', 'TypeScript', 'Frontend development'],
    homeLocation: { '@type': 'Place', name: data.profile.location.en },
  };
}
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
