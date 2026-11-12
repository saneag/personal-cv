import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="error-page">
      <h1>Page not found</h1>
      <p>This page may have moved or is not published.</p>
      <Link className="text-link" href="/en">
        Back to portfolio →
      </Link>
    </main>
  );
}
