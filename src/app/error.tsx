'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="error-page">
      <h1>A brief interruption.</h1>
      <p>The portfolio could not be loaded. Please try again in a moment.</p>
      <button onClick={reset} className="text-link">
        Try again →
      </button>
      <p>
        <a href="mailto:alexandrgarstea2002@gmail.com">Contact me by email</a>
      </p>
    </main>
  );
}
