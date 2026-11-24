import { z } from 'zod';
import { isOwner } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { privateContact } from '@/lib/content';
import { jsonBody, privateHeaders, sameOrigin } from '@/lib/http';
export async function GET() {
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  const contact = await privateContact();
  return Response.json(
    { phone: contact?.phone || '', hasCv: Boolean(contact?.cvAssetId) },
    { headers: privateHeaders },
  );
}
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Invalid origin' }, { status: 403, headers: privateHeaders });
  if (!(await isOwner()))
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: privateHeaders });
  try {
    const { phone } = z
      .object({
        phone: z
          .string()
          .trim()
          .regex(/^\+?[0-9 ()-]{7,25}$/)
          .or(z.literal('')),
      })
      .parse(await jsonBody(request, 1000));
    await (
      await getDb()
    ).query(
      'INSERT INTO private_contact(id,phone) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET phone=excluded.phone',
      ['contact', phone],
    );
    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json(
      { error: 'Enter a valid phone number' },
      { status: 400, headers: privateHeaders },
    );
  }
}
