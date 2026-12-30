import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, internal } from '../convex/_generated/api';
import { START, today, weekOf } from '../convex/day';
import { nickError } from '../convex/nick';
import { sessionIdentity, setup } from './setup.mjs';

const NOON = START + 9 * 864e5 + 11 * 36e5; // deň 10 napoludnie, štvrtok
let sent;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOON }); sent = [];
  process.env.RESEND_API_KEY = 'test'; process.env.MAIL_FROM = 'Povala <x@example.com>';
  vi.stubGlobal('fetch', async (_, o) => { sent.push(JSON.parse(o.body)); return new Response('{}'); });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const PASS = 'zelena povala 7';
async function join(t, username, password = PASS) {
  const r = await t.mutation(api.auth.signUpWithUsernamePassword, { username, password });
  if (r.status !== 'complete') throw new Error(JSON.stringify(r));
  return t.withIdentity(sessionIdentity(r.tokens));
}
const day = (pts, day = 10, lights = '33333') => ({ day, pts, lights, lv: 2 });

test('deň sa mení o slovenskej polnoci, v zime aj v lete', () => {
  expect(today(START - 36e5)).toBe(1);
  expect(today(START - 36e5 - 1)).toBe(0);
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Bratislava' });
  for (let t = START; t < START + 800 * 864e5; t += 36e5) { const [y, m, d] = fmt.format(t).split('-').map(Number); expect(today(t)).toBe(Math.round((Date.UTC(y, m - 1, d) - START) / 864e5) + 1); }
});
test('prezývky', () => {
  for (const ok of ['Adrian', 'Žofka 7', 'opica', 'Spica', 'Ľ.B.', 'Mária-Eva', 'kapitan', 'Peter_K']) expect([ok, nickError(ok)]).toEqual([ok, null]);
  for (const no of ['ab', 'x'.repeat(15), 'K0kot', 'k.u.r.v.a', 'Pica', 'admin', 'a<b>c', '12345', ' Jano', 'Jano ', 'Адриан']) expect([no, nickError(no) === null]).toEqual([no, false]);
});
test('bez účtu sa dá pozerať, nie zapisovať', async () => {
  const t = setup();
  expect(await t.mutation(api.board.save, day(20))).toBe('out');
  expect(await t.query(api.board.top, { kind: 'day', day: 10 })).toEqual({ rows: [], me: null, far: false });
});
test('zápis, poradie a súčty', async () => {
  const t = setup(), a = await join(t, 'Anna'), b = await join(t, 'Boris'), c = await join(t, 'Cyril');
  expect(await a.mutation(api.board.save, day(30))).toBe('ok');
  expect(await a.mutation(api.board.save, day(40))).toBe('had');
  expect(await a.mutation(api.board.save, day(12, 9))).toBe('ok');
  expect(await b.mutation(api.board.save, day(30))).toBe('ok');
  expect(await c.mutation(api.board.save, day(8, 10, '11111'))).toBe('ok');
  const d = await b.query(api.board.top, { kind: 'day', day: 10 });
  expect(d.rows.map((r) => [r.rank, r.pts])).toEqual([[1, 30], [1, 30], [3, 8]]);
  expect(d.me.nick).toBe('Boris');
  expect((await t.query(api.board.top, { kind: 'all', day: 10 })).rows.map((r) => [r.nick, r.pts, r.days])).toEqual([['Anna', 42, 2], ['Boris', 30, 1], ['Cyril', 8, 1]]);
  expect(weekOf(9)).toBe(weekOf(10));
});
test('vymyslené výsledky neprejdú', async () => {
  const t = setup(), a = await join(t, 'Anna');
  for (const x of [day(500), day(-1), day(1.5), day(60, 10, '00000'), { ...day(5), lights: '9999' }, { ...day(5), lv: 9 }]) expect(await a.mutation(api.board.save, x)).toBe('bad');
  for (const n of [11, 8, 0]) expect(await a.mutation(api.board.save, day(5, n))).toBe('late');
});
test('miesto hráča mimo prvej päťdesiatky', async () => {
  const t = setup(), a = await join(t, 'Anna');
  await a.mutation(api.board.save, day(5));
  await t.run(async (ctx) => { for (let i = 0; i < 60; i++) { const user = await ctx.db.insert('users', { nick: 'H' + i }); await ctx.db.insert('scores', { user, day: 10, pts: 10 + (i % 7), lights: '33333', lv: 1 }); } });
  const r = await a.query(api.board.top, { kind: 'day', day: 10 });
  expect(r.rows.length).toBe(50); expect(r.me).toMatchObject({ rank: 61, pts: 5, nick: 'Anna' });
});
test('nevhodná prezývka sa v tabuľke neukáže', async () => {
  const t = setup(), a = await join(t, 'kokotko');
  await a.mutation(api.board.save, day(5));
  expect((await t.query(api.board.top, { kind: 'day', day: 10 })).rows[0].nick).toMatch(/^Hráč \d{4}$/);
});
const code = () => /\n(\d{6})\n/.exec(sent.at(-1).text)[1];
test('e-mail: pridanie a obnova hesla', async () => {
  const t = setup(), a = await join(t, 'Anna');
  expect(await t.action(api.mail.start, { kind: 'reset', nick: 'Anna' })).toBe('sent'); // bez e-mailu sa nič nepošle a nič neprezradí
  expect(await t.action(api.mail.start, { kind: 'reset', nick: 'Nikto' })).toBe('sent');
  expect(sent.length).toBe(0);
  expect(await a.action(api.mail.start, { kind: 'add', email: 'zle' })).toBe('bad');
  expect(await a.action(api.mail.start, { kind: 'add', email: 'anna@example.com' })).toBe('sent');
  expect(await a.mutation(api.mail.confirm, { code: '000000' === code() ? '1' : '000000' })).toBe(false);
  expect((await a.query(api.users.me, {})).email).toBe(null);
  expect(await a.mutation(api.mail.confirm, { code: code() })).toBe(true);
  expect((await a.query(api.users.me, {})).email).toBe('a•••@example.com');
  expect(await a.mutation(api.mail.confirm, { code: code() })).toBe(false); // druhýkrát už neplatí
  await t.action(api.mail.start, { kind: 'reset', nick: 'anna' });
  expect(sent.at(-1).to).toEqual(['anna@example.com']);
  expect(await t.mutation(api.mail.reset, { nick: 'Anna', code: code(), password: 'krátke' })).toBe('short');
  expect(await t.mutation(api.mail.reset, { nick: 'Anna', code: code(), password: 'nove heslo 99' })).toBe('ok');
  expect(await a.query(api.users.me, {})).toBe(null); // staré prihlásenie skončilo
  expect((await t.mutation(api.auth.signInWithUsernamePassword, { username: 'Anna', password: PASS })).status).toBe('error');
  expect((await t.mutation(api.auth.signInWithUsernamePassword, { username: 'Anna', password: 'nove heslo 99' })).status).toBe('complete');
});
test('kód sa nedá uhádnuť ani rozposielať', async () => {
  const t = setup(), a = await join(t, 'Anna');
  await a.action(api.mail.start, { kind: 'add', email: 'anna@example.com' });
  const good = code(), wrong = good === '111111' ? '222222' : '111111';
  for (let i = 0; i < 5; i++) expect(await a.mutation(api.mail.confirm, { code: wrong })).toBe(false);
  expect(await a.mutation(api.mail.confirm, { code: good })).toBe(false);
  expect(await a.action(api.mail.start, { kind: 'add', email: 'anna@example.com' })).toBe('sent');
  vi.setSystemTime(NOON + 16 * 6e4);
  expect(await a.mutation(api.mail.confirm, { code: code() })).toBe(false); // po 15 minútach neplatí
  expect(await a.action(api.mail.start, { kind: 'add', email: 'anna@example.com' })).toBe('sent');
  expect(await a.action(api.mail.start, { kind: 'add', email: 'anna@example.com' })).toBe('slow');
  expect(sent.length).toBe(3);
});
test('zmazanie účtu', async () => {
  const t = setup(), a = await join(t, 'Anna');
  await a.mutation(api.board.save, day(5));
  await a.mutation(api.users.leave, {});
  for (const kind of ['day', 'week', 'all']) expect((await t.query(api.board.top, { kind, day: 10 })).rows).toEqual([]);
  expect(await a.query(api.users.me, {})).toBe(null);
  await join(t, 'Anna'); // prezývka je znova voľná
});
test('pomoc autora z dashboardu', async () => {
  const t = setup(), a = await join(t, 'Anna');
  await a.mutation(api.board.save, day(5));
  expect(await t.mutation(internal.admin.noveHeslo, { prezyvka: 'anna', heslo: 'docasne heslo 1' })).toBe('ok');
  expect((await t.mutation(api.auth.signInWithUsernamePassword, { username: 'Anna', password: 'docasne heslo 1' })).status).toBe('complete');
  await t.mutation(internal.admin.premenovat, { prezyvka: 'Anna', nova: 'Hráč' });
  expect((await t.query(api.board.top, { kind: 'day', day: 10 })).rows[0].nick).toBe('Hráč');
  await t.mutation(internal.admin.zmazat, { prezyvka: 'Anna' });
  await expect(t.mutation(internal.admin.zmazat, { prezyvka: 'Anna' })).rejects.toThrow();
});
