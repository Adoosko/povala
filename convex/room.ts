import { v, type Infer } from 'convex/values';
import { PARTY, UKAZ } from '../game/content/party.js';
import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from './_generated/server';
import { mayCreate } from './limit';
import { nickError } from './nick';
import { quiz } from './quiz';
import { vGame, vMode } from './schema';

// Miestnosť pre partiu do 10 ľudí: kvíz, Impostor a Opíš to!, každý na svojom mobile. Vstup s kódom, bez účtu.
// Tajné slovo a rolu dostane len ten, komu patria. O všetkom rozhoduje server, mobil len ukazuje stav a posiela ťuknutia.
// Miestnosť bez hry zmizne po 12 hodinách.
export const MAX = 10;
// AWAY = po koľkých ms bez ohlásenia je hráč preč, mobil sa hlási každých 20 sekúnd.
const KEEP = 12 * 36e5, QN = 10, READY = 4, SHOW = 12, AWAY = 50_000;
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const T = PARTY as Record<string, { n: string; w: string }>;

const vKey = { code: v.string(), id: v.string(), token: v.string() };
const vBad = v.object({ error: v.string(), gone: v.optional(v.boolean()), again: v.optional(v.boolean()) });
type Bad = Infer<typeof vBad>;
type Room = Doc<'rooms'>; type Player = Doc<'players'>; type Ctx = QueryCtx | MutationCtx;
type Key = { code: string; id: string; token: string };
const GONE: Bad = { error: 'Takáto miestnosť tu nie je. Skontroluj kód.', gone: true }, OUT: Bad = { error: 'V tejto miestnosti už nie si.', gone: true };

const dice = (n: number) => Math.floor(Math.random() * n);
const shuffle = <X>(a: X[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = dice(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const flat = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const byCode = (ctx: Ctx, code: string) => ctx.db.query('rooms').withIndex('by_code', (q) => q.eq('code', code)).unique();
const people = (ctx: Ctx, g: Room) => ctx.db.query('players').withIndex('by_room', (q) => q.eq('room', g._id)).take(MAX + 1);
const shape = (a: Key) => /^[A-HJKMNP-Z2-9]{5}$/.test(a.code) && /^[\w-]{8}$/.test(a.id) && /^[\w-]{32}$/.test(a.token);
async function enter(ctx: Ctx, a: Key) {
  const g = await byCode(ctx, a.code); if (!g) return OUT;
  const all = await people(ctx, g), me = all.find((m) => m.mid === a.id);
  return me && me.hash === (await sha(a.token)) ? { g, all, me } : OUT;
}
const put = (ctx: MutationCtx, g: Room, p: Partial<Room>) => ctx.db.patch('rooms', g._id, { ...p, seq: g.seq + 1, seen: Date.now() });
const lobby = { phase: 'lobby', q: undefined, r: undefined, o: undefined, why: undefined };
const quit = (k: string) => `${k} už nehrá, preto sa hra skončila.`;

/** Slovo, ktoré dnes večer ešte nebolo. Vráti aj nový zoznam použitých. */
function draw(on: string[], used: string[], now: string[] = [], mime = false) {
  const pool = mime ? (UKAZ as string[]).map((w) => ({ topic: '', w, hint: '', mean: '' })) : on.flatMap((k) => T[k].w.split(';').map((s) => { const [w, hint, mean] = s.split('|'); return { topic: k, w, hint: hint ?? '', mean: mean ?? '' }; }));
  let fresh = pool.filter((q) => !used.includes(q.w));
  if (!fresh.length) { used = [...now]; fresh = pool.filter((q) => !used.includes(q.w)); if (!fresh.length) fresh = pool; }
  const q = fresh[dice(fresh.length)];
  return { q, used: [...used, q.w].slice(-400) };
}

/** Založí miestnosť (make) alebo do nej vstúpi. Kto príde uprostred hry, zapojí sa v ďalšej. */
export const join = mutation({
  args: { ...vKey, nick: v.string(), make: v.boolean(), claim: v.optional(v.boolean()) },
  returns: v.union(v.object({ ok: v.literal(true), id: v.optional(v.string()) }), v.object({ error: v.string(), gone: v.optional(v.boolean()), again: v.optional(v.boolean()), mine: v.optional(v.boolean()) })),
  handler: async (ctx, { nick, make, claim, ...a }): Promise<{ ok: true; id?: string } | (Bad & { mine?: boolean })> => {
    if (!shape(a)) return GONE;
    const k = nick.replace(/\s+/g, ' ').trim(), bad = nickError(k, true); if (bad) return { error: bad };
    const hash = await sha(a.token), now = Date.now(); let g = await byCode(ctx, a.code);
    // Zopakovaný pokus po výpadku signálu má rovnaký kľúč, hráč teda už vnútri je.
    if (g && (await people(ctx, g)).some((m) => m.mid === a.id && m.hash === hash)) return { ok: true };
    if (make) {
      if (g) return { error: 'Skús to ešte raz.', again: true };
      if (!(await mayCreate(ctx, 'rooms'))) return { error: 'Zakladá sa priveľa miestností naraz. Skús to o chvíľu.' };
      g = await ctx.db.get('rooms', await ctx.db.insert('rooms', { code: a.code, host: a.id, seen: now, seq: 0, phase: 'lobby', game: 'kv', on: Object.keys(T), hint: true, two: false, md: 'op', used: [] }));
    }
    if (!g) return GONE;
    const all = await people(ctx, g), same = all.find((m) => flat(m.k) === flat(k));
    if (same) {
      // Kto je preč, môže sa pod svojou prezývkou vrátiť aj z iného prehliadača.
      if (!same.away && !(same.seen && now - same.seen > AWAY)) return { error: 'Túto prezývku tu už niekto má.' };
      if (!claim) return { error: 'Túto prezývku tu má hráč, ktorý je práve preč. Si to ty?', mine: true };
      await ctx.db.patch('players', same._id, { hash, seen: now, away: false }); return { ok: true, id: same.mid };
    }
    if (all.length >= MAX) return { error: 'Už je vás desať, viac sa sem nezmestí.' };
    if (all.some((m) => m.mid === a.id)) return { error: 'Skús to ešte raz.' };
    await ctx.db.insert('players', { room: g._id, mid: a.id, k, hash, pts: 0, seen: now });
    // Do rozohraného kvízu sa dá naskočiť hneď, v Opíš to! pribudne hádajúci do menšieho tímu.
    const p = { id: a.id, k }, o = g.o, small = o && o.teams.length === 2 && o.ps.length > 3 && g.phase !== 'oend' ? (o.teams[0].length < o.teams[1].length ? 0 : 1) : -1;
    await ctx.db.patch('rooms', g._id, {
      seen: now, ...(g.q && g.phase !== 'kend' && { q: { ...g.q, ps: [...g.q.ps, { ...p, p: 0 }] } }),
      ...(o && small >= 0 && { o: { ...o, ps: [...o.ps, p], teams: o.teams.map((x, i) => (i === small ? [...x, a.id] : x)) } }),
    });
    return { ok: true };
  },
});

/** Čas servera, aby minúta bežala na všetkých mobiloch rovnako. */
export const time = mutation({ args: {}, returns: v.number(), handler: async () => Date.now() });

const vWord = v.object({ w: v.string(), mean: v.string(), ok: v.boolean(), by: v.optional(v.string()) }), vWho = v.object({ id: v.string(), k: v.string() });
const vView = v.object({
  code: v.string(), seq: v.number(), phase: v.string(), host: v.string(), game: vGame, on: v.array(v.string()), hint: v.boolean(), two: v.boolean(), md: vMode, why: v.optional(v.string()),
  players: v.array(v.object({ id: v.string(), k: v.string(), pts: v.number(), away: v.boolean() })),
  kv: v.optional(v.object({
    ps: v.array(v.object({ id: v.string(), k: v.string(), p: v.number(), ok: v.optional(v.number()) })), i: v.number(), n: v.number(), end: v.number(), secs: v.number(), x2: v.boolean(), c: v.optional(v.string()), f: v.optional(v.string()), k: v.string(), q: v.string(), a: v.array(v.string()),
    inn: v.boolean(), done: v.array(v.string()), mine: v.optional(v.number()), r: v.optional(v.number()), ans: v.optional(v.array(v.object({ by: v.string(), to: v.number() }))),
    all: v.optional(v.array(v.object({ k: v.string(), q: v.string(), a: v.string(), f: v.optional(v.string()), c: v.optional(v.string()) }))),
  })),
  im: v.optional(v.object({
    topic: v.string(), ps: v.array(vWho), first: v.string(), inn: v.boolean(), imp: v.boolean(), w: v.optional(v.string()), mean: v.optional(v.string()), hint: v.optional(v.string()),
    voted: v.array(v.string()), tie: v.optional(v.array(v.string())), mine: v.optional(v.string()), out: v.optional(v.string()), imps: v.optional(v.array(v.string())), win: v.optional(v.string()), votes: v.optional(v.array(v.object({ by: v.string(), to: v.string() }))),
  })),
  op: v.optional(v.object({
    ps: v.array(vWho), teams: v.array(v.array(v.string())), turn: v.number(), turns: v.number(), who: v.string(), pts: v.array(v.number()), end: v.number(), uk: v.boolean(), secs: v.number(),
    i: v.number(), good: v.number(), cur: v.optional(v.object({ w: v.string(), mean: v.string() })), list: v.optional(v.array(vWord)), best: v.optional(v.number()), rec: v.boolean(),
  })),
});

/** Čo má vidieť práve tento hráč. */
export const view = query({
  args: vKey, returns: v.union(vView, vBad),
  handler: async (ctx, a): Promise<Infer<typeof vView> | Bad> => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const { g, all } = e, { q, r, o } = g;
    const res: Infer<typeof vView> = {
      code: g.code, seq: g.seq, phase: g.phase, host: g.host, game: g.game, on: g.on, hint: g.hint, two: g.two, md: g.md, why: g.why,
      players: all.map((m) => ({ id: m.mid, k: m.k, pts: m.pts, away: !!m.away })),
    };
    if (q) {
      const x = q.qs[q.i], open = g.phase === 'ka' || g.phase === 'kend', soon = g.phase === 'kr';
      res.kv = {
        ps: q.ps, i: q.i, n: q.qs.length, end: q.end, secs: readTime(x), x2: q.i + 1 === q.qs.length, k: x.k, ...(!soon && { c: x.c }), q: soon ? '' : x.q, a: soon ? [] : x.a, inn: q.ps.some((p) => p.id === a.id), done: q.ans.map((y) => y.by), mine: q.ans.find((y) => y.by === a.id)?.to,
        ...(open && { r: x.r, f: x.f, ans: q.ans }), ...(g.phase === 'kend' && { all: q.qs.map((y) => ({ k: y.k, q: y.q, a: y.a[y.r], f: y.f, c: y.c })) }),
      };
    }
    if (r) {
      const inn = r.ps.some((p) => p.id === a.id), imp = r.imps.includes(a.id), end = g.phase === 'res', know = end || (inn && !imp);
      res.im = {
        topic: T[r.topic]?.n ?? '', ps: r.ps, first: r.first, inn, imp, voted: r.votes.map((x) => x.by), tie: r.tie, mine: r.votes.find((x) => x.by === a.id)?.to, out: r.out,
        ...(know && { w: r.w, mean: r.mean }), ...(imp && g.hint && { hint: r.hint }), ...(end && { imps: r.imps, win: r.win, votes: r.votes }),
      };
    }
    if (o) {
      const team = o.teams[o.turn % o.teams.length];
      // Slovo vidí ten, kto opisuje, a súperi, aby mohli dávať pozor. Kto háda, vidí len čas.
      const sees = g.phase === 'oplay' && (o.who === a.id || (o.teams.length === 2 && o.ps.length > 3 && o.ps.some((p) => p.id === a.id) && !team.includes(a.id)));
      res.op = {
        ps: o.ps, teams: o.teams, turn: o.turn, turns: o.turns, who: o.who, pts: o.pts, end: o.end, uk: miming(g), secs: length(g), i: o.list.length, good: o.list.filter((l) => l.ok).length, best: g.best, rec: !!o.rec,
        ...(sees && o.cur && { cur: { w: o.cur.w, mean: o.cur.mean } }), ...(g.phase === 'osum' && { list: o.list }),
      };
    }
    return res;
  },
});
/** Dlhá otázka dostane viac času na prečítanie. */
const readTime = (x: { q: string; a: string[] }) => (x.q.length + x.a.join('').length > 105 ? 20 : 15);
/** Pri striedaní sa jedno kolo opisuje a ďalšie ukazuje. */
const miming = (g: Room) => g.md === 'uk' || (g.md === 'st' && !!g.o && Math.floor(g.o.turn / g.o.teams.length) % 2 === 1);
/** Ukazovanie je pomalšie, má dve minúty. */
const length = (g: Room) => (miming(g) ? 120 : 60);

/** Nastavenie hry mení len ten, kto miestnosť vedie. */
export const set = mutation({
  args: { ...vKey, game: v.optional(vGame), on: v.optional(v.array(v.string())), hint: v.optional(v.boolean()), two: v.optional(v.boolean()), md: v.optional(vMode) },
  returns: v.union(v.null(), vBad),
  handler: async (ctx, { code, id, token, ...p }) => {
    const e = await enter(ctx, { code, id, token }); if ('error' in e) return e;
    if (e.g.host !== id || e.g.phase !== 'lobby') return null;
    if (p.on) { p.on = Object.keys(T).filter((k) => p.on!.includes(k)); if (!p.on.length) delete p.on; }
    await ctx.db.patch('rooms', e.g._id, { ...p, ...(p.md && p.md !== e.g.md && { best: undefined }), seen: Date.now() }); return null;
  },
});

async function start(ctx: MutationCtx, g: Room, all: Player[]): Promise<Bad | null> {
  // Kto je práve preč, do hry nejde. Po návrate naskočí ako neskorý hráč.
  const here = all.filter((m) => !m.away), n = here.length, ps = here.map((m) => ({ id: m.mid, k: m.k }));
  if (n < 2) return { error: 'Treba aspoň dvoch hráčov, ktorí sú práve tu.' };
  g = { ...g, why: undefined };
  if (g.game === 'im' && n < 3) return { error: 'Impostor potrebuje aspoň troch hráčov.' };
  const can = n < 3 ? (['kv', 'op'] as const) : (['kv', 'im', 'op'] as const), game = g.game === 'mix' ? can[dice(can.length)] : g.game;
  if (game === 'kv') {
    const { out, asked } = quiz(QN, g.asked ?? [], dice), end = Date.now() + READY * 1000;
    await put(ctx, g, { ...lobby, phase: 'kr', asked, q: { ps: ps.map((p) => ({ ...p, p: 0 })), i: 0, end, qs: out, ans: [] } });
    await ctx.scheduler.runAt(end, internal.room.ring, { room: g._id, seq: g.seq + 1 }); return null;
  }
  if (game === 'im') {
    const { q, used } = draw(g.on, g.used), mix = shuffle(ps);
    await put(ctx, g, { ...lobby, phase: 'talk', used, q: undefined, o: undefined, r: { ...q, ps, imps: mix.slice(0, g.two && n > 5 ? 2 : 1).map((p) => p.id), first: ps[dice(n)].id, votes: [] } });
  } else {
    // Vo dvojici sa hrá spolu proti rekordu, traja hrajú každý za seba, od štyroch ľudí sú dva náhodné tímy.
    const mix = shuffle(ps.map((p) => p.id)), teams = n > 3 ? [mix.filter((_, i) => i % 2 === 0), mix.filter((_, i) => i % 2 === 1)] : n === 2 ? [mix] : mix.map((id) => [id]);
    // Najviac šesť kôl, aby pri desiatich ľuďoch hra netrvala večnosť. Ukazovanie v trojici stačí raz dokola.
    const turns = n > 3 ? Math.min(6, 2 * Math.max(2, teams[0].length)) : n === 2 ? 4 : g.md === 'uk' ? 3 : 6;
    await put(ctx, g, { ...lobby, phase: 'oready', o: { ps, teams, turn: 0, turns, who: teams[0][0], did: [teams[0][0]], pts: teams.map(() => 0), end: 0, list: [] } });
  }
  return null;
}
async function award(ctx: MutationCtx, all: Player[], pts: (id: string) => number) {
  for (const m of all) { const p = pts(m.mid); if (p) await ctx.db.patch('players', m._id, { pts: m.pts + p }); }
}
/** Ukáže správnu odpoveď: 2 body za správnu, 1 navyše pre najrýchlejšieho, posledná otázka je za dvojnásobok. Po chvíli ide hra sama ďalej. */
async function reveal(ctx: MutationCtx, g: Room, q: NonNullable<Room['q']>) {
  const good = q.ans.filter((x) => x.to === q.qs[q.i].r).map((x) => x.by), end = Date.now() + SHOW * 1000, m = q.i + 1 === q.qs.length ? 2 : 1;
  await put(ctx, g, { phase: 'ka', q: { ...q, end, ps: q.ps.map((p) => (good.includes(p.id) ? { ...p, ok: (p.ok ?? 0) + 1, p: p.p + m * (good[0] === p.id && q.ps.length > 1 ? 3 : 2) } : p)) } });
  await ctx.scheduler.runAt(end, internal.room.ring, { room: g._id, seq: g.seq + 1 });
}
async function ask(ctx: MutationCtx, g: Room, q: NonNullable<Room['q']>, i: number) {
  const end = Date.now() + readTime(q.qs[i]) * 1000;
  await put(ctx, g, { phase: 'kq', q: { ...q, i, ans: [], end } });
  await ctx.scheduler.runAt(end, internal.room.ring, { room: g._id, seq: g.seq + 1 });
}
async function nextQ(ctx: MutationCtx, g: Room, all: Player[], q: NonNullable<Room['q']>) {
  if (q.i + 1 < q.qs.length) return ask(ctx, g, q, q.i + 1);
  // Do poradia večera: prvý 3, druhý 2, tretí 1. Tretie miesto sa ráta až od štyroch hráčov, vo dvojici dostane víťaz 2. Pri rovnosti majú všetci rovnako.
  const n = q.ps.length, prize = n > 3 ? [3, 2, 1] : n === 3 ? [3, 2] : [2];
  await award(ctx, all, (id) => { const me = q.ps.find((p) => p.id === id); return me?.p ? prize[q.ps.filter((p) => p.p > me.p).length] ?? 0 : 0; });
  await put(ctx, g, { phase: 'kend' });
}
/** Spočíta hlasy. Pri zhode sa raz hlasuje znova, len medzi tými na čele. Ak ani potom nie je jasno, impostor unikol. */
async function count(ctx: MutationCtx, g: Room, all: Player[], r: NonNullable<Room['r']>) {
  const n = r.ps.map((p) => ({ id: p.id, c: r.votes.filter((x) => x.to === p.id).length })), top = Math.max(...n.map((x) => x.c)), lead = n.filter((x) => x.c === top).map((x) => x.id);
  // Keď sú na čele len impostori, partia uhádla, aj keby mali obaja rovnako.
  if (top && lead.every((id) => r.imps.includes(id))) return put(ctx, g, { phase: 'last', r: { ...r, out: lead[0] } });
  if (lead.length > 1 && !r.tie) return put(ctx, g, { phase: 'vote', r: { ...r, tie: lead, votes: [] } });
  await award(ctx, all, (id) => (r.imps.includes(id) ? 2 : 0));
  await put(ctx, g, { phase: 'res', r: { ...r, out: lead.length > 1 ? undefined : lead[0], win: 'im' } });
}
/** Ukazuje alebo opisuje ten z tímu, kto to robil najmenej krát. */
const describer = (o: NonNullable<Room['o']>, turn: number) => { const c = (id: string) => (o.did ?? []).filter((x) => x === id).length; return [...o.teams[turn % o.teams.length]].sort((a, b) => c(a) - c(b))[0]; };
/** Koniec Opíš to!: víťazný tím 2 body, pri remíze 1, dvojica hrá spolu a má po bode. */
async function finish(ctx: MutationCtx, g: Room, all: Player[], o: NonNullable<Room['o']>, why?: string) {
  const top = Math.max(...o.pts), win = o.pts.flatMap((p, i) => (p === top ? [i] : [])), pair = o.teams.length === 1, rec = pair && !why && top > (g.best ?? 0);
  if (top) await award(ctx, all, (id) => (win.some((i) => o.teams[i].includes(id)) ? (win.length > 1 || pair ? 1 : 2) : 0));
  await put(ctx, g, { phase: 'oend', why, ...(rec && { best: top }), o: { ...o, list: [], cur: undefined, rec: rec && g.best !== undefined } });
}
async function nextTurn(ctx: MutationCtx, g: Room, all: Player[], o: NonNullable<Room['o']>, list: { ok: boolean; by?: string }[]) {
  // V trojici má bod ten, kto opisoval, aj ten, kto uhádol.
  const won = list.filter((l) => l.ok), pts = o.pts.map((p, i) => p + (i === o.turn % o.teams.length ? won.length : won.filter((l) => l.by && o.teams[i].includes(l.by)).length)), turn = o.turn + 1;
  if (turn >= o.turns) return finish(ctx, g, all, { ...o, pts });
  const who = describer(o, turn);
  await put(ctx, g, { phase: 'oready', o: { ...o, pts, turn, who, did: [...(o.did ?? []), who], list: [], cur: undefined } });
}

/** Odpovedali alebo hlasovali všetci, ktorí sú práve tu? */
const allIn = (ps: { id: string }[], done: { by: string }[], away: Set<string>) => ps.every((p) => away.has(p.id) || done.some((x) => x.by === p.id));
const vAct = v.union(...(['start', 'lobby', 'vote', 'pick', 'close', 'yes', 'no', 'go', 'word', 'flip', 'done', 'skip', 'host', 'ans', 'next'] as const).map((x) => v.literal(x)));
/** Jedno ťuknutie v hre. seq je obrazovka, na ktorej hráč ťukol. Oneskorené ťuknutie sa ticho zahodí. */
export const act = mutation({
  args: { ...vKey, a: vAct, seq: v.number(), who: v.optional(v.string()), i: v.optional(v.number()), ok: v.optional(v.boolean()) },
  returns: v.union(v.null(), vBad),
  handler: async (ctx, { a, seq, who, i, ok, ...key }): Promise<Bad | null> => {
    const e = await enter(ctx, key); if ('error' in e) return e;
    const { g, all, me } = e, { q, r, o, phase } = g, host = g.host === me.mid, away = new Set(all.filter((m) => m.away).map((m) => m.mid));
    if (a === 'host') {
      const h = all.find((m) => m.mid === g.host);
      if (h && !h.away && !host) return { error: `Hru vedie ${h.k}. Prevziať ju môžeš, keď bude preč.` };
      await ctx.db.patch('rooms', g._id, { host: me.mid, seen: Date.now() }); return null;
    }
    if (seq !== g.seq) return null;
    if (a === 'start' && host && ['lobby', 'res', 'oend', 'kend'].includes(phase)) return start(ctx, g, all);
    if (a === 'lobby' && host) { await put(ctx, g, lobby); return null; }
    if (q) {
      // Platí prvá odpoveď. Keď odpovedali všetci, nečaká sa na čas.
      if (a === 'ans' && phase === 'kq' && i !== undefined && q.qs[q.i].a[i] !== undefined && q.ps.some((p) => p.id === me.mid) && !q.ans.some((x) => x.by === me.mid)) {
        const nq = { ...q, ans: [...q.ans, { by: me.mid, to: i }] };
        if (allIn(q.ps, nq.ans, away)) await reveal(ctx, g, nq); else await ctx.db.patch('rooms', g._id, { q: nq, seen: Date.now() });
      }
      if (a === 'next' && host && phase === 'ka') await nextQ(ctx, g, all, q);
    }
    if (r) {
      const inn = r.ps.some((p) => p.id === me.mid);
      if (a === 'vote' && host && phase === 'talk') await put(ctx, g, { phase: 'vote' });
      if (a === 'pick' && inn && phase === 'vote' && who !== me.mid && r.ps.some((p) => p.id === who) && (!r.tie || r.tie.includes(who!))) {
        const nr = { ...r, votes: [...r.votes.filter((x) => x.by !== me.mid), { by: me.mid, to: who! }] };
        if (allIn(r.ps, nr.votes, away)) await count(ctx, g, all, nr); else await ctx.db.patch('rooms', g._id, { r: nr, seen: Date.now() });
      }
      if (a === 'close' && host && phase === 'vote') {
        if (r.votes.length * 2 <= r.ps.filter((p) => !away.has(p.id)).length) return { error: 'Najprv musí zahlasovať viac ako polovica z vás.' };
        await count(ctx, g, all, r);
      }
      if ((a === 'yes' || a === 'no') && phase === 'last' && inn && !r.imps.includes(me.mid)) {
        // Odhalenie: každý z partie má bod a kto hlasoval správne, ešte jeden. Keď impostor slovo uhádne, bod má on a tí, čo ho odhalili.
        const sharp = (id: string) => r.votes.some((x) => x.by === id && r.imps.includes(x.to));
        await award(ctx, all, (id) => (!r.ps.some((p) => p.id === id) ? 0 : a === 'yes' ? (r.imps.includes(id) || sharp(id) ? 1 : 0) : r.imps.includes(id) ? 0 : sharp(id) ? 2 : 1));
        await put(ctx, g, { phase: 'res', r: { ...r, win: a === 'yes' ? 'im' : 'all' } });
      }
    }
    if (o) {
      const mine = o.who === me.mid;
      if (a === 'go' && mine && phase === 'oready') {
        const { q: w, used } = draw(g.on, g.used, [], miming(g)), end = Date.now() + length(g) * 1000;
        await put(ctx, g, { phase: 'oplay', used, o: { ...o, list: [], cur: { w: w.w, mean: w.mean, ok: false }, end } });
        await ctx.scheduler.runAt(end, internal.room.ring, { room: g._id, seq: g.seq + 1 });
      }
      if (a === 'word' && mine && phase === 'oplay' && o.cur && i === o.list.length && Date.now() < o.end) {
        if (ok && o.teams.length === 3 && (who === o.who || !o.ps.some((p) => p.id === who))) return null;
        const list = [...o.list, { ...o.cur, ok: !!ok, ...(ok && o.teams.length === 3 && { by: who }) }], { q: w, used } = draw(g.on, g.used, list.map((l) => l.w), miming(g));
        await ctx.db.patch('rooms', g._id, { used, o: { ...o, list, cur: { w: w.w, mean: w.mean, ok: false } } });
      }
      if (a === 'flip' && (mine || host) && phase === 'osum' && i !== undefined && o.list[i]) await ctx.db.patch('rooms', g._id, { o: { ...o, list: o.list.map((l, j) => (j === i ? { ...l, ok: !!ok, by: ok && o.teams.length === 3 ? who : undefined } : l)) } });
      if (a === 'done' && (mine || host) && phase === 'osum') await nextTurn(ctx, g, all, o, o.list);
      if (a === 'skip' && host && phase === 'oready') await nextTurn(ctx, g, all, o, []);
    }
    return null;
  },
});
/** Čas vypršal alebo sa dočítala odpoveď v kvíze. V Opíš to!: posledné slovo ostane v zozname, ak ho stihli, dá sa doň ťuknúť. */
export const ring = internalMutation({
  args: { room: v.id('rooms'), seq: v.number() }, returns: v.null(),
  handler: async (ctx, { room, seq }) => {
    const g = await ctx.db.get('rooms', room);
    if (g?.q && g.seq === seq && g.phase === 'kr') await ask(ctx, g, g.q, 0);
    if (g?.q && g.seq === seq && g.phase === 'kq') await reveal(ctx, g, g.q);
    if (g?.q && g.seq === seq && g.phase === 'ka') await nextQ(ctx, g, await people(ctx, g), g.q);
    if (g?.o && g.seq === seq && g.phase === 'oplay') await put(ctx, g, { phase: 'osum', o: { ...g.o, list: g.o.cur ? [...g.o.list, g.o.cur] : g.o.list, cur: undefined } });
    return null;
  },
});

/** Mobil sa hlási, že je tu. Kto sa dlho neozval, je preč: hra naňho nečaká a vedenie prejde na iného. */
export const ping = mutation({
  args: vKey, returns: v.null(),
  handler: async (ctx, a) => {
    const e = await enter(ctx, a); if ('error' in e) return null;
    const { g, me } = e, now = Date.now(); await ctx.db.patch('players', me._id, { seen: now, away: false });
    // Po návrate naskočí späť do rozohraného kvízu.
    if (me.away && g.q && g.phase !== 'kend' && !g.q.ps.some((p) => p.id === me.mid)) { g.q = { ...g.q, ps: [...g.q.ps, { id: me.mid, k: me.k, p: 0 }] }; await ctx.db.patch('rooms', g._id, { q: g.q }); }
    const gone = e.all.filter((m) => m !== me && !m.away && m.seen && now - m.seen > AWAY); if (!gone.length) return null;
    for (const m of gone) await ctx.db.patch('players', m._id, { away: true });
    const all = e.all.map((m) => (m === me ? { ...m, away: false } : gone.includes(m) ? { ...m, away: true } : m)), away = new Set(all.filter((m) => m.away).map((m) => m.mid));
    if (away.has(g.host)) await ctx.db.patch('rooms', g._id, { host: all.find((m) => !m.away)!.mid });
    if (g.q && g.phase === 'kq' && allIn(g.q.ps, g.q.ans, away)) await reveal(ctx, g, g.q);
    if (g.r && g.phase === 'vote' && allIn(g.r.ps, g.r.votes, away)) await count(ctx, g, all, g.r);
    return null;
  },
});

/** Odchod. Kto miestnosť vedie, môže odobrať aj iného. Rozohrané kolo pokračuje, ak je s kým. */
export const leave = mutation({
  args: { ...vKey, who: v.optional(v.string()) }, returns: v.union(v.null(), vBad),
  handler: async (ctx, { who, ...a }) => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const { g } = e, m = who ? e.all.find((x) => x.mid === who) : e.me; if (!m) return null;
    if (m.mid !== a.id && g.host !== a.id) return { error: 'Odobrať hráča môže len ten, kto miestnosť vedie.' };
    await ctx.db.delete('players', m._id);
    const all = e.all.filter((x) => x !== m); if (!all.length) { await ctx.db.delete('rooms', g._id); return null; }
    const host = g.host === m.mid ? (all.find((x) => !x.away) ?? all[0]).mid : g.host; if (host !== g.host) await ctx.db.patch('rooms', g._id, { host });
    const { q, r, o } = g, away = new Set(all.filter((x) => x.away).map((x) => x.mid));
    if (q && g.phase !== 'kend' && q.ps.some((p) => p.id === m.mid)) {
      const nq = { ...q, ps: q.ps.filter((p) => p.id !== m.mid), ans: q.ans.filter((x) => x.by !== m.mid) };
      if (g.phase === 'kq' && nq.ps.length && allIn(nq.ps, nq.ans, away)) await reveal(ctx, g, nq); else await ctx.db.patch('rooms', g._id, { q: nq });
    }
    if (r && r.ps.some((p) => p.id === m.mid) && g.phase !== 'res') {
      const ps = r.ps.filter((p) => p.id !== m.mid), nr = { ...r, ps, first: r.first === m.mid ? ps[0]?.id : r.first, tie: r.tie?.filter((x) => x !== m.mid), votes: r.votes.filter((x) => x.by !== m.mid && x.to !== m.mid) };
      // Odhalený impostor sa odchodom nezachráni, partia má body.
      if (g.phase === 'last' && r.out === m.mid) { await award(ctx, all, (id) => (r.imps.includes(id) || !ps.some((p) => p.id === id) ? 0 : 1)); await put(ctx, g, { phase: 'res', r: { ...r, win: 'all' } }); }
      else if (g.phase === 'last') await ctx.db.patch('rooms', g._id, { r: { ...nr, votes: r.votes } });
      else if (ps.length < 3 || r.imps.includes(m.mid)) await put(ctx, g, { ...lobby, why: r.imps.includes(m.mid) ? `Odišiel impostor: ${m.k}.` : quit(m.k) });
      else if (g.phase === 'vote' && nr.tie && nr.tie.length < 2) await put(ctx, g, { r: { ...nr, tie: undefined, votes: [] } });
      else if (g.phase === 'vote' && allIn(ps, nr.votes, away)) await count(ctx, g, all, nr);
      else await ctx.db.patch('rooms', g._id, { r: nr });
    }
    if (o && o.ps.some((p) => p.id === m.mid) && g.phase !== 'oend') {
      const two = o.teams.length === 2, teams = o.teams.map((t) => t.filter((id) => id !== m.mid)), no = { ...o, teams, ps: o.ps.filter((p) => p.id !== m.mid) };
      // Tím s jediným hráčom dostane posilu z väčšieho. Keď sa hrať nedá, platí skóre, ktoré už padlo.
      const lone = teams.findIndex((t) => t.length < 2), help = two && lone >= 0 ? teams[1 - lone].filter((id) => id !== o.who).at(-1) : undefined;
      if (two && lone >= 0 && help && no.ps.length > 3) no.teams = teams.map((t, i) => (i === lone ? [...t, help] : t.filter((id) => id !== help)));
      if (no.ps.length < (two ? 4 : 3)) await finish(ctx, g, all, no, quit(m.k));
      else if (o.who === m.mid && g.phase !== 'osum') { const who = describer(no, o.turn); await put(ctx, g, { phase: 'oready', o: { ...no, who, did: [...(o.did ?? []), who], list: [], cur: undefined } }); }
      else await ctx.db.patch('rooms', g._id, { o: no });
    }
    return null;
  },
});

export const sweep = internalMutation({
  args: {}, returns: v.null(),
  handler: async (ctx) => {
    for (const g of await ctx.db.query('rooms').withIndex('by_seen', (q) => q.lt('seen', Date.now() - KEEP)).take(200)) {
      for (const m of await people(ctx, g)) await ctx.db.delete('players', m._id);
      await ctx.db.delete('rooms', g._id);
    }
    return null;
  },
});
