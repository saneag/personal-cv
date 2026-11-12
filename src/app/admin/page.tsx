import { authConfigured, isOwner } from '@/lib/auth';
import { databaseConfigured } from '@/lib/db';
import { getDraft, privateContact } from '@/lib/content';
import { AdminEditor } from '@/components/admin-editor';
import { AdminLogin } from '@/components/admin-login';
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (!authConfigured() || !(await isOwner()))
    return <AdminLogin configured={authConfigured()} denied={Boolean(error)} />;
  if (!databaseConfigured())
    return (
      <div className="error-page">
        <h1>Database setup needed</h1>
        <p>Set MONGODB_URI, then run pnpm seed. Editing is disabled until MongoDB is configured.</p>
      </div>
    );
  try {
    const { data, revision } = await getDraft();
    const contact = await privateContact();
    return (
      <AdminEditor
        initial={data}
        initialRevision={revision}
        initialPhone={contact?.phone || ''}
        hasCv={Boolean(contact?.cvAssetId)}
      />
    );
  } catch {
    return (
      <div className="error-page">
        <h1>Database unavailable</h1>
        <p>Check Atlas network access and database credentials, then refresh this page.</p>
      </div>
    );
  }
}
