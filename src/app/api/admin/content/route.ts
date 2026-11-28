import { z } from 'zod';
import { isOwner } from '@/lib/auth';
import { getDraft, saveDraft, publishDraft, resetDraft } from '@/lib/content';
import { portfolioSchema } from '@/lib/schema';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
import { revalidateTag } from 'next/cache';
import { CONTENT_TAG } from '@/lib/content';
export async function GET() {
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  try {
    return Response.json(await getDraft(), { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Cannot load the database. Check configuration and connectivity.' },
      { status: 503, headers: privateHeaders },
    );
  }
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  try {
    const input = z
      .discriminatedUnion('action', [
        z.object({
          action: z.literal('save'),
          data: portfolioSchema,
          revision: z.number().int().nonnegative(),
        }),
        z.object({ action: z.literal('publish'), revision: z.number().int().nonnegative() }),
        z.object({ action: z.literal('reset'), revision: z.number().int().nonnegative() }),
      ])
      .parse(await jsonBody(request));
    if (input.action === 'reset')
      return Response.json(await resetDraft(input.revision), { headers: privateHeaders });
    const revision =
      input.action === 'save'
        ? await saveDraft(input.data, input.revision)
        : await publishDraft(input.revision);
    if (input.action === 'publish') revalidateTag(CONTENT_TAG, { expire: 0 });
    return Response.json({ revision }, { headers: privateHeaders });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof z.ZodError
            ? error.issues.map((i) => i.path.join('.') + ': ' + i.message).join('; ')
            : error instanceof Error
              ? error.message
              : 'Unable to save',
      },
      { status: 400, headers: privateHeaders },
    );
  }
}
