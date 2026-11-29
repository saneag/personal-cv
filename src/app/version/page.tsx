import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Version',
  robots: { index: false, follow: false },
};

const rows = [
  ['Commit', process.env.APP_COMMIT || 'unknown'],
  ['Built', process.env.APP_BUILT_AT || 'unknown'],
  ['Environment', process.env.NODE_ENV],
];

export default function VersionPage() {
  return (
    <main className="mx-auto my-[15vh] w-full max-w-[420px] px-6">
      <h1 className="mb-6 text-[28px] font-semibold tracking-[-0.03em]">Version</h1>
      <dl className="flex flex-col gap-3 rounded-2xl bg-paper-alt p-6">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-[14px]">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-mono">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
