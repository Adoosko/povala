import { v } from 'convex/values';
import { components, internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { action, env, internalMutation, mutation, type MutationCtx } from './_generated/server';
import { currentUser, mailOn, signOutEverywhere } from './users';

// E-mail je dobrovoľný a slúži len na obnovu hesla. Kód platí 15 minút, dá sa skúsiť 5-krát, poslať sa dá 3-krát za hodinu.
const TTL = 15 * 6e4, TRIES = 5, PER_HOUR = 3, PER_DAY = 90, ADD_PER_DAY = 60; // zvyšok dňa ostáva na obnovu hesla
const vKind = v.union(v.literal('add'), v.literal('reset'));
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const mailOk = (s: string) => s.length <= 254 && /^[^\s@<>",;]+@[^\s@<>",;[\]]+\.[^\s@<>",;.]{2,}$/.test(s) && /^[\x21-\x7e]+$/.test(s);

export const prepare = internalMutation({
  args: { kind: vKind, email: v.optional(v.string()), nick: v.optional(v.string()), code: v.string() },
  returns: v.union(v.object({ to: v.string() }), v.object({ error: v.string() })),
  handler: async (ctx, { kind, email, nick, code }) => {
    let user: Doc<'users'> | null = null, to = email;
    if (kind === 'add') user = await currentUser(ctx);
    else { user = await byNick(ctx, nick ?? ''); to = user?.email; }
    if (!user || !to) return { error: 'none' };
    const now = Date.now(), old = await ctx.db.query('codes').withIndex('by_user_kind', (q) => q.eq('user', user._id).eq('kind', kind)).order('desc').take(PER_HOUR);
    if (old.length === PER_HOUR && old[PER_HOUR - 1]._creationTime > now - 36e5) return { error: 'slow' };
    const day = await ctx.db.query('codes').withIndex('by_creation_time', (q) => q.gt('_creationTime', now - 864e5)).take(PER_DAY);
    if (day.length === PER_DAY || (kind === 'add' && day.filter((c) => c.kind === 'add').length >= ADD_PER_DAY)) return { error: 'slow' };
    for (const c of old) if (c.exp) await ctx.db.patch('codes', c._id, { exp: 0 }); // platí len posledný kód
    await ctx.db.insert('codes', { user: user._id, kind, email: to, hash: await sha(`${user._id}:${code}`), exp: now + TTL, tries: 0 });
    return { to };
  },
});

async function byNick(ctx: MutationCtx, nick: string) {
  const id = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username: nick.trim() });
  return id ? await ctx.db.get('users', id as Id<'users'>) : null;
}

async function send(to: string, code: string, kind: 'add' | 'reset') {
  const why = kind === 'add' ? 'Týmto kódom potvrdíš e-mail v hre Povala' : 'Týmto kódom si nastavíš nové heslo v hre Povala';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: `${code} je tvoj kód do Povaly`, text: `${why}:\n\n${code}\n\nPlatí 15 minút. Ak si o kód nepožiadal/a, e-mail pokojne zmaž.` }),
  });
  if (!res.ok) console.error('Resend', res.status);
  return res.ok;
}

/** Pošle kód: buď na novú adresu prihláseného hráča, alebo na overenú adresu podľa prezývky. */
export const start = action({
  args: { kind: vKind, email: v.optional(v.string()), nick: v.optional(v.string()) },
  returns: v.union(v.literal('sent'), v.literal('bad'), v.literal('slow'), v.literal('fail')),
  handler: async (ctx, { kind, email, nick }): Promise<'sent' | 'bad' | 'slow' | 'fail'> => {
    if (!mailOn()) return 'fail';
    const to = email?.trim();
    if (kind === 'add' && (!to || !mailOk(to))) return 'bad';
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0');
    const r: { to: string } | { error: string } = await ctx.runMutation(internal.mail.prepare, { kind, code, ...(to && { email: to }), ...(nick && { nick }) });
    const ok = 'to' in r && (await send(r.to, code, kind));
    // Pri obnove sa nikdy neprezradí, či prezývka existuje a či má e-mail.
    if (kind === 'reset') return 'sent';
    return 'error' in r ? (r.error === 'slow' ? 'slow' : 'fail') : ok ? 'sent' : 'fail';
  },
});

async function check(ctx: MutationCtx, user: Doc<'users'>, kind: 'add' | 'reset', code: string) {
  const c = await ctx.db.query('codes').withIndex('by_user_kind', (q) => q.eq('user', user._id).eq('kind', kind)).order('desc').first();
  if (!c || c.exp < Date.now() || c.tries >= TRIES) return null;
  if (c.hash === (await sha(`${user._id}:${code.replace(/\s/g, '')}`))) return c;
  await ctx.db.patch('codes', c._id, { tries: c.tries + 1 });
  return null;
}

/** Potvrdí e-mail kódom. */
export const confirm = mutation({
  args: { code: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { code }) => {
    const user = await currentUser(ctx), c = user && (await check(ctx, user, 'add', code));
    if (!user || !c) return false;
    await ctx.db.patch('codes', c._id, { exp: 0 });
    await ctx.db.patch('users', user._id, { email: c.email });
    return true;
  },
});
export const forget = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => { const user = await currentUser(ctx); if (user) await ctx.db.patch('users', user._id, { email: undefined }); return null; },
});

/** Nové heslo po overení kódu z e-mailu. Všetky staré prihlásenia sa zrušia. */
export const reset = mutation({
  args: { nick: v.string(), code: v.string(), password: v.string() },
  returns: v.union(v.literal('ok'), v.literal('code'), v.literal('short'), v.literal('weak')),
  handler: async (ctx, { nick, code, password }) => {
    const user = await byNick(ctx, nick), c = user && (await check(ctx, user, 'reset', code));
    if (!user || !c) return 'code';
    const bad = await setPassword(ctx, user._id, password);
    if (bad) return bad;
    await ctx.db.patch('codes', c._id, { exp: 0 });
    return 'ok';
  },
});

/** Volať len po dôkaze, že ide o majiteľa účtu (kód z e-mailu alebo ručne autor hry v dashboarde). */
export async function setPassword(ctx: MutationCtx, userId: Id<'users'>, password: string): Promise<null | 'short' | 'weak'> {
  const r = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, { userId, password, minimumLength: 10 });
  if (!r.success) return r.userError.error === 'PASSWORD_TOO_SHORT' ? 'short' : 'weak';
  await signOutEverywhere(ctx, userId);
  return null;
}

export const sweep = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => { for (const c of await ctx.db.query('codes').withIndex('by_creation_time', (q) => q.lt('_creationTime', Date.now() - 2 * 864e5)).take(1000)) await ctx.db.delete('codes', c._id); return null; },
});
