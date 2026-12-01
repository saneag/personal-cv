import { getVersion } from '../../../lib/version';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(getVersion());
}
