import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
const globalDb = globalThis as typeof globalThis & { portfolioPool?: Pool };
export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
export async function getDb() {
  if (!process.env.DATABASE_URL) throw new Error('PostgreSQL is not configured');
  return (globalDb.portfolioPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 10000,
  }));
}
export async function migrate() {
  await (
    await getDb()
  ).query(`
    CREATE TABLE IF NOT EXISTS content (id text PRIMARY KEY, draft jsonb NOT NULL, published jsonb NOT NULL, revision integer NOT NULL DEFAULT 1, updated_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS private_contact (id text PRIMARY KEY, phone text, cv_asset_id text);
    CREATE TABLE IF NOT EXISTS assets (id text PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('image','cv')), content_type text NOT NULL, length integer NOT NULL);
    CREATE TABLE IF NOT EXISTS upload_parts (upload_id uuid NOT NULL, part_index integer NOT NULL, data bytea NOT NULL, expires_at timestamptz NOT NULL, PRIMARY KEY(upload_id, part_index));
    CREATE TABLE IF NOT EXISTS verification_limits (id text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL);
    CREATE TABLE IF NOT EXISTS used_tokens (id text PRIMARY KEY, expires_at timestamptz NOT NULL);
    CREATE TABLE IF NOT EXISTS download_grants (id text PRIMARY KEY, expires_at timestamptz NOT NULL);
  `);
}
const directory = () => process.env.UPLOAD_DIR || '.private/uploads';
const assetPath = (id: string) => {
  if (!/^[a-f0-9]{24}$/.test(id)) throw new Error('Invalid asset ID');
  return join(directory(), id);
};
export async function storeAsset(bytes: Buffer, kind: string, contentType: string) {
  const id = randomBytes(12).toString('hex');
  const path = assetPath(id);
  await mkdir(directory(), { recursive: true });
  await writeFile(path, bytes, { flag: 'wx', mode: 0o600 });
  try {
    await (
      await getDb()
    ).query('INSERT INTO assets(id,kind,content_type,length) VALUES($1,$2,$3,$4)', [
      id,
      kind,
      contentType,
      bytes.length,
    ]);
  } catch (error) {
    await unlink(path);
    throw error;
  }
  return id;
}
export async function readAsset(id: string, kind: string) {
  const path = assetPath(id);
  const { rows } = await (
    await getDb()
  ).query('SELECT * FROM assets WHERE id=$1 AND kind=$2', [id, kind]);
  if (!rows[0]) return null;
  return { ...rows[0], bytes: await readFile(path) };
}
