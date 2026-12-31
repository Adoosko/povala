import { existsSync } from 'node:fs';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, internal } from '../convex/_generated/api';
import { options, POOL, quiz, sign } from '../convex/quiz';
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

const wait = async (t, s) => { vi.advanceTimersByTime(s * 1000 + 1); await t.finishInProgressScheduledFunctions(); };
const right = (t) => t.run(async (c) => { const g = await c.db.query('rooms').first(); return g.q.qs[g.q.i].r; });
const num = (id) => +id.slice(-2);

test('kvíz: body, skryté riešenie, čas a poradie', async () => {
  const t = setup(); await room(t, 3); await act(t, 2, 'start'); expect((await view(t, 1)).phase).toBe('lobby');
  await act(t, 1, 'start'); let x = await view(t, 1); expect(x.phase).toBe('kr'); expect(x.kv.q).toBe(''); expect(x.kv.a).toEqual([]); await wait(t, 4);
  for (let q = 0; q < 10; q++) {
    x = await view(t, 1); expect(x.phase).toBe('kq'); expect(x.kv.i).toBe(q); expect(x.kv.r).toBeUndefined(); expect(x.kv.f).toBeUndefined(); expect(new Set(x.kv.a).size).toBe(4); expect(x.kv.x2).toBe(q === 9);
    const r = await right(t);
    await act(t, 2, 'ans', { i: r }); await act(t, 2, 'ans', { i: (r + 1) % 4 }); await act(t, 1, 'ans', { i: r });
    expect((await view(t, 1)).kv.done).toEqual(['player02', 'player01']);
    if (q % 2) await act(t, 3, 'ans', { i: (r + 1) % 4 }); else await wait(t, x.kv.secs);
    x = await view(t, 3); expect(x.phase).toBe('ka'); expect(x.kv.r).toBe(r); expect(x.kv.f).toBeTruthy();
    if (q % 2) await act(t, 1, 'next'); else await wait(t, 12);
  }
  x = await view(t, 1); expect(x.phase).toBe('kend'); expect(x.kv.ps.map((p) => p.p)).toEqual([22, 33, 0]); expect(x.kv.ps.map((p) => p.ok ?? 0)).toEqual([10, 10, 0]); expect(x.kv.all).toHaveLength(10);
  expect(await pts(t)).toEqual({ player01: 2, player02: 3, player03: 0 });
});

test('do kvízu sa dá naskočiť a odísť', async () => {
  const t = setup(); await room(t, 2); await act(t, 1, 'start'); await wait(t, 4); await join(t, 3);
  expect((await view(t, 3)).kv.inn).toBe(true); await act(t, 1, 'ans', { i: 0 }); await act(t, 2, 'ans', { i: 0 });
  expect((await view(t, 1)).phase).toBe('kq'); await t.mutation(api.room.leave, key(3)); expect((await view(t, 1)).phase).toBe('ka');
});

test('kto je preč, nebrzdí hru, stratí vedenie a môže sa vrátiť pod svojou prezývkou', async () => {
  const t = setup(); await room(t, 3); expect(await act(t, 2, 'host')).toHaveProperty('error');
  await act(t, 2, 'start'); await act(t, 1, 'start'); await wait(t, 4);
  await act(t, 2, 'ans', { i: 0 }); await act(t, 3, 'ans', { i: 0 }); expect((await view(t, 2)).phase).toBe('kq');
  vi.advanceTimersByTime(8000); expect(await join(t, 7, false, 'Hrac 1')).toMatchObject({ error: /niekto má/ });
  await t.run(async (c) => { const m = (await c.db.query('players').collect()).find((p) => p.mid === 'player01'); await c.db.patch(m._id, { seen: Date.now() - 60000 }); });
  await t.mutation(api.room.ping, key(2)); let x = await view(t, 2); expect(x.phase).toBe('ka'); expect(x.host).toBe('player02'); expect(x.players[0].away).toBe(true);
  expect(await join(t, 7, false, 'hráč 1')).toMatchObject({ mine: true });
  expect(await t.mutation(api.room.join, { ...key(7), nick: 'Hrac 1', make: false, claim: true })).toEqual({ ok: true, id: 'player01' });
  x = await t.query(api.room.view, { ...key(7), id: 'player01' }); expect(x.players[0].away).toBe(false); expect(await view(t, 1)).toMatchObject({ gone: true });
});

test('zopakovaný vstup po výpadku nevytvorí dvojníka', async () => {
  const t = setup(); await room(t, 2); expect(await join(t, 2)).toEqual({ ok: true }); expect(await join(t, 1, true)).toEqual({ ok: true }); expect((await view(t, 1)).players).toHaveLength(2);
});

test('Impostor: slovo vidia len ostatní, hlasovanie a body', async () => {
  const t = setup(); await room(t, 2, { game: 'im' }); expect(await act(t, 1, 'start')).toHaveProperty('error');
  await join(t, 3); await join(t, 4); await act(t, 1, 'start'); await join(t, 5);
  const V = {}; for (let i = 1; i <= 5; i++) V[i] = (await view(t, i)).im;
  const imp = [1, 2, 3, 4].filter((i) => V[i].imp), ok = [1, 2, 3, 4].filter((i) => !V[i].imp); expect(imp).toHaveLength(1);
  expect(V[imp[0]].w).toBeUndefined(); expect(V[imp[0]].hint).toBeTruthy(); expect(V[5].w).toBeUndefined(); expect(V[5].inn).toBe(false);
  expect(new Set(ok.map((i) => V[i].w)).size).toBe(1); expect(V[ok[0]].w).toBeTruthy(); expect(V[ok[0]].hint).toBeUndefined(); expect(V[ok[0]].imps).toBeUndefined();
  await act(t, 1, 'vote'); await act(t, 5, 'pick', { who: 'player01' }); await act(t, 1, 'pick', { who: 'player01' }); expect((await view(t, 1)).im.voted).toEqual([]);
  expect(await act(t, 1, 'close')).toMatchObject({ error: /polovica/ });
  for (const i of ok) await act(t, i, 'pick', { who: key(imp[0]).id }); await act(t, imp[0], 'pick', { who: key(ok[0]).id });
  expect((await view(t, imp[0])).phase).toBe('last'); expect((await view(t, imp[0])).im.w).toBeUndefined();
  await act(t, imp[0], 'yes'); expect((await view(t, 1)).phase).toBe('last'); await act(t, ok[0], 'no');
  const x = await view(t, imp[0]); expect(x.im).toMatchObject({ win: 'all', imps: [key(imp[0]).id] }); expect(x.im.w).toBeTruthy();
  const p = await pts(t); for (const i of ok) expect(p[key(i).id]).toBe(2); expect(p[key(imp[0]).id]).toBe(0); expect(p.player05).toBe(0);
});

test('Impostor: zhoda hlasov, dvaja impostori a odchod', async () => {
  const t = setup(); await room(t, 4, { game: 'im' }); await act(t, 1, 'start'); await act(t, 1, 'vote');
  const round = async () => { for (const [a, b] of [[1, 2], [3, 2], [2, 1], [4, 1]]) await act(t, a, 'pick', { who: key(b).id }); };
  await round(); let x = await view(t, 1), imps = [1, 2, 3, 4]; for (const i of [1, 2, 3, 4]) if (!(await view(t, i)).im.imp) imps = imps.filter((y) => y !== i);
  expect(x.phase).toBe('vote'); expect(x.im.tie).toEqual(['player01', 'player02']); expect(x.im.voted).toEqual([]);
  await act(t, 1, 'pick', { who: 'player03' }); expect((await view(t, 1)).im.voted).toEqual([]);
  await round(); expect((await view(t, 1)).im.win).toBe('im'); expect((await pts(t))[key(imps[0]).id]).toBe(2);
  const s = setup(); await room(s, 6, { game: 'im', two: true }); await act(s, 1, 'start'); await act(s, 1, 'vote');
  const im = [], ok = []; for (let i = 1; i <= 6; i++) ((await view(s, i)).im.imp ? im : ok).push(i); expect(im).toHaveLength(2);
  for (const [i, a] of [...im, ...ok].entries()) await act(s, a, 'pick', { who: key(a === im[0] ? im[1] : a === im[1] ? im[0] : im[i % 2]).id });
  x = await view(s, ok[0]); expect(x.phase).toBe('last'); await s.mutation(api.room.leave, key(num(x.im.out))); expect((await view(s, ok[0])).im.win).toBe('all'); expect((await pts2(s, ok[0]))[key(ok[0]).id]).toBe(1);
  const u = setup(); await room(u, 4, { game: 'im' }); await act(u, 1, 'start'); let z = 0; for (let i = 1; i <= 4; i++) if ((await view(u, i)).im.imp) z = i;
  await u.mutation(api.room.leave, key(z)); expect(await view(u, z === 1 ? 2 : 1)).toMatchObject({ phase: 'lobby', why: /impostor/ });
});
const pts2 = async (t, i) => Object.fromEntries((await view(t, i)).players.map((p) => [p.id, p.pts]));

test('Opíš to!: dva tímy, čas, oprava bodov a koniec', async () => {
  const t = setup(); await room(t, 5, { game: 'op' }); await act(t, 1, 'start'); const did = [];
  for (let turn = 0; turn < 6; turn++) {
    let x = (await view(t, 1)).op; expect(x.turn).toBe(turn); did.push(x.who); const who = num(x.who), team = x.teams[turn % 2], mate = team.find((id) => id !== x.who), foe = x.teams[1 - turn % 2][0]; expect(team).toContain(x.who);
    await act(t, who === 1 ? 2 : 1, 'go'); expect((await view(t, 1)).phase).toBe('oready'); await act(t, who, 'go');
    expect((await view(t, who)).op.cur.w).toBeTruthy(); expect((await view(t, num(foe))).op.cur.w).toBeTruthy(); if (mate) expect((await view(t, num(mate))).op.cur).toBeUndefined();
    await act(t, who, 'word', { i: 0, ok: true }); await act(t, who, 'word', { i: 0, ok: true }); await act(t, who, 'word', { i: 1, ok: false }); expect((await view(t, who)).op).toMatchObject({ i: 2, good: 1 });
    await wait(t, 60);
    x = await view(t, who); expect(x.phase).toBe('osum'); expect(x.op.list).toHaveLength(3); if (turn % 2 === 0) await act(t, who, 'flip', { i: 2, ok: true }); await act(t, who, 'done');
  }
  expect(new Set(did).size).toBe(5);
  const x = await view(t, 1); expect(x.phase).toBe('oend'); expect(x.op.pts).toEqual([6, 3]);
  const p = await pts(t); for (const id of x.op.teams[0]) expect(p[id]).toBe(2); for (const id of x.op.teams[1]) expect(p[id]).toBe(0);
});

test('Opíš to! vo dvojici je spoločné, v trojici má bod aj ten, kto uhádol', async () => {
  const t = setup(); await room(t, 2, { game: 'op' });
  for (const [n, rec] of [[1, false], [2, true]]) {
    await act(t, 1, 'start'); expect((await view(t, 1)).op).toMatchObject({ turns: 4, pts: [0] });
    for (let k = 0; k < 4; k++) { const x = (await view(t, 1)).op, w = num(x.who); await act(t, w, 'go'); expect((await view(t, 3 - w)).op.cur).toBeUndefined(); for (let i = 0; i < n; i++) await act(t, w, 'word', { i, ok: true }); await wait(t, 60); await act(t, w, 'done'); }
    expect((await view(t, 1)).op).toMatchObject({ pts: [4 * n], best: 4 * n, rec });
  }
  expect(await pts(t)).toEqual({ player01: 2, player02: 2 });
  const s = setup(); await room(s, 3, { game: 'op' }); await act(s, 1, 'start'); const x = (await view(s, 1)).op, w = num(x.who), [a, b] = x.ps.map((p) => p.id).filter((id) => id !== x.who); expect(x.turns).toBe(6);
  await act(s, w, 'go'); await act(s, w, 'word', { i: 0, ok: true }); await act(s, w, 'word', { i: 0, ok: true, who: x.who }); expect((await view(s, w)).op.i).toBe(0);
  await act(s, w, 'word', { i: 0, ok: true, who: a }); await act(s, w, 'word', { i: 1, ok: true, who: a }); await wait(s, 60); await act(s, w, 'flip', { i: 1, ok: true, who: b }); await act(s, w, 'done');
  const y = (await view(s, 1)).op, at = (id) => y.pts[y.teams.findIndex((q) => q[0] === id)]; expect([at(x.who), at(a), at(b)]).toEqual([2, 1, 1]);
  await s.mutation(api.room.leave, key(w)); const z = await view(s, num(a)); expect(z.phase).toBe('oend'); expect(z.why).toMatch(/Hrac/);
});

test('Opíš to!: neskorý hráč, vyrovnanie tímov a odchod opisujúceho', async () => {
  const t = setup(); await room(t, 5, { game: 'op' }); await act(t, 1, 'start'); await join(t, 6); let x = (await view(t, 6)).op; expect(x.teams.map((a) => a.length)).toEqual([3, 3]);
  const w = num(x.who); await act(t, w, 'go'); await t.mutation(api.room.leave, key(w)); const i = w === 1 ? 2 : 1; x = await view(t, i); expect(x.phase).toBe('oready'); expect(x.op.who).not.toBe(key(w).id);
  const small = x.op.teams.find((a) => a.length === 2); await t.mutation(api.room.leave, key(num(small[0]))); const j = [1, 2, 3, 4, 5, 6].find((n) => n !== w && n !== num(small[0]));
  expect((await view(t, j)).op.teams.map((a) => a.length)).toEqual([2, 2]);
  vi.advanceTimersByTime(13 * 36e5); await t.finishInProgressScheduledFunctions(); await t.mutation(internal.room.sweep, {}); expect(await t.run(async (c) => [(await c.db.query('rooms').collect()).length, (await c.db.query('players').collect()).length])).toEqual([0, 0]);
});

test('ukazovanie má dve minúty a len ukázateľné slová', async () => {
  const t = setup(); await room(t, 2, { game: 'op', md: 'uk' }); await act(t, 1, 'start'); const n = +(await view(t, 1)).op.who.slice(-2); expect((await view(t, 1)).op.secs).toBe(120); await act(t, n, 'go');
  for (let i = 0; i < 5; i++) { expect(UKAZ).toContain((await view(t, n)).op.cur.w); await act(t, n, 'word', { i, ok: true }); }
  vi.advanceTimersByTime(119000); await t.finishInProgressScheduledFunctions(); expect((await view(t, n)).phase).toBe('oplay');
  vi.advanceTimersByTime(1001); await t.finishInProgressScheduledFunctions(); expect((await view(t, n)).phase).toBe('osum');
});

test('otázky majú štyri rôzne možnosti, zaujímavosť a neopakujú sa', () => {
  const dice = (n) => Math.floor(Math.random() * n);
  expect(new Set(POOL.map(sign)).size).toBe(POOL.length);
  for (const x of POOL) { const o = options(x, dice); expect(new Set(o.a).size, x.q).toBe(4); expect(o.a[o.r], x.q).toBe(x.a[0]); expect(x.f, x.q).toBeTruthy(); expect([1, 2, 3], x.q).toContain(x.lv); if (x.c) expect(existsSync(`public/vlajky/${x.c}.svg`), x.c).toBe(true); }
  let asked = []; for (let i = 0; i < 40; i++) { const z = quiz(10, asked, dice); asked = z.asked; expect(new Set(z.out.map((q) => q.k)).size).toBe(10); } expect(new Set(asked).size).toBe(400);
});
