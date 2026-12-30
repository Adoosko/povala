import { v } from 'convex/values';
import { components } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { internalMutation, type MutationCtx } from './_generated/server';
import { setPassword } from './mail';
import { erase } from './users';

// Pre autora hry. Spúšťa sa len v Convex dashboarde: Functions, admin, Run function.
async function find(ctx: MutationCtx, prezyvka: string) {
  const id = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username: prezyvka });
  if (!id) throw new Error('Takáto prezývka tu nie je.');
  return id as Id<'users'>;
}
/** Nastaví hráčovi nové heslo, keď nemá pri účte e-mail. Vráti "ok" alebo dôvod. */
export const noveHeslo = internalMutation({
  args: { prezyvka: v.string(), heslo: v.string() },
  returns: v.string(),
  handler: async (ctx, { prezyvka, heslo }) => (await setPassword(ctx, await find(ctx, prezyvka), heslo)) ?? 'ok',
});
/** Zmení, čo hráčovi svieti v rebríčku. Prihlasuje sa ďalej pôvodnou prezývkou. */
export const premenovat = internalMutation({
  args: { prezyvka: v.string(), nova: v.string() },
  returns: v.string(),
  handler: async (ctx, { prezyvka, nova }) => { await ctx.db.patch('users', await find(ctx, prezyvka), { nick: nova }); return 'ok'; },
});
/** Zmaže hráča aj s výsledkami. */
export const zmazat = internalMutation({
  args: { prezyvka: v.string() },
  returns: v.string(),
  handler: async (ctx, { prezyvka }) => { await erase(ctx, await find(ctx, prezyvka)); return 'ok'; },
});
