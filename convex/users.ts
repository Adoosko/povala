import { ConvexError, v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';
import { components, internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { env, internalMutation, mutation, query, type MutationCtx, type QueryCtx } from './_generated/server';
import { mayCreate } from './limit';
import { nickError } from './nick';

export const createUser = internalMutation({
  args: { method: v.object({ name: v.literal('usernamePassword'), profile: v.object({}) }) },
  returns: v.id('users'),
  handler: async (ctx) => {
    // Brzda proti hromadnému zakladaniu účtov.
    if (!(await mayCreate(ctx, 'users'))) throw new ConvexError('Priveľa nových hráčov naraz, skús to o hodinu.');
    return await ctx.db.insert('users', {});
  },
});

export async function currentUser(ctx: QueryCtx | MutationCtx): Promise<Doc<'users'> | null> {
  const id = await getAuthUserId(ctx);
  return id && (await ctx.db.get('users', id));
}

/** Prezývka do tabuľky. Tá, ktorá neprejde pravidlami, sa nahradí neutrálnou. */
export async function nickOf(ctx: MutationCtx, user: Doc<'users'>): Promise<string> {
  if (user.nick) return user.nick;
  const name = await ctx.runQuery(components.authUsername.public.getUsername, { userId: user._id });
  const nick = name && !nickError(name) ? name : `Hráč ${1000 + Math.floor(Math.random() * 9000)}`;
  await ctx.db.patch('users', user._id, { nick });
  return nick;
}

const mask = (e: string) => e.replace(/^(.)[^@]*/, '$1•••');

export const me = query({
  args: {},
  returns: v.union(v.null(), v.object({ nick: v.string(), email: v.union(v.string(), v.null()), mail: v.boolean() })),
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return null;
    const nick = user.nick ?? (await ctx.runQuery(components.authUsername.public.getUsername, { userId: user._id })) ?? 'Hráč';
    return { nick, email: user.email ? mask(user.email) : null, mail: mailOn() };
  },
});

/** Bez kľúča na posielanie sa e-mail v hre vôbec neponúka. */
export const mailOn = () => !!env.RESEND_API_KEY && !!env.MAIL_FROM;
export const mail = query({ args: {}, returns: v.boolean(), handler: async () => mailOn() });

export async function signOutEverywhere(ctx: MutationCtx, userId: Id<'users'>) {
  const list = await ctx.runQuery(components.auth.public.listSessions, { userId });
  if (list.length) await ctx.runMutation(components.auth.public.revokeSessions, { sessionIds: list.map((s: { sessionId: string }) => s.sessionId) });
}

/** Zmaže účet, výsledky aj e-mail. */
export async function erase(ctx: MutationCtx, userId: Id<'users'>) {
  await signOutEverywhere(ctx, userId);
  // Knižnica nevie heslo zmazať, preto sa prepíše náhodným.
  await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, { userId, password: [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, '0')).join(''), minimumLength: 10 });
  await ctx.runMutation(components.authUsername.public.deleteUsername, { userId });
  if (await ctx.db.get('users', userId)) await ctx.db.delete('users', userId);
  await ctx.runMutation(internal.users.eraseRows, { userId });
}
export const eraseRows = internalMutation({
  args: { userId: v.id('users') },
  returns: v.null(),
  handler: async (ctx, { userId }) => {
    const scores = await ctx.db.query('scores').withIndex('by_user_day', (q) => q.eq('user', userId)).take(400);
    const totals = await ctx.db.query('totals').withIndex('by_user_period', (q) => q.eq('user', userId)).take(400);
    const codes = await ctx.db.query('codes').withIndex('by_user_kind', (q) => q.eq('user', userId)).take(400);
    for (const r of scores) await ctx.db.delete('scores', r._id);
    for (const r of totals) await ctx.db.delete('totals', r._id);
    for (const r of codes) await ctx.db.delete('codes', r._id);
    if (scores.length === 400 || totals.length === 400 || codes.length === 400) await ctx.scheduler.runAfter(0, internal.users.eraseRows, { userId });
    return null;
  },
});
export const leave = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user) await erase(ctx, user._id);
    return null;
  },
});
