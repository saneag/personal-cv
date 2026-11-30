import { cookies, headers } from 'next/headers';
import type { Metadata } from 'next';
import { PageScrollbar } from '@/components/page-scrollbar';
import { InputModality } from '@/components/input-modality';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Alexandr Garstea — Frontend Developer', template: '%s · Alexandr Garstea' },
  description:
    'Frontend developer building accessible applications with React and TypeScript. Based in Chișinău, Moldova.',
  icons: { icon: '/icon.svg' },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await headers()).get('x-portfolio-locale') || 'en';
  const preference = (await cookies()).get('theme')?.value;
  const theme = preference === 'light' || preference === 'dark' ? preference : undefined;
  return (
    <html lang={locale} data-scroll-behavior="smooth" data-theme={theme}>
      <body>
        {children}
        <PageScrollbar />
        <InputModality />
      </body>
    </html>
  );
}
