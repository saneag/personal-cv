import { notFound } from 'next/navigation';
import { isOwner } from '@/lib/auth';
import { getDraft, hasCv } from '@/lib/content';
import { isLocale } from '@/lib/schema';
import { PortfolioPage } from '@/components/portfolio-page';
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await isOwner())) notFound();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { data } = await getDraft();
  return <PortfolioPage data={data} locale={locale} preview hasCv={await hasCv()} />;
}
