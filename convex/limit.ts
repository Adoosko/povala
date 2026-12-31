import { HOUR, RateLimiter } from '@convex-dev/rate-limiter';
import { components } from './_generated/api';
import type { MutationCtx } from './_generated/server';

// Brzdy proti hromadnému zakladaniu. Na adresu je limit voľnejší, lebo školy a mobilní operátori zdieľajú jednu.
// Spoločný strop je len poistka, aby jeden človek nevedel zablokovať hru ostatným.
const limits = new RateLimiter(components.rateLimiter, {
  users: { kind: 'fixed window', rate: 30, period: HOUR },
  families: { kind: 'fixed window', rate: 20, period: HOUR },
  rooms: { kind: 'fixed window', rate: 40, period: HOUR },
  usersAll: { kind: 'fixed window', rate: 3000, period: HOUR },
  familiesAll: { kind: 'fixed window', rate: 2000, period: HOUR },
  roomsAll: { kind: 'fixed window', rate: 2000, period: HOUR },
});

const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Pravda, ak sa ešte môže zakladať. Adresa sa neukladá, len jej odtlačok platný pre daný deň. */
export async function mayCreate(ctx: MutationCtx, what: 'users' | 'families' | 'rooms'): Promise<boolean> {
  const { ip } = await ctx.meta.getRequestMetadata();
  if (ip && !(await limits.limit(ctx, what, { key: await sha(`${Math.floor(Date.now() / 864e5)}:${ip}`) })).ok) return false;
  return (await limits.limit(ctx, `${what}All`)).ok;
}
