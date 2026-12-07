import { getDb } from './db';
const ensure = `CREATE TABLE IF NOT EXISTS session_state (id text PRIMARY KEY, valid_after timestamptz NOT NULL)`;
export async function sessionsValidAfter() {
  const db = await getDb();
  await db.query(ensure);
  const { rows } = await db.query<{ ms: string }>(
    `SELECT (extract(epoch from valid_after) * 1000)::bigint AS ms FROM session_state WHERE id = 'owner'`,
  );
  return rows[0] ? Number(rows[0].ms) : 0;
}
export async function revokeAllSessions() {
  const db = await getDb();
  await db.query(ensure);
  await db.query(
    `INSERT INTO session_state(id, valid_after) VALUES('owner', now())
     ON CONFLICT (id) DO UPDATE SET valid_after = now()`,
  );
}
// Fails closed: an unreadable cutoff invalidates the session.
export async function isSessionRevoked(issuedAt: number | undefined) {
  try {
    return (issuedAt ?? 0) < (await sessionsValidAfter());
  } catch {
    return true;
  }
}
