import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // nick = prezývka v tabuľke, overená pravidlami z nick.ts. email = len overená adresa, nikomu inému sa neukazuje.
  users: defineTable({ nick: v.optional(v.string()), email: v.optional(v.string()) }),
  // Jeden výsledok na deň a hráča, platí prvý zápis.
  scores: defineTable({ user: v.id('users'), day: v.number(), pts: v.number(), lights: v.string(), lv: v.number() })
    .index('by_day_pts', ['day', 'pts'])
    .index('by_user_day', ['user', 'day']),
  // Súčty: period je "all" alebo "w<týždeň>".
  totals: defineTable({ user: v.id('users'), period: v.string(), pts: v.number(), days: v.number() })
    .index('by_period_pts', ['period', 'pts'])
    .index('by_user_period', ['user', 'period']),
  // Kódy z e-mailu. V tabuľke je len odtlačok kódu.
  codes: defineTable({ user: v.id('users'), kind: v.union(v.literal('add'), v.literal('reset')), email: v.string(), hash: v.string(), exp: v.number(), tries: v.number() })
    .index('by_user_kind', ['user', 'kind']),
  // Rodiny a partie. seen = posledný deň, keď niekto hral, days = dni, keď svietili aspoň dvaja.
  families: defineTable({ code: v.string(), seen: v.number(), days: v.array(v.number()) }).index('by_code', ['code']).index('by_seen', ['seen']),
  members: defineTable({ family: v.id('families'), mid: v.string(), k: v.string(), hash: v.string() }).index('by_family', ['family']),
  lights: defineTable({ family: v.id('families'), day: v.number(), mid: v.string(), l: v.string(), lv: v.number(), b: v.number(), p: v.number() }).index('by_family_day', ['family', 'day']),
});
