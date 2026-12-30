import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, internal } from '../convex/_generated/api';
import { START } from '../convex/day';
import { together } from '../convex/family';
import { setup } from './setup.mjs';

const at = (d) => vi.setSystemTime(START + (d - 1) * 864e5 + 11 * 36e5);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); at(10); });
afterEach(() => vi.useRealTimers());
const CODE = 'ABCDEFGH23', key = (i, code = CODE) => ({ code, id: `member0${i}`, token: String(i).repeat(32) });
const row = (n, l = '33333', x = {}) => ({ n, l, lv: 2, b: -1, p: -1, ...x });
async function pair(t) {
  expect(await t.mutation(api.family.join, { ...key(1), nick: 'Babka', make: true })).toEqual({ ok: true });
  expect(await t.mutation(api.family.join, { ...key(2), nick: 'Ed', make: false })).toEqual({ ok: true });
}

test('založenie, vstup a zlé vstupy', async () => {
  const t = setup(); await pair(t);
  expect(await t.mutation(api.family.join, { ...key(3), nick: 'babka', make: false })).toMatchObject({ error: /niekto má/ });
  expect(await t.mutation(api.family.join, { ...key(3), nick: 'kokotko', make: false })).toMatchObject({ error: /nemôžeme/ });
  expect(await t.mutation(api.family.join, { ...key(3, 'ZZZZZZZZZZ'), nick: 'Iva', make: false })).toMatchObject({ gone: true });
  expect(await t.mutation(api.family.join, { ...key(3), nick: 'Iva', make: true })).toHaveProperty('error');
  expect(await t.mutation(api.family.join, { ...key(3), token: 'x', nick: 'Iva', make: false })).toMatchObject({ gone: true });
  for (let i = 3; i <= 12; i++) await t.mutation(api.family.join, { code: CODE, id: `mem${String(i).padStart(5, '0')}`, token: 'a'.repeat(32), nick: 'Hrac ' + i, make: false });
  expect(await t.mutation(api.family.join, { ...key(9), nick: 'Trinasty', make: false })).toEqual({ error: 'Už je vás dvanásť, viac sa sem nezmestí.' });
});

test('cudzí kľúč nič nevidí ani nezapíše', async () => {
  const t = setup(); await pair(t); const zly = { ...key(1), token: '9'.repeat(32) };
  expect(await t.query(api.family.board, zly)).toMatchObject({ gone: true });
  for (const r of [await t.mutation(api.family.save, { ...zly, ...row(10) }), await t.mutation(api.family.rename, { ...zly, nick: 'Iva' }), await t.mutation(api.family.leave, zly)]) expect(r).toMatchObject({ gone: true });
  expect(JSON.stringify(await t.query(api.family.board, key(1)))).not.toMatch(/hash|token|1{32}/);
});

test('svetlá, skrývanie dneška a spoločná séria', async () => {
  const t = setup(); await pair(t);
  expect(await t.mutation(api.family.save, { ...key(1), ...row(10) })).toBe('ok');
  let b = await t.query(api.family.board, key(2));
  expect(b.done).toBe(false); expect(b.members[0]).toMatchObject({ k: 'Babka', owner: true, played: true, me: false }); expect(b.members[0].rows.every((r) => r === null)).toBe(true); expect(b.spolu).toBe(0);
  await t.mutation(api.family.save, { ...key(2), ...row(10, '12300') });
  b = await t.query(api.family.board, key(2)); expect(b.spolu).toBe(1); expect(b.members[0].rows.at(-1).l).toBe('33333');
  await t.mutation(api.family.save, { ...key(2), ...row(10, '33333', { b: 7 }) }); await t.mutation(api.family.save, { ...key(2), ...row(10, '33333', { b: 12 }) });
  expect((await t.query(api.family.board, key(2))).members[1].rows.at(-1)).toEqual({ l: '12300', lv: 2, b: 7, p: -1 });
  at(11); await t.mutation(api.family.save, { ...key(1), ...row(11) }); await t.mutation(api.family.save, { ...key(2), ...row(11) });
  expect((await t.query(api.family.board, key(1))).spolu).toBe(2);
  expect(await t.mutation(api.family.save, { ...key(1), ...row(9) })).toBe('late'); expect(await t.mutation(api.family.save, { ...key(1), ...row(12) })).toBe('late');
  expect(await t.mutation(api.family.save, { ...key(1), ...row(11, '99999') })).toBe('bad');
  expect([together([1, 2, 3], 4), together([1, 2, 3], 5), together([], 1)]).toEqual([3, 0, 0]);
});

test('odchod, odobratie a upratovanie', async () => {
  const t = setup(); await pair(t); await t.mutation(api.family.save, { ...key(2), ...row(10) });
  expect(await t.mutation(api.family.leave, { ...key(2), who: 'member01' })).toHaveProperty('error');
  expect(await t.mutation(api.family.rename, { ...key(2), nick: 'BABKA' })).toHaveProperty('error');
  expect(await t.mutation(api.family.leave, { ...key(1), who: 'member02' })).toBe(null);
  expect(await t.query(api.family.board, key(2))).toMatchObject({ gone: true });
  const count = () => t.run(async (ctx) => [(await ctx.db.query('families').collect()).length, (await ctx.db.query('members').collect()).length, (await ctx.db.query('lights').collect()).length]);
  expect(await count()).toEqual([1, 1, 0]);
  await t.mutation(internal.family.sweep, {}); expect((await count())[0]).toBe(1);
  at(140); await t.mutation(internal.family.sweep, {}); expect(await count()).toEqual([0, 0, 0]);
  await pair(t); await t.mutation(api.family.leave, key(1)); await t.mutation(api.family.leave, key(2)); expect(await count()).toEqual([0, 0, 0]);
});
