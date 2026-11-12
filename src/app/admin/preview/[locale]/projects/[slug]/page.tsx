import { notFound } from 'next/navigation';
import { isOwner } from '@/lib/auth';
import { getDraft } from '@/lib/content';
import { isLocale } from '@/lib/schema';
import { CaseStudy } from '@/components/case-study';
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  if (!(await isOwner())) notFound();
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const { data } = await getDraft();
  const project = data.projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return <CaseStudy data={data} project={project} locale={locale} preview />;
}
