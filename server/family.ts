import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { START } from '@/game/content/days.js';
import { kv, type Kv } from './kv';

// Rodinná skupina: uzavretá, do 12 ľudí, vstup len s kódom. Ukladá sa prezývka, svetlá za deň a odtlačok tajného kľúča.
// Žiadny e-mail, žiadne napísané odpovede. Skupina bez hry zmizne po 120 dňoch, výsledky po 30.
const MAX = 12, GROUP_TTL = 120 * 86400, DAY_TTL = 30 * 86400;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export interface Row { l: string; lv: number; b: number; p: number }
interface Member { k: string; h: string; o?: 1; t: number }

export class Bad extends Error { constructor(public status: number, message: string) { super(message); } }
const sha = (s: string) => createHash('sha256').update(s).digest('base64url');
const gk = (code: string) => `g:${code}:m`, dk = (code: string, n: number) => `g:${code}:d:${n}`;

const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit' });
export function today(now = new Date()) {
  const [y, m, d] = fmt.format(now).split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - START) / 864e5) + 1;
}

export function nick(v: unknown) {
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>|\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) : '';
  if (!s) throw new Bad(400, 'Chýba prezývka.');
  return s;
}
const int = (v: unknown, a: number, b: number) => { if (!Number.isInteger(v) || (v as number) < a || (v as number) > b) throw new Bad(400, 'Neplatný výsledok.'); return v as number; };
export function row(v: unknown): Row {
  const o = (v ?? {}) as Record<string, unknown>;
  if (typeof o.l !== 'string' || !/^[0-3]{5}$/.test(o.l)) throw new Bad(400, 'Neplatný výsledok.');
  return { l: o.l, lv: int(o.lv, 1, 3), b: int(o.b, -1, 12), p: int(o.p, -1, 6) };
}

async function members(db: Kv, code: string) {
  const raw = await db.hgetall(gk(code));
  return new Map(Object.entries(raw).map(([id, s]) => [id, JSON.parse(s) as Member]));
}
function newMember(k: string, owner: boolean) {
  const id = randomBytes(6).toString('base64url'), token = randomBytes(24).toString('base64url');
  const m: Member = { k, h: sha(token), t: Date.now(), ...(owner && { o: 1 as const }) };
  return { id, token, m };
}

export async function create(db: Kv, name: string) {
  let code = '';
  do code = Array.from({ length: 10 }, () => ABC[randomInt(ABC.length)]).join(''); while (Object.keys(await db.hgetall(gk(code))).length);
  const { id, token, m } = newMember(name, true);
  await db.hset(gk(code), id, JSON.stringify(m)); await db.expire(gk(code), GROUP_TTL);
  return { code, id, token };
}
export async function join(db: Kv, code: string, name: string) {
  const all = await members(db, code);
  if (!all.size) throw new Bad(404, 'Takáto rodina tu nie je.');
  if (all.size >= MAX) throw new Bad(409, 'Rodina je plná.');
  if ([...all.values()].some((m) => m.k.toLowerCase() === name.toLowerCase())) throw new Bad(409, 'Túto prezývku tu už niekto má.');
  const { id, token, m } = newMember(name, false);
  await db.hset(gk(code), id, JSON.stringify(m));
  return { code, id, token };
}
export async function auth(db: Kv, code: string, header: string | null) {
  const [, id, token] = /^Bearer ([\w-]{8})\.([\w-]{32})$/.exec(header ?? '') ?? [];
  if (!id) throw new Bad(401, 'Chýba kľúč.');
  const all = await members(db, code), me = all.get(id);
  if (!me || !timingSafeEqual(Buffer.from(me.h), Buffer.from(sha(token)))) throw new Bad(401, 'Do tejto rodiny už nepatríš.');
  return { id, me, all };
}
/** Uloží výsledok. Svetlá sa po prvom zápise nemenia, doplniť sa dá len bleskovka a obrázky. */
export async function score(db: Kv, code: string, id: string, n: number, r: Row) {
  const t = today();
  if (n < 1 || (n !== t && n !== t - 1)) throw new Bad(409, 'Tento deň sa už nedá zapísať.');
  const old = await db.hget(dk(code, n), id);
  if (old) { const o = JSON.parse(old) as Row; r = { ...o, b: o.b < 0 ? r.b : o.b, p: o.p < 0 ? r.p : o.p }; }
  await db.hset(dk(code, n), id, JSON.stringify(r));
  await Promise.all([db.expire(dk(code, n), DAY_TTL), db.expire(gk(code), GROUP_TTL)]);
}
/** Týždeň od pondelka. Dnešné výsledky ostatných vidí len ten, kto už dnes dohral. */
export async function board(db: Kv, code: string, id: string, all: Map<string, Member>) {
  const t = today(), mon = Math.max(1, Math.floor(t / 7) * 7), days: number[] = [];
  for (let k = mon; k <= t; k++) days.push(k);
  const res = await Promise.all(days.map((k) => db.hgetall(dk(code, k)))), done = !!res[res.length - 1][id];
  return {
    today: t, days, done,
    members: [...all].sort((a, b) => a[1].t - b[1].t).map(([mid, m]) => ({
      id: mid, k: m.k, me: mid === id, owner: !!m.o,
      played: !!res[res.length - 1][mid],
      rows: days.map((k, i) => (res[i][mid] && (k < t || done) ? (JSON.parse(res[i][mid]) as Row) : null)),
    })),
  };
}
export async function remove(db: Kv, code: string, by: { id: string; me: Member; all: Map<string, Member> }, target: string) {
  if (target !== by.id && !by.me.o) throw new Bad(403, 'Odobrať člena môže len ten, kto rodinu založil.');
  if (!by.all.has(target)) return;
  const t = today();
  await Promise.all([db.hdel(gk(code), target), ...Array.from({ length: 31 }, (_, i) => t - i).filter((n) => n > 0).map((n) => db.hdel(dk(code, n), target))]);
  const rest = [...by.all].filter(([id]) => id !== target);
  if (rest.length && !rest.some(([, m]) => m.o)) { const [id, m] = rest[0]; await db.hset(gk(code), id, JSON.stringify({ ...m, o: 1 })); }
}

// ---------- spoločné pre všetky cesty ----------
const JSONH = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
export async function handle(req: Request, limit: [string, number, number], run: (db: Kv, body: Record<string, unknown>) => Promise<unknown>) {
  try {
    const db = kv(); if (!db) throw new Bad(503, 'Rebríček zatiaľ nebeží.');
    // Adresa sa neukladá, len jej krátkodobý odtlačok ako počítadlo.
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local', [what, max, sec] = limit;
    if ((await db.hit(`rl:${what}:${sha(ip + '|' + Math.floor(Date.now() / (sec * 1000)))}`, sec)) > max) throw new Bad(429, 'Pomalšie, skús to o chvíľu.');
    let body: Record<string, unknown> = {};
    if (req.method === 'POST' || req.method === 'PUT') {
      const text = await req.text(); if (text.length > 500) throw new Bad(413, 'Priveľa údajov.');
      try { body = JSON.parse(text); } catch { throw new Bad(400, 'Neplatná požiadavka.'); }
      if (!body || typeof body !== 'object') throw new Bad(400, 'Neplatná požiadavka.');
    }
    return Response.json((await run(db, body)) ?? { ok: true }, { headers: JSONH });
  } catch (e) {
    if (e instanceof Bad) return Response.json({ error: e.message }, { status: e.status, headers: JSONH });
    console.error('family', e instanceof Error ? e.message : e);
    return Response.json({ error: 'Niečo sa pokazilo, skús to o chvíľu.' }, { status: 500, headers: JSONH });
  }
}
export function codeOf(v: string) { const c = v.toUpperCase(); if (!/^[A-HJKMNP-Z2-9]{10}$/.test(c)) throw new Bad(404, 'Takáto rodina tu nie je.'); return c; }
