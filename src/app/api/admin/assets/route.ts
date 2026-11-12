import sharp from 'sharp';
import type { UploadPart } from '../upload-parts/route';
import { isOwner } from '@/lib/auth';
import { assetBucket, getDb } from '@/lib/db';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
import { detectUpload } from '@/lib/uploads';
import type { PrivateContact } from '@/lib/content';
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
    const collection = (await getDb()).collection<UploadPart>('uploadParts');
    const uploaded = await collection
      .find({ uploadId, expiresAt: { $gt: new Date() } })
      .sort({ index: 1 })
      .toArray();
    if (uploaded.length !== parts || uploaded.some((p, i) => p.index !== i))
      throw new Error('Upload is incomplete. Try again.');
    let bytes = Buffer.concat(uploaded.map((p) => Buffer.from(p.data.buffer)));
    let type = detectUpload(bytes);
    if (
      !type ||
      (kind === 'image'
        ? !type.startsWith('image/') || bytes.length > 2 * 1024 * 1024
        : type !== 'application/pdf' || bytes.length > 5 * 1024 * 1024)
    )
      throw new Error('Use a JPEG, PNG, or WebP up to 2 MB, or PDF up to 5 MB.');
    if (kind === 'image') {
      bytes = await sharp(bytes, { limitInputPixels: 24_000_000 })
        .rotate()
        .webp({ quality: 88 })
        .toBuffer();
      type = 'image/webp';
    }
    const bucket = await assetBucket();
    const upload = bucket.openUploadStream(
      kind === 'cv' ? 'alexandr-garstea-cv.pdf' : 'project-image',
      { metadata: { kind, contentType: type } },
    );
    await new Promise<void>((resolve, reject) => {
      upload.on('finish', resolve);
      upload.on('error', reject);
      upload.end(bytes);
    });
    const id = upload.id.toHexString();
    if (kind === 'cv')
      await (
        await getDb()
      )
        .collection<PrivateContact>('private')
        .updateOne({ _id: 'contact' }, { $set: { cvAssetId: id } }, { upsert: true });
    await collection.deleteMany({ uploadId });
    return Response.json({ id }, { headers: privateHeaders });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 400, headers: privateHeaders },
    );
  }
}
