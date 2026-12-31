import { OTAZKY } from './otazky';

// Výber otázok do kvízu v miestnosti. Možnosti sú pri každej otázke pevné, mieša sa len ich poradie.
export type Item = { k: string; q: string; a: string[]; r: number; f: string; c?: string };
type Raw = { k: string; q: string; a: string[]; f: string; lv: number; c?: string };
type Dice = (n: number) => number;

export const POOL: Raw[] = Object.entries(OTAZKY).flatMap(([k, L]) => L.map(([q, a, b, c, d, f, lv, flag]) => ({ k, q, a: [a, b, c, d], f, lv, ...(flag && { c: flag }) })));
/** Krátky podpis otázky, aby sa v miestnosti neopakovala. Pri vlajke ju určuje krajina. */
export const sign = (x: { k: string; q: string; c?: string }) => x.c ?? x.k.slice(0, 2) + x.q.replace(/[^\p{L}\d]/gu, '').slice(-24);
// Obtiažnosť po poradí: začína sa ľahko, najťažšie nejdú za sebou a posledná je za dvojnásobok.
const LEVELS = [1, 2, 2, 3, 2, 1, 3, 2, 2, 3];

export function options(x: Raw, dice: Dice): Item {
  const a = [...x.a]; for (let i = 3; i > 0; i--) { const j = dice(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return { k: x.k, q: x.q, a, r: a.indexOf(x.a[0]), f: x.f, ...(x.c && { c: x.c }) };
}
/** n otázok, každá z iného okruhu, ktoré v miestnosti ešte neboli. */
export function quiz(n: number, asked: string[], dice: Dice) {
  const out: Raw[] = [], kinds = Object.keys(OTAZKY), left: string[] = [];
  for (let i = 0; i < n; i++) {
    if (!left.length) left.push(...kinds);
    const used = new Set([...asked, ...out.map(sign)]), all = POOL.filter((x) => left.includes(x.k)), fresh = all.filter((x) => !used.has(sign(x)));
    const pool = fresh.length ? fresh : all.filter((x) => !out.includes(x)), lv = pool.filter((x) => x.lv === LEVELS[i % LEVELS.length]), from = lv.length ? lv : pool;
    const x = from[dice(from.length)];
    out.push(x); left.splice(left.indexOf(x.k), 1);
  }
  return { out: out.map((x) => options(x, dice)), asked: [...asked, ...out.map(sign)].slice(-400) };
}
