import { Binary } from 'mongodb';
import { z } from 'zod';
import { isOwner } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
export interface UploadPart {
  _id: string;
  uploadId: string;
  index: number;
  data: Binary;
  expiresAt: Date;
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  try {
    const input = z
      .object({
        uploadId: z.string().uuid(),
        index: z.number().int().min(0).max(9),
        data: z.string().min(1).max(710000),
      })
      .parse(await jsonBody(request, 720000));
    const bytes = Buffer.from(input.data, 'base64');
    if (bytes.length > 512 * 1024) throw new Error('Part too large');
    const collection = (await getDb()).collection<UploadPart>('uploadParts');
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await collection.updateOne(
      { _id: input.uploadId + '-' + input.index },
      {
        $set: {
          uploadId: input.uploadId,
          index: input.index,
          data: new Binary(bytes),
          expiresAt: new Date(Date.now() + 15 * 60000),
        },
      },
      { upsert: true },
    );
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Unable to upload file part' },
      { status: 400, headers: privateHeaders },
    );
  }
}
