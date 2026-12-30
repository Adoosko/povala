import { v } from 'convex/values';
import type { Doc, Id } from './_generated/dataModel';
import { mutation, query } from './_generated/server';
import { today, weekOf } from './day';
import { currentUser, nickOf } from './users';

const TOP = 50, FAR = 1000;
const vRow = v.object({ rank: v.number(), nick: v.string(), pts: v.number(), days: v.number(), me: v.boolean() });

/** Prvých 50 a miesto prihláseného hráča. Deň posiela hra, dotaz sám hodiny nečíta. */
export const top = query({
  args: { kind: v.union(v.literal('day'), v.literal('week'), v.literal('all')), day: v.number() },
  returns: v.object({ rows: v.array(vRow), me: v.union(v.null(), vRow), far: v.boolean() }),
  handler: async (ctx, { kind, day }) => {
    const user = await currentUser(ctx), period = kind === 'all' ? 'all' : `w${weekOf(day)}`;
    type Hit = { user: Id<'users'>; pts: number; days?: number };
    const list = (min: number | null, n: number): Promise<Hit[]> => kind === 'day'
      ? ctx.db.query('scores').withIndex('by_day_pts', (q) => { const a = q.eq('day', day); return min === null ? a : a.gt('pts', min); }).order('desc').take(n)
      : ctx.db.query('totals').withIndex('by_period_pts', (q) => { const a = q.eq('period', period); return min === null ? a : a.gt('pts', min); }).order('desc').take(n);
    const hits = await list(null, TOP);
    const people = await Promise.all(hits.map((h) => ctx.db.get('users', h.user)));
    // Rovnaké body = rovnaké miesto.
    let rank = 0;
    const rows = hits.map((h, i) => { if (!i || hits[i - 1].pts !== h.pts) rank = i + 1; return { rank, nick: people[i]?.nick ?? 'Hráč', pts: h.pts, days: h.days ?? 1, me: h.user === user?._id }; });
    let me = rows.find((r) => r.me) ?? null, far = false;
    if (user && !me) {
      const own: Doc<'scores'> | Doc<'totals'> | null = kind === 'day'
        ? await ctx.db.query('scores').withIndex('by_user_day', (q) => q.eq('user', user._id).eq('day', day)).unique()
        : await ctx.db.query('totals').withIndex('by_user_period', (q) => q.eq('user', user._id).eq('period', period)).unique();
      if (own) { const above = (await list(own.pts, FAR)).length; far = above === FAR; me = { rank: above + 1, nick: user.nick ?? 'Ty', pts: own.pts, days: 'days' in own ? own.days : 1, me: true }; }
    }
    return { rows, me, far };
  },
});

/** Najviac bodov, ktoré sa s takýmito svetlami dajú získať. Hrubá brzda proti vymysleným číslam. */
export function cap(lights: string) {
  const full = [...lights].filter((c) => c === '3').length, rest = [...lights].reduce((a, c) => a + (c === '3' ? 0 : +c), 0);
  return full * 7 + rest + (full ? 7 : 0) + 5 /* angličtina */ + 4 /* rýchlosť */ + 4 /* chytáky */ + 20 /* zvrat dňa */;
}

/** Zapíše dohraný deň. Berie dnešok a včerajšok, každý len raz. */
export const save = mutation({
  args: { day: v.number(), pts: v.number(), lights: v.string(), lv: v.number() },
  returns: v.union(v.literal('ok'), v.literal('had'), v.literal('late'), v.literal('bad'), v.literal('out')),
  handler: async (ctx, a) => {
    const user = await currentUser(ctx), t = today();
    if (!user) return 'out';
    if (!Number.isInteger(a.day) || a.day < 1 || (a.day !== t && a.day !== t - 1)) return 'late';
    if (!/^[0-3]{5}$/.test(a.lights) || ![1, 2, 3].includes(a.lv) || !Number.isInteger(a.pts) || a.pts < 0 || a.pts > cap(a.lights)) return 'bad';
    if (await ctx.db.query('scores').withIndex('by_user_day', (q) => q.eq('user', user._id).eq('day', a.day)).unique()) return 'had';
    await nickOf(ctx, user);
    await ctx.db.insert('scores', { user: user._id, ...a });
    for (const period of ['all', `w${weekOf(a.day)}`]) {
      const sum = await ctx.db.query('totals').withIndex('by_user_period', (q) => q.eq('user', user._id).eq('period', period)).unique();
      if (sum) await ctx.db.patch('totals', sum._id, { pts: sum.pts + a.pts, days: sum.days + 1 });
      else await ctx.db.insert('totals', { user: user._id, period, pts: a.pts, days: 1 });
    }
    return 'ok';
  },
});
