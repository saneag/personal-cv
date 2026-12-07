import { Pool } from 'pg';
import { randomBytes } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as NodeWebStream } from 'node:stream/web';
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
    CREATE TABLE IF NOT EXISTS assets (id text PRIMARY KEY, kind text NOT NULL CHECK (kind IN ('image','cv','video')), content_type text NOT NULL, length bigint NOT NULL);
    ALTER TABLE assets DROP CONSTRAINT IF EXISTS assets_kind_check;
    ALTER TABLE assets ADD CONSTRAINT assets_kind_check CHECK (kind IN ('image','cv','video'));
    ALTER TABLE assets ALTER COLUMN length TYPE bigint;
    CREATE TABLE IF NOT EXISTS upload_parts (upload_id uuid NOT NULL, part_index integer NOT NULL, data bytea NOT NULL, expires_at timestamptz NOT NULL, PRIMARY KEY(upload_id, part_index));
    CREATE TABLE IF NOT EXISTS verification_limits (id text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL);
    CREATE TABLE IF NOT EXISTS used_tokens (id text PRIMARY KEY, expires_at timestamptz NOT NULL);
    CREATE TABLE IF NOT EXISTS session_state (id text PRIMARY KEY, valid_after timestamptz NOT NULL);
    CREATE TABLE IF NOT EXISTS download_grants (id text PRIMARY KEY, expires_at timestamptz NOT NULL);
  `);
}
// Uploads live outside the project, so file tracing must not follow these paths.
const directory = () => process.env.UPLOAD_DIR || '.private/uploads';
const assetPath = (id: string) => {
  if (!/^[a-f0-9]{24}$/.test(id)) throw new Error('Invalid asset ID');
  return join(/*turbopackIgnore: true*/ directory(), id);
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
export async function deleteAsset(id: string) {
  const path = assetPath(id);
  await (await getDb()).query('DELETE FROM assets WHERE id=$1', [id]);
  await unlink(path).catch(() => {});
}
export async function readAsset(id: string, kind: string) {
  const path = assetPath(id);
  const { rows } = await (
    await getDb()
  ).query('SELECT * FROM assets WHERE id=$1 AND kind=$2', [id, kind]);
  if (!rows[0]) return null;
  return { ...rows[0], bytes: await readFile(/*turbopackIgnore: true*/ path) };
}
// Streams large uploads straight to disk so they never sit in memory or Postgres.
export async function storeAssetStream(
  body: ReadableStream<Uint8Array>,
  kind: string,
  maxBytes: number,
  detect: (head: Buffer) => string | null,
) {
  const id = randomBytes(12).toString('hex');
  const path = assetPath(id);
  await mkdir(directory(), { recursive: true });
  let size = 0;
  let head = Buffer.alloc(0);
  let type: string | null = null;
  const guard = new Transform({
    transform(chunk: Buffer, _encoding, callback) {
      size += chunk.length;
      if (size > maxBytes) return callback(new Error('File is too large.'));
      if (!type) {
        head = Buffer.concat([head, chunk]).subarray(0, 32);
        if (head.length >= 12) {
          type = detect(head);
          if (!type) return callback(new Error('Unsupported file type.'));
        }
      }
      callback(null, chunk);
    },
    flush(callback) {
      callback(type ? null : new Error('Unsupported file type.'));
    },
  });
  try {
    await pipeline(
      Readable.fromWeb(body as unknown as NodeWebStream),
      guard,
      createWriteStream(path, { flags: 'wx', mode: 0o600 }),
    );
    await (
      await getDb()
    ).query('INSERT INTO assets(id,kind,content_type,length) VALUES($1,$2,$3,$4)', [
      id,
      kind,
      type,
      size,
    ]);
  } catch (error) {
    await unlink(path).catch(() => {});
    throw error;
  }
  return { id, type: type as unknown as string, size };
}
export async function assetInfo(id: string, kind: string) {
  assetPath(id);
  const { rows } = await (
    await getDb()
  ).query('SELECT content_type, length FROM assets WHERE id=$1 AND kind=$2', [id, kind]);
  return rows[0] ? { type: rows[0].content_type as string, length: Number(rows[0].length) } : null;
}
// Large sequential reads keep an HDD from seeking on every small chunk.
export function openAsset(id: string, range?: { start: number; end: number }) {
  return createReadStream(/*turbopackIgnore: true*/ assetPath(id), {
    ...range,
    highWaterMark: 1024 * 1024,
  });
}
