export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({
    commit: process.env.APP_COMMIT || 'unknown',
    builtAt: process.env.APP_BUILT_AT || null,
    environment: process.env.NODE_ENV,
  });
}
