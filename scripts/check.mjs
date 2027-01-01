// Kontrola obsahu. Spusti po každej zmene v game/content: npm run check
import '../game/content/days2.js';
import '../game/content/days3.js';
import '../game/content/days4.js';
import { existsSync, readFileSync } from 'node:fs';
import { DAYS, HIDDEN, START, TWIST } from '../game/content/days.js';
import { CHOICE, WRONG_EN, WRONG_SK } from '../game/content/choice.js';
import { BLITZ } from '../game/content/blitz.js';
import { ODD, ORD, PICS, RARE, TIP } from '../game/content/pics.js';
import { STORIES } from '../game/content/story.js';
import { EX } from '../game/content/examples.js';
import { SITS } from '../game/content/situations.js';
import { NEWS } from '../game/content/news.js';
import { VOCAB } from '../game/content/english.js';

// Tu je podobné slovo zámer: phishing z fishing, čelo je po anglicky forehead aj cello.
const MEANT = new Set(['12-pc', '34-chest']);
const errors = [];
const bad = (ok, text) => { if (!ok) errors.push(text); };
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const words = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2);

// Rovnaké slovo alebo len iná koncovka či pravopis: Kuba a Cuba, baktérie a bacteria.
function alike(a, b) {
  if (Math.min(a.length, b.length) < 4) return a === b;
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) row = row.reduce((r, up, j) => (r.push(j ? Math.min(up + 1, r[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i), r), []);
  return row[b.length] <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 4));
}

// Každý deň má päť rôznych vecí, zvrat a skrytú otázku.
bad(TWIST.length >= DAYS.length, `TWIST má ${TWIST.length} položiek, dní je ${DAYS.length}`);
bad(HIDDEN.length >= DAYS.length, `HIDDEN má ${HIDDEN.length} položiek, dní je ${DAYS.length}`);
const seen = new Map();
DAYS.forEach((day, i) => {
  const d = `deň ${i + 1}`;
  bad(day.length === 5, `${d}: vecí je ${day.length}, má ich byť 5`);
  bad(new Set(day.map((p) => p.o)).size === day.length, `${d}: tá istá vec je v dni dvakrát`);
  for (const p of day) {
    const key = `${i + 1}-${p.o}`, name = `${d}, ${p.o}`;
    bad(p.a && p.f, `${name}: chýba odpoveď alebo vysvetlivka`);
    // Anglický doplnok sa nesmie pýtať na slovo, ktoré je v otázke alebo v odpovedi.
    const en = p.ask ? p.ask[1] : p.e, shown = words(`${p.q || ''} ${p.a}`);
    if (en && p.o !== 'trap' && !MEANT.has(key)) for (const w of words(en)) bad(!shown.some((t) => alike(t, w)), `${name}: anglické „${w}“ už zaznelo, pridaj ask`);
    if (CHOICE[key]) {
      bad(new Set(CHOICE[key].a.map(norm)).size === CHOICE[key].a.length, `${name}: opakovaná možnosť`);
      bad(CHOICE[key].e.length > 1, `${name}: málo anglických možností`);
      bad(CHOICE[key].e[0] === (p.ask ? p.ask[1] : p.e), `${name}: prvá anglická možnosť má byť správna odpoveď`);
    }
    const id = norm(`${p.o} ${p.q} ${p.o === 'globe' || p.o === 'chest' ? p.a : ''}`);
    bad(!seen.has(id), `${name}: rovnaká otázka je aj v ${seen.get(id)}`); seen.set(id, name);
  }
});
for (const k of Object.keys({ ...CHOICE, ...WRONG_EN, ...WRONG_SK })) {
  const [d, o] = k.split('-');
  bad(DAYS[d - 1]?.some((p) => p.o === o), `možnosti ${k} nepatria k žiadnej otázke`);
}

// Tréning: každé anglické slovo má vetu s medzerou a preklad, situácie a novinky sú úplné.
DAYS.forEach((day, i) => day.forEach((p) => { const w = p.ask ? p.ask[1] : p.e, x = EX[w]; bad(x && /\{.+\}/.test(x[0]) && x[1], `deň ${i + 1}, ${p.o}: slovu „${w}“ chýba príklad v examples.js`); }));
bad(new Set(SITS.map((s) => s.id)).size === SITS.length, 'situácia s rovnakým id je tam dvakrát');
for (const s of SITS) s.l.forEach((l, i) => {
  const name = `situácia ${s.n}, riadok ${i + 1}`;
  bad(l.o && l.os && l.a && l.s, `${name}: chýba veta alebo preklad`);
  bad(l.b ? l.b.length === 3 : l.w.length === 2 && l.w.every((x) => x.length === 2), `${name}: majú tam byť 3 slová navyše alebo 2 zlé odpovede s dôvodom`);
  if (l.b) for (const w of l.b) bad(!words(l.a).includes(norm(w)), `${name}: slovo navyše „${w}“ je aj v odpovedi`);
});
NEWS.forEach((q, i) => bad(q.q && q.o.every(Boolean) && q.f && /\{.+\}/.test(q.e) && q.s && q.w.every(Boolean), `novinka ${i + 1}: niečo chýba`));

// Slovíčka do rýchlych hier: slovo aj význam sú len raz, inak by dvojica mala dve správne riešenia.
const vocab = VOCAB.flatMap((t) => t.w);
bad(vocab.every((w) => w.length === 2 && w.every(Boolean) && /^[a-z]+( [a-z]+)*$/.test(w[0])), 'slovíčka: zlý zápis v english.js');
for (const i of [0, 1]) bad(new Set(vocab.map((w) => w[i])).size === vocab.length, 'slovíčka: opakované slovo alebo význam v english.js');

// Záhady na seba nadväzujú a majú práve jedného správneho.
STORIES.forEach((s, i) => {
  const next = STORIES[i + 1];
  bad(s.who.o.filter((o) => o.ok).length === 1, `záhada ${s.t}: správna možnosť má byť jedna`);
  if (next) bad(s.from + s.pieces.length <= next.from, `záhada ${s.t} sa prekrýva s ${next.t}`);
});

BLITZ.forEach((b) => b.q.forEach((q) => bad(/^[^|]+\|[^|]+$/.test(q), `Bleskovka, ${b.k}: zlý zápis „${q}“`)));

TIP.forEach(([q, , lo, hi, a, f]) => bad(lo < a && a < hi && f && q.endsWith('?'), `Tipni číslo: zlý zápis „${q}“`));

// Server si počíta deň sám, začiatok musí byť rovnaký ako v hre.
bad(readFileSync('convex/day.ts', 'utf8').includes('START = Date.UTC(2026, 11, 29)') && START === Date.UTC(2026, 11, 29), 'začiatok hry v convex/day.ts nesedí s game/content/days.js');

// Všetko, čo hra vie prečítať po anglicky, má nahrávku. Nové urobí povala-hlas/ (README tam). Bez nej by hra čítala hlasom zariadenia.
const engine = readFileSync('game/engine.js', 'utf8'), clip = new Function(`${/function clip\(t\) \{.*\}$/m.exec(engine)[0]} return clip;`)();
const traps = Object.values(new Function(`return ${/const TRAPW = (\{.*?\});/.exec(engine)[1]}`)()).map((x) => x.split(' = ')[0]);
const plain = (s) => s.replace(/[{}]/g, '');
const spoken = new Set([...DAYS.flat().flatMap((p) => [p.ask?.[1], p.e]), ...traps, ...Object.values(EX).map((x) => plain(x[0])), ...SITS.flatMap((s) => s.l.flatMap((l) => [l.o, l.a])), ...NEWS.map((n) => plain(n.e)), ...vocab.map((w) => w[0])].filter(Boolean).map((t) => t.replace(/\(.*?\)/g, '').replace(/ \/ /g, ', ').trim()));
const silent = [...spoken].filter((t) => !existsSync(`public/hlas/1/${clip(t)}.mp3`));
if (silent.length) console.log(`POZOR, chýba ${silent.length} nahrávok: ${silent.slice(0, 5).join(' | ')}`);

console.log(`Dni ${DAYS.length}, Bleskovka ${BLITZ.reduce((n, b) => n + b.q.length, 0)}, obrázky ${PICS.length}, štvorice ${ODD.length}, poradia ${ORD.length}, vzácne ${RARE.length}, čísla ${TIP.length}, záhady ${STORIES.length}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Obsah je v poriadku.');
