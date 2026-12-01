import type { Metadata } from 'next';

import { LocalTime } from '@/components/local-time';
import { getVersion } from '@/lib/version';

export const metadata: Metadata = {
  title: 'Version',
  robots: { index: false, follow: false },
};

const version = getVersion();
const rows: [string, React.ReactNode][] = [
  ['Commit', version.commit],
  ['Built', <LocalTime key="built" value={version.builtAt ?? undefined} />],
  ['Environment', version.environment],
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
