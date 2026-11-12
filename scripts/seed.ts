import nextEnv from '@next/env';
const { loadEnvConfig } = nextEnv;
import { readFile } from 'node:fs/promises';
import { MongoClient, GridFSBucket } from 'mongodb';
import { portfolioSchema, validatePublish } from '../src/lib/schema';
loadEnvConfig(process.cwd());
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Set MONGODB_URI in .env.local');
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 10000 }).connect();
  try {
    const db = client.db(process.env.MONGODB_DB || 'portfolio');
    const data = portfolioSchema.parse(
      JSON.parse(await readFile('src/content/portfolio.json', 'utf8')),
    );
    validatePublish(data);
    const collection = db.collection('content');
    const result = await collection.updateOne(
      { _id: 'portfolio' as never },
      { $setOnInsert: { draft: data, published: data, revision: 1, updatedAt: new Date() } },
      { upsert: true },
    );
    console.log(
      result.upsertedCount ? 'Initialized portfolio content.' : 'Existing content preserved.',
    );
    if (process.argv.includes('--refresh-starter')) {
      const refreshed = await collection.updateOne(
        { _id: 'portfolio' as never, revision: 1 },
        { $set: { draft: data, published: data, updatedAt: new Date() } },
      );
      console.log(
        refreshed.matchedCount
          ? 'Refreshed unedited starter content.'
          : 'Starter refresh skipped: content has already been edited.',
      );
    }
    if (process.env.PRIVATE_PHONE)
      await db
        .collection('private')
        .updateOne(
          { _id: 'contact' as never },
          { $set: { phone: process.env.PRIVATE_PHONE } },
          { upsert: true },
        );
    if (process.env.PRIVATE_CV_PATH) {
      const bytes = await readFile(process.env.PRIVATE_CV_PATH);
      if (bytes.length > 5 * 1024 * 1024 || bytes.toString('ascii', 0, 5) !== '%PDF-')
        throw new Error('CV must be a PDF up to 5 MB');
      const existing = await db.collection('private').findOne({ _id: 'contact' as never });
      if (!existing?.cvAssetId) {
        const upload = new GridFSBucket(db, { bucketName: 'assets' }).openUploadStream(
          'alexandr-garstea-cv.pdf',
          { metadata: { kind: 'cv', contentType: 'application/pdf' } },
        );
        await new Promise<void>((resolve, reject) => {
          upload.on('finish', resolve);
          upload.on('error', reject);
          upload.end(bytes);
        });
        await db
          .collection('private')
          .updateOne(
            { _id: 'contact' as never },
            { $set: { cvAssetId: upload.id.toHexString() } },
            { upsert: true },
          );
        console.log('Stored CV privately.');
      }
    }
  } finally {
    await client.close();
  }
}
main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Seeding failed');
  process.exitCode = 1;
});
