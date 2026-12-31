import { v, type Infer } from 'convex/values';
import type { Doc } from './_generated/dataModel';
import { internal } from './_generated/api';
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from './_generated/server';
import { today } from './day';
import { mayCreate } from './limit';
import { nickError } from './nick';

// Rodina alebo partia: uzavretá skupina do 12 ľudí, vstup len s kódom, bez účtu a bez hesla.
// Ukladá sa prezývka, svetlá za deň a odtlačok tajného kľúča. Kód, id a kľúč vyrobí prehliadač, lebo mutácia nemá bezpečnú náhodu.
// Skupina bez hry zmizne po 120 dňoch, výsledky po 30.
const MAX = 12, GROUP_DAYS = 120, KEEP = 30, DAY = 864e5;
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

const vKey = { code: v.string(), id: v.string(), token: v.string() };
const vBad = v.object({ error: v.string(), gone: v.optional(v.boolean()) });
const vRow = v.union(v.null(), v.object({ l: v.string(), lv: v.number(), b: v.number(), p: v.number() }));
const vBoard = v.object({
  today: v.number(), days: v.array(v.number()), done: v.boolean(), spolu: v.number(),
  members: v.array(v.object({ id: v.string(), k: v.string(), me: v.boolean(), owner: v.boolean(), played: v.boolean(), rows: v.array(vRow) })),
});
type Bad = Infer<typeof vBad>;
type Ctx = QueryCtx | MutationCtx;
const GONE: Bad = { error: 'Takáto partia tu už nie je.', gone: true }, OUT: Bad = { error: 'Do tejto partie už nepatríš.', gone: true };

const group = (ctx: Ctx, code: string) => ctx.db.query('families').withIndex('by_code', (q) => q.eq('code', code)).unique();
/** Od najstaršieho. Prvý v poradí je zakladateľ, pri jeho odchode ním je ďalší. */
const people = (ctx: Ctx, g: Doc<'families'>) => ctx.db.query('members').withIndex('by_family', (q) => q.eq('family', g._id)).take(MAX + 1);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

async function enter(ctx: Ctx, a: { code: string; id: string; token: string }) {
  const g = await group(ctx, a.code); if (!g) return OUT;
  const all = await people(ctx, g), me = all.find((m) => m.mid === a.id);
  return me && me.hash === (await sha(a.token)) ? { g, all, me } : OUT;
}
const shape = (a: { code: string; id: string; token: string }) => /^[A-HJKMNP-Z2-9]{10}$/.test(a.code) && /^[\w-]{8}$/.test(a.id) && /^[\w-]{32}$/.test(a.token);
const taken = (all: Doc<'members'>[], k: string, but?: string) => all.some((m) => m.mid !== but && m.k.toLowerCase() === k.toLowerCase());

/** Založí skupinu (make) alebo do nej vstúpi. */
export const join = mutation({
  args: { ...vKey, nick: v.string(), make: v.boolean() },
  returns: v.union(v.object({ ok: v.literal(true) }), vBad),
  handler: async (ctx, { nick, make, ...a }): Promise<{ ok: true } | Bad> => {
    if (!shape(a)) return GONE;
    const k = clean(nick), bad = nickError(k, true); if (bad) return { error: bad };
    let g = await group(ctx, a.code);
    if (make) {
      if (g) return { error: 'Skús to ešte raz.' };
      if (!(await mayCreate(ctx, 'families'))) return { error: 'Zakladá sa priveľa partií naraz. Skús to o hodinu.' };
      g = await ctx.db.get('families', await ctx.db.insert('families', { code: a.code, seen: today(), days: [] }));
    }
    if (!g) return GONE;
    const all = await people(ctx, g);
    if (all.length >= MAX) return { error: 'Už je vás dvanásť, viac sa sem nezmestí.' };
    if (taken(all, k) || all.some((m) => m.mid === a.id)) return { error: 'Túto prezývku tu už niekto má.' };
    await ctx.db.insert('members', { family: g._id, mid: a.id, k, hash: await sha(a.token) });
    return { ok: true };
  },
});

/** Zapíše dnešok alebo včerajšok. Svetlá platia z prvého zápisu, neskôr sa dá len doplniť bleskovka a hlavolam. */
export const save = mutation({
  args: { ...vKey, n: v.number(), l: v.string(), lv: v.number(), b: v.number(), p: v.number() },
  returns: v.union(v.literal('ok'), v.literal('late'), v.literal('bad'), vBad),
  handler: async (ctx, a) => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const t = today(), int = (x: number, lo: number, hi: number) => Number.isInteger(x) && x >= lo && x <= hi;
    if (a.n < 1 || (a.n !== t && a.n !== t - 1)) return 'late';
    if (!/^[0-3]{5}$/.test(a.l) || !int(a.lv, 1, 3) || !int(a.b, -1, 12) || !int(a.p, -1, 6)) return 'bad';
    const had = await ctx.db.query('lights').withIndex('by_family_day', (q) => q.eq('family', e.g._id).eq('day', a.n)).take(MAX * 3), mine = had.find((r) => r.mid === a.id);
    if (mine) { if ((mine.b < 0 && a.b >= 0) || (mine.p < 0 && a.p >= 0)) await ctx.db.patch('lights', mine._id, { b: mine.b < 0 ? a.b : mine.b, p: mine.p < 0 ? a.p : mine.p }); }
    else await ctx.db.insert('lights', { family: e.g._id, day: a.n, mid: a.id, l: a.l, lv: a.lv, b: a.b, p: a.p });
    // Spoločná séria: deň sa ráta, keď svietia aspoň dvaja.
    const both = had.length + (mine ? 0 : 1) > 1 && !e.g.days.includes(a.n);
    if (both || e.g.seen !== t) await ctx.db.patch('families', e.g._id, { seen: t, ...(both && { days: [...e.g.days, a.n].sort((x, y) => x - y).slice(-500) }) });
    return 'ok';
  },
});

/** Koľko dní po sebe svietili aspoň dvaja. Dnešok ešte môže chýbať. */
export function together(days: number[], t: number) {
  const s = new Set(days); let k = s.has(t) ? t : t - 1, c = 0;
  while (s.has(k--)) c++;
  return c;
}

/** Týždeň od pondelka. Dnešné svetlá ostatných vidí len ten, kto už dnes dohral. */
export const board = query({
  args: vKey, returns: v.union(vBoard, vBad),
  handler: async (ctx, a) => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const t = today(), days: number[] = []; for (let k = Math.max(1, Math.floor(t / 7) * 7); k <= t; k++) days.push(k);
    const res = await ctx.db.query('lights').withIndex('by_family_day', (q) => q.eq('family', e.g._id).gte('day', days[0]).lte('day', t)).take(MAX * 21);
    const at = (mid: string, k: number) => res.find((r) => r.mid === mid && r.day === k), done = !!at(a.id, t);
    return {
      today: t, days, done, spolu: together(e.g.days, t),
      members: e.all.map((m, i) => ({
        id: m.mid, k: m.k, me: m.mid === a.id, owner: i === 0, played: !!at(m.mid, t),
        rows: days.map((k) => { const r = k < t || done ? at(m.mid, k) : undefined; return r ? { l: r.l, lv: r.lv, b: r.b, p: r.p } : null; }),
      })),
    };
  },
});

export const rename = mutation({
  args: { ...vKey, nick: v.string() }, returns: v.union(v.null(), vBad),
  handler: async (ctx, a) => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const k = clean(a.nick), bad = nickError(k, true); if (bad) return { error: bad };
    if (taken(e.all, k, a.id)) return { error: 'Túto prezývku tu už niekto má.' };
    await ctx.db.patch('members', e.me._id, { k }); return null;
  },
});

/** Odchod zo skupiny aj s výsledkami. Zakladateľ môže odobrať aj iného. */
export const leave = mutation({
  args: { ...vKey, who: v.optional(v.string()) }, returns: v.union(v.null(), vBad),
  handler: async (ctx, { who, ...a }) => {
    const e = await enter(ctx, a); if ('error' in e) return e;
    const m = who ? e.all.find((x) => x.mid === who) : e.me; if (!m) return null;
    if (m.mid !== a.id && e.all[0].mid !== a.id) return { error: 'Odobrať člena môže len ten, kto partiu založil.' };
    for (const r of await ctx.db.query('lights').withIndex('by_family_day', (q) => q.eq('family', e.g._id)).take(MAX * 60)) if (r.mid === m.mid) await ctx.db.delete('lights', r._id);
    await ctx.db.delete('members', m._id);
    if (e.all.length === 1) await drop(ctx, e.g);
    return null;
  },
});

async function drop(ctx: MutationCtx, g: Doc<'families'>) {
  for (const r of await ctx.db.query('lights').withIndex('by_family_day', (q) => q.eq('family', g._id)).take(MAX * 60)) await ctx.db.delete('lights', r._id);
  for (const m of await people(ctx, g)) await ctx.db.delete('members', m._id);
  await ctx.db.delete('families', g._id);
}
/** Raz za deň uprace staré výsledky a opustené skupiny. */
export const sweep = internalMutation({
  args: {}, returns: v.null(),
  handler: async (ctx) => {
    const old = await ctx.db.query('lights').withIndex('by_creation_time', (q) => q.lt('_creationTime', Date.now() - KEEP * DAY)).take(2000);
    for (const r of old) await ctx.db.delete('lights', r._id);
    const left = old.length < 2000 ? await ctx.db.query('families').withIndex('by_seen', (q) => q.lt('seen', today() - GROUP_DAYS)).take(20) : [];
    for (const g of left) await drop(ctx, g);
    if (old.length === 2000 || left.length === 20) await ctx.scheduler.runAfter(0, internal.family.sweep, {}); // plná dávka, zvyšok hneď
    return null;
  },
});
