import { ObjectId } from 'mongodb';
import { Readable } from 'node:stream';
import { z } from 'zod';
import { consumeDownloadGrant } from '@/lib/verification';
import { assetBucket } from '@/lib/db';
import { privateContact } from '@/lib/content';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403, headers: privateHeaders });
  try {
    const { grant } = z
      .object({ grant: z.string().regex(/^[a-f0-9]{64}$/) })
      .parse(await jsonBody(request, 1000));
    if (!(await consumeDownloadGrant(grant)))
      return new Response(null, { status: 403, headers: privateHeaders });
    const contact = await privateContact();
    if (!contact?.cvAssetId) return new Response(null, { status: 404, headers: privateHeaders });
    const bucket = await assetBucket();
    const file = await bucket
      .find({ _id: new ObjectId(contact.cvAssetId), 'metadata.kind': 'cv' })
      .next();
    if (!file) return new Response(null, { status: 404, headers: privateHeaders });
    return new Response(
      Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream<Uint8Array>,
      {
        headers: {
          ...privateHeaders,
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="Alexandr-Garstea-CV.pdf"',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    );
  } catch {
    return new Response(null, { status: 400, headers: privateHeaders });
  }
}
