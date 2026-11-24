import { z } from 'zod';
import { isOwner } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
export interface UploadPart {
  _id: string;
  uploadId: string;
  index: number;
  data: Buffer;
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
    const db = await getDb();
    await db.query('DELETE FROM upload_parts WHERE expires_at <= now()');
    await db.query(
      'INSERT INTO upload_parts(upload_id,part_index,data,expires_at) VALUES($1,$2,$3,$4) ON CONFLICT(upload_id,part_index) DO UPDATE SET data=excluded.data, expires_at=excluded.expires_at',
      [input.uploadId, input.index, bytes, new Date(Date.now() + 15 * 60000)],
    );
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Unable to upload file part' },
      { status: 400, headers: privateHeaders },
    );
  }
}
