import { expect, test } from 'vitest';
import { api, components } from '../convex/_generated/api';
import { cap } from '../convex/board';
import { sessionIdentity, setup } from './setup.mjs';

const key = (i) => ({ code: 'ABCDEFGH' + 'ABCDEFGHJKMNPQRSTUVWXYZ'[i] + 'A', id: 'aaaaaaaa', token: 'a'.repeat(32) });
test('jedna adresa nezaloží partií koľko chce, iná môže ďalej', async () => {
  const t = setup(), from = (ip) => (t.withRequestMetadata ? t.withRequestMetadata({ ip }) : t), make = (x, i) => x.mutation(api.family.join, { ...key(i), nick: 'Hugo', make: true });
  const r = []; for (let i = 0; i < 21; i++) r.push(await make(from('192.0.2.1'), i));
  expect(r.filter((x) => x.ok).length).toBe(20); expect(r[20].error).toMatch(/priveľa/);
  if (t.withRequestMetadata) expect(await make(from('192.0.2.2'), 22)).toEqual({ ok: true });
});
test('strop bodov sedí s pravidlami', () => { expect(cap('33333')).toBe(58); expect(cap('00000')).toBeLessThan(20); });
test('zmazaný účet nemá použiteľné heslo', async () => {
  const t = setup(), password = 'zelena povala 7', r = await t.mutation(api.auth.signUpWithUsernamePassword, { username: 'Anna', password });
  const me = t.withIdentity(sessionIdentity(r.tokens)), id = await t.run(async (ctx) => (await ctx.db.query('users').first())._id);
  await me.mutation(api.users.leave, {});
  expect(await t.run((ctx) => ctx.db.query('users').collect())).toEqual([]);
  const v = await t.run((ctx) => ctx.runMutation(components.authPassword.public.verifyPassword, { userId: id, password })); expect(v.success).toBe(false);
});
