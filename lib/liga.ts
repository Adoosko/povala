import { AuthClient, defaultStorage } from '@convex-dev/auth/browser';
import { ConvexHttpClient } from 'convex/browser';
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server';
import { api } from '@/convex/_generated/api';
import { nickError } from '@/convex/nick';

// Spojenie s databázou rebríčka. Hra si tento súbor stiahne až vtedy, keď ho treba.
const url = process.env.NEXT_PUBLIC_CONVEX_URL!;
const open = new ConvexHttpClient(url); // volania bez prihlásenia
const auth = new AuthClient({
  mode: 'spa', storage: defaultStorage(), storageNamespace: url,
  authApi: {
    refreshSession: (refreshToken) => open.mutation(api.auth.refreshSession, { refreshToken }),
    signOut: async (refreshToken) => { await open.mutation(api.auth.signOut, { refreshToken }); },
  },
});
const ready = auth.init();

async function client() {
  await ready;
  let token = auth.getAccessToken();
  if (token) {
    let exp = 0; try { exp = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000; } catch {}
    if (exp < Date.now() + 20e3) token = await auth.fetchAccessToken({ forceRefreshToken: true });
  }
  if (!token) return open;
  const c = new ConvexHttpClient(url); c.setAuth(token); return c;
}
type Q = FunctionReference<'query'>; type M = FunctionReference<'mutation'>; type A = FunctionReference<'action'>;
const q = async <F extends Q>(f: F, a: FunctionArgs<F>): Promise<FunctionReturnType<F>> => (await client()).query(f, a as never);
const m = async <F extends M>(f: F, a: FunctionArgs<F>): Promise<FunctionReturnType<F>> => (await client()).mutation(f, a as never);
const act = async <F extends A>(f: F, a: FunctionArgs<F>): Promise<FunctionReturnType<F>> => (await client()).action(f, a as never);

const MSG: Record<string, string> = {
  USERNAME_TAKEN: 'Túto prezývku už niekto má.', USER_NOT_FOUND: 'Takúto prezývku nepoznáme.', INVALID_CREDENTIALS: 'Prezývka alebo heslo nesedí.',
  PASSWORD_TOO_SHORT: 'Heslo má mať aspoň 10 znakov.', PASSWORD_TOO_LONG: 'Heslo je príliš dlhé.', PASSWORD_HAS_SURROUNDING_WHITESPACE: 'Heslo nemôže začínať ani končiť medzerou.',
  PASSWORD_TOO_COMMON: 'Toto heslo je príliš bežné, skús iné.', RATE_LIMITED: 'Priveľa pokusov. Skús to o minútu.',
};
type Result = { status: 'complete'; tokens: Parameters<typeof auth.setSession>[0] } | { status: 'error'; userError: { error: string } };
/** Vráti null, keď to vyšlo, inak hlášku pre hráča. */
async function finish(r: Result) {
  if (r.status !== 'complete') return MSG[r.userError.error] ?? 'Nepodarilo sa, skús to ešte raz.';
  await auth.setSession(r.tokens); return null;
}
export async function signUp(username: string, password: string) {
  await ready; const bad = nickError(username); if (bad) return bad;
  return finish(await open.mutation(api.auth.signUpWithUsernamePassword, { username, password }) as Result);
}
export async function signIn(username: string, password: string) {
  await ready; return finish(await open.mutation(api.auth.signInWithUsernamePassword, { username, password }) as Result);
}
export async function reset(nick: string, code: string, password: string) {
  const r = await open.mutation(api.mail.reset, { nick, code, password });
  return r === 'ok' ? signIn(nick, password) : r === 'code' ? 'Kód nesedí alebo už neplatí.' : r === 'short' ? MSG.PASSWORD_TOO_SHORT : MSG.PASSWORD_TOO_COMMON;
}
export const signOut = async () => { await ready; await auth.signOut(); };
export const me = () => q(api.users.me, {});
export const mail = () => open.query(api.users.mail, {});
export const top = (kind: 'day' | 'week' | 'all', day: number) => q(api.board.top, { kind, day });
export const save = (a: { day: number; pts: number; lights: string; lv: number }) => m(api.board.save, a);
export const leave = async () => { await m(api.users.leave, {}); await auth.signOut().catch(() => {}); };
export const askCode = (a: { kind: 'add' | 'reset'; email?: string; nick?: string }) => act(api.mail.start, a);
export const confirm = (code: string) => m(api.mail.confirm, { code });
export const forget = () => m(api.mail.forget, {});

// ---------- rodina a partia ----------
// Tie isté volania ako kedysi cez /api/family. Kód, id a kľúč vznikajú tu, na serveri zostane len odtlačok kľúča.
type Key = { code: string; id: string; token: string };
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const rnd = (n: number) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g, '-').replace(/\//g, '_');
const newCode = () => { let s = ''; while (s.length < 10) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && s.length < 10) s += ABC[b % 31]; return s; };
const fail = (error: string, code?: string) => Object.assign(new Error(error), { status: 400, code });
const good = <T>(r: T): Exclude<T, { error: string }> => { if (r && typeof r === 'object' && 'error' in r) { const e = r as { error: string; gone?: boolean }; throw fail(e.error, e.gone ? 'gone' : undefined); } return r as Exclude<T, { error: string }>; };
export async function famJoin(nick: string, code?: string): Promise<Key> {
  const a = { code: code ?? newCode(), id: rnd(6), token: rnd(24) };
  good(await open.mutation(api.family.join, { ...a, nick, make: !code })); return a;
}
export const famBoard = async (a: Key) => good(await open.query(api.family.board, a));
export const famSave = async (a: Key, r: { n: number; l: string; lv: number; b: number; p: number }) => { good(await open.mutation(api.family.save, { ...a, n: r.n, l: r.l, lv: r.lv, b: r.b, p: r.p })); };
export const famRename = async (a: Key, nick: string) => { good(await open.mutation(api.family.rename, { ...a, nick })); };
export const famLeave = async (a: Key, who?: string) => { good(await open.mutation(api.family.leave, { ...a, ...(who && { who }) })); };
