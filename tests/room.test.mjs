import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, internal } from '../convex/_generated/api';
import { options, POOL, quiz } from '../convex/quiz';
import { UKAZ } from '../game/content/party.js';
import { setup } from './setup.mjs';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => vi.useRealTimers());
const CODE = 'ABC23', key = (i, code = CODE) => ({ code, id: `player${String(i).padStart(2, '0')}`, token: String(i % 10).repeat(32) });
const join = (t, i, make = false, nick = 'Hrac ' + i) => t.mutation(api.room.join, { ...key(i), nick, make });
const view = (t, i) => t.query(api.room.view, key(i));
const act = async (t, i, a, x = {}) => t.mutation(api.room.act, { ...key(i), a, seq: (await view(t, i)).seq, ...x });
async function room(t, n, set) { for (let i = 1; i <= n; i++) expect(await join(t, i, i === 1)).toEqual({ ok: true }); if (set) await t.mutation(api.room.set, { ...key(1), ...set }); }
const pts = async (t) => Object.fromEntries((await view(t, 1)).players.map((p) => [p.id, p.pts]));

test('vstup, desať hráčov a cudzí kľúč', async () => {
  const t = setup(); await room(t, 10);
  expect(await join(t, 11)).toMatchObject({ error: /desať/ });
  expect(await t.mutation(api.room.join, { ...key(1, 'ZZZZZ'), nick: 'Iva', make: false })).toMatchObject({ gone: true });
  expect(await t.query(api.room.view, { ...key(1), token: 'x'.repeat(32) })).toMatchObject({ gone: true });
  expect(await t.mutation(api.room.leave, { ...key(2), who: 'player03' })).toHaveProperty('error');
  await t.mutation(api.room.leave, { ...key(1), who: 'player03' }); expect(await view(t, 3)).toMatchObject({ gone: true });
  expect(await join(t, 11, false, 'hrac 2')).toMatchObject({ error: /niekto má/ });
  await t.mutation(api.room.leave, key(1)); expect((await view(t, 2)).host).toBe('player02');
  expect(JSON.stringify(await view(t, 2))).not.toMatch(/hash|token/);
});

test('kvíz: body, skryté riešenie, čas a poradie', async () => {
  const t = setup(); await room(t, 3); await act(t, 2, 'start'); expect((await view(t, 1)).phase).toBe('lobby');
  await act(t, 1, 'start');
  for (let q = 0; q < 10; q++) {
    let x = await view(t, 1); expect(x.phase).toBe('kq'); expect(x.kv.i).toBe(q); expect(x.kv.r).toBeUndefined(); expect(new Set(x.kv.a).size).toBe(4);
    const r = await t.run(async (c) => { const g = await c.db.query('rooms').first(); return g.q.qs[g.q.i].r; });
    await act(t, 2, 'ans', { i: r }); await act(t, 2, 'ans', { i: (r + 1) % 4 }); await act(t, 1, 'ans', { i: r });
    expect((await view(t, 1)).kv.done).toBe(2);
    if (q % 2) await act(t, 3, 'ans', { i: (r + 1) % 4 }); else { vi.advanceTimersByTime(15001); await t.finishInProgressScheduledFunctions(); }
    x = await view(t, 3); expect(x.phase).toBe('ka'); expect(x.kv.r).toBe(r);
    if (q % 2) await act(t, 1, 'next'); else { vi.advanceTimersByTime(6001); await t.finishInProgressScheduledFunctions(); }
  }
  const x = await view(t, 1); expect(x.phase).toBe('kend'); expect(x.kv.ps.map((p) => p.p)).toEqual([20, 30, 0]); expect(x.kv.all).toHaveLength(10);
  expect(await pts(t)).toEqual({ player01: 2, player02: 3, player03: 0 });
});

test('do kvízu sa dá naskočiť a odísť', async () => {
  const t = setup(); await room(t, 2); await act(t, 1, 'start'); await join(t, 3);
  expect((await view(t, 3)).kv.inn).toBe(true); await act(t, 1, 'ans', { i: 0 }); await act(t, 2, 'ans', { i: 0 });
  expect((await view(t, 1)).phase).toBe('kq'); await t.mutation(api.room.leave, key(3)); expect((await view(t, 1)).phase).toBe('ka');
});

test('Impostor: slovo vidia len ostatní, hlasovanie a body', async () => {
  const t = setup(); await room(t, 2, { game: 'im' }); expect(await act(t, 1, 'start')).toHaveProperty('error');
  await join(t, 3); await join(t, 4); await act(t, 1, 'start'); await join(t, 5);
  const V = {}; for (let i = 1; i <= 5; i++) V[i] = (await view(t, i)).im;
  const imp = [1, 2, 3, 4].filter((i) => V[i].imp), ok = [1, 2, 3, 4].filter((i) => !V[i].imp); expect(imp).toHaveLength(1);
  expect(V[imp[0]].w).toBeUndefined(); expect(V[imp[0]].hint).toBeTruthy(); expect(V[5].w).toBeUndefined(); expect(V[5].inn).toBe(false);
  expect(new Set(ok.map((i) => V[i].w)).size).toBe(1); expect(V[ok[0]].w).toBeTruthy(); expect(V[ok[0]].hint).toBeUndefined(); expect(V[ok[0]].imps).toBeUndefined();
  await act(t, 1, 'vote'); await act(t, 5, 'pick', { who: 'player01' }); await act(t, 1, 'pick', { who: 'player01' }); expect((await view(t, 1)).im.voted).toBe(0);
  for (const i of ok) await act(t, i, 'pick', { who: key(imp[0]).id }); await act(t, imp[0], 'pick', { who: key(ok[0]).id });
  expect((await view(t, imp[0])).phase).toBe('last'); expect((await view(t, imp[0])).im.w).toBeUndefined();
  await act(t, imp[0], 'yes'); expect((await view(t, 1)).phase).toBe('last'); await act(t, ok[0], 'no');
  const x = await view(t, imp[0]); expect(x.im).toMatchObject({ win: 'all', imps: [key(imp[0]).id] }); expect(x.im.w).toBeTruthy();
  const p = await pts(t); for (const i of ok) expect(p[key(i).id]).toBe(1); expect(p[key(imp[0]).id]).toBe(0); expect(p.player05).toBe(0);
  await act(t, 1, 'start'); await act(t, 1, 'vote'); await act(t, 1, 'close'); expect((await view(t, 1)).im.win).toBe('im');
});

test('Opíš to!: dva tímy, čas, oprava bodov a koniec', async () => {
  const t = setup(); await room(t, 5, { game: 'op' }); await act(t, 1, 'start');
  for (let turn = 0; turn < 6; turn++) {
    let x = (await view(t, 1)).op; expect(x.turn).toBe(turn); const who = +x.who.slice(-2), team = x.teams[turn % 2], mate = team.find((id) => id !== x.who), foe = x.teams[1 - turn % 2][0]; expect(team).toContain(x.who);
    await act(t, who === 1 ? 2 : 1, 'go'); expect((await view(t, 1)).phase).toBe('oready'); await act(t, who, 'go');
    expect((await view(t, who)).op.cur.w).toBeTruthy(); expect((await view(t, +foe.slice(-2))).op.cur.w).toBeTruthy(); if (mate) expect((await view(t, +mate.slice(-2))).op.cur).toBeUndefined();
    await act(t, who, 'word', { i: 0, ok: true }); await act(t, who, 'word', { i: 0, ok: true }); await act(t, who, 'word', { i: 1, ok: false }); expect((await view(t, who)).op).toMatchObject({ i: 2, good: 1 });
    vi.advanceTimersByTime(60001); await t.finishInProgressScheduledFunctions();
    x = await view(t, who); expect(x.phase).toBe('osum'); expect(x.op.list).toHaveLength(3); if (turn % 2 === 0) await act(t, who, 'flip', { i: 2, ok: true }); await act(t, who, 'done');
  }
  const x = await view(t, 1); expect(x.phase).toBe('oend'); expect(x.op.pts).toEqual([6, 3]);
  const p = await pts(t); for (const id of x.op.teams[0]) expect(p[id]).toBe(2); for (const id of x.op.teams[1]) expect(p[id]).toBe(0);
});

test('Opíš to! vo dvojici, odchod opisujúceho a upratovanie', async () => {
  const t = setup(); await room(t, 2, { game: 'op' }); await act(t, 1, 'start'); let x = (await view(t, 1)).op; expect(x.teams).toHaveLength(2); expect(x.turns).toBe(4);
  const o = x.who === 'player01' ? 2 : 1; await act(t, 3 - o, 'go'); expect((await view(t, o)).op.cur).toBeUndefined();
  await t.mutation(api.room.leave, key(2)); expect((await view(t, 1)).phase).toBe('lobby');
  const s = setup(); await room(s, 6, { game: 'op' }); await act(s, 1, 'start'); const w = (await view(s, 1)).op.who, n = +w.slice(-2); await act(s, n, 'go'); await s.mutation(api.room.leave, key(n));
  const y = await view(s, n === 1 ? 2 : 1); expect(y.phase).toBe('oready'); expect(y.op.who).not.toBe(w);
  vi.advanceTimersByTime(13 * 36e5); await s.finishInProgressScheduledFunctions(); await s.mutation(internal.room.sweep, {}); expect(await s.run(async (c) => [(await c.db.query('rooms').collect()).length, (await c.db.query('players').collect()).length])).toEqual([0, 0]);
});

test('ukazovanie má dve minúty a len ukázateľné slová', async () => {
  const t = setup(); await room(t, 2, { game: 'op', md: 'uk' }); await act(t, 1, 'start'); const n = +(await view(t, 1)).op.who.slice(-2); expect((await view(t, 1)).op.secs).toBe(120); await act(t, n, 'go');
  for (let i = 0; i < 5; i++) { expect(UKAZ).toContain((await view(t, n)).op.cur.w); await act(t, n, 'word', { i, ok: true }); }
  vi.advanceTimersByTime(119000); await t.finishInProgressScheduledFunctions(); expect((await view(t, n)).phase).toBe('oplay');
  vi.advanceTimersByTime(1001); await t.finishInProgressScheduledFunctions(); expect((await view(t, n)).phase).toBe('osum');
});

test('otázky majú štyri rôzne možnosti a neopakujú sa', () => {
  const dice = (n) => Math.floor(Math.random() * n);
  for (const L of POOL) for (const x of L) { const o = options(x, dice); expect(new Set(o.a).size, x.q).toBe(4); expect(o.a[o.r], x.q).toBe(x.a); expect(x.q && x.a).toBeTruthy(); }
  let asked = []; const all = []; for (let i = 0; i < 20; i++) { const z = quiz(10, asked, dice); asked = z.asked; all.push(...z.out.map((q) => q.k + q.q)); } expect(new Set(all).size).toBe(200);
});
