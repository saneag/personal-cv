import Link from 'next/link';
import { errorPage, textLink } from '@/lib/styles';
export default function NotFound() {
  return (
    <main className={errorPage}>
      <h1>Page not found</h1>
      <p>This page may have moved or is not published.</p>
      <Link className={textLink} href="/en">
        Back to portfolio →
      </Link>
    </main>
  );
}
