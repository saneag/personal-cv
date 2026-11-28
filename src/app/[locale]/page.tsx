import { notFound } from 'next/navigation';
import { getPortfolio, hasCv } from '@/lib/content';
import { isLocale } from '@/lib/schema';
import { PortfolioPage } from '@/components/portfolio-page';
import { pageMetadata, personJsonLd, jsonLd } from '@/lib/seo';
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(await getPortfolio(), locale);
}
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const data = await getPortfolio();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd(data)) }}
      />
      <PortfolioPage data={data} locale={locale} hasCv={await hasCv()} />
    </>
  );
}
