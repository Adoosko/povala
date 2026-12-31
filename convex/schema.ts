import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const vWho = v.object({ id: v.string(), k: v.string() }), vWord = v.object({ w: v.string(), mean: v.string(), ok: v.boolean(), by: v.optional(v.string()) });
export const vGame = v.union(v.literal('kv'), v.literal('im'), v.literal('op'), v.literal('mix')), vMode = v.union(v.literal('op'), v.literal('uk'), v.literal('st'));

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
  // Miestnosti pre partiu, každý na svojom mobile. seq rastie s každou zmenou obrazovky, q = kvíz, r = kolo Impostora, o = hra Opíš to!.
  rooms: defineTable({
    code: v.string(), host: v.string(), seen: v.number(), seq: v.number(), phase: v.string(),
    game: vGame, on: v.array(v.string()), hint: v.boolean(), two: v.boolean(), md: vMode, used: v.array(v.string()),
    asked: v.optional(v.array(v.string())), why: v.optional(v.string()), best: v.optional(v.number()),
    q: v.optional(v.object({
      ps: v.array(v.object({ id: v.string(), k: v.string(), p: v.number(), ok: v.optional(v.number()) })), i: v.number(), end: v.number(),
      qs: v.array(v.object({ k: v.string(), q: v.string(), a: v.array(v.string()), r: v.number(), f: v.optional(v.string()), c: v.optional(v.string()) })), ans: v.array(v.object({ by: v.string(), to: v.number() })),
    })),
    r: v.optional(v.object({
      topic: v.string(), w: v.string(), hint: v.string(), mean: v.string(), ps: v.array(vWho), imps: v.array(v.string()), first: v.string(),
      votes: v.array(v.object({ by: v.string(), to: v.string() })), tie: v.optional(v.array(v.string())), out: v.optional(v.string()), win: v.optional(v.union(v.literal('im'), v.literal('all'))),
    })),
    o: v.optional(v.object({
      ps: v.array(vWho), teams: v.array(v.array(v.string())), turn: v.number(), turns: v.number(), who: v.string(), pts: v.array(v.number()), end: v.number(),
      cur: v.optional(vWord), list: v.array(vWord), did: v.optional(v.array(v.string())), rec: v.optional(v.boolean()),
    })),
  }).index('by_code', ['code']).index('by_seen', ['seen']),
  players: defineTable({ room: v.id('rooms'), mid: v.string(), k: v.string(), hash: v.string(), pts: v.number(), seen: v.optional(v.number()), away: v.optional(v.boolean()) }).index('by_room', ['room']),
});
