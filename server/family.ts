import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { START } from '@/game/content/days.js';
import { kv, type Kv } from './kv';

// Rodinná skupina: uzavretá, do 12 ľudí, vstup len s kódom. Ukladá sa prezývka, svetlá za deň a odtlačok tajného kľúča.
// Žiadny e-mail, žiadne napísané odpovede. Každý údaj má vlastné pole a zapisuje sa cez HSETNX, takže súbežné zápisy si nič neprepíšu. Skupina bez hry zmizne po 120 dňoch, výsledky po 30.
const MAX = 12, GROUP_TTL = 120 * 86400, DAY_TTL = 30 * 86400;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export interface Row { l: string; lv: number; b: number; p: number }
interface Member { k: string; h: string; t: number }

export class Bad extends Error { constructor(public status: number, message: string, public code?: string) { super(message); } }
const sha = (s: string) => createHash('sha256').update(s).digest('base64url');
const gk = (code: string) => `g:${code}:m`, nk = (code: string) => `g:${code}:k`, dk = (code: string, n: number) => `g:${code}:d:${n}`, fk = (code: string) => `g:${code}:f`;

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
/** Zakladateľ je vždy najstarší člen, pri odchode sa preto nič neprepisuje. */
const byAge = (all: Map<string, Member>) => [...all].sort((a, b) => a[1].t - b[1].t || (a[0] < b[0] ? -1 : 1));
const live = (db: Kv, code: string) => Promise.all([db.expire(gk(code), GROUP_TTL), db.expire(nk(code), GROUP_TTL), db.expire(fk(code), GROUP_TTL)]);

async function add(db: Kv, code: string, k: string) {
  const id = randomBytes(6).toString('base64url'), token = randomBytes(24).toString('base64url');
  if (!(await db.hsetnx(nk(code), k.toLowerCase(), id))) throw new Bad(409, 'Túto prezývku tu už niekto má.');
  await db.hset(gk(code), id, JSON.stringify({ k, h: sha(token), t: Date.now() } satisfies Member));
  if ((await members(db, code)).size > MAX) {
    await Promise.all([db.hdel(gk(code), id), db.hdel(nk(code), k.toLowerCase())]);
    throw new Bad(409, 'Rodina je plná.');
  }
  await live(db, code);
  return { code, id, token };
}
export async function create(db: Kv, name: string) {
  let code = '';
  do code = Array.from({ length: 10 }, () => ABC[randomInt(ABC.length)]).join(''); while (Object.keys(await db.hgetall(gk(code))).length);
  return add(db, code, name);
}
export async function join(db: Kv, code: string, name: string) {
  const all = await members(db, code);
  if (!all.size) throw new Bad(404, 'Takáto rodina tu nie je.', 'gone');
  if (all.size >= MAX) throw new Bad(409, 'Rodina je plná.');
  return add(db, code, name);
}
export async function auth(db: Kv, code: string, header: string | null) {
  const [, id, token] = /^Bearer ([\w-]{8})\.([\w-]{32})$/.exec(header ?? '') ?? [];
  if (!id) throw new Bad(401, 'Chýba kľúč.');
  const all = await members(db, code), me = all.get(id);
  if (!me || !timingSafeEqual(Buffer.from(me.h), Buffer.from(sha(token)))) throw new Bad(401, 'Do tejto rodiny už nepatríš.', 'gone');
  return { id, me, all };
}
export async function rename(db: Kv, code: string, by: { id: string; me: Member }, name: string) {
  const now = name.toLowerCase(), old = by.me.k.toLowerCase();
  if (now !== old && !(await db.hsetnx(nk(code), now, by.id))) throw new Bad(409, 'Túto prezývku tu už niekto má.');
  await db.hset(gk(code), by.id, JSON.stringify({ ...by.me, k: name }));
  if (now !== old) await db.hdel(nk(code), old);
}
/** Uloží výsledok. Platí prvý zápis, neskôr sa dá len doplniť bleskovka a obrázky. */
export async function score(db: Kv, code: string, id: string, n: number, r: Row) {
  const t = today();
  if (n < 1 || (n !== t && n !== t - 1)) throw new Bad(409, 'Tento deň sa už nedá zapísať.');
  const key = dk(code, n);
  await Promise.all([
    db.hsetnx(key, id, `${r.l}${r.lv}`),
    r.b >= 0 && db.hsetnx(key, `${id}:b`, String(r.b)),
    r.p >= 0 && db.hsetnx(key, `${id}:p`, String(r.p)),
  ]);
  // Spoločná séria: deň sa ráta, keď svietia aspoň dvaja.
  if (Object.keys(await db.hgetall(key)).filter((f) => !f.includes(':')).length > 1) await db.hsetnx(fk(code), String(n), '1');
  await Promise.all([db.expire(key, DAY_TTL), live(db, code)]);
}
/** Koľko dní po sebe svietili aspoň dvaja. Dnešok ešte môže chýbať. */
export function together(f: Record<string, string>, t: number) {
  let k = f[t] ? t : t - 1, c = 0;
  while (f[k--]) c++;
  return c;
}
const read = (h: Record<string, string>, id: string): Row | null =>
  h[id] ? { l: h[id].slice(0, 5), lv: +h[id][5], b: +(h[`${id}:b`] ?? -1), p: +(h[`${id}:p`] ?? -1) } : null;
/** Týždeň od pondelka. Dnešné výsledky ostatných vidí len ten, kto už dnes dohral. */
export async function board(db: Kv, code: string, id: string, all: Map<string, Member>) {
  const t = today(), mon = Math.max(1, Math.floor(t / 7) * 7), days: number[] = [];
  for (let k = mon; k <= t; k++) days.push(k);
  const [f, ...res] = await Promise.all([db.hgetall(fk(code)), ...days.map((k) => db.hgetall(dk(code, k)))]), now = res[res.length - 1], done = !!now[id];
  return {
    today: t, days, done, spolu: together(f, t),
    members: byAge(all).map(([mid, m], i) => ({
      id: mid, k: m.k, me: mid === id, owner: i === 0, played: !!now[mid],
      rows: days.map((k, j) => (k < t || done ? read(res[j], mid) : null)),
    })),
  };
}
export async function remove(db: Kv, code: string, by: { id: string; all: Map<string, Member> }, target: string) {
  if (target !== by.id && byAge(by.all)[0][0] !== by.id) throw new Bad(403, 'Odobrať člena môže len ten, kto rodinu založil.');
  const m = by.all.get(target); if (!m) return;
  const t = today(), days = Array.from({ length: 31 }, (_, i) => t - i).filter((n) => n > 0);
  await Promise.all([db.hdel(gk(code), target), db.hdel(nk(code), m.k.toLowerCase()), ...days.map((n) => db.hdel(dk(code, n), target, `${target}:b`, `${target}:p`))]);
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
    if (req.method !== 'GET' && req.method !== 'DELETE') {
      const text = await req.text(); if (text.length > 500) throw new Bad(413, 'Priveľa údajov.');
      try { body = JSON.parse(text); } catch { throw new Bad(400, 'Neplatná požiadavka.'); }
      if (!body || typeof body !== 'object') throw new Bad(400, 'Neplatná požiadavka.');
    }
    return Response.json((await run(db, body)) ?? { ok: true }, { headers: JSONH });
  } catch (e) {
    if (e instanceof Bad) return Response.json({ error: e.message, code: e.code }, { status: e.status, headers: JSONH });
    console.error('family', e instanceof Error ? e.message : e);
    return Response.json({ error: 'Niečo sa pokazilo, skús to o chvíľu.' }, { status: 500, headers: JSONH });
  }
}
export function codeOf(v: string) { const c = v.toUpperCase(); if (!/^[A-HJKMNP-Z2-9]{10}$/.test(c)) throw new Bad(404, 'Takáto rodina tu nie je.'); return c; }
