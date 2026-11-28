import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Pool } from 'pg';
import { getDb, migrate, readAsset, storeAsset } from '../src/lib/db';
import {
  cvStored,
  getDraft,
  publishDraft,
  resetDraft,
  saveDraft,
  starter,
} from '../src/lib/content';
import { consumeDownloadGrant, issueDownloadGrant } from '../src/lib/verification';
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set a development DATABASE_URL');
const admin = new Pool({ connectionString });
const schema = 'cv_test_' + Date.now();
const directory = await mkdtemp(join(tmpdir(), 'cv-test-'));
await admin.query(`CREATE SCHEMA ${schema}`);
const uri = new URL(connectionString);
uri.searchParams.set('options', '-csearch_path=' + schema);
process.env.DATABASE_URL = uri.toString();
process.env.UPLOAD_DIR = directory;
try {
  await migrate();
  const db = await getDb();
  await db.query('INSERT INTO content(id,draft,published) VALUES($1,$2,$2)', [
    'portfolio',
    starter,
  ]);
  const draft = await getDraft();
  assert.equal(draft.revision, 1);
  assert.deepEqual(draft.published, starter);
  const edited = structuredClone(draft.data);
  edited.profile.name = "SQL ' ; -- Unicode Ș";
  assert.equal(await saveDraft(edited, 1), 2);
  await assert.rejects(saveDraft(starter, 1), /changed/);
  assert.equal((await getDraft()).data.profile.name, edited.profile.name);
  assert.equal(await publishDraft(2), 3);
  assert.equal((await getDraft()).published.profile.name, edited.profile.name);
  await assert.rejects(publishDraft(2), /changed/);
  const unpublished = structuredClone(edited);
  unpublished.profile.name = 'Unpublished draft';
  assert.equal(await saveDraft(unpublished, 3), 4);
  await assert.rejects(resetDraft(3), /changed/);
  const reset = await resetDraft(4);
  assert.equal(reset.revision, 5);
  assert.equal(reset.data.profile.name, edited.profile.name);
  assert.equal((await getDraft()).data.profile.name, edited.profile.name);
  const bytes = Buffer.from('%PDF-test');
  const id = await storeAsset(bytes, 'cv', 'application/pdf');
  assert.equal(await cvStored(), false);
  await db.query("INSERT INTO private_contact(id,phone) VALUES('contact','+373 600 00 000')");
  assert.equal(await cvStored(), false);
  await db.query("UPDATE private_contact SET cv_asset_id=$1 WHERE id='contact'", [id]);
  assert.equal(await cvStored(), true);
  assert.deepEqual((await readAsset(id, 'cv'))?.bytes, bytes);
  assert.equal(await readAsset(id, 'image'), null);
  await assert.rejects(readAsset('../escape', 'cv'));
  const grant = await issueDownloadGrant();
  const results = await Promise.all([consumeDownloadGrant(grant), consumeDownloadGrant(grant)]);
  assert.equal(results.filter(Boolean).length, 1);
  await db.query(
    "INSERT INTO download_grants(id,expires_at) VALUES($1,now()-interval '1 minute')",
    [createHash('sha256').update('expired').digest('hex')],
  );
  assert.equal(await consumeDownloadGrant('expired'), false);
  const uploadId = '00000000-0000-4000-8000-000000000001';
  await db.query("INSERT INTO upload_parts VALUES($1,0,$2,now()+interval '1 minute')", [
    uploadId,
    bytes,
  ]);
  assert.deepEqual(
    (await db.query('SELECT data FROM upload_parts WHERE upload_id=$1', [uploadId])).rows[0].data,
    bytes,
  );
  console.log(
    'PostgreSQL integration passed: revisions, publication, SQL input, private assets, chunks, concurrent one-use grants.',
  );
} finally {
  await (await getDb()).end();
  await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  await admin.end();
  await rm(directory, { recursive: true, force: true });
}
