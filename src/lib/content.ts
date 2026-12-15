import { unstable_cache } from 'next/cache';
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
const getCachedPortfolio = unstable_cache(
  async (): Promise<Portfolio> => {
    if (!databaseConfigured()) return starter;
    const {
      rows: [doc],
    } = await (await getDb()).query('SELECT published FROM content WHERE id=$1', ['portfolio']);
    if (!doc) throw new Error('Portfolio content has not been initialized. Run pnpm seed.');
    return portfolioSchema.parse(doc.published);
  },
  [CONTENT_TAG, 'themed-media'],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);
// Re-parse so entries cached before a schema change still gain new defaults.
export const getPortfolio = async (): Promise<Portfolio> =>
  portfolioSchema.parse(await getCachedPortfolio());
export async function getDraft() {
  const {
    rows: [doc],
  } = await (
    await getDb()
  ).query('SELECT draft, published, revision FROM content WHERE id=$1', ['portfolio']);
  return {
    data: doc ? portfolioSchema.parse(doc.draft) : starter,
    published: doc ? portfolioSchema.parse(doc.published) : starter,
    revision: doc?.revision ?? 0,
  };
}
export async function saveDraft(data: Portfolio, revision: number) {
  const result = await (
    await getDb()
  ).query(
    'UPDATE content SET draft=$1, updated_at=now(), revision=revision+1 WHERE id=$2 AND revision=$3',
    [data, 'portfolio', revision],
  );
  if (!result.rowCount)
    throw new Error(
      'The draft changed in another session, or the database is not seeded. Reload before editing.',
    );
  return revision + 1;
}
export async function resetDraft(revision: number) {
  const {
    rows: [doc],
  } = await (
    await getDb()
  ).query(
    'UPDATE content SET draft=published, updated_at=now(), revision=revision+1 WHERE id=$1 AND revision=$2 RETURNING published AS data, revision',
    ['portfolio', revision],
  );
  if (!doc)
    throw new Error(
      'The draft changed in another session, or the database is not seeded. Reload before resetting.',
    );
  return { data: portfolioSchema.parse(doc.data), revision: doc.revision as number };
}
export async function publishDraft(revision: number) {
  const db = await getDb();
  const {
    rows: [doc],
  } = await db.query('SELECT draft FROM content WHERE id=$1 AND revision=$2', [
    'portfolio',
    revision,
  ]);
  if (!doc) throw new Error('The draft changed. Reload before publishing.');
  const data = portfolioSchema.parse(doc.draft);
  validatePublish(data);
  for (const id of new Set(data.projects.map((p) => p.image).filter(Boolean))) {
    if (!(await db.query('SELECT id FROM assets WHERE id=$1 AND kind=$2', [id, 'image'])).rowCount)
      throw new Error('A project screenshot is missing.');
  }
  for (const id of new Set(
    data.projects.flatMap((p) => [p.previewVideo, p.previewVideoLight]).filter(Boolean),
  )) {
    if (!(await db.query('SELECT id FROM assets WHERE id=$1 AND kind=$2', [id, 'video'])).rowCount)
      throw new Error('A project preview video is missing.');
  }
  const result = await db.query(
    'UPDATE content SET published=$1, updated_at=now(), revision=revision+1 WHERE id=$2 AND revision=$3',
    [data, 'portfolio', revision],
  );
  if (!result.rowCount) throw new Error('The draft changed. Reload before publishing.');
  return revision + 1;
}
export interface PrivateContact {
  _id: string;
  phone?: string;
  cvAssetId?: string;
}
export async function privateContact() {
  const { rows } = await (
    await getDb()
  ).query('SELECT phone, cv_asset_id AS "cvAssetId" FROM private_contact WHERE id=$1', ['contact']);
  return rows[0] as PrivateContact | undefined;
}
export const CV_TAG = 'private-cv';
export async function cvStored() {
  if (!databaseConfigured()) return false;
  const {
    rows: [row],
  } = await (
    await getDb()
  ).query('SELECT cv_asset_id IS NOT NULL AS stored FROM private_contact WHERE id=$1', ['contact']);
  return Boolean(row?.stored);
}
export const hasCv = unstable_cache(cvStored, [CV_TAG], { tags: [CV_TAG], revalidate: 3600 });
