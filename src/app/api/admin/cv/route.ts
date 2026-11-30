import { isOwner } from '@/lib/auth';
import { revalidateTag } from 'next/cache';
import { deleteAsset, getDb, readAsset } from '@/lib/db';
import { CV_TAG, privateContact } from '@/lib/content';
import { privateHeaders, sameOrigin } from '@/lib/http';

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

export async function DELETE(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner())) return new Response(null, { status: 401, headers: privateHeaders });
  try {
    const contact = await privateContact();
    if (contact?.cvAssetId) {
      await (
        await getDb()
      ).query('UPDATE private_contact SET cv_asset_id=NULL WHERE id=$1', ['contact']);
      await deleteAsset(contact.cvAssetId);
      revalidateTag(CV_TAG, { expire: 0 });
    }
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Could not remove the CV' },
      { status: 503, headers: privateHeaders },
    );
  }
}
