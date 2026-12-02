import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Pool } from 'pg';
import { encode } from 'next-auth/jwt';
import sharp from 'sharp';
import { getDb, migrate } from '../src/lib/db';
import { starter } from '../src/lib/content';
const admin = new Pool({ connectionString: process.env.DATABASE_URL });
const schema = 'cv_http_' + Date.now();
const dir = await mkdtemp(join(tmpdir(), 'cv-http-'));
await admin.query(`CREATE SCHEMA ${schema}`);
const uri = new URL(process.env.DATABASE_URL!);
uri.searchParams.set('options', '-csearch_path=' + schema);
const origin = 'http://127.0.0.1:5010';
Object.assign(process.env, {
  DATABASE_URL: uri.toString(),
  UPLOAD_DIR: dir,
  NEXTAUTH_URL: origin,
  NEXT_PUBLIC_SITE_URL: origin,
  NEXTAUTH_SECRET: randomBytes(32).toString('hex'),
  GITHUB_CLIENT_ID: 'test',
  GITHUB_CLIENT_SECRET: 'test',
  ADMIN_GITHUB_ID: '69859268',
});
let child: ReturnType<typeof spawn> | undefined;
// The server shares .next/cache with local servers, so drop cached content before and after.
const fetchCache = join('.next', 'cache', 'fetch-cache');
await rm(fetchCache, { recursive: true, force: true });
try {
  await migrate();
  await (
    await getDb()
  ).query('INSERT INTO content(id,draft,published) VALUES($1,$2,$2)', ['portfolio', starter]);
  child = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '--port', '5010', '--hostname', '127.0.0.1'],
    { env: process.env, stdio: 'ignore' },
  );
  for (let i = 0; i < 90; i++) {
    try {
      if ((await fetch(origin + '/en')).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  const token = await encode({
    secret: process.env.NEXTAUTH_SECRET!,
    token: { sub: '69859268', ownerId: '69859268' },
    maxAge: 300,
  });
  const headers = {
    origin: origin,
    cookie: 'next-auth.session-token=' + token,
    'content-type': 'application/json',
  };
  const post = (path: string, data: unknown) =>
    fetch(origin + path, { method: 'POST', headers, body: JSON.stringify(data) });
  assert.equal((await fetch(origin + '/api/admin/content')).status, 401);
  const before = await (await fetch(origin + '/api/admin/content', { headers })).json();
  assert.equal(before.revision, 1);
  const edited = structuredClone(before.data);
  edited.profile.headline.en = 'Isolated draft marker';
  assert.equal(
    (await post('/api/admin/content', { action: 'save', data: edited, revision: 1 })).status,
    200,
  );
  assert.equal(
    (await post('/api/admin/content', { action: 'save', data: edited, revision: 1 })).status,
    400,
  );
  assert.ok(!(await (await fetch(origin + '/en')).text()).includes('Isolated draft marker'));
  assert.ok(
    (await (await fetch(origin + '/admin/preview/en', { headers })).text()).includes(
      'Isolated draft marker',
    ),
  );
  assert.equal((await post('/api/admin/content', { action: 'publish', revision: 2 })).status, 200);
  assert.ok((await (await fetch(origin + '/en')).text()).includes('Isolated draft marker'));
  const uploadId = randomUUID();
  const image = await sharp({ create: { width: 4, height: 4, channels: 3, background: '#ffffff' } })
    .png()
    .toBuffer();
  assert.equal(
    (await post('/api/admin/upload-parts', { uploadId, index: 0, data: image.toString('base64') }))
      .status,
    200,
  );
  const finalized = await post('/api/admin/assets', { uploadId, kind: 'image', parts: 1 });
  assert.equal(finalized.status, 200);
  const { id } = await finalized.json();
  assert.equal((await fetch(origin + '/api/assets/' + id)).status, 404);
  const privateImage = await fetch(origin + '/api/assets/' + id + '?preview=1', { headers });
  assert.equal(privateImage.status, 200);
  assert.equal(privateImage.headers.get('content-type'), 'image/webp');
  assert.equal((await post('/api/admin/contact', { phone: '+373 12345678' })).status, 200);
  assert.equal(
    (await (await fetch(origin + '/api/admin/contact', { headers })).json()).phone,
    '+373 12345678',
  );
  console.log(
    'Isolated PostgreSQL HTTP tests passed: auth, drafts, publish, private uploads, contact.',
  );
} finally {
  child?.kill();
  if (child)
    await new Promise<void>((resolve) => {
      child!.once('exit', () => resolve());
      setTimeout(resolve, 3000);
    });
  await rm(fetchCache, { recursive: true, force: true });
  await (await getDb()).end();
  await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  await admin.end();
  await rm(dir, { recursive: true, force: true });
}
