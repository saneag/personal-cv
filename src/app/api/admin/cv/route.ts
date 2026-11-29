import { isOwner } from '@/lib/auth';
import { readAsset } from '@/lib/db';
import { privateContact } from '@/lib/content';
import { privateHeaders } from '@/lib/http';

export async function GET() {
  if (!(await isOwner())) return new Response(null, { status: 401, headers: privateHeaders });
  try {
    const contact = await privateContact();
    if (!contact?.cvAssetId) return new Response(null, { status: 404, headers: privateHeaders });
    const file = await readAsset(contact.cvAssetId, 'cv');
    if (!file) return new Response(null, { status: 404, headers: privateHeaders });
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        ...privateHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="CV.pdf"',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response(null, { status: 503, headers: privateHeaders });
  }
}
