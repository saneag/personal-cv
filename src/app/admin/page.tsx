import { authConfigured, isOwner } from '@/lib/auth';
import { databaseConfigured } from '@/lib/db';
import { getDraft, privateContact } from '@/lib/content';
import { AdminEditor } from '@/components/admin-editor';
import { AdminLogin } from '@/components/admin-login';
import { errorPage } from '@/lib/styles';
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; section?: string }>;
}) {
  const { error, section } = await searchParams;
  if (!authConfigured() || !(await isOwner()))
    return <AdminLogin configured={authConfigured()} denied={Boolean(error)} />;
  if (!databaseConfigured())
    return (
      <div className={errorPage}>
        <h1>Database setup needed</h1>
        <p>
          Set DATABASE_URL, then run pnpm seed. Editing is disabled until PostgreSQL is configured.
        </p>
      </div>
    );
  let loaded;
  try {
    const [draft, contact] = [await getDraft(), await privateContact()];
    loaded = { ...draft, contact };
  } catch {
    return (
      <div className={errorPage}>
        <h1>Database unavailable</h1>
        <p>Check PostgreSQL connectivity and database credentials, then refresh this page.</p>
      </div>
    );
  }
  const { data, published, revision, contact } = loaded;
  return (
    <AdminEditor
      initial={data}
      initialPublished={published}
      initialRevision={revision}
      initialPhone={contact?.phone || ''}
      initialSection={section || 'profile'}
      hasCv={Boolean(contact?.cvAssetId)}
    />
  );
}
