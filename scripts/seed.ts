import nextEnv from '@next/env';
import { readFile } from 'node:fs/promises';
import { getDb, migrate, storeAsset } from '../src/lib/db';
import { portfolioSchema, validatePublish } from '../src/lib/schema';
nextEnv.loadEnvConfig(process.cwd());
async function main() {
  await migrate();
  const db = await getDb();
  try {
    const data = portfolioSchema.parse(
      JSON.parse(await readFile('src/content/portfolio.json', 'utf8')),
    );
    validatePublish(data);
    const result = await db.query(
      'INSERT INTO content(id,draft,published) VALUES($1,$2,$2) ON CONFLICT(id) DO NOTHING',
      ['portfolio', data],
    );
    console.log(result.rowCount ? 'Initialized portfolio content.' : 'Existing content preserved.');
    if (process.argv.includes('--refresh-starter'))
      await db.query(
        'UPDATE content SET draft=$1,published=$1,updated_at=now() WHERE id=$2 AND revision=1',
        [data, 'portfolio'],
      );
    if (process.env.PRIVATE_PHONE)
      await db.query(
        'INSERT INTO private_contact(id,phone) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET phone=excluded.phone',
        ['contact', process.env.PRIVATE_PHONE],
      );
    if (process.env.PRIVATE_CV_PATH) {
      const { rows } = await db.query('SELECT cv_asset_id FROM private_contact WHERE id=$1', [
        'contact',
      ]);
      if (!rows[0]?.cv_asset_id) {
        const bytes = await readFile(process.env.PRIVATE_CV_PATH);
        if (bytes.length > 5 * 1024 * 1024 || bytes.toString('ascii', 0, 5) !== '%PDF-')
          throw new Error('CV must be a PDF up to 5 MB');
        const id = await storeAsset(bytes, 'cv', 'application/pdf');
        await db.query(
          'INSERT INTO private_contact(id,cv_asset_id) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET cv_asset_id=excluded.cv_asset_id',
          ['contact', id],
        );
      }
    }
  } finally {
    await db.end();
  }
}
main().catch(() => {
  console.error('Seeding failed; check private database configuration.');
  process.exitCode = 1;
});
