import { Readable } from 'node:stream';
import type { ReadableStream as NodeWebStream } from 'node:stream/web';
import { isProjectShown } from '@/lib/schema';
import { assetInfo, openAsset, readAsset } from '@/lib/db';
import { getPortfolio } from '@/lib/content';
import { isOwner } from '@/lib/auth';
import { privateHeaders } from '@/lib/http';

function parseRange(header: string, length: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const start = Math.max(match[1] ? Number(match[1]) : length - Number(match[2]), 0);
  const end = Math.min(match[1] && match[2] ? Number(match[2]) : length - 1, length - 1);
  return start <= end ? { start, end } : null;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const preview = new URL(request.url).searchParams.get('preview') === '1';
    if (preview) {
      if (!(await isOwner())) return new Response(null, { status: 401, headers: privateHeaders });
    } else if (
      !(await getPortfolio()).projects.some(
        (p) =>
          isProjectShown(p) &&
          [p.image, p.previewVideo, p.previewVideoLight, ...p.gallery, ...p.galleryLight].includes(
            id,
          ),
      )
    )
      return new Response(null, { status: 404 });

    const video = await assetInfo(id, 'video');
    if (video) {
      const base = {
        'Content-Type': video.type,
        'Accept-Ranges': 'bytes',
        'X-Content-Type-Options': 'nosniff',
        ...(preview ? privateHeaders : { 'Cache-Control': 'public, max-age=31536000, immutable' }),
      };
      const requested = request.headers.get('range');
      const range = requested ? parseRange(requested, video.length) : null;
      if (requested && !range)
        return new Response(null, {
          status: 416,
          headers: { ...base, 'Content-Range': 'bytes */' + video.length },
        });
      const start = range?.start ?? 0;
      const end = range?.end ?? video.length - 1;
      const stream = Readable.toWeb(openAsset(id, { start, end })) as unknown as NodeWebStream;
      return new Response(stream as unknown as BodyInit, {
        status: range ? 206 : 200,
        headers: {
          ...base,
          'Content-Length': String(end - start + 1),
          ...(range ? { 'Content-Range': `bytes ${start}-${end}/${video.length}` } : {}),
        },
      });
    }

    const file = await readAsset(id, 'image');
    if (!file) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        'Content-Type': file.content_type || 'application/octet-stream',
        'Content-Length': String(file.length),
        'X-Content-Type-Options': 'nosniff',
        ...(preview ? privateHeaders : { 'Cache-Control': 'public, max-age=31536000, immutable' }),
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
