import { ConvexClient } from 'convex/browser';
import type { FunctionArgs, FunctionReturnType } from 'convex/server';
import { renderSVG } from 'uqr';
import { api } from '@/convex/_generated/api';

// Živé spojenie s miestnosťou. Otvorí sa až vtedy, keď hráč do nejakej vstúpi. Kód, id a kľúč vznikajú tu, na serveri zostane len odtlačok kľúča.
export type Key = { code: string; id: string; token: string };
export type View = Exclude<FunctionReturnType<typeof api.room.view>, { error: string }>;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rnd = (n: number) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g, '-').replace(/\//g, '_');
const newCode = () => { let s = ''; while (s.length < 5) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && s.length < 5) s += ABC[b % 31]; return s; };
let c: ConvexClient | null = null;
const live = () => (c ??= new ConvexClient(process.env.NEXT_PUBLIC_CONVEX_URL!));

/** Bez signálu by volanie čakalo donekonečna, po ôsmich sekundách to hráčovi radšej povieme. */
const soon = <T>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('offline')), 8000))]);
type Bad = { error: string; gone?: boolean; mine?: boolean };
// Pokus, na ktorý neprišla odpoveď, sa pri ďalšom ťuknutí pošle s rovnakým kľúčom. Inak by po návrate signálu ostal v miestnosti dvojník.
let last: { nick: string; code?: string; a: Key } | null = null;
export async function enter(nick: string, code?: string, claim = false): Promise<Key | Bad> {
  for (let i = 0; ; i++) {
    const a = last && last.nick === nick && last.code === code ? last.a : { code: code ?? newCode(), id: rnd(6), token: rnd(24) };
    last = { nick, code, a };
    const r = await soon(live().mutation(api.room.join, { ...a, nick, make: !code, ...(claim && { claim }) }));
    last = null;
    if (!('error' in r)) return { ...a, id: r.id ?? a.id };
    if (!r.again || i > 3) return r;
  }
}
export function watch(a: Key, f: (v: View | Bad) => void, bad: () => void) { return live().onUpdate(api.room.view, a, f, bad); }
/** Volá sa pri strate a návrate spojenia. */
export const link = (f: (on: boolean) => void) => live().subscribeToConnectionState((s) => f(s.isWebSocketConnected));
type Act = Omit<FunctionArgs<typeof api.room.act>, keyof Key>;
export const act = (a: Key, x: Act) => soon(live().mutation(api.room.act, { ...a, ...x }));
export const ping = (a: Key) => { soon(live().mutation(api.room.ping, a)).catch(() => {}); };
export const set = (a: Key, x: Omit<FunctionArgs<typeof api.room.set>, keyof Key>) => soon(live().mutation(api.room.set, { ...a, ...x }));
export const leave = (a: Key, who?: string) => soon(live().mutation(api.room.leave, { ...a, ...(who && { who }) }));
/** O koľko sa hodiny telefónu líšia od servera. */
export async function skew() { const t = Date.now(), s = await soon(live().mutation(api.room.time, {})), e = Date.now(); return s - (t + e) / 2; }
export const qr = (text: string) => renderSVG(text, { border: 2 });
export const stop = () => { c?.close(); c = null; };
