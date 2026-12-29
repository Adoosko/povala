import { create, handle, nick } from '@/server/family';
import { kv } from '@/server/kv';

export const dynamic = 'force-dynamic';

/** Zistí, či je rebríček zapnutý. */
export function GET() {
  return Response.json({ on: !!kv() }, { headers: { 'Cache-Control': 'no-store' } });
}
/** Založí rodinu. */
export function POST(req: Request) {
  return handle(req, ['new', 10, 3600], (db, body) => create(db, nick(body.nick)));
}
