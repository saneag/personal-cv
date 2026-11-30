import { isOwner } from '@/lib/auth';
import { storeAssetStream } from '@/lib/db';
import { privateHeaders, sameOrigin } from '@/lib/http';
import { detectVideo } from '@/lib/uploads';

// Stays under Cloudflare's 100 MB request limit; real previews should be a few MB.
const maxVideoBytes = 100 * 1024 * 1024;

// Excluded from proxy.ts so the body is streamed to disk instead of being buffered.
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  const length = Number(request.headers.get('content-length'));
  if (!request.body || !length)
    return Response.json({ error: 'Empty upload' }, { status: 400, headers: privateHeaders });
  if (length > maxVideoBytes)
    return Response.json(
      { error: 'Video is too large. Maximum 100 MB.' },
      { status: 413, headers: privateHeaders },
    );
  try {
    const { id } = await storeAssetStream(request.body, 'video', maxVideoBytes, detectVideo);
    return Response.json({ id }, { headers: privateHeaders });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 400, headers: privateHeaders },
    );
  }
}
