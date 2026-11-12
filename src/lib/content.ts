import { unstable_cache } from 'next/cache';
import { ObjectId } from 'mongodb';
import seed from '@/content/portfolio.json';
import { getDb, databaseConfigured } from './db';
import { portfolioSchema, type Portfolio, validatePublish } from './schema';
export interface Snapshot {
  _id: string;
  draft: Portfolio;
  published: Portfolio;
  revision: number;
  updatedAt: Date;
}
export const starter = portfolioSchema.parse(seed);
export const CONTENT_TAG = 'portfolio-published';
export const getPortfolio = unstable_cache(
  async (): Promise<Portfolio> => {
    if (!databaseConfigured()) return starter;
    const doc = await (
      await getDb()
    )
      .collection<Snapshot>('content')
      .findOne({ _id: 'portfolio' }, { projection: { published: 1 } });
    if (!doc) throw new Error('Portfolio content has not been initialized. Run pnpm seed.');
    return portfolioSchema.parse(doc.published);
  },
  [CONTENT_TAG],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);
export async function getDraft() {
  const doc = await (await getDb()).collection<Snapshot>('content').findOne({ _id: 'portfolio' });
  return { data: doc ? portfolioSchema.parse(doc.draft) : starter, revision: doc?.revision ?? 0 };
}
export async function saveDraft(data: Portfolio, revision: number) {
  const collection = (await getDb()).collection<Snapshot>('content');
  const result = await collection.updateOne(
    { _id: 'portfolio', revision },
    { $set: { draft: data, updatedAt: new Date() }, $inc: { revision: 1 } },
  );
  if (!result.matchedCount)
    throw new Error(
      'The draft changed in another session, or the database is not seeded. Reload before editing.',
    );
  return revision + 1;
}
export async function publishDraft(revision: number) {
  const db = await getDb();
  const doc = await db.collection<Snapshot>('content').findOne({ _id: 'portfolio', revision });
  if (!doc) throw new Error('The draft changed. Reload before publishing.');
  const data = portfolioSchema.parse(doc.draft);
  validatePublish(data);
  for (const id of new Set(data.projects.map((p) => p.image).filter(Boolean))) {
    if (
      !(await db
        .collection('assets.files')
        .findOne({ _id: new ObjectId(id), 'metadata.kind': 'image' }))
    )
      throw new Error('A project screenshot is missing.');
  }
  const result = await db
    .collection<Snapshot>('content')
    .updateOne(
      { _id: 'portfolio', revision },
      { $set: { published: data, updatedAt: new Date() }, $inc: { revision: 1 } },
    );
  if (!result.matchedCount) throw new Error('The draft changed. Reload before publishing.');
  return revision + 1;
}
export interface PrivateContact {
  _id: string;
  phone?: string;
  cvAssetId?: string;
}
export async function privateContact() {
  return (await getDb()).collection<PrivateContact>('private').findOne({ _id: 'contact' });
}
