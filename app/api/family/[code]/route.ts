import { auth, Bad, board, codeOf, handle, join, nick, remove, rename, row, score } from '@/server/family';

type Ctx = { params: Promise<{ code: string }> };

/** Tabuľka týždňa. */
export function GET(req: Request, { params }: Ctx) {
  return handle(req, ['read', 120, 60], async (db) => {
    const code = codeOf((await params).code), a = await auth(db, code, req.headers.get('authorization'));
    return board(db, code, a.id, a.all);
  });
}
/** Vstup do rodiny. */
export function POST(req: Request, { params }: Ctx) {
  return handle(req, ['join', 20, 600], async (db, body) => join(db, codeOf((await params).code), nick(body.nick)));
}
/** Výsledok dňa. */
export function PUT(req: Request, { params }: Ctx) {
  return handle(req, ['write', 60, 60], async (db, body) => {
    const code = codeOf((await params).code), a = await auth(db, code, req.headers.get('authorization'));
    if (!Number.isInteger(body.n)) throw new Bad(400, 'Neplatný deň.');
    await score(db, code, a.id, body.n as number, row(body));
    return board(db, code, a.id, a.all);
  });
}
/** Zmena prezývky. */
export function PATCH(req: Request, { params }: Ctx) {
  return handle(req, ['write', 60, 60], async (db, body) => {
    const code = codeOf((await params).code), a = await auth(db, code, req.headers.get('authorization'));
    await rename(db, code, a, nick(body.nick));
  });
}
/** Odchod z rodiny, zakladateľ môže odobrať aj iného člena: ?id=… */
export function DELETE(req: Request, { params }: Ctx) {
  return handle(req, ['write', 60, 60], async (db) => {
    const code = codeOf((await params).code), a = await auth(db, code, req.headers.get('authorization'));
    await remove(db, code, a, new URL(req.url).searchParams.get('id') ?? a.id);
  });
}
