import { notFound } from 'next/navigation';
import { getPortfolio } from '@/lib/content';
import { isLocale, isProjectShown } from '@/lib/schema';
import { CaseStudy } from '@/components/case-study';
import { pageMetadata, jsonLd, siteUrl } from '@/lib/seo';
import { text } from '@/lib/i18n';
type Props = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const data = await getPortfolio();
  const project = data.projects.find((p) => p.slug === slug && isProjectShown(p));
  return project ? pageMetadata(data, locale, project) : {};
}
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const data = await getPortfolio();
  const project = data.projects.find((p) => p.slug === slug && isProjectShown(p));
  if (!project) notFound();
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name,
    description: text(project.summary, locale),
    url: siteUrl() + '/' + locale + '/projects/' + slug,
    author: { '@type': 'Person', name: data.profile.name },
    codeRepository: project.repositories,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <CaseStudy data={data} project={project} locale={locale} />
    </>
  );
}
