import sharp from 'sharp';
import { isOwner } from '@/lib/auth';
import { storeAsset, getDb } from '@/lib/db';
import { CV_TAG } from '@/lib/content';
import { revalidateTag } from 'next/cache';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
import { detectUpload } from '@/lib/uploads';
import { z } from 'zod';
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  try {
    const { uploadId, kind, parts } = z
      .object({
        uploadId: z.string().uuid(),
        kind: z.enum(['image', 'cv']),
        parts: z.number().int().min(1).max(10),
      })
      .parse(await jsonBody(request, 1000));
    const db = await getDb();
    const { rows: uploaded } = await db.query(
      'SELECT part_index AS index,data FROM upload_parts WHERE upload_id=$1 AND expires_at>now() ORDER BY part_index',
      [uploadId],
    );
    if (uploaded.length !== parts || uploaded.some((p, i) => p.index !== i))
      throw new Error('Upload is incomplete. Try again.');
    let bytes = Buffer.concat(uploaded.map((p) => p.data));
    let type = detectUpload(bytes);
    if (
      !type ||
      (kind === 'image'
        ? !type.startsWith('image/') || bytes.length > 5 * 1024 * 1024
        : type !== 'application/pdf' || bytes.length > 5 * 1024 * 1024)
    )
      throw new Error('Use a JPEG, PNG, or WebP up to 5 MB, or PDF up to 5 MB.');
    if (kind === 'image') {
      bytes = await sharp(bytes, { limitInputPixels: 24_000_000 })
        .rotate()
        .webp({ quality: 88 })
        .toBuffer();
      type = 'image/webp';
    }
    const id = await storeAsset(bytes, kind, type);
    if (kind === 'cv') {
      await db.query(
        'INSERT INTO private_contact(id,cv_asset_id) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET cv_asset_id=excluded.cv_asset_id',
        ['contact', id],
      );
      revalidateTag(CV_TAG, { expire: 0 });
    }
    await db.query('DELETE FROM upload_parts WHERE upload_id=$1', [uploadId]);
    return Response.json({ id }, { headers: privateHeaders });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 400, headers: privateHeaders },
    );
  }
}
