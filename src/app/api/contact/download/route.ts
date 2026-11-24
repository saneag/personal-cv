import { z } from 'zod';
import { consumeDownloadGrant } from '@/lib/verification';
import { readAsset } from '@/lib/db';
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
    const file = await readAsset(contact.cvAssetId, 'cv');
    if (!file) return new Response(null, { status: 404, headers: privateHeaders });
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        ...privateHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Alexandr-Garstea-CV.pdf"',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response(null, { status: 400, headers: privateHeaders });
  }
}
