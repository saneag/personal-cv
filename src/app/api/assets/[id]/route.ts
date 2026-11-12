import { ObjectId } from 'mongodb';
import { Readable } from 'node:stream';
import { assetBucket } from '@/lib/db';
import { getPortfolio } from '@/lib/content';
import { isOwner } from '@/lib/auth';
import { privateHeaders } from '@/lib/http';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const preview = new URL(request.url).searchParams.get('preview') === '1';
    if (preview) {
      if (!(await isOwner())) return new Response(null, { status: 401, headers: privateHeaders });
    } else if (!(await getPortfolio()).projects.some((p) => p.visible && p.image === id))
      return new Response(null, { status: 404 });
    const bucket = await assetBucket();
    const file = await bucket.find({ _id: new ObjectId(id), 'metadata.kind': 'image' }).next();
    if (!file) return new Response(null, { status: 404 });
    const body = Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream<Uint8Array>;
    return new Response(body, {
      headers: {
        'Content-Type': file.metadata?.contentType || 'application/octet-stream',
        'Content-Length': String(file.length),
        'X-Content-Type-Options': 'nosniff',
        ...(preview ? privateHeaders : { 'Cache-Control': 'public, max-age=0, must-revalidate' }),
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
