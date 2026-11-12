import { z } from 'zod';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
import { verifyHuman, issueDownloadGrant } from '@/lib/verification';
import { privateContact } from '@/lib/content';
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  try {
    const { token, action } = z
      .object({ token: z.string().min(1).max(2048), action: z.enum(['phone', 'cv']) })
      .parse(await jsonBody(request, 4000));
    await verifyHuman(request, token, action);
    const contact = await privateContact();
    if (action === 'phone') {
      if (!contact?.phone) throw new Error('Phone unavailable');
      return Response.json({ phone: contact.phone }, { headers: privateHeaders });
    }
    if (!contact?.cvAssetId) throw new Error('CV unavailable');
    return Response.json({ grant: await issueDownloadGrant() }, { headers: privateHeaders });
  } catch {
    return Response.json(
      {
        error:
          'Unable to verify or deliver this contact detail. Try again, or contact me by email.',
      },
      { status: 400, headers: privateHeaders },
    );
  }
}
