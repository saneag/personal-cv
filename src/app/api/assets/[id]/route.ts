import { isProjectShown } from '@/lib/schema';
import { readAsset } from '@/lib/db';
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
    } else if (
      !(await getPortfolio()).projects.some(
        (p) => isProjectShown(p) && (p.image === id || p.gallery.includes(id)),
      )
    )
      return new Response(null, { status: 404 });
    const file = await readAsset(id, 'image');
    if (!file) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        'Content-Type': file.content_type || 'application/octet-stream',
        'Content-Length': String(file.length),
        'X-Content-Type-Options': 'nosniff',
        ...(preview ? privateHeaders : { 'Cache-Control': 'public, max-age=0, must-revalidate' }),
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
