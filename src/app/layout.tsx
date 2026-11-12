import { headers } from 'next/headers';
import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Alexandr Garstea — Frontend Developer', template: '%s · Alexandr Garstea' },
  description:
    'Frontend developer building accessible React and TypeScript applications. Based in Chișinău, Moldova.',
  icons: { icon: '/icon.svg' },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await headers()).get('x-portfolio-locale') || 'en';
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
