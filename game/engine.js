import { CONT, DAYS, HIDDEN, TWIST, START } from './content/days.js';
import { CHOICE, WRONG_EN, WRONG_SK } from './content/choice.js';
import './content/days2.js';
import './content/days3.js';
import './content/days4.js';
import { BLITZ } from './content/blitz.js';
import { PICS, ODD, ORD, RARE, TIP, TEASE } from './content/pics.js';
import { MEN, STORIES } from './content/story.js';
import { PARTY, UKAZ } from './content/party.js';
import { EX } from './content/examples.js';
import { SITS } from './content/situations.js';
import { NEWS } from './content/news.js';
import { VOCAB } from './content/english.js';
import { OBJ, DRAW, BULB, slot, buildScene, WX, babkaSvg, PROPS, MICKA } from './scene.js';

// Spustí hru nad prvkami z components/Povala.tsx. Vracia funkciu, ktorá ju celú zastaví.
export function startGame() {
let stopped = false;
const ctl = new AbortController();
const on = (type, fn, capture = false) => window.addEventListener(type, fn, {capture, signal: ctl.signal});
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const list = s => (s || '').split(',').map(norm).filter(Boolean);
const LIVE = true; // vo verzii na webe true: bez skúšobných tlačidiel, výsledok s odkazom
const KEY = 'povala2', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- vyhodnotenie odpovede ----------
function dist(a, b) { // dve prehodené susedné písmená sú jeden preklep
  let p = [...Array(b.length + 1).keys()], o = p;
  for (let i = 1; i <= a.length; i++) {
    const r = [i];
    for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], o[j - 2] + 1); }
    o = p; p = r;
  }
  return p[b.length];
}
const has = (t, w) => (' ' + t + ' ').includes(' ' + w + ' ');
const stem = w => w.replace(/^(.{4,}?)(ami|och|ach|iam|am|om|ou|ov|mi|ho|mu|ej|ym|im|[aeiouy])$/, '$1');
// Preklepy a skloňovanie: porovnáva každý úsek vety s rovnakým počtom slov ako hľadaná odpoveď.
// Skutočné slová, ktoré sa na odpoveď len podobajú. Nie sú to preklepy.
const REAL = new Set('thaiwan taiwan tajvan inland guest guess grass glass story stone score heartache headache passport password plants pants washing watching string spring stool stroj strop dieta potom handla strava strata straka brada bradka blanka kacka kopka zebrak stolovka hniezda moose house better bitter winner sitter plakat kupat hladky ziadny kobylka tuesday vcela vcera laska bride break physicist pridat strasi sudan karat chram viedli saten widow plane plate planet place plant horse threat breed prevent trail eighty'.split(' '));
// Anglické slová, ktoré hra sama učí alebo ponúka ako nesprávnu možnosť: monkey nie je preklep slova money.
const ENW = new Set([...Object.keys(EX), ...Object.values(WRONG_EN).flat(), ...Object.values(CHOICE).flatMap(c => c.e || []), ...NEWS.flatMap(q => q.w), ...VOCAB.flatMap(t => t.w.map(w => w[0])), ...DAYS.flat().flatMap(p => list(p.en))].flatMap(w => w.split(' / ')).map(norm).filter(w => w.length > 3));
const fold = s => s.replace(/w/g, 'v').replace(/y/g, 'i').replace(/ij(?=[aeiou])/g, 'i'); // detské chyby: westa, nigerija
const near = (t, w) => {
  if (w.length < 5) return false;
  const a = t.split(' '), n = w.split(' ').length, sw = w.split(' ').map(stem).join(' ');
  for (let i = 0; i <= Math.max(0, a.length - n); i++) {
    const s = a.slice(i, i + n).join(' ');
    if (s.split(' ').map(stem).join(' ') === sw || ((s[0] === w[0] || fold(s[0]) === fold(w[0]) || /^[sz]{2}$/.test(s[0] + w[0])) && !REAL.has(s) && (!ENW.has(s) || s + 's' === w || w + 's' === s) && dist(fold(s), fold(w)) <= (w.length >= 8 ? 2 : 1))) return true;
  }
  return false;
};
function judge(p, text) {
  const t = norm(text).split(' ').slice(0, p.o === 'globe' ? 4 : 9).join(' '), quip = Object.keys(p.h).find(w => has(t, norm(w)));
  if (!list(p.x).some(w => has(t, w)) && list(p.tr).some(w => has(t, w) || (!p.strict && near(t, w)))) return {l: 0, tr: true, q: p.tq};
  const sets = [[3, list(p.en), true], [3, list(p.x)], [2, list(p.c)], [1, list(p.w + (p.cont ? ',' + CONT[p.cont] : ''))]];
  const Q = p.clues ? '' : norm(p.q), K = p.clues ? norm(p.clues.join(' ')) : '', own = (w, l) => !has(Q, w) && !(l === 1 && has(K, w)); // slovo opísané z otázky nie je odpoveď
  if (has(Q, t) && t !== norm(p.a)) return {l: 0, q: p.h[quip] || 'To stojí v otázke. Skús to po svojom.'}; // ani cez podobné slovo
  const far = p.cont ? Object.keys(CONT).filter(k => k !== p.cont).flatMap(k => list(CONT[k])) : [];
  const all = [...new Set([...sets[2][1], ...sets[3][1], ...far])].filter(w => w.length > 2 && has(t, w)); // vymenovanie možností nie je odpoveď
  const hit = sets[1][1].concat(sets[0][1]).filter(w => has(t, w)), out = all.filter(q => !hit.some(w => has(w, q)) && !all.some(o => o !== q && has(o, q)));
  if (hit.length && out.length > 2 && !p.clues && !t.split(' ').some(w => !/^(a|aj|i|ci|alebo|mozno)$/.test(w) && ![...hit, ...all].some(q => has(q, w)))) return {l: 0, many: true};
  for (const f of p.strict ? [has] : [has, near]) {
    for (const [l, ws, en] of f === near ? [sets[1], sets[0], sets[2], sets[3]] : sets) if (ws.some(w => own(w, l) && f(t, w))) return {l, en: !!en, q: p.h[quip]};
    if (far.some(w => f(t, w))) return {l: 0, far: true, q: p.h[quip]};
    if (quip) return {l: 0, q: p.h[quip]};
  }
  return {l: 0, ...((has(Q, t) || has(K, t)) && {q: 'To stojí v otázke. Skús to po svojom.'})};
}

// ---------- stav ----------
// Deň sa mení o polnoci slovenského času. n = poradie dňa od 29. 12. 2026, sady otázok sa po vyčerpaní opakujú.
const LV = {
  1: {n: 'Ľahká', t: 6, ex: 4, s: 'Najviac pokusov a prvé písmeno'},
  2: {n: 'Stredná', t: 4, ex: 5, s: 'Menej pokusov, babkine rady'},
  3: {n: 'Ťažká', t: 3, ex: 7, s: 'Málo pokusov, bez rád, viac bodov'}
};
const fmtDay = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Bratislava', year: 'numeric', month: '2-digit', day: '2-digit'});
const fmtTime = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Bratislava', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'});
function today() { const [y, m, d] = fmtDay.format(new Date()).split('-').map(Number); return Math.max(1, Math.round((Date.UTC(y, m - 1, d) - START) / 864e5) + 1); }
const dateOf = n => { const d = new Date(START + (n - 1) * 864e5); return `${d.getUTCDate()}. ${d.getUTCMonth() + 1}.`; };
const fresh = () => ({r: {}, bet: null, hid: false, tw: null, lv: null, fin: false});
const EGAMES = [['par', 'Dvojice', 'Spoj 15 slov'], ['cas', 'Na čas', 'Minúta prekladu'], ['zvuk', 'Počúvaj', 'Čo si počul?'], ['veta', 'Poskladaj', 'Vety zo života']];
let S = {v: 2, days: {}, col: [], lv: 2, snd: true};
let n = today(), dx = 0, Z = fresh(), box = {}; // box = skúšobné dni dopredu, neukladajú sa
let sel = null, draft = '', said = '', mood = 'calm';
const ok = s => s && s.v === 2 && s.days && Array.isArray(s.col);
// Stav z úložiska aj zo zálohy sa poskladá nanovo len zo známych polí. Poškodený alebo podvrhnutý kód tak hru nezhodí a nič v nej nespustí.
const num = (v, a, b, d = null) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : [], arr = v => Array.isArray(v) ? v : [];
function cleanDay(z) {
  const o = {r: {}, bet: num(z.bet, 0, 4), hid: !!z.hid, tw: num(z.tw, 0, 20), lv: LV[z.lv] ? +z.lv : null, fin: !!z.fin, ...(z.se && {se: true})};
  for (const [i, r] of obj(z.r)) if (/^[0-4]$/.test(i) && r && typeof r === 'object') o.r[i] = {
    g: arr(r.g).filter(q => q && [0, 1, 2, 3].includes(q.l)).slice(0, 9).map(q => ({t: String(q.t).slice(0, 80), l: q.l, ...(q.tr && {tr: true}), ...(q.c && {c: true})})),
    done: !!r.done, en: typeof r.en === 'boolean' ? r.en : null, ...(r.ch && {ch: true}), ...(r.fast && {fast: true}), ...(LV[r.lv] && {lv: +r.lv})};
  if (typeof z.pl === 'boolean') o.pl = z.pl;
  if (LV[z.nl]) o.nl = +z.nl;
  if (z.o) o.o = Object.fromEntries(obj(z.o).filter(([i, v]) => /^[0-4]$/.test(i) && LV[v]));
  if (z.t) o.t = Object.fromEntries(obj(z.t).filter(([i, v]) => /^[0-4]$/.test(i) && Number.isFinite(v)));
  if (z.x && Array.isArray(z.x.r)) { const r = z.x.r.slice(0, 12).map(v => v ? 1 : 0); o.x = {e: num(z.x.e, 0, 9e15, 0), i: Math.round(num(z.x.i, 0, 12, 0)), ok: r.reduce((a, b) => a + b, 0), r, ...(z.x.done && {done: true})}; }
  if (z.y && Array.isArray(z.y.r)) o.y = {t: arr(z.y.t).slice(0, 2).map(v => String(v).slice(0, 80)), r: z.y.r.slice(0, 2).map(v => Math.round(num(v, 0, 3, 0)))};
  return o;
}
const cleanRow = q => q && LV[q.lv] && /^[0-3]{5}$/.test(q.l) ? {k: cleanNick(q.k) || 'Niekto', lv: +q.lv, l: String(q.l), s: num(q.s, 0, 99, 0), b: num(q.b, -1, 12, -1), p: num(q.p, -1, 6, -1), ...(/^[\w-]{4}$/.test(q.id) && {id: q.id})} : null;
function clean(s) {
  const o = {v: 2, days: {}, col: [...new Set(s.col.filter(id => /^(p\d{1,3}-[0-4]|h\d{1,3})$/.test(id)))], lv: LV[s.lv] ? +s.lv : 2};
  for (const [k, z] of obj(s.days)) if (/^[1-9]\d{0,3}$/.test(k) && z && typeof z === 'object') o.days[k] = cleanDay(z);
  for (const k of ['snd', 'tm', 'intro', 'big']) if (typeof s[k] === 'boolean') o[k] = s[k];
  if (typeof s.nick === 'string') o.nick = cleanNick(s.nick);
  if (s.kb === 'sys' || s.kb === 'own') o.kb = s.kb;
  if (/^[\w-]{4}$/.test(s.pid)) o.pid = s.pid;
  if (s.seen) o.seen = Object.fromEntries(obj(s.seen).filter(([k]) => /^[\w-]{1,20}$/.test(k)).map(([k]) => [k, 1]));
  if (s.duel) o.duel = Object.fromEntries(obj(s.duel).filter(([k]) => /^\d{1,4}$/.test(k)).map(([k, L]) => [k, arr(L).map(cleanRow).filter(Boolean).slice(0, 9)]));
  if (s.st) o.st = Object.fromEntries(STORIES.filter(q => s.st[q.id]).map(q => { const z = s.st[q.id]; return [q.id, {p: arr(z.p).filter(i => q.pieces[i]), ok: !!z.ok, out: arr(z.out).filter(k => q.who.o.some(m => m.k === k)), x: arr(z.x).filter(k => q.who.o.some(m => m.k === k))}]; }));
  if (s.rep) o.rep = Object.fromEntries(obj(s.rep).filter(([k, v]) => REPID.test(k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)));
  if (s.sit) o.sit = Object.fromEntries(obj(s.sit).filter(([k, v]) => SITS.some(q => q.id === k) && Number.isFinite(v)));
  if (s.en) o.en = Object.fromEntries(obj(s.en).filter(([k, v]) => EGAMES.some(q => q[0] === k) && Number.isFinite(v)).map(([k, v]) => [k, Math.round(num(v, 0, 999, 0))]));
  for (const k of ['ow', 'nw']) if (Number.isFinite(s[k])) o[k] = Math.round(num(s[k], 0, 9999, 0));
  if (s.tq && Number.isFinite(s.tq.d)) o.tq = {d: s.tq.d, n: num(s.tq.n, 0, 99, 0), ...(SITS.some(q => q.id === s.tq.s) && {s: s.tq.s, i: Math.round(num(s.tq.i, 0, 9, 0))})};
  const f = s.fam; if (f && /^[A-Z2-9]{10}$/.test(f.c) && /^[\w-]{8}$/.test(f.id) && /^[\w-]{32}$/.test(f.t)) o.fam = {c: f.c, id: f.id, t: f.t, s: Object.fromEntries(obj(f.s).filter(([k, v]) => /^\d{1,4}$/.test(k) && typeof v === 'string').slice(-3))};
  return o;
}
// Včerajšok sa dá dohrať do tretej ráno, či už karta ostala otvorená, alebo nie. Stav z inej karty prehliadača sa preberie, aby sa neprepísal.
// Séria sa ráta už od troch vecí (Z.se), celý dohraný deň je Z.fin. Oboje len v ten istý deň.
const grace = () => n === today() - 1 && +fmtTime.format(new Date()).slice(0, 2) % 24 < 3;
const credit = () => { if (trial() || !(n === today() || grace())) return; if (count() > 2) Z.se = true; if (allDone()) Z.fin = true; };
const lived = k => !!(S.days[k]?.fin || S.days[k]?.se);
let kept = null; // čo táto karta naposledy uložila
let noRoom = false; // úložisko je plné alebo zakázané, hráč sa to dozvie raz
const save = () => { credit(); const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); kept = j; } catch { if (!noRoom) setTimeout(() => say('Postup sa v tomto prehliadači neukladá.', 'oh')); noRoom = true; } };
const trial = () => n > today();
function loadDay(k) { n = Math.max(1, k); dx = (n - 1) % DAYS.length; const t = trial() ? box : S.days; Z = t[n] ||= fresh(); }
// Obtiažnosť sa dá zmeniť aj počas dňa. Z.nl = nová voľba, r.lv = s čím sa vec hrala, Z.lv = najľahšia z dňa (tá ide do výzvy).
// Z.o[i] = najľahšia, na ktorej bola vec otvorená: pred prvou odpoveďou sa dá uľahčiť, ale nie pozrieť si stopy na ľahkej a hrať za ťažkú.
const lvOf = i => (i !== null && Z.r[i]?.lv) || Math.min(Z.nl || Z.lv || S.lv, (i !== null && Z.o?.[i]) || 3), lvl = (i = sel) => LV[lvOf(i)];
const begun = i => { const r = rec(i); return r.g.length > 0 || r.done; };
function setLevel(k) {
  if (Z.lv !== null) { DAYS[dx].forEach((_, i) => { if (begun(i)) Z.r[i].lv ??= Z.lv; }); Z.nl = k; }
  S.lv = k; save();
}
const collect = id => { if (!trial() && !S.col.includes(id)) S.col.push(id); };
const rec = i => Z.r[i] || {g: [], done: false, en: null};
const best = r => Math.max(0, ...r.g.map(g => g.l));
const dodged = i => { const r = rec(i); return !!DAYS[dx][i].tr && best(r) === 3 && !r.g.some(g => g.tr); };
// Úlohy na výber: počet pokusov podľa obtiažnosti, plné body len na prvý pokus, potom 2 a 1.
const choices = p => CHOICE[`${dx + 1}-${p.o}`];
const tries = p => choices(p) ? 4 - lvOf(sel) : lvl().t;
const base = i => { const r = rec(i), b = best(r), ex = lvl(i).ex; return r.ch && b === 3 ? [ex, 2, 1][r.g.length - 1] : [0, 1, 2, ex][b]; };
// Časomiera je len bonus za rýchlosť pri vlajkách a slangu. Nad ostatnými vecami sa má premýšľať.
// Prvý deň hráča je jednoduchší: bez stávky a časomiery.
const plain = () => Z.pl ?? (!trial() && Z.lv === null && Z.bet === null && !Object.entries(S.days).some(([k, d]) => +k !== n && d.lv));
const timed = p => S.tm !== false && !plain() && (p.o === 'globe' || p.o === 'radio');
const limit = (i = sel) => lvOf(i) === 1 ? 30 : 20;
const remain = i => { const t = Z.t?.[i]; return t && !rec(i).done ? Math.max(0, limit(i) - (Date.now() - t) / 1000) : 0; };
// Svetlá sú rovnaké pre každú obtiažnosť: 0 až 3 za vec. Pri výbere klesajú s pokusmi.
const light = i => { const r = rec(i), b = best(r); return r.ch && b === 3 ? Math.max(1, 4 - r.g.length) : b; };
const lights = () => DAYS[dx].reduce((a, _, i) => a + light(i), 0);
const pts = i => { const r = rec(i), b = best(r); return (Z.bet === i ? (b === 3 && base(i) === lvl(i).ex ? 2 * lvl(i).ex : 0) : base(i)) + (r.en === true ? 1 : 0) + (dodged(i) ? 2 : 0) + (r.fast ? 2 : 0); };
const total = () => DAYS[dx].reduce((a, _, i) => a + pts(i), Z.tw || 0);
// Séria dní odpúšťa: jeden vynechaný deň v každom týždni (po až ne) ju nepreruší, len sa nepočíta.
const weekOf = k => Math.floor(k / 7);
function streakDays(t = today()) {
  const d = {}, used = {}; let k = t, gap = [];
  if (!lived(k)) k--;
  for (; k > 0; k--) {
    if (lived(k)) { d[k] = 1; gap.forEach(q => d[q] = 0); gap = []; continue; }
    const w = weekOf(k); if (used[w]) break; used[w] = 1; gap.push(k);
  }
  return d; // 1 = dohrané, 0 = odpustené
}
const streak = t => Object.values(streakDays(t)).filter(Boolean).length;
const topStreak = () => Math.max(0, ...Object.keys(S.days).map(Number).filter(k => k <= today() && lived(k)).map(k => streak(k)));
function left() { const [h, m, s] = fmtTime.format(new Date()).split(':').map(Number), t = 86400 - h * 3600 - m * 60 - s; return t < 60 ? `${t} s` : `${t >= 3600 ? (t / 3600 | 0) + ' h ' : ''}${(t / 60 | 0) % 60} min`; }
const zo = k => (/^(4|6|7|14|16|17)$/.test(k) ? 'zo ' : 'z ') + k;
const word = n => n === 1 ? 'bod' : n > 1 && n < 5 ? 'body' : 'bodov';
const last = new WeakMap(); // babka nepovie dvakrát po sebe to isté
const pick = a => { const o = a.length > 1 ? a.filter(t => t !== last.get(a)) : a, t = o[Math.random() * o.length | 0]; last.set(a, t); return t; };
// Bonus po anglicky majú tri veci z piatich, pre všetkých tie isté. Prednosť má tá s vlastnou otázkou. Pri zvyšných sa slovo len ukáže.
const ENG = DAYS.map((D, d) => D.map((p, i) => [(p.ask ? 0 : 10) + (i * 3 + d) % 5, i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]));
const fini = (r, d, i) => !!r && r.done && (typeof r.en === 'boolean' || !ENG[d].includes(+i));
const count = () => DAYS[dx].filter((_, i) => fini(rec(i), dx, i)).length;
let fin0 = 0; // začiatok rozsvietenia na konci dňa, 0 = nebeží
const litN = () => fin0 ? Math.min(5, Math.max(0, Math.ceil((Date.now() - fin0 - 450) / 260))) : count();
let twOff = 0; // pri koľkých hotových veciach si hráč zvrat odložil
const twisting = () => sel === null && !!TWIST[dx] && Z.tw === null && count() >= 3 && count() > twOff;
let twGo = 0; // čas konca zvratu, 0 = ešte sa nezačalo
const mousing = () => twisting() && TWIST[dx].t === 'mouse' && twGo > 0;
const wide = matchMedia('(min-width:760px),(orientation:landscape) and (min-width:560px)'), touch = matchMedia('(pointer:coarse)').matches;
const buzz = v => { try { navigator.vibrate?.(v); } catch {} };
const allDone = () => count() === 5 && (!TWIST[dx] || Z.tw !== null);
let M = null, twDone = null;

// ---------- zvuk ----------
let ac;
function tone(f, at, len, type = 'sine', v = .07, to) {
  if (!S.snd) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  } catch {}
}
const SFX = {
  open: () => tone(180, 0, .25, 'triangle', .08, 320),
  0: () => { tone(130, 0, .22, 'triangle', .14, 70); tone(90, .1, .2, 'sine', .12, 55); },
  1: () => { tone(330, 0, .2, 'triangle'); },
  2: () => { tone(392, 0, .18, 'triangle'); tone(523, .12, .28, 'triangle'); },
  3: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .4, 'triangle', .08)),
  row: l => l.forEach((k, i) => k && tone([0, 294, 392, 523][k] * (1 + i * .06), .3 + i * .15, .3, 'triangle', .04 + k * .012)), // svetlá dňa jedno po druhom
  gem: () => [1319, 1568, 2093].forEach((f, i) => tone(f, i * .07, .35, 'sine', .05))
};

// Výslovnosť: na webe hrajú vlastné nahrávky z public/hlas (robí ich povala-hlas/), inak ju číta hlas v zariadení. Pri vypnutom zvuku sa reproduktor neukáže.
// Britské hlasy majú prednosť, no iPhone medzi ne radí aj staré robotické (Eddy, Rocko, Grandpa a podobné). Tie sa použijú, len keď iný anglický hlas nie je.
const synth = window.speechSynthesis, ROBO = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|espeak|english \(gr)|eloquence|espeak|speech\.synthesis/i;
const vScore = v => { const n = `${v.name} ${v.voiceURI}`; return (ROBO.test(v.name) || /eloquence|espeak|synthesis\.voice/i.test(v.voiceURI) ? -100 : 0) + (/^en.GB/i.test(v.lang) ? 20 : /^en.(IE|AU|NZ)/i.test(v.lang) ? 4 : 0) + (/premium|natural|neural/i.test(n) ? 15 : /enhanced|vylepš|siri/i.test(n) ? 12 : 0) + (/google/i.test(n) ? 8 : 0) + (/serena|kate|stephanie|martha|sonia|libby|female/i.test(n) ? 5 : /daniel|arthur|oliver|jamie|ryan/i.test(n) ? 2 : 0) - (/compact/i.test(n) ? 1 : 0); };
const voice = () => { try { return synth.getVoices().filter(v => /^en\b|^en_/i.test(v.lang)).map(v => [vScore(v), v]).sort((a, b) => b[0] - a[0])[0]?.[1]; } catch {} };
voice(); // niektoré prehliadače načítajú hlasy až po prvom opýtaní
try { synth.onvoiceschanged = () => { if (document.querySelector('#next') && !document.querySelector('#say')) render(); }; } catch {}
const talks = () => S.snd && (LIVE || !!synth && !!voice());
const hear = (a, p) => `<button ${a} class="hear" aria-label="Vypočuť: ${esc(p.ask ? p.ask[1] : p.e)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button>`;
const spoken = t => t.replace(/\(.*?\)/g, '').replace(/ \/ /g, ', ').trim();
function robo(t) { try { synth.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice(); u.lang = 'en-GB'; u.rate = .85; synth.speak(u); } catch {} }
// Meno nahrávky je odtlačok textu. Rovnaký výpočet má scripts/check.mjs, ktorý stráži, že nahrávka nechýba.
function clip(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const x = t.charCodeAt(i); a = Math.imul(a ^ x, 2654435761); b = Math.imul(b ^ x, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
let au, auN = 0; // jeden prehrávač na všetko, iPhone pustí ďalší zvuk len z toho, ktorý už raz hral po ťuknutí
function hush() { auN++; try { au?.pause(); synth?.cancel(); } catch {} }
function speak(...ts) {
  ts = ts.filter(Boolean).map(spoken); hush(); if (!LIVE) return robo(ts.join('. '));
  const n = auN; au ||= new Audio();
  const next = () => {
    if (n !== auN || !ts.length) return;
    let ok = false; const bail = () => { if (ok || n !== auN) return; hush(); robo(ts.join('. ')); }; // bez signálu alebo bez nahrávky prečíta zariadenie
    au.onended = () => { ts.shift(); setTimeout(next, 250); }; au.src = `/hlas/1/${clip(ts[0])}.mp3`; au.play().then(() => { ok = true; }, bail); setTimeout(bail, 3500);
  };
  next();
}

// ---------- svet a kamera ----------
const stage = $('stage'), cv = $('cv'), cx = cv.getContext('2d'), world = $('world');
world.innerHTML = buildScene();
const SH = {pc: 100, skel: 70, ward: 120, globe: 82, radio: 92, chest: 112, trap: 68, bag: 58};
$('objs').innerHTML = ['pc', 'skel', 'ward', 'globe', 'radio', 'trap', 'bag', 'chest'].map(k => `<g data-o="${k}" transform="translate(${OBJ[k].x} ${OBJ[k].y})"><ellipse cy="2" rx="${SH[k]}" ry="${k === 'trap' ? 7 : 14}" fill="url(#shd)"/><g class="in">${DRAW[k]}</g></g>`).join('');
let ptr = null, W = 1, H = 1, T = {x: 640, y: 420, r: 130}, aim = {x: 640, y: 420}, C = null, flick = 0, flash = 0, lamp = 0, dirty = true;
const dust = Array.from({length: 46}, () => ({x: Math.random() * 1200, y: Math.random() * 700, s: Math.random() * 1.8 + .8, p: Math.random() * 7}));
const spark = [];
const focus = k => ({x: OBJ[k].x + (k === 'globe' ? 20 : 0), y: OBJ[k].y + OBJ[k].f});
function size() { W = stage.clientWidth; H = stage.clientHeight; const q = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0); dirty = true; view(); }
const ro = new ResizeObserver(size); ro.observe(stage); ro.observe($('panel'));
const clamp = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
let V = {x: 0, y: 0, w: 1, h: 1};
function view() { // voľná časť scény: bez panela a bez lišty s ikonami
  const s = stage.getBoundingClientRect(), p = $('panel').hidden ? null : $('panel').getBoundingClientRect(), d = $('dock').hidden ? null : $('dock').getBoundingClientRect();
  V = {x: 0, y: 0, w: W, h: H};
  if (p && p.width > W * .7) V.h = Math.max(120, p.top - s.top); else if (p) V.w = p.left - s.left;
  if (d) V.h = Math.min(V.h, d.top - s.top);
  if ($('nav').offsetHeight) V.h = Math.min(V.h, $('nav').getBoundingClientRect().top - s.top);
  document.body.classList.toggle('low', !!p && V.h < 200 && $('nav').offsetHeight > 0); // nad vysokým panelom by babka prekryla hornú lištu
  stage.style.setProperty('--b', H - V.h + 'px'); stage.style.setProperty('--w', V.w + 'px');
}
function camGoal() {
  const base = Math.min(Math.max(V.h / 700, V.w / 1200), Math.max(V.w / (V.h > V.w * 1.3 ? 470 : 560), V.w / 1200)); // na výšku o kúsok bližšie, aby hore nezostala prázdna tma
  let k = base, x, y = 372;
  if (sel !== null) { const o = DAYS[dx][sel].o, f = focus(o); k = Math.min(V.w, (V.h - 30) * 1.12) / OBJ[o].z; x = f.x; y = f.y + 22 / k; }
  else { const vw = V.w / k; x = vw / 2 + Math.max(0, 1200 - vw) * clamp((aim.x - 100) / 1000, 0, 1); if (vw > 1200 || allDone() && vw > 900) x = 600; y = clamp(y, V.h / k / 2 - 60, (V.h > V.w * 1.3 ? 810 : 760) - V.h / k / 2); }
  return {k, x: x - (V.x + V.w / 2 - W / 2) / k, y: y - (V.y + V.h / 2 - H / 2) / k};
}
function hole(x, y, r, a = 1) {
  const X = (x - C.x) * C.k + W / 2, Y = (y - C.y) * C.k + H / 2, R = r * C.k, g = cx.createRadialGradient(X, Y, R * .35, X, Y, R);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.7, `rgba(0,0,0,${a * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = g; cx.fillRect(X - R, Y - R, 2 * R, 2 * R);
  return [X, Y, R];
}
function frame(t) {
  if (stopped) return;
  requestAnimationFrame(frame);
  if (document.hidden || W < 2 || iz && dv?.v === 'izba') return;
  if (ptr && sel === null) aim = {x: (ptr.x - W / 2) / C.k + C.x, y: (ptr.y - H / 2) / C.k + C.y};
  else if (!calm && !S.intro && sel === null && !dv && !sv) aim = {x: 600 - Math.cos(t / 4200) * 470, y: 400 + Math.sin(t / 2100) * 50}; // pred prvou hrou baterka sama ukáže povalu
  if (fin0) aim = {x: 290 + 670 * clamp((Date.now() - fin0 - 300) / 1200, 0, 1), y: 275}; // na mobile pohľad prejde popri žiarovkách
  hold(); clock(); const D = DAYS[dx], G = camGoal(), e = calm ? 1 : .085;
  if (!C) C = G;
  C = {k: C.k + (G.k - C.k) * e, x: C.x + (G.x - C.x) * e, y: C.y + (G.y - C.y) * e};
  world.style.transform = `translate(${W / 2 - C.x * C.k}px,${H / 2 - C.y * C.k}px) scale(${C.k})`;
  let to = aim, r = V.w < 520 ? 185 : 165;
  if (sel !== null) {
    const p = D[sel], q = rec(sel), b = best(q), f = focus(p.o), z = OBJ[p.o].z;
    to = {x: f.x + (calm ? 0 : Math.sin(t / 900) * 7), y: f.y + (calm ? 0 : Math.cos(t / 1100) * 5)};
    r = z * [.3, .42, .56, .85][q.done ? 3 : b];
  }
  if (mousing()) r = 0;
  T.x += (to.x - T.x) * (calm ? 1 : .16); T.y += (to.y - T.y) * (calm ? 1 : .16); T.r += (r - T.r) * (calm ? 1 : .1);
  lamp += ((allDone() && sel === null && !fin0 ? 1 : !S.intro && !dv ? !calm && t < 2600 ? 1 : .3 : 0) - lamp) * .04; // pri prvom vstupe sa povala na chvíľu rozsvieti, nech je vidieť, čo hráč rozsvecuje
  cx.clearRect(0, 0, W, H);
  cx.globalCompositeOperation = 'source-over'; cx.fillStyle = `rgba(20,8,32,${Math.max(.13, (sel === null ? .84 : .9) - litN() * .025 - lamp * .8)})`; cx.fillRect(0, 0, W, H);
  cx.globalCompositeOperation = 'destination-out';
  hole(690, 196, 120, .5);
  const lit = litN(); for (let i = 0; i < lit; i++) hole(BULB[i][0], BULB[i][1] + 14, 74, .8);
  D.forEach((p, i) => { const q = rec(i); if (q.done) { const f = focus(p.o); hole(f.x, f.y, OBJ[p.o].z * (best(q) === 3 ? .55 : .32), .85); } });
  const dim = flick > 0 && !calm ? (Math.sin(t / 18) > 0 ? .25 : .9) : 1; if (flick > 0) flick--;
  const [X, Y, R] = hole(T.x, T.y, T.r, dim);
  cx.globalCompositeOperation = 'source-over';
  const sx = x => (x - C.x) * C.k + W / 2, sy = y => (y - C.y) * C.k + H / 2;
  { // mesačné svetlo z okna
    const l = cx.createLinearGradient(sx(690), sy(240), sx(560), sy(640)); l.addColorStop(0, `rgba(150,185,255,${.2 * (1 - lamp * .6)})`); l.addColorStop(1, 'rgba(150,185,255,0)');
    cx.fillStyle = l; cx.beginPath(); cx.moveTo(sx(645), sy(232)); cx.lineTo(sx(735), sy(232)); cx.lineTo(sx(690), sy(650)); cx.lineTo(sx(400), sy(650)); cx.fill();
    if (boom()) { fireworks(t, sx, sy); if (lamp > .6 && mode() === 'end' && Math.random() < .018) burst(250 + Math.random() * 700, 90 + Math.random() * 160, 26); }
    if (lamp > .02) { const w = cx.createRadialGradient(sx(600), sy(260), 0, sx(600), sy(260), 700 * C.k); w.addColorStop(0, `rgba(255,205,110,${.24 * lamp})`); w.addColorStop(1, 'rgba(255,205,110,0)'); cx.fillStyle = w; cx.fillRect(0, 0, W, H); }
    for (let i = 0; i < lit; i++) { const x = sx(BULB[i][0]), y = sy(BULB[i][1] + 14), q = 60 * C.k, b = cx.createRadialGradient(x, y, 0, x, y, q); b.addColorStop(0, 'rgba(255,225,140,.75)'); b.addColorStop(.25, 'rgba(255,205,100,.3)'); b.addColorStop(1, 'rgba(255,200,90,0)'); cx.fillStyle = b; cx.fillRect(x - q, y - q, 2 * q, 2 * q); }
    if (lamp < .5 && Math.sin(t / 900) > -.97) for (const s of [-7, 7]) { cx.fillStyle = 'rgba(190,255,120,.85)'; cx.beginPath(); cx.ellipse(sx(806 + s), sy(172), 3.2 * C.k, 4 * C.k, 0, 0, 7); cx.fill(); }
  }
  const g = cx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(255,214,120,${.2 * dim})`); g.addColorStop(1, 'rgba(255,190,80,0)'); cx.fillStyle = g; cx.fillRect(X - R, Y - R, 2 * R, 2 * R);
  if (V.w > 520 && V.h > 300 && T.r > 20) { // kužeľ svetla od baterky
    const oy = V.h + (mode() === 'hub' ? -13 : 31), an = Math.atan2(Y - oy, X - V.w / 2), tn = clamp(an + Math.PI / 2, -1.4, 1.4), bx = V.w / 2 + Math.sin(tn) * 88, by = oy - Math.cos(tn) * 88, px = Math.sin(an) * R * .7, py = -Math.cos(an) * R * .7;
    const l = cx.createLinearGradient(bx, by, X, Y); l.addColorStop(0, `rgba(255,225,150,${.26 * dim})`); l.addColorStop(1, 'rgba(255,225,150,.02)');
    cx.fillStyle = l; cx.beginPath(); cx.moveTo(bx - 14, by); cx.lineTo(X + px, Y + py); cx.lineTo(X - px, Y - py); cx.lineTo(bx + 14, by); cx.fill();
    $('torch').style.transform = `rotate(${tn * 57.3}deg)`;
  }
  if (!calm) for (const m of dust) {
    m.x += Math.sin(t / 2400 + m.p) * .15; m.y -= .12; if (m.y < 0) m.y = 700;
    const d = Math.hypot(m.x - T.x, m.y - T.y); if (d < T.r * .85) { cx.fillStyle = `rgba(255,240,200,${.55 * (1 - d / T.r)})`; cx.beginPath(); cx.arc((m.x - C.x) * C.k + W / 2, (m.y - C.y) * C.k + H / 2, m.s, 0, 7); cx.fill(); }
  }
  if (mousing()) drawMouse(t);
  else if (sel === null) D.forEach((p, i) => { // záblesk na veciach, ktoré ešte čakajú
    if (rec(i).done) return;
    const f = focus(p.o), a = calm ? .8 : Math.max(0, Math.sin(t / 620 + i * 1.7)), x = (f.x - C.x) * C.k + W / 2, y = (f.y - C.y) * C.k + H / 2, s = 5 + a * 11;
    cx.fillStyle = `rgba(255,226,140,${a})`; cx.beginPath(); for (let j = 0; j < 8; j++) { const q = j * Math.PI / 4, z = j % 2 ? s * .24 : s; cx.lineTo(x + Math.cos(q) * z, y + Math.sin(q) * z); } cx.fill();
  });
  for (let i = spark.length; i--;) {
    const s = spark[i]; s.x += s.vx; s.y += s.vy; s.vy += .16; s.a -= .014; if (s.a <= 0) { spark.splice(i, 1); continue; }
    cx.globalAlpha = s.a; cx.fillStyle = s.c; cx.save(); cx.translate((s.x - C.x) * C.k + W / 2, (s.y - C.y) * C.k + H / 2); cx.rotate(s.a * 9); cx.fillRect(-4, -3, 8, 6); cx.restore(); cx.globalAlpha = 1;
  }
}
// Každá raketa má svoj čas, miesto a farbu, takže netreba nič ukladať. Bez pohybu ostane stáť v plnom rozkvete.
function fireworks(t, sx, sy) {
  cx.save(); cx.beginPath(); cx.arc(sx(690), sy(196), 57 * C.k, 0, 7); cx.clip();
  for (let j = 0; j < 3; j++) {
    const T0 = 2100, q = t / T0 + j / 3, k = Math.floor(q), a = calm ? .55 : q - k, sd = k * 7 + j * 13;
    const x = 690 + (sd * 37 % 70 - 35), y = 178 + (sd * 23 % 34 - 17), c = ['#ffcf4a', '#ff7a9c', '#7fe0ff', '#a8f58a'][sd % 4], e = Math.max(0, (a - .2) / .8);
    if (a < .2) { cx.fillStyle = '#ffe9a8'; cx.fillRect(sx(x) - 1.5 * C.k, sy(256 - (256 - y) * a * 5), 3 * C.k, 9 * C.k); continue; }
    cx.fillStyle = c; cx.globalAlpha = 1 - e * e;
    for (let i = 0; i < 14; i++) { const an = i * Math.PI / 7, r = 34 * Math.sqrt(e); cx.beginPath(); cx.arc(sx(x + Math.cos(an) * r), sy(y + Math.sin(an) * r + 14 * e * e), 2.6 * C.k * (1.2 - e * .7), 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
  }
  cx.restore();
}
// Odpočet na obrazovke: bonus za rýchlosť aj časové zvraty.
// Kým je otvorený návod alebo menu, čas stojí.
let lastT = Date.now();
function hold() {
  const now = Date.now(), d = now - lastT; lastT = now; if (d <= 0 || !help && $('menu').hidden) return;
  if (sel !== null && Z.t?.[sel] && !rec(sel).done) Z.t[sel] += d;
  if (twGo) twGo += d;
  if (Z.x && !Z.x.done) Z.x.e += d;
  if (EG) EG.e += d;
}
let lastSec = -1;
function clock() {
  const e = $('tm'); if (!e) { lastSec = -1; return; }
  const egt = e.dataset.i === 'g', blz = egt || e.dataset.i === 'x', all = e.dataset.all, s = blz ? Math.max(0, (((egt ? EG?.e : Z.x?.e) || 0) - Date.now()) / 1000) : e.dataset.i !== undefined ? remain(+e.dataset.i) : Math.max(0, (twGo - Date.now()) / 1000), c = Math.ceil(s);
  e.style.setProperty('--p', s / all); e.lastElementChild.textContent = c || blz ? c + ' s' : 'bez bonusu'; e.classList.toggle('hot', s <= 5); e.classList.toggle('off', !c);
  if (c !== lastSec) { if (c && c <= 5 && lastSec > c) tone(660, 0, .07, 'square', .02); lastSec = c; }
  if (!c && blz) return egt ? egEnd() : endBlitz();
  if (!c && e.dataset.i === undefined && twisting() && twGo && TWIST[dx].t === 'bluff') endTwist(false);
}
const timer = (all, i) => `<div id="tm" data-all="${all}"${i === undefined ? '' : ` data-i="${i}"`} role="timer"><b>${i === undefined || i === 'x' || i === 'g' ? 'Čas' : '+2'}</b><i></i><span></span></div>`;
function drawMouse(t) {
  if (!M) M = {};
  if (Date.now() > twGo) return catchMouse(false);
  const vw = W / C.k, u = calm ? t / 4200 : t / 1500;
  M.x = C.x + (Math.sin(u) * .7 + Math.sin(u * 2.3) * .3) * vw * .38; M.y = 330 + Math.sin(u * 1.7) * 130;
  const x = (M.x - C.x) * C.k + W / 2, y = (M.y - C.y) * C.k + H / 2, q = Math.max(C.k, .8);
  cx.fillStyle = '#3b2a4a'; cx.beginPath(); cx.ellipse(x, y + 10 * q, 34 * q, 21 * q, 0, 0, 7); cx.fill();
  for (const s of [-1, 1]) { cx.fillStyle = '#57406b'; cx.beginPath(); cx.arc(x + s * 20 * q, y - 13 * q, 12 * q, 0, 7); cx.fill(); cx.fillStyle = '#ffe27a'; cx.beginPath(); cx.ellipse(x + s * 10 * q, y + 3 * q, 5 * q, Math.sin(t / 400) > .96 ? 1 : 7 * q, 0, 0, 7); cx.fill(); }
}
on('keydown', e => { if (e.key === ' ' && mousing() && M && document.activeElement !== $('no')) { e.preventDefault(); Math.abs(M.x - C.x) < W / C.k * .13 ? catchMouse(true) : tone(200, 0, .08, 'triangle'); } });
function catchMouse(yes) {
  if (!mousing()) return;
  if (yes) burst(M.x, M.y); M = null; endTwist(yes);
}
function endTwist(yes) {
  twGo = 0; Z.tw = yes ? 3 : 0; twDone = TWIST[dx].t === 'mouse' ? null : yes; SFX[yes ? 3 : 0]();
  draft = ''; const w = TWIST[dx], ms = w.t === 'mouse'; say(yes ? ms ? 'Výborne! ' + w.f : 'Výborne!' : ms ? 'Dnes nie. Baterky vrátila sama.' : 'Dnes nie.', yes ? 'joy' : 'calm'); save(); if (ms && allDone()) finale(); render(true);
}
function burst(x, y, n = 46) { if (!calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = Math.random() * 5 + 1; spark.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, a: 1, c: pick(['#ffcf4a', '#e8371f', '#5fd0c0', '#fff8e6', '#e84a8a'])}); } }
const toWorld = e => { const b = stage.getBoundingClientRect(); return {x: (e.clientX - b.left - W / 2) / C.k + C.x, y: (e.clientY - b.top - H / 2) / C.k + C.y}; };
// Prstom sa svieti kúsok nad prstom. Kým prst drží pri kraji, pohľad sa posúva ďalej.
const track = e => { if (!C || sel !== null) return; const b = stage.getBoundingClientRect(); ptr = {x: e.clientX - b.left, y: e.clientY - b.top - (e.pointerType === 'mouse' ? 0 : 58)}; };
stage.onpointermove = e => { track(e); if (e.pointerType !== 'mouse') $('bub').classList.add('quiet'); };
stage.onpointerup = stage.onpointercancel = stage.onpointerleave = e => { ptr = null; };
stage.onpointerdown = e => { if (C && M && mousing()) { const q = toWorld(e); if (Math.hypot(q.x - M.x, q.y - M.y) < 70 / Math.min(1, C.k)) { ate = Date.now(); catchMouse(true); } } };
let ate = 0; // ťuknutie, ktoré chytilo myš, už neotvára vec pod ňou
stage.onclick = e => {
  if (!C || Date.now() - ate < 500) return;
  if (touch) document.activeElement?.blur?.(); // ťuknutie na obrázok zatvorí klávesnicu
  if (sel !== null) return;
  aim = toWorld(e);
  if (twisting()) return;
  if (e.target.closest('#hid')) return treasure();
  if (e.target.closest('#cat')) { hop($('cat'), 'cat'); tone(620, 0, .35, 'triangle', .06, 380); return say('To je Micka. Myši nechytá, len pozerá.', 'joy'); }
  const o = e.target.closest('[data-o]')?.dataset.o; if (!o || sel !== null) return;
  if (document.body.dataset.m === 'end' || allDone()) return play(o);
  const i = DAYS[dx].findIndex(p => p.o === o);
  i < 0 ? say(pick(['Toto dnes necháme spať.', 'To počká na iný deň.']), 'hmm') : open(i);
};
// Živá povala: keď je deň hotový, veci na ťuknutie zahrajú a pohnú sa. Bez textu a bez tlačidiel.
const TUNE = {
  radio: [[392, 330, 392, 330, 440, 392, 330], [523, 587, 659, 523, 659, 587, 523], [330, 392, 494, 440, 392, 330, 294]],
  skel: [[196, 0, 247, 196, 294]], globe: [[523, 659, 784, 988, 1175]], pc: [[880, 1175, 880, 1568]], ward: [[147, 131, 165]], trap: [[90, 1200]], chest: [[784, 988, 1319, 1568]], bag: [[392, 440, 523, 587, 784], [523, 494, 440, 392, 523]]
};
const MOVE = {
  radio: ['translateY(0)', 'translateY(-14px) rotate(-3deg)', 'translateY(0)', 'translateY(-14px) rotate(3deg)', 'translateY(0)', 'translateY(-8px)', 'none'],
  skel: ['none', 'translateY(-34px) rotate(-7deg)', 'rotate(6deg)', 'translateY(-34px) rotate(7deg)', 'rotate(-6deg)', 'none'],
  globe: ['none', 'rotate(-9deg)', 'rotate(9deg)', 'rotate(-5deg)', 'none'], pc: ['none', 'scale(1.05,.95)', 'scale(.96,1.05)', 'none'],
  ward: ['none', 'skewX(-4deg)', 'skewX(4deg)', 'none'], trap: ['none', 'translateY(-46px) rotate(14deg)', 'translateY(0) rotate(-4deg)', 'none'], chest: ['none', 'translateY(-16px)', 'scale(1.04,.94)', 'none'],
  bag: ['none', 'translateY(-22px) rotate(-6deg)', 'translateY(0)', 'translateY(-14px) rotate(6deg)', 'none'], cat: ['none', 'translateY(-14px)', 'scale(1.06,.94)', 'none']
};
let busyT = 0, tuneN = 0;
function hop(el, k, ms = 900) {
  if (calm || !el?.animate) return; el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 100%';
  el.animate(MOVE[k].map(transform => ({transform})), {duration: ms, easing: 'ease-in-out'});
}
function play(o) {
  if (Date.now() < busyT) return; const N = TUNE[o], t = N[tuneN++ % N.length], s = o === 'radio' ? .19 : .11;
  busyT = Date.now() + Math.max(900, t.length * s * 1000);
  t.forEach((f, i) => f && tone(f, i * s, s * 1.8, o === 'trap' ? 'square' : 'triangle', .07)); buzz(20);
  hop(document.querySelector(`#objs [data-o="${o}"] .in`), o, o === 'radio' ? 1400 : 900);
  if (o === 'chest') burst(OBJ.chest.x, OBJ.chest.y - 60, 14);
}
function treasure() {
  if (Z.hid) return;
  const h = HIDDEN[dx]; Z.hid = true; collect('h' + dx); SFX.gem(); burst(h.x, h.y, 30); say(h.t, 'joy'); save(); render();
}

// ---------- babka ----------
function say(t, m = 'calm') {
  said = t; mood = m; $('bub').textContent = t; $('babka').innerHTML = babkaSvg(m);
  for (const id of ['bub', 'babka']) { const n = $(id); n.classList.remove('new', 'quiet'); void n.offsetWidth; n.classList.add('new'); }
  clearTimeout(say.t); say.t = setTimeout(() => { if (sel === null && !twisting()) $('bub').classList.add('quiet'); }, 4500);
}
const L = {
  hi: ['Posvieť si a vyber si vec.', 'Prší. Na povalu ako stvorené!', 'Sneží. Poď hore, tu je teplo.'],
  miss: ['Ale kdeže!', 'Kto ti toto nahovoril?', 'To nie, zlatko. Skús ešte.', 'No, odvaha sa cení.', 'Tak to ani dedko nepovedal.'],
  yes: ['No vidíš! To je hlavička!', 'Presne tak! Prilož si koláč.', 'Áno! Hneď je tu veselšie.', 'Správne! Dedko by žasol.', 'Trafa! Ani okuliare som nepotrebovala.', 'No teda, máš to v malíčku!', 'Veru tak. To si zapíšem do kalendára.'],
  end: ['Teraz je tu ako v obývačke!', 'To sme si dnes posvietili!', 'Aj pavúk si zakrýva oči.', 'Takto pekne tu nebolo od svadby.', 'Vidím každú pavučinu. Zajtra zametám.', 'S tebou je na povale veselo.'],
  gem: ['Poklad tu ešte niekde je. Pozri sa po povale!', 'Všetko je hotové, len poklad nám ušiel. Hľadaj!', 'A poklad? Ten je ešte ukrytý na povale.'],
  box: ['Pozri, čo som našla v krabici!', 'Toto vypadlo zo starej knihy.', 'Ďalší kúsok! Čo na to povieš?', 'Tak toto mi celé roky ležalo pod nosom.', 'Fúkni prach a pozri sa.'],
  fast: ['Tak čo?', 'Vieš?', 'No, na toto som zvedavá!'],
  open: ['Tak čo?', 'Vieš?', 'No, na toto som zvedavá!', 'Toto bude zaujímavé.', 'Pomaly, nikam sa neponáhľame.'],
  en: ['Very good! Aj ja sa učím.', 'Yes, yes! Pekne.', 'Perfect! To poviem susede.', 'Well done! Už môžeme do Londýna.'],
  give: ['Nevadí, odteraz to vieš.', 'Aj na to je povala, zlatko.', 'Nič to, aj ja som sa to raz učila.']
};
L.hard = ['', 'Smer sedí.', 'Si blízko.'];
// Sviatky: babkin pozdrav a na prelome roka ohňostroj za oknom.
const FEAST = {'31. 12.': 'Dnes je Silvester! Pozri sa z okna.', '1. 1.': 'Šťastný nový rok! Kapustnica je na peci.', '6. 1.': 'Traja králi sú tu. Stromček ide na povalu.', '14. 2.': 'Valentín! Dedko mi raz doniesol vedro uhlia.', '8. 3.': 'Dnes majú ženy sviatok. Karafiát som už dostala.', '1. 4.': 'Dnes neverím ani sebe.', '6. 12.': 'Mikuláš! Máš vyčistené topánky?', '24. 12.': 'Šťastné a veselé! Oblátky sú na stole.'};
const EASTER = [90, 475, 825]; // Veľkonočná nedeľa 2027, 2028 a 2029 ako poradie dňa
const feast = () => EASTER.includes(n) ? 'Veselú Veľkú noc! Mám tu maľované vajíčka.' : FEAST[dateOf(n)];
// Malá sviatočná vec na povale. Treba ju nájsť baterkou, na ťuknutie nereaguje.
const played = () => Object.values(S.days).filter(z => z.fin).length;
const PROP = () => EASTER.includes(n) ? 'egg' : n === 9 ? 'kings' : dateOf(n) === '14. 2.' ? 'coal' : ''; // nápis kriedou je na rok 2027
const mode = () => document.body.dataset.m;
let hunt = false; // po dohraní sa dá skryť výsledok a hľadať poklad
const boom = () => ['31. 12.', '1. 1.'].includes(dateOf(n));
const look = () => { const i = nextOne(); if (/^(31\. 12|1\. 1)\./.test(dateOf(n)) && !count() && played()) return {x: 645, y: 190}; // na prelome roka najprv ohňostroj za oknom
  return i === undefined ? {x: 640, y: 420} : focus(DAYS[dx][i].o); };
// Odmena pre Micku. Povie sa raz, v deň, keď ju hráč získa.
function present() {
  const m = !trial() && allDone() && !blitzing() && [...MICKA].reverse().find(m => m[0] <= played()), k = m && 'm' + m[0];
  if (!m || S.seen?.[k]) return false; // pri obnove zálohy sa ohlási len najvyššia
  MICKA.forEach(q => { if (q[0] <= m[0]) (S.seen ||= {})['m' + q[0]] = 1; }); save(); say(`Už ${played()} dní na povale! Micka dostala ${m[1]}.`, 'joy'); return true;
}
function greet() {
  const old = Object.keys(S.days).some(k => +k !== n && S.days[k].lv);
  if (old && !trial() && !S.seen?.bet) { (S.seen ||= {}).bet = 1; return say('Novinka: ak svojej odpovedi naozaj veríš, ťukni na „Verím si“. Trafíš presne, body sú dvojnásobné. Inak nič.', 'joy'); }
  if (present()) return;
  if (allDone() && !blitzing()) return say('Dnes už máš hotovo. Pozri si, čo sme našli.', 'calm');
  const f = feast(), d = n === today() ? streakDays() : {};
  if (f) return say(old || count() ? f : `${f.split(/(?<=[!.]) /)[0]} ${touch ? 'Ťukni' : 'Klikni'} na vec, čo sa blyští.`, 'joy'); // nový hráč potrebuje najprv pokyn
  if (!count() && d[n - 1] === 0 && streak() > 1) return say(Object.values(S.days[n - 1]?.r || {}).some(r => r.done) ? 'Včera ostalo niečo nedohraté. Nevadí, séria trvá.' : 'Včera tu bola tma. Svetielko som ti podržala, séria trvá.', 'joy');
  const lastDay = Math.max(0, ...Object.keys(S.days).map(Number).filter(k => k < n && S.days[k].fin)), sn = !trial() && storyNow();
  if (n === today() && !count() && lastDay && n - lastDay > 4) return say(sn && sn.from > lastDay ? 'Dobre, že si tu! Mám aj novú záhadu.' : 'Dobre, že si tu!', 'joy');
  say(old || count() ? L.hi[dx % 3] : touch ? 'Ťukni na vec, čo sa blyští.' : 'Klikni na vec, čo sa blyští.');
}

// ---------- panel ----------
let help = false;
const byPlace = () => DAYS[dx].map((p, i) => i).sort((a, b) => OBJ[DAYS[dx][a].o].x - OBJ[DAYS[dx][b].o].x);
const nextOne = () => byPlace().find(i => { const r = rec(i); return !fini(r, dx, i); });
function forward() { const s = sel; sel = null; if (rolled && !late() || twisting() || allDone()) { sel = s; return back(); } open(nextOne()); }
// Časomiera sa prvýkrát ukáže až na druhý deň, preto ju babka vtedy vysvetlí.
function rush(i) { if (trial() || !timed(DAYS[dx][i]) || S.seen?.tm || rec(i).g.length) return ''; (S.seen ||= {}).tm = 1; return `Do ${limit(i)} sekúnd +2 body!`; }
// Na ťažkej je pri výbere jediný pokus. Babka to raz povie.
function one(i) { if (trial() || lvOf(i) !== 3 || !choices(DAYS[dx][i]) || S.seen?.one) return ''; (S.seen ||= {}).one = 1; return 'Pozor, tu máš len jeden pokus!'; }
function open(i) { sel = i; help = false; draft = ''; const r = rec(i); SFX.open(); say(r.done ? 'Toto už máme za sebou.' : rush(i) || one(i) || pick(timed(DAYS[dx][i]) ? L.fast : L.open), 'calm'); ptr = null; render(!touch); }
// Po poslednej veci sa žiarovky rozsvietia jedna po druhej a až potom príde výsledok. Raz za deň, ťuknutie to preskočí.
let finN = 0;
function finale() {
  if (calm || finN === n || glowed === n || !allDone()) return; finN = n; fin0 = Date.now(); $('bub').classList.add('quiet');
  const me = fin0, l = byPlace().map(light); l.forEach((k, i) => tone([220, 294, 392, 523][k] * (1 + i * .06), 0.45 + i * .26, .45, 'triangle', .05 + k * .012));
  for (let i = 1; i <= 5; i++) setTimeout(() => { if (fin0 === me) { document.querySelectorAll('.blb').forEach((b, j) => b.classList.toggle('lt', j < i)); burst(BULB[i - 1][0], BULB[i - 1][1] + 16, 10); } }, 450 + (i - 1) * 260 + 15);
  setTimeout(() => { if (fin0 === me) finEnd(); }, 2250);
}
function finEnd() { fin0 = 0; if (rolled && !late()) return roll(); if (!present()) say(!trial() && played() === 1 && !S.seen?.f1 ? 'Krása, svieti to! A pozri, čo som našla.' : pick(Z.hid ? L.end : L.gem), 'joy'); render(true); }
const finSkip = e => { if (!fin0 || Date.now() - fin0 < 250) return; e.stopPropagation(); e.preventDefault(); finEnd(); };
on('click', finSkip, true); on('keydown', e => { if (/^(Enter| |Escape)$/.test(e.key)) finSkip(e); }, true);
function nextSay() { const s3 = Z.se && !Z.fin && !S.seen?.s3; if (s3) { (S.seen ||= {}).s3 = 1; save(); } say(s3 ? 'Tri veci stačia, aby séria trvala. Zvyšok je pre radosť.' : 'Čo ďalej?', s3 ? 'joy' : 'calm'); }
function back() { sel = null; help = false; if (rolled && !late()) return roll(); draft = ''; twDone = null; if (twisting()) { say(TWIST[dx].say, TWIST[dx].t === 'mouse' ? 'oh' : 'hmm'); twGo = 0; if (TWIST[dx].t === 'mouse') SFX[0](); return render(true); } const f = allDone(); if (f && !Z.fin) save(); if (!f) aim = nextOne() === undefined ? look() : focus(DAYS[dx][nextOne()].o);
  if (f) finale(); if (!fin0 && (!f || !present())) f ? say(pick(Z.hid ? L.end : L.gem), 'joy') : nextSay(); render(true); }
// Slovo, ktoré sa prekladá v druhej otázke. Pri vlastnej otázke je to úplne iné slovo než v prvej, preto stojí veľké v samostatnej karte.
const skOf = p => p.ask ? /Ako sa .*?(?:povie|povedia) (?:po anglicky )?(?!po anglicky\?)(.+?)\?/.exec(p.ask[0])?.[1] || p.ask[3] : BASE[p.a] || p.a;
const HID = {'2-pc': 'Boli na tých obrázkoch.', '4-pc': 'Skrýva sa v slove Bluetooth.', '5-radio': 'Skrýva sa v slove ghosting.', '5-globe': 'K nám sa dostal z Južnej Ameriky.', '9-radio': 'Skrýva sa v slove spoiler.', '10-pc': 'Princov otec.', '12-pc': 'Vyslovuje sa rovnako ako phishing.', '12-globe': 'Bangladéš ju má zelenú s kruhom.', '14-globe': 'Farby tejto vlajky.', '15-pc': 'Cloud je ich plný.', '18-trap': 'Sedí v ambulancii.', '18-radio': 'Padne na nej náhodné číslo.', '21-trap': 'Býva v penzióne.', '21-chest': 'Má v strede disk.', '22-trap': 'Hrá sa v drese.', '22-skel': 'Toľko stlačení za minútu, aj viac.', '24-trap': 'Na jej konci býva promócia.', '24-pc': 'Podľa neho sa volá ten režim.', '26-trap': 'Román je jedna z nich.', '26-radio': 'Taký je, keď ho niečo vytáča.', '26-pc': 'Skrýva sa v slove firewall.', '28-radio': 'Opak lži.', '29-pc': 'Býva druhým dôkazom.', '29-trap': 'Dáva sa do lekváru.', '30-pc': 'Router ju robí doma.', '31-trap': 'Má ju ten, kto je statočný.', '32-trap': 'List, čo je v nej, je letter.', '33-trap': 'Tá patrí na kefku.', '34-pc': 'Písmeno Q v skratke QR.', '35-trap': 'V škole má kabinet.', '36-trap': 'Sú v ňom paragrafy.', '37-pc': 'Open source tvoria spolu.', '37-trap': 'Fajčenie škodí najmä im.', '39-trap': 'Tam blok dostaneš.', '40-trap': 'Hostiteľ mu otvára.', '42-trap': 'Sympathetic to nie je.'};
// Ostatné druhé otázky majú súvislosť v prvej vete: Zámok odomkne kľúč. Ako je kľúč po anglicky?
const link = p => { const s = HID[`${dx + 1}-${p.o}`] || /^(?!Ako |A ako |Aká |Z ktorého )(.+?[.?!])\s/.exec(p.ask?.[0] || '')?.[1]; return s ? `<small>${s}</small>` : ''; };
const HINT = {'7-ward': 'Hlavné slovo sa začína na S.', '9-radio': 'Stačí jedno slovo na K.', '17-radio': 'Stačí jedno slovo na S.', '34-radio': 'Nie je pri niečom na P.'}; // kde by prvé písmeno nepomohlo
// Preklad prvého slova z pasce ostáva pri druhej otázke na očiach. Kľúč je deň sady.
const TRAPW = {2: 'eventually = nakoniec, napokon', 5: 'chef = kuchár', 7: 'fabric = látka', 9: 'sensible = rozumná', 11: 'gymnasium = telocvičňa', 14: 'actual = skutočný', 16: 'closet = skriňa', 18: 'ambulance = sanitka', 21: 'pension = dôchodok', 22: 'dress = šaty', 24: 'promotion = povýšenie', 25: 'billion = miliarda', 26: 'novel = román', 28: 'control = ovládať', 29: 'preservative = konzervant', 31: 'brave = statočný', 32: 'list = zoznam', 33: 'pasta = cestoviny', 35: 'cabinet = skrinka', 36: 'paragraph = odsek', 37: 'hazard = riziko', 39: 'receipt = pokladničný blok', 40: 'host = hostiteľ', 42: 'sympathetic = súcitný', 43: 'physician = lekár', 44: 'traffic = premávka', 45: 'evidence = dôkaz', 47: 'argument = hádka', 48: 'transparent = priehľadný', 49: 'lecture = prednáška', 51: 'desk = písací stôl', 52: 'caution = pozor', 54: 'genial = srdečný', 55: 'fraction = zlomok'};
const known = (p, d = dx) => p.o === 'trap' && TRAPW[d + 1] || p.a;
const falseF = p => / nie je (?!to, čo)/.test(p.ask?.[0] || '') ? p.ask[0].split('. ')[0] + '. ' : '';
const en = p => p.ask ? `${p.ask[3]} = ${p.ask[1]}` : p.e;

const I = {
  x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>',
  go: '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg>'
};
const CROP = {pc: '-100 -212 200 216', skel: '-62 -362 124 134', ward: '-122 -352 244 366', globe: '-36 -218 134 148', radio: '-94 -130 188 142', chest: '-108 -138 216 150', trap: '-72 -58 144 74', bag: '-66 -134 132 144'};
const BAGDAY = 43; // ruksak pribudol 9. 2. 2027, dovtedy na povale nestojí
const PLAIN = o => DRAW[o].replace(/ id="ld"/, '');

function render(foc) {
  const D = DAYS[dx], tw = twisting() || twDone !== null && sel === null ? TWIST[dx] : null, mode = sv ? 'story' : dv ? 'duel' : sel !== null ? 'task' : tw ? (tw.t === 'mouse' && twGo ? 'mouse' : 'twist') : fin0 ? 'fin' : allDone() ? (blitzing() ? 'blitz' : pv ? 'pic' : hunt && !Z.hid ? 'hub' : 'end') : !S.intro ? 'start' : 'hub';
  const m = $('main'), P = $('panel'); document.body.classList.toggle('huge', !!S.big);
  if (document.body.dataset.m !== mode) { document.body.dataset.m = mode; P.scrollTop = 0; }
  P.hidden = mode === 'hub' || mode === 'mouse' || mode === 'fin'; $('dock').hidden = !(mode === 'hub' || mode === 'mouse');
  $('dn').textContent = trial() ? `Skúška, deň ${n}` : `Deň ${n}`; { const st = n === today() ? streak() : 0; $('ln').textContent = lvl().n + (st > 1 ? `, séria ${st}` : ''); } $('sc').innerHTML = `${lights()}<small> z 15</small>`; $('sc').setAttribute('aria-label', `${lights()} z 15 svetiel`);
  $('wx').innerHTML = WX[boom() ? 0 : dx % 3]; $('fst').innerHTML = PROPS[PROP()] || ''; $('cx').innerHTML = MICKA.filter(m => played() >= m[0]).map(m => m[2]).join('');
  document.querySelectorAll('#objs [data-o]').forEach(g => { const i = D.findIndex(p => p.o === g.dataset.o); g.classList.toggle('on', i >= 0 && best(rec(i)) === 3); });
  document.querySelector('#objs [data-o="bag"]').style.display = n < BAGDAY ? 'none' : '';
  document.querySelectorAll('.blb').forEach((b, i) => b.classList.toggle('lt', i < litN()));
  const got = S.col.map(id => { const [d, k] = id.slice(1).split('-').map(Number); return id[0] === 'h' ? {h: HIDDEN[d]?.s} : {p: DAYS[d]?.[k]?.it[1]}; });
  $('items').innerHTML = got.filter(g => g.p).slice(-15).map((g, i) => { const [x, y] = slot(i / 5 | 0, i % 5); return `<svg x="${x - 14}" y="${y - 31}" width="30" height="30" viewBox="0 0 40 40">${g.p}</svg>`; }).join('') + got.filter(g => g.h).slice(-5).map((g, i) => `<svg x="${598 + i * 36}" y="262" width="30" height="30" viewBox="0 0 40 40">${g.h}</svg>`).join('');
  const h = HIDDEN[dx];
  $('hid').innerHTML = Z.hid ? '' : `<circle cx="${h.x}" cy="${h.y}" r="38" fill="transparent" style="cursor:pointer"/><svg x="${h.x - 17}" y="${h.y - 17}" width="34" height="34" viewBox="0 0 40 40">${h.s}</svg>`;
  if (mode !== 'task') { delete m.dataset.k; delete m.dataset.ph; }
  document.body.classList.remove('kb'); $('x').hidden = !['task', 'story', 'duel', 'pic'].includes(mode);
  if (mode === 'task') { const p = D[sel], r = rec(sel); if (help || (!choices(p) && !r.g.length && !r.done && !Object.keys(S.seen || {}).some(k => HOW[k]))) howto(p); else task(p, sel, foc); } else if (mode === 'twist') twist(tw); else if (mode === 'end') end(D); else if (mode === 'blitz') blitz(); else if (mode === 'story') story(); else if (mode === 'duel') duel(); else if (mode === 'pic') picture(); else if (mode === 'start') intro(); else { m.innerHTML = ''; hub(D, mode); }
  const kb = own() && !!$('guess'); document.body.classList.toggle('kb', kb); $('kb').hidden = !kb;
  if (kb) { if (!$('kb').innerHTML) keys(); caret(); const f = $('f').getBoundingClientRect(), top = $('kb').getBoundingClientRect(); if (f.left < top.right && f.bottom > top.top - 6) P.scrollTop += f.bottom - top.top + 10;
    const l = m.querySelector('.tries li')?.getBoundingClientRect(), g = (m.querySelector('#pq .hint') || $('f')).getBoundingClientRect(); // posledná odpoveď má byť nad klávesnicou, políčko však ostane vidno
    if (l && l.left < top.right && l.bottom > top.top - 6) P.scrollTop += Math.min(l.bottom - top.top + 8, Math.max(0, g.top - P.getBoundingClientRect().top - 8)); }
  if (keyed && $('menu').hidden && (document.activeElement === document.body || !document.activeElement)) ($('gotit') || $('play') || $('next') || (mode === 'hub' ? document.querySelector('.th.nx') || $('no') : mode === 'end' ? $('sto') : null))?.focus({preventScroll: true});
  if ($('nyc').hidden !== !((eve() || newy()) && (mode === 'hub' || mode === 'start'))) setTimeout(nyChip);
  navDraw(mode); deepen(); view();
}
let keyed = false; // kto ovláda hru klávesnicou, má po každom kroku fokus na hlavnom tlačidle
on('keydown', e => { if (/^(Tab|Enter| )$/.test(e.key)) keyed = true; }, true); on('pointerdown', () => { keyed = false; }, true);
// Spodná navigácia. Je všade, kde si hráč vyberá, počas samotnej hry zmizne, aby neprekážala.
const ico = (k, c = 'ico') => `<svg class="${c}" viewBox="0 0 32 32" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const busy = () => !!twGo || !!Z.x && !Z.x.done;
const PAGES = {eng, spolu: spoluPage, moje}, upOf = () => PAGES[dv?.v] ? dv.v : dv?.up; // z podstránky sa krížikom vracia na stránku, z ktorej hráč prišiel
const HOMEOF = {sits: 'eng', par: 'spolu', liga: 'spolu'};
function navDraw(mode) {
  const v = mode === 'duel' ? dv.v : '', at = mode === 'hub' || mode === 'end' ? 'dnes' : PAGES[v] ? v : HOMEOF[v] && (v !== 'par' || par.p === 'set') && !dv.p ? dv.up || HOMEOF[v] : '';
  $('nav').hidden = !at; document.body.classList.toggle('nav', !!at); document.body.dataset.pg = PAGES[v] ? v : '';
  $('nav').querySelectorAll('[data-nav]').forEach(b => b.dataset.nav === at ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
const SAYP = {eng: 'Päť minút denne a pokecáš aj s kráľovnou.', spolu: 'Viac hláv, viac zábavy!', moje: 'Všetko som ti pekne odložila.'};
function openPage(k, back) { menu(false); sel = null; sv = null; pv = false; hunt = false; draft = ''; EG = null; demo = null; dv = {v: k}; if (back) $('bub').classList.add('quiet'); else { SFX.open(); say(SAYP[k], 'joy'); } render(true); $('panel').scrollTop = 0; }
const rowBtn = (id, i, t, s) => `<button id="${id}" class="soft enr">${ico(i)}<span>${t}<small>${s}</small></span><i aria-hidden="true">›</i></button>`;
function spoluPage() {
  const back = spolu() === 'Hrať spolu' ? '' : spolu();
  $('main').innerHTML = `<p class="tag">Spolu</p><h2>S kým si zahráš?</h2>${IZBA ? rowBtn('sp1', 'mobily', back || 'Každý na svojom mobile', 'Kvíz, Impostor a Opíš to! cez kód') : ''}${rowBtn('sp2', 'maska', 'Na jednom mobile', 'Impostor a Opíš to!')}${LIGA ? rowBtn('sp3', 'liga', 'Rebríček', 'Kto má dnes najviac bodov') : ''}${fam.on ? rowBtn('sp4', 'srdce', 'Rodina a partia', S.fam ? 'Kto z vašich dnes svieti' : 'Založ si vlastnú skupinu') : ''}${rowBtn('sp5', 'ceruzka', 'Vlastná hádanka', 'Vymysli ju a pošli kamarátovi')}`;
  for (const [id, f] of [['sp1', openIzba], ['sp2', openParty], ['sp3', openLiga], ['sp4', openFam], ['sp5', openMake]]) if ($(id)) $(id).onclick = () => f();
}
// Zbierka: tajomstvo, nájdené kúsky, slovníček a posledných sedem dní na dohranie (séria sa tým nemení).
function moje() {
  const st = storyNow(), L = words(), t = today(), ks = Array.from({length: 8}, (_, i) => t - i).filter(k => k > 0), m = $('main');
  m.innerHTML = `<p class="tag">Zbierka</p><h2>Čo už máš doma</h2>${st ? rowBtn('sts', 'lupa', 'Tajomstvo povaly', `Stopy: ${foundIn(st).length} ${zo(st.pieces.length)}`) : ''}<h3 id="mcol">Nájdené kúsky: ${S.col.length}</h3><div id="mit"></div>${L.length ? `<details name="z" id="dic"><summary>${ico('kniha')}Slovníček: ${L.length}</summary><ul id="dcl"></ul></details>` : ''}${ks.length > 1 ? `<details name="z"><summary>${ico('kalendar')}Staršie povaly</summary><p>Vynechaný deň sa dá dohrať aj neskôr. Do série sa ráta len deň, v ktorý si stihneš aspoň tri veci.</p><div id="ols" class="test"></div></details>` : ''}`;
  if ($('sts')) $('sts').onclick = () => { demo = null; openStory(); };
  if ($('ols')) {
    $('ols').innerHTML = ks.map(k => `<button class="soft" data-day="${k}" ${k === n ? 'disabled' : ''}>${k === t ? 'Dnes' : `${weekday(k)} ${dateOf(k)}`} ${dayDone(k) ? '✓' : ''}</button>`).join('');
    $('ols').onclick = e => { const b = e.target.closest('[data-day]'); if (b && !b.disabled) jump(+b.dataset.day); };
  }
  $('mit').innerHTML = [...S.col].reverse().map(id => { const [d, k] = id.slice(1).split('-').map(Number), q = id[0] === 'h' ? [HIDDEN[d]?.n, HIDDEN[d]?.s] : DAYS[d]?.[k]?.it; return q ? `<button data-n="${esc(q[0])}" aria-label="${esc(q[0])}"><svg viewBox="0 0 40 40" aria-hidden="true">${q[1]}</svg></button>` : ''; }).join('') || '<p>Prvý kúsok získaš presnou odpoveďou.</p>';
  $('mit').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('mit').querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); $('mcol').textContent = `Nájdené kúsky: ${S.col.length} · ${b.dataset.n}`; };
  if (!L.length) return;
  $('dcl').innerHTML = L.map(([p, ok, d]) => { const w = p.o === 'trap' && TRAPW[d + 1], say = w ? w.split(' = ')[0] : p.ask ? p.ask[1] : p.e; return `<li><svg viewBox="0 0 40 40" class="${ok ? '' : 'off'}" aria-hidden="true">${p.it[1]}</svg><span><b>${w || BASE[p.a] || p.a}</b>${p.ask ? '' : ' ' + en(p)}${ok ? '' : '<i class="sr"> (nabudúce)</i>'}${p.ask ? `<small>Nové slovo: ${en(p)}</small>` : ''}${/^(globe|chest)$/.test(p.o) ? '' : `<small>${p.q}</small>`}</span>${talks() ? hear(`data-w="${esc(say)}"`, p) : ''}</li>`; }).join('');
  $('dcl').onclick = e => { const b = e.target.closest('[data-w]'); if (b) speak(b.dataset.w); };
}
// Lišta s ikonami: päť vecí v poradí, v akom stoja na povale, a miesto na poklad.
function hub(D, mode) {
  if (mode === 'mouse') { $('dock').innerHTML = timer(twSec(false)) + '<button id="no" class="soft">Vzdať to</button>'; $('no').onclick = () => catchMouse(false); return; }
  if (allDone()) { $('dock').innerHTML = '<button id="no" class="soft">Späť na výsledok</button>'; $('no').onclick = () => { hunt = false; render(true); }; return; }
  const h = HIDDEN[dx];
  $('dock').innerHTML = D.map((p, i) => [p, i]).sort((a, b) => OBJ[a[0].o].x - OBJ[b[0].o].x).map(([p, i]) => { const r = rec(i), dn = fini(r, dx, i), b = best(r); return `<button id="o${i}" class="th ${dn ? 'dn b' + b : ''}" aria-label="${OBJ[p.o].n}: ${dn ? `hotovo, ${light(i)} z 3 svetiel` : p.k}"><svg viewBox="${CROP[p.o]}" class="${b === 3 ? 'lit' : ''}">${PLAIN(p.o)}</svg><span>${HOW[p.o].s}</span></button>`; }).join('') +
    `<button id="tre" class="th tre ${Z.hid ? 'dn b3' : ''}" aria-label="${Z.hid ? 'Poklad: ' + h.n : 'Ukrytý poklad'}">${Z.hid ? `<svg viewBox="0 0 40 40">${h.s}</svg>` : '<b>?</b>'}<span>Poklad</span></button>`;
  if (nextOne() !== undefined) $('o' + nextOne()).classList.add('nx');
  D.forEach((_, i) => { const b = $('o' + i); b.onclick = () => open(i); if (!touch) b.onmouseenter = b.onfocus = () => aim = focus(D[i].o); });
  $('tre').onclick = () => say(Z.hid ? 'Už je doma: ' + h.n + '.' : touch ? 'Ťahaj prstom po tme a na poklad ťukni.' : 'Svieť myšou po tme a na poklad klikni.', 'calm');
}
// Návod ku každému druhu: čo spraviť a príklad, ako sa hodnotí. Ukáže sa pri prvom stretnutí a potom pod otáznikom.
const HOW = {
  globe: {s: 'Vlajka', t: 'Uhádni vlajku', d: 'Napíš, ktorej krajine patrí.', q: 'Vlajka Grécka', e: ['Európa', 'Albánsko', 'Grécko'], p: 'Názov krajiny', y: 'Nevieš? Skús aspoň svetadiel, napríklad Afrika.'},
  ward: {s: 'Retro', t: 'Slovo starých rodičov', d: 'Povedz to po dnešnom.', q: 'šparhelt', e: ['kuchyňa', 'rúra', 'sporák'], p: 'Dnešné slovo'},
  radio: {s: 'Slang', t: 'Slovo mladých', d: 'Napíš, čo to znamená.', q: 'chillovať', e: ['doma', 'spať', 'oddychovať'], p: 'Čo to znamená'},
  skel: {s: 'Lekár', t: 'Reč lekárov', d: 'Povedz to bežnými slovami.', q: 'rinitída', e: ['nos', 'kašeľ', 'nádcha'], p: 'Bežné slovo'},
  pc: {s: 'IT', t: 'IT zo života', d: 'Odpovedz krátko, stačí slovo či dve.', q: 'Čo pripojíš k mailu?', e: ['počítač', 'súbor', 'príloha'], p: 'Slovo či dve'},
  chest: {s: 'Stopy', t: 'Štyri stopy', d: 'Všetky stopy vedú k jednému slovu. Po každej chybe pribudne ďalšia.', q: 'Je to vták. Stojí na stavbe.', e: ['stroj', 'bocian', 'žeriav'], p: 'Ktoré slovo to je?', y: 'Ktoré slovo sedí na všetky stopy? Po chybe pribudne ďalšia.'},
  trap: {s: 'English', t: 'Pasca v angličtine', d: 'Anglické slovo vyzerá ako slovenské, no znamená niečo iné. Napíš po slovensky, čo naozaj znamená.', q: 'pathetic', e: ['smutný', 'slabý', 'úbohý'], p: 'Význam po slovensky', y: 'Slovo vyzerá ako slovenské, no znamená niečo iné.'},
  bag: {s: 'Výlet', t: 'Výlet po Slovensku', d: 'Hory, zvieratá, jedlo aj zvyky. Odpovedz krátko.', q: 'Kde pramení Hron?', e: ['Slovensko', 'Tatry', 'Kráľova hoľa'], p: 'Slovo či dve'}
};
const seenKey = p => choices(p) ? p.o + 'c' : p.o;
const bulbs = l => `<span class="bu" role="img" aria-label="${['vedľa', 'správny smer', 'blízko', 'presne'][l]}">${[1, 2, 3].map(k => `<i class="${k <= l ? 'on' : ''}"></i>`).join('')}</span>`;
function howto(p) {
  const w = HOW[p.o], first = !S.seen?.[seenKey(p)], ex = lvl().ex;
  $('main').dataset.ph = 'h'; delete $('main').dataset.k;
  $('main').innerHTML = `<div class="hd"><svg viewBox="${CROP[p.o]}">${PLAIN(p.o)}</svg><h2>${w.t}</h2></div><p class="how">${choices(p) ? 'Vyber správnu odpoveď.' + (tries(p) > 1 ? ' Nesprávna sa škrtne a skúšaš ďalej.' : ' Máš jeden pokus.') : w.d}</p>
   <div class="ex">${choices(p) ? ['prvý', 'druhý', 'tretí'].slice(0, tries(p)).map((t, k) => `<div>${bulbs(3 - k)}<b>Na ${t} pokus</b></div>`).join('') : `<p>Príklad: <b>${w.q}</b></p>` + w.e.map((t, k) => `<div>${bulbs(k + 1)}<b>${t}</b><span>${['smer', 'blízko', 'presne'][k]}</span></div>`).join('')}</div>
   ${timed(p) ? `<p class="how">Kto to vie do ${limit()} sekúnd, má 2 body navyše. Potom hráš ďalej bez náhlenia.</p>` : ''}<button id="gotit" class="wide">${first ? 'Začať' : 'Späť k otázke'}</button>`;
  $('gotit').onclick = () => { (S.seen ||= {})[seenKey(p)] = 1; help = false; save(); render(true); };
}
const levels = lv => `<div class="lv" role="group" aria-label="Obtiažnosť">${[1, 2, 3].map(k => `<button data-lv="${k}" aria-pressed="${k === lv}">${LV[k].n}</button>`).join('')}</div><p class="lvs">${LV[lv].s}</p>`;
const wireLevels = (el, f) => el.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { setLevel(+b.dataset.lv); f(); });
function intro() {
  $('main').innerHTML = `<div class="st"><div><svg viewBox="${CROP.globe}">${PLAIN('globe')}</svg><span>Vyber vec</span></div><div><em>abc</em><span>Napíš alebo vyber odpoveď</span></div><div>${bulbs(2)}<span>Čím bližšie, tým viac svetla</span></div></div><p class="ct five">5 vecí denne, zajtra nové.</p><button id="play" class="wide">Hrať</button>${IZBA ? `<button id="spo" class="wide due spl">${spolu()}</button><p class="also in">Máte len jeden mobil? <button id="par" class="t">Hry pre partiu</button></p>` : '<p class="also in">Je vás viac? <button id="par" class="t">Hry pre partiu</button></p>'}${onHome() ? '<p class="also in">Hralo sa už v prehliadači? <button id="mov" class="t">Vložiť kód</button></p>' : ''}`;
  if ($('mov')) $('mov').onclick = () => { openDuel('code'); say('Kód nájdeš v prehliadači: Nastavenia, Záloha a kódy.', 'joy'); };
  if ($('spo')) $('spo').onclick = () => openIzba(); $('par').onclick = () => openParty(); $('play').onclick = () => { S.intro = true; aim = look(); save(); SFX.open(); greet(); render(); };
}
const FORM = '<form id="f"><input id="guess" enterkeyhint="go" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="60"><i id="car"></i><button id="go" class="ic" aria-label="Skúsiť">' + I.go + '</button></form>';
// Na dotykových zariadeniach sa píše klávesnicou v hre: nevysúva sa, nič nezakrýva a nehýbe obrazovkou.
const own = () => touch && S.kb !== 'sys';
let digits = false, rep, armed = null, deaf = 0;
function keys() {
  const k = c => `<button data-c="${c}">${c}</button>`, row = s => `<div>${[...s].map(k).join('')}</div>`;
  $('kb').innerHTML = row(digits ? '1234567890' : 'qwertzuiop') + row('asdfghjkl') + `<div><button data-c="#" class="fn" aria-label="${digits ? 'Písmená' : 'Číslice'}">${digits ? 'abc' : '123'}</button>${[...'yxcvbnm'].map(k).join('')}<button data-c="<" class="fn" aria-label="Zmazať"><svg viewBox="0 0 24 24"><path d="M8 5h13v14H8l-6-7zM12 9l5 6M17 9l-5 6"/></svg></button></div><div><button data-c=" " class="sp">medzera</button><button data-c="!" class="ok">Skúsiť</button></div>`;
}
function press(c) {
  const inp = $('guess'); if (!inp) return;
  if (c === '#') { digits = !digits; return keys(); }
  if (c === '!') return $('f').requestSubmit ? $('f').requestSubmit() : $('f').onsubmit({preventDefault() {}});
  draft = c === '<' ? draft.slice(0, -1) : (draft + c).replace(/^ +/, '').replace(/ {2,}/g, ' ').slice(0, 60);
  inp.value = draft; caret();
}
function caret() {
  const inp = $('guess'); if (!inp || !own()) return;
  const m = caret.c ||= document.createElement('canvas').getContext('2d'); m.font = getComputedStyle(inp).font;
  inp.scrollLeft = inp.scrollWidth; $('car').style.left = Math.min(17 + m.measureText(draft).width, inp.offsetWidth - 14) + 'px';
}
$('kb').onpointerdown = e => {
  const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const c = b.dataset.c;
  buzz(8); clearInterval(rep); if (c === '!') { armed = e.pointerId; return; } // odoslanie až po zdvihnutí prsta
  press(c); if (c === '<') rep = setTimeout(() => rep = setInterval(() => press('<'), 70), 350);
};
// Pri písaní dvoma palcami prehliadač nepošle click, preto sa odosiela pri zdvihnutí prsta. Oneskorený click sa zahodí.
on('pointerup', e => { clearTimeout(rep); clearInterval(rep); if (e.pointerId !== armed) return; armed = null; if (document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-c="!"]')) { deaf = Date.now() + 300; press('!'); } });
on('click', e => { if (e.detail && Date.now() < deaf) { deaf = 0; e.stopPropagation(); e.preventDefault(); } }, true); on('pointercancel', () => { clearTimeout(rep); clearInterval(rep); });
$('kb').onclick = e => { const b = e.target.closest('button'); if (b && e.detail === 0) press(b.dataset.c); };
on('keydown', e => { if (!own() || !$('guess') || !$('menu').hidden || e.ctrlKey || e.metaKey) return; if (e.key === 'Enter') { e.preventDefault(); press('!'); } else if (e.key === 'Backspace') press('<'); else if (e.key.length === 1) press(e.key); });
function wireForm(ph, f) {
  $('f').classList.remove('shake'); const inp = $('guess'); if (inp.value !== draft) inp.value = draft;
  inp.readOnly = own(); inp.inputMode = own() ? 'none' : 'text'; caret();
  inp.placeholder = ph; inp.setAttribute('aria-label', ph); inp.oninput = () => draft = inp.value;
  $('f').onsubmit = e => { e.preventDefault(); if (/^((fakt|naozaj|ani|ja|to|vobec) )*(neviem|netusim|nwm|nvm|neviim|idk|nemam sajnu|nemam tusenie)( (to|bro|brasko|fakt|vobec|kamo|sorry|veru))*$/.test(norm(inp.value)) && $('give')) { inp.value = draft = ''; caret(); const g = $('give'); if (g.dataset.q === '1') { g.dataset.q = 2; return say('Naozaj nevieš? Napíš to ešte raz a poviem ti to.', 'hmm'); } g.dataset.s = 1; return g.click(); } if (norm(inp.value)) return f(inp.value); const s = $('f'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); };
  $('go').onpointerdown = $('go').onmousedown = e => e.preventDefault(); // klávesnica ostane otvorená
  return inp;
}
const LATER = () => count() < 5 ? '<p class="ct"><button class="t" id="lat">Neskôr</button></p>' : '', laterOn = () => { if ($('lat')) $('lat').onclick = () => { twOff = count(); draft = ''; say('Dobre, počká to.', 'calm'); render(true); }; };
const twSec = b => S.tm === false ? (b ? 0 : 60) : lvOf(null) === 1 ? (b ? 20 : 25) : 15; // 0 = bez času
function twist(w) {
  if (twDone !== null) { // riešenie ostane na karte, kým ho hráč nezavrie
    $('main').innerHTML = `<p class="tag">Zvrat dňa</p><h2>${twDone ? 'Uhádnuté!' : 'Tentoraz nie'}</h2>${w.t === 'riddle' ? `<p class="how">${w.s.replace(/^.*hádankou: /, '')}</p>` : ''}<p class="tws">${w.f}</p><button id="gotit" class="wide">Ďalej</button>`;
    $('gotit').onclick = () => { twDone = null; if (rolled && !late()) return roll(); if (allDone()) finale(); else nextSay(); render(true); }; return;
  }
  const m = $('main'), q = w.t === 'bluff' ? w.s.split(' Ver')[0] : w.s.replace(/^.*hádankou: /, '');
  if (w.t !== 'riddle' && !twGo) {
    const b = w.t === 'bluff', sec = twSec(b);
    m.innerHTML = `<p class="tag">Zvrat dňa, 3 body</p><h2>${w.h}</h2><p class="how">${b ? `Babka niečo povie. Rozhodni, či je to pravda.${sec ? ` Máš ${sec} sekúnd.` : ''}` : `V tme uvidíš jej svietiace oči. ${touch ? 'Ťukni na ne' : 'Klikni na ne alebo stlač medzerník, keď sú v strede,'} do ${sec} sekúnd.`}</p><button id="gotit" class="wide">${b ? 'Počúvam' : 'Chytiť myš'}</button>${LATER()}`; laterOn();
    $('gotit').onclick = () => { twGo = Date.now() + (sec || 1e6) * 1000; SFX.open(); if (!b) $('bub').classList.add('quiet'); render(true); };
    return;
  }
  m.innerHTML = `<p class="tag">${w.t === 'riddle' ? 'Zvrat dňa, 3 body: hádanka na jeden pokus' : 'Pravda, alebo výmysel?'}</p>${w.t === 'bluff' && twSec(true) ? timer(twSec(true)) : ''}<h2>${q}</h2>` + (w.t === 'bluff' ? '<div class="two"><button id="ya">Pravda</button><button id="no">Vymýšľa si</button></div>' : FORM + `<div class="row">${count() < 5 ? '<button class="t" id="lat">Neskôr</button>' : '<span></span>'}<button class="t" id="give">Neviem</button></div>`); laterOn();
  if (w.t === 'bluff') { $('ya').onclick = () => endTwist(w.yes); $('no').onclick = () => endTwist(!w.yes); }
  else { const inp = wireForm('Máš jeden pokus', v => { const t = norm(v); if (!t) return; draft = ''; endTwist(list(w.x).some(x => has(t, x) || near(t, x))); }); sure($('give'), () => { draft = ''; endTwist(false); }); if (!touch) inp.focus({preventScroll: true}); }
}
// Anglická otázka je na ťuknutie, na ťažkej obtiažnosti sa pri písaných úlohách píše.
function engOf(p) { const C = choices(p), w = WRONG_EN[`${dx + 1}-${p.o}`]; return C || (lvOf(sel) < 3 && w ? {e: [p.ask ? p.ask[1] : p.e, ...w]} : null); }
const got = i => `<b class="plus">${bulbs(light(i))}</b>`;
const gift = p => `<span class="gf"><svg viewBox="0 0 40 40" role="img" aria-label="Do zbierky: ${p.it[0]}">${p.it[1]}</svg><small aria-hidden="true">do zbierky</small></span>`;
function task(p, i, foc) {
  const r = rec(i), m = $('main'), b = best(r), ph = !r.done ? 'g' : fini(r, dx, i) ? 'x' : 'e', C = ph === 'e' ? engOf(p) : choices(p), key = `${n}-${i}-${ph === 'x'}-${ph === 'e' && !!C}`;
  if (ph === 'g' && !begun(i) && (Z.o?.[i] || 9) > lvOf(i)) { (Z.o ||= {})[i] = lvOf(i); save(); }
  if (m.dataset.k !== key) { m.dataset.k = key; if (timed(p) && ph === 'g' && !r.g.length) { Z.t ||= {}; Z.t[i] ||= Date.now(); save(); }
    m.innerHTML = `<div class="hd"><svg viewBox="${CROP[p.o]}">${PLAIN(p.o)}</svg><b>${HOW[p.o].t}</b><div id="tb"></div>${ph === 'g' ? '<button id="hp" aria-label="Ako sa to hrá">?</button>' : ''}</div><div id="pq"></div>${ph === 'x' ? '' : C ? '<div id="opt"></div>' : FORM}<div id="po"></div>`; }
  m.dataset.ph = C && ph !== 'x' ? 'c' : ph;
  if ($('hp')) $('hp').onclick = () => { help = true; delete m.dataset.k; render(); };
  if (ph !== 'g' || !timed(p) || !remain(i)) $('tb').innerHTML = ''; else if (!$('tm')) $('tb').innerHTML = timer(limit(), i);
  let more = false;
  const pills = r.g.some(g => g.t !== '›') ? `<ul class="tries">${r.g.filter(g => g.t !== '›').reverse().map(g => `<li class="v${g.l}">${esc(g.t)}${bulbs(g.l)}</li>`).join('')}</ul>` : '';
  if (ph === 'g') {
    const lf = Math.max(0, tries(p) - r.g.length), free = !r.g.length && Z.bet === null && !plain(), on = Z.bet === i;
    const cl = p.clues ? `<ul class="clues">${p.clues.slice(0, r.g.length + (lvl() === LV[1] ? 2 : 1)).map(c => { const [a, z] = c.split(/: (.*)/); return `<li><b>${a}:</b> ${z}</li>`; }).join('')}</ul>` : '';
    const ez = !C && !p.clues && lvl() === LV[1] && !r.g.length; // na ľahkej prvé Neviem poradí písmeno
    more = ez || !!p.clues && lf > 1 && r.g.length + (lvl() === LV[1] ? 2 : 1) < p.clues.length; // kým sú stopy, Neviem len odkryje ďalšiu
    const tip = !C && lvl() === LV[1] && r.g.length ? letters(p) : ''; // nad políčkom, aby ju neprekryla klávesnica; pri vlajke nahradí otázku
    $('pq').innerHTML = (tip && !p.svg ? `<p class="hint">${tip}</p>` : '') + (p.clues ? `<h2 class="sr">${p.q}</h2>${cl}` : `<h2>${p.svg && tip || p.q}</h2>${p.svg ? `<div class="flag">${p.svg}</div>` : ''}`);
    if (HOW[p.o].y && !r.g.length && !S.seen?.[seenKey(p)]) $('pq').innerHTML += `<p class="tip">${HOW[p.o].y}</p>`;
    $('po').innerHTML = `<div class="row"><span class="lf" role="img" aria-label="Zostáva pokusov: ${lf}">${Array.from({length: tries(p)}, (_, k) => `<i class="${k < lf ? '' : 'no'}"></i>`).join('')}</span>${free || on ? `<button class="bet" id="bet" aria-pressed="${on}" ${r.g.length ? 'disabled' : ''}>${on ? C && r.g.length ? 'Stávka prepadla' : `Stavené ${2 * lvl().ex} b` : 'Verím si ×2'}</button>` : ''}<button class="t" id="give">${ez ? 'Poradiť' : more ? 'Ďalšia stopa' : 'Neviem'}</button></div>${C ? '' : pills}`;
    if (more) $('give').onclick = () => { lockLv(r); Z.r[i] = r; r.g.push({t: '›', l: 0, c: true}); draft = ''; SFX[1](); say(ez ? 'Tu máš, ako sa to začína.' : 'Pozri na ďalšiu stopu.', 'hmm'); save(); render(true); };
    if ($('bet')) $('bet').onclick = () => { Z.bet = on ? null : i; if (!on) say('Trafíš? Dvojnásobok. Inak nič.', 'oh'); save(); render(!touch); };
  } else if (ph === 'e') {
    $('pq').innerHTML = `<div class="res was"><p>${b === 3 ? '<i aria-hidden="true">✓</i>' : 'Bolo to: '}<b>${known(p)}</b></p>${got(i)}</div><div class="nw"><p><b>${p.ask ? 'Nové slovo' : 'Ešte anglicky'}</b><span>Bonus</span></p><h2>Ako sa po anglicky povie <mark>${skOf(p)}</mark></h2>${link(p)}</div>`;
    $('po').innerHTML = '<div class="row"><span></span><button class="t" id="give">Preskočiť</button></div>';
  } else {
    $('pq').innerHTML = `<div class="res">${b === 3 ? gift(p) : ''}<div><h2>${known(p)}</h2><p class="ask ${r.en === true ? 'yes' : ''}">${r.en === true ? '✓ ' : ''}${p.ask ? 'Nové slovo: ' : ''}${en(p)}${talks() ? hear('id="say"', p) : ''}</p></div>${got(i)}</div><p>${ENG[dx].includes(i) ? falseF(p) : ''}${p.f}</p>${EX[enOf(p)] ? `<p class="exm"><b lang="en">${full(EX[enOf(p)][0])}</b><span>${EX[enOf(p)][1]}</span></p>` : ''}${dodged(i) || r.fast ? `<p class="hint">${[dodged(i) ? 'Chyták ťa nedostal, +2 body' : '', r.fast ? 'Blesková odpoveď, +2 body' : ''].filter(Boolean).join(', ')}</p>` : ''}`;
    const ez = !trial() && light(i) < 2 && lvOf(null) > 1 && !S.seen?.ez && DAYS[dx].filter((_, k) => rec(k).done && best(rec(k)) < 3).length > 1 && count() < 5; // po dvoch neuhádnutých sa raz ponúkne ľahšia
    $('po').innerHTML = '<button id="next" class="wide">Ďalej</button>' + (ez ? '<p class="also in">Je to ťažké? <button id="ezy" class="t">Hrať na ľahkej</button></p>' : '');
    const off = () => { if (ez) { (S.seen ||= {}).ez = 1; save(); } };
    if (ez) $('ezy').onclick = () => { setLevel(1); off(); say('Dobre. Dám ti viac pokusov a prvé písmeno.', 'joy'); render(true); }; $('next').onclick = () => { off(); forward(); };
  }
  if (ph === 'x') { if (touch) document.activeElement?.blur?.(); if ($('say')) $('say').onclick = () => speak(enOf(p), EX[enOf(p)] && plain0(EX[enOf(p)][0])); if (foc && !touch) $('next').focus({preventScroll: true}); return; }
  if (C) {
    const o = ph === 'e' ? C.e : C.a, out = t => ph === 'g' && r.g.some(q => q.t === t);
    $('opt').innerHTML = shuffled(o, n * 31 + i * 7 + (ph === 'e')).map(t => `<button data-t="${esc(t)}" ${out(t) ? 'disabled' : ''}>${esc(t)}</button>`).join('');
    $('opt').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) ph === 'e' ? english(p, i, r, b.dataset.t, b.dataset.t === o[0]) : guess(p, i, r, b.dataset.t, b.dataset.t === o[0]); };
  }
  const inp = !C && wireForm(ph === 'e' ? 'Po anglicky' : own() && Object.keys(S.days).length < 3 && !r.g.length ? 'Píš aj bez dĺžňov' : p.o === 'radio' && /volajú|volá /.test(p.q) ? 'Ich slovo' : HOW[p.o].p, v => ph === 'e' ? english(p, i, r, v) : guess(p, i, r, v));
  const quit = () => { lockLv(r); Z.r[i] = r; if (ph === 'e') r.en = false; else { r.done = true; say(pick(L.give), 'calm'); } draft = ''; save(); render(!touch); };
  if (ph === 'e') $('give').onclick = quit; else if (!more) sure($('give'), quit);
  if (foc && !touch) (inp || $('opt').querySelector('button:enabled')).focus({preventScroll: true});
}
// Stále rovnaké zamiešanie pre daný deň a úlohu.
function shuffled(a, s) { const o = [...a]; for (let k = o.length - 1; k > 0; k--) { s = (s * 1103515245 + 12345) % 2147483648; const j = Math.floor(s / 65536) % (k + 1); [o[k], o[j]] = [o[j], o[k]]; } return o; }
// Vzdanie sa potvrdzuje druhým ťuknutím na to isté miesto.
function sure(b, f) { const t = b.textContent; b.dataset.q ||= 1; // napísané neviem sa tiež najprv opýta
  b.onclick = () => { if (b.dataset.s) return f(); b.dataset.s = 1; b.textContent = 'Naozaj?'; setTimeout(() => { delete b.dataset.s; b.textContent = t; }, 2500); }; }
const lockLv = r => { Z.pl ??= plain(); if (r.lv || begun(sel)) return; const nx = lvOf(null); r.lv = lvOf(sel); Z.lv = Math.min(Z.lv ?? 3, r.lv); if (nx !== Z.lv) Z.nl = nx; };
// Ľahká obtiažnosť: prvé písmeno a dĺžka. Písmeno s diakritikou berie zo zobrazenej odpovede, ak sedí.
function letters(p) {
  if (HINT[`${dx + 1}-${p.o}`]) return HINT[`${dx + 1}-${p.o}`];
  const w = list(p.x)[0], o = p.a.split(' ').find(v => norm(v).slice(0, 3) === w.split(' ')[0].slice(0, 3)) || w, c = o.slice(0, w.startsWith('ch') ? 2 : 1), k = w.split(' ').length;
  if (k > 1) return `Začína sa na ${(norm(p.a).startsWith('ch') ? p.a.slice(0, 2) : p.a[0]).toUpperCase()} a je to viac slov.`;
  return /^\d/.test(w) ? 'Je to číslo.' : k === 1 && norm(p.a).split(' ').filter(v => v.length > 2).length > 1 ? `Hlavné slovo sa začína na ${c.toUpperCase()}.` : `Začína sa na ${c.toUpperCase()} a má ${w.length}${w.length < 5 ? ' písmená' : ' písmen'}.`;
}
function guess(p, i, r, t, right) { // right = výsledok výberu, pri písaní nie je zadaný
  t = t.trim(); draft = ''; if (!norm(t)) return;
  if (r.g.some(g => norm(g.t) === norm(t))) { say('To už tu bolo.', 'hmm'); return render(true); }
  const was = best(r), had = light(i), v = judge(p, t), C = right !== undefined; if (v.many && !C) { say('Naraz len jednu! Ktorá to je?', 'hmm'); return render(true); } lockLv(r); Z.r[i] = r; (S.seen ||= {})[seenKey(p)] = 1;
  if (C) { v.l = right ? 3 : 0; v.en = v.far = false; v.tr = !right && (v.tr || list(p.tr).some(w => has(norm(t), w))); if (v.tr) v.q = p.tq; r.ch = true; }
  r.g.push({t, l: v.l, ...(v.tr && {tr: true}), ...(C && {c: true})});
  if (v.l === 3) { if (timed(p) && remain(i) > 0) r.fast = true; r.done = true; collect(`p${dx}-${i}`); if (v.en && !p.ask && ENG[dx].includes(i)) r.en = true; const f = focus(p.o); burst(f.x, f.y); const o = p.o; setTimeout(() => { if (sel === i) play(o); }, 750); }
  else if (r.g.length >= tries(p)) r.done = true;
  SFX[v.l](); buzz(v.l === 3 ? [30, 50, 30, 50, 80] : v.l ? 25 : [60, 40, 60]);
  let m = v.l === 3 ? pick(L.yes) : v.q || (v.l && v.l < was ? 'Predtým to bolo bližšie.' : v.l ? (lvOf(sel) === 3 ? L.hard[v.l] : p.n[v.l - 1]) : v.far ? 'Kdeže, to je iný svetadiel!' : pick(L.miss));
  if (r.done && v.l < 3 && (!v.tr || p.ask)) m = pick(L.give);
  if (!v.l) { flick = 26; const g = document.querySelector(`[data-o="${p.o}"] .in`); g.classList.remove('shake'); void g.getBoundingClientRect(); g.classList.add('shake'); }
  say(m, v.l === 3 ? 'joy' : v.l === 0 ? 'oh' : v.l === 1 ? 'hmm' : 'calm');
  save(); render(true); if (light(i) > had) pop('+' + (light(i) - had));
  if (r.done && !trial() && kind() === 'map' && !Z.y) mapFile().catch(() => {}); // nech mapa potom nečaká na sieť
  if (v.l === 3) win(); else $('main').querySelector('.tries li:first-child')?.classList.add('new');
}
// Výhra sa ukáže aj v paneli: predmet poskočí a riadok zlato preblikne. Trieda platí len do ďalšieho prekreslenia.
const win = () => $('main').querySelector('.res')?.classList.add('win');
function pop(t) { for (const e of [$('pop'), $('sc')]) { if (e.id === 'pop') e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); } }
function english(p, i, r, t, right) {
  t = norm(t); draft = ''; if (!t) return;
  const yes = right ?? list(p.ask ? p.ask[2] : p.en).some(w => has(t, w) || near(t, w));
  if (!yes && right === undefined && has(norm(p.q), t)) { say('To slovo už je v otázke. Skús iné, pokus ti ostáva.', 'hmm'); return render(true); }
  r.en = yes;
  SFX[r.en ? 2 : 0](); say(r.en ? pick(L.en) : 'Nevadí, zapíš si ho.', r.en ? 'joy' : 'hmm');
  save(); render(true); if (r.en) { win(); pop('✓'); }
}
// Na telefóne otvorí zdieľanie, inde skopíruje. Keď sa nedá ani jedno, text ukáže.
async function send(text, el = 'cp') {
  if (touch && navigator.share) try { return await navigator.share({text}); } catch (e) { if (e.name === 'AbortError') return; }
  let t = 'Skopírované, môžeš to vložiť do správy.'; try { await navigator.clipboard.writeText(text); } catch { t = text; } if ($(el)) { $(el).textContent = t; $(el).scrollIntoView({block: 'nearest'}); }
}
// Týždeň v žiarovkách: dohrané svieti, odpustený deň len tlie.
function week(st) {
  const d = streakDays(), mon = weekOf(n) * 7, days = [0, 1, 2, 3, 4, 5, 6].map(i => mon + i);
  return `<div class="wk"><span class="sr">Séria: ${st}</span>${days.map(k => `<i class="${lived(k) ? 'on' : d[k] === 0 ? 'half' : ''} ${k === n ? 'now' : ''}">${WD[k % 7]}</i>`).join('')}<b>${st > 1 ? `Séria ${st} ${st < 5 ? 'dni' : 'dní'}` : 'Séria sa začína'}</b></div>${st < 2 && topStreak() > 1 ? `<p class="also">Najdlhšia séria: ${topStreak()}. Na povale si už ${played()}-krát.</p>` : ''}`;
}
// Ikona na ploche: ponúkne sa po prvom dohranom dni, kým ju hráč neodmietne. Na Androide ju pridá prehliadač, na iPhone treba návod.
// iPhone má na ploche vlastné prázdne úložisko, preto tam úvod ponúkne vloženie kódu.
let inst = null;
const onHome = () => LIVE && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
if (LIVE) on('beforeinstallprompt', e => { e.preventDefault(); inst = e; if (document.body.dataset.m === 'end') render(); });
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const homeTile = () => !LIVE || onHome() || S.seen?.home || !played() || n !== today() ? '' : inst ? '<p class="also in">Aby si ma zajtra ľahko našiel: Povala na ploche telefónu.<br><button id="hom" class="t">Pridať</button> <button id="hon" class="t">Teraz nie</button></p>'
  : ios ? '<p class="also in">Povala na ploche iPhonu: ťukni v prehliadači na Zdieľať a potom Pridať na plochu. Postup si prenesieš kódom.<br><button id="hoc" class="t">Poslať si kód</button> <button id="hon" class="t">Rozumiem</button></p>' : '';
// Po dohraní sa ponúkne jedna vec ako tlačidlo, zvyšné len ako odkaz. Hotové sa zhrnú do riadku.
function nextUp() {
  const todo = [[Z.y?.r.length !== 2, 'pics', KIND[kind()][0], 'hlavolam'], [!Z.x, 'xtra', 'Bleskovka', `${XT()} sekúnd`]].filter(t => t[0]);
  const done = [Z.y?.r.length === 2 && `${KIND[kind()][0]} <b>${picSum()} zo 6</b>`, Z.x && `Bleskovka <b>${Z.x.ok} z ${XN}</b>`].filter(Boolean), [a, ...rest] = todo;
  
  return (a ? `<div class="tiles"><button id="${a[1]}" class="soft upn"><span>${a[2]}<small>${a[3]}</small></span><i aria-hidden="true">›</i></button></div>` : '')
    + (rest.length ? `<p class="also">Alebo: ${rest.map(t => `<button id="${t[1]}" class="t">${t[2]}</button>`).join(' ')}</p>` : '') + (done.length ? `<p class="also got">Navyše: ${done.join(' · ')}</p>` : '');
}
// Veta o zajtrajšku, bez prezradenia odpovede. V deň rozlúštenia záhady má prednosť záhada.
const tease = d => { const s = STORIES.find(s => s.from + s.pieces.length - 1 === d); return s ? `Zajtra sa rozlúšti: ${s.t}` : 'Zajtra ' + TEASE[(d - 1) % DAYS.length]; };
let moreOpen = false, glowed = 0; // deň, ktorého svetlá sa už na konci rozsvietili
function end(D) {
  const gl = glowed !== n; glowed = n;
  if (gl && ac && finN !== n) SFX.row(byPlace().map(light));
  const one = !trial() && n === today() && played() === 1 && !S.seen?.f1 && !!early(storyNow());
  if (one) { // úplne prvý koniec: výsledok, stopa a zajtrajšok, ostatné až po stope
    $('main').innerHTML = `<div class="fin"><p class="big">${lights()}</p><div><h2>z 15 svetiel</h2></div><span class="fl ${gl ? 'go' : ''}" aria-hidden="true">${byPlace().map(i => `<i class="lb l${light(i)}"></i>`).join('')}</span></div><p class="how">Babka niečo našla: ${storyNow().t}</p><button id="sto" class="wide">Tvoja prvá stopa</button>${S.fam ? famTile() : ''}${duelTile()}<p class="ct"><button id="copy" class="t">Poslať výsledok kamarátom</button></p><p id="cp" role="status"></p><p class="cd"><i>${tease(n + 1)}</i></p>`; $('copy').onclick = () => S.nick === undefined ? openDuel('nick') : challenge();
    $('sto').onclick = () => { (S.seen ||= {}).f1 = 1; gifted = storyNow().id; save(); openStory(); }; if ($('duo')) $('duo').onclick = () => openDuel('board', +$('duo').dataset.k || n); if ($('fam')) $('fam').onclick = () => openFam(); return tick();
  }
  const sc = total(), miss = D.flatMap((p, i) => rec(i).g.filter(g => !g.l && !g.tr && !g.c).map(g => [p, g.t])), st = streak(), mates = !!(S.fam || lg.on), ppl = LIGA && ligaTile() ? `<div class="half">${ligaTile()}${famTile()}</div>` : ''; // kto má partiu alebo účet, vidí ich hneď
  $('main').innerHTML = `<div class="fin"><p class="big">${lights()}</p><div><h2>z 15 svetiel</h2><p>${sc} ${word(sc)}</p></div><span class="fl ${gl ? 'go' : ''}" aria-hidden="true">${byPlace().map(i => `<i class="lb l${light(i)}"></i>`).join('')}</span></div>${n === today() ? week(st) : ''}${eve() && n === today() || newy() ? `<button id="svp" class="wide">${eve() ? `Do roku ${nyYear()}: ` : ''}<b id="nyend"></b></button>` : ''}${trainTile()}${storyTile(gl)}${mates ? ppl : ''}${duelTile()}<button id="copy" class="wide alt">Poslať výsledok kamarátom</button><p id="cp" role="status"></p>
   ${n === today() ? `<p class="cd"><b>Na dnes hotovo.</b> Nová povala za <b id="cd"></b>${trial() ? '' : `<br><i>${tease(n + 1)}</i>`}</p>` : '<button id="bk" class="wide alt">Na dnešnú povalu</button>'}${homeTile()}
   <details id="mor" ${moreOpen ? 'open' : ''}><summary>Chcem ešte hrať</summary>${nextUp()}${mates ? '' : ppl}<p class="also">S ľuďmi: ${IZBA ? `<button id="spo" class="t">${spolu()}</button> ` : ''}<button id="par" class="t">Hry pre partiu</button> <button id="mkr" class="t">Vlastná hádanka</button></p></details>
   <details><summary>Dnešné odpovede</summary><ul class="learn">${D.map((p, i) => `<li><b><span>${known(p)}${p.ask || !p.e ? '' : ` (${p.e})`}</span><span>+${pts(i)}</span></b>${p.ask ? `<em>Nové slovo: ${en(p)}</em>` : ''}${p.f}</li>`).join('')}${TWIST[dx] ? `<li><b><span>Zvrat dňa</span></b>${TWIST[dx].f}</li>` : ''}</ul>${miss.length ? `<p>Hra neuznala: ${miss.map(m => esc(m[1])).join(', ')}.</p><button class="soft" id="rep">Poslať autorovi</button>` : ''}</details>${Z.hid ? '' : '<p class="also">Poklad je ešte ukrytý. <button id="hnt" class="t">Hľadať</button></p>'}`;
  $('mor').ontoggle = () => { moreOpen = !!$('mor')?.open; };
  if ($('hoc')) $('hoc').onclick = async () => { try { send(await backup()); } catch {} };
  if ($('hon')) { const off = () => { (S.seen ||= {}).home = 1; save(); render(); }; $('hon').onclick = off; if ($('hom')) $('hom').onclick = () => { const e = inst; inst = null; off(); e.prompt(); }; }
  if ($('hnt')) $('hnt').onclick = () => { hunt = true; SFX.open(); say(touch ? 'Ťahaj prstom po povale a na poklad ťukni.' : 'Svieť po povale a na poklad klikni.', 'hmm'); render(true); };
  if ($('bk')) $('bk').onclick = () => go(today());
  if ($('xtra')) $('xtra').onclick = () => { xv = 'in'; SFX.open(); say('Ešte máš silu? Tak rýchlo!', 'joy'); render(true); };
  if ($('sto')) $('sto').onclick = () => openStory();
  if ($('pics')) $('pics').onclick = () => { pv = true; draft = ''; SFX.open(); picks = []; say(KIND[kind()][1], 'hmm'); render(true); if (!touch) $('gotit')?.focus({preventScroll: true}); };
  if ($('rep')) $('rep').onclick = () => send(`Povala, deň ${n}, neuznané:\n` + miss.map(([p, t]) => `${p.a}: ${t}`).join('\n'));
  if ($('copy')) $('copy').onclick = () => S.nick === undefined ? openDuel('nick') : challenge();
  if ($('svp')) { $('svp').onclick = nyShow; nyChip(); } if ($('spo')) $('spo').onclick = () => openIzba(); $('par').onclick = () => openParty(); $('mkr').onclick = openMake;
  if ($('trn')) $('trn').onclick = () => openTrain();
  if ($('fam')) $('fam').onclick = () => openFam();
  if ($('lig')) $('lig').onclick = () => openLiga();
  if ($('duo')) $('duo').onclick = () => openDuel('board', +$('duo').dataset.k || n);
  tick();
}
// ---------- extra kolo: bleskovka ----------
// Otvorí sa, keď je povala hotová. Minúta, 12 krátkych otázok, vedľa sa dá skúsiť znova. Počíta sa zvlášť.
const XN = 12, XT = () => Z.lv === 1 || S.tm === false ? 90 : 60; // na ľahkej a bez časomiery je času viac
let xv = ''; // 'in' = úvodná karta, 'out' = výsledok
const blitzing = () => allDone() && (!!xv || !!Z.x && !Z.x.done);
const blitzQ = (i, d = n) => { const c = BLITZ[(i + d) % BLITZ.length], [q, a] = c.q[((d - 1) * 2 + (i / BLITZ.length | 0)) % c.q.length].split('|'); return {k: c.k, q, a: a.split(', ')}; };
function blitz() {
  const m = $('main'), x = Z.x;
  if (!x) {
    m.innerHTML = `<p class="tag">Extra kolo</p><h2>Bleskovka</h2><p class="how">${XT()} sekúnd, ${XN} krátkych otázok. Po chybe skúšaj znova alebo otázku preskoč.</p>
     <div class="ex"><p>Napríklad:</p><div><b>Opak slova: deň</b><span>noc</span></div><div><b>Po anglicky: pes</b><span>dog</span></div></div><button id="gotit" class="wide">Štart</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { xv = ''; draft = ''; Z.x = {e: Date.now() + XT() * 1000, i: 0, ok: 0, r: []}; SFX.open(); $('bub').classList.add('quiet'); save(); render(true); };
    $('no').onclick = closeBlitz; return;
  }
  if (x.done) {
    m.innerHTML = `<div class="fin"><p class="big">${x.ok}</p><div><h2>z ${XN} otázok</h2><p>Najlepšie: ${Math.max(x.ok, ...Object.values(S.days).map(z => z.x?.done ? z.x.ok : 0))}</p></div></div><button id="gotit" class="wide">Hotovo</button>
     <ul class="learn xl">${x.r.map((v, i) => { const q = blitzQ(i); return `<li><b><span>${q.k}: ${q.q}</span></b><span class="${v ? 'y' : 'z'}">${v ? '✓' : 'Správne:'}</span> ${q.a[0]}</li>`; }).join('')}</ul>`;
    $('gotit').onclick = closeBlitz; return;
  }
  // Formulár ostáva na mieste, aby sa medzi otázkami nezatvárala klávesnica telefónu.
  if (!$('bq')) m.innerHTML = `${timer(XT(), 'x')}<div id="bq"></div>${FORM}<div class="row"><span id="bn"></span><button class="t" id="give">Preskočiť</button></div>`;
  const q = blitzQ(x.i);
  $('bq').innerHTML = `<p class="tag">${q.k}</p><h2>${q.q}</h2>`; $('bn').innerHTML = `<span class="sr">Otázka ${x.i + 1} z ${XN}, správne ${x.ok}</span><span class="bz" aria-hidden="true">${Array.from({length: XN}, (_, k) => `<i class="${k === x.i ? 'now' : k > x.i ? '' : x.r[k] ? 'on' : 'no'}"></i>`).join('')}</span>`;
  const inp = wireForm('Tvoja odpoveď', v => {
    const t = norm(v); if (!t) return; draft = '';
    if (hitQ(q, t)) { let c = 0; while (x.r[x.r.length - 1 - c]) c++; const u = 2 ** (c / 12); tone(392 * u, 0, .16, 'triangle'); tone(523 * u, .1, .26, 'triangle'); buzz(25); pop('✓'); return step(1); }
    SFX[0](); buzz([50, 40, 50]); const f = $('f'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); render(true); $('guess').placeholder = 'Vedľa, skús znova';
  });
  $('give').onclick = () => { draft = ''; tone(260, 0, .12, 'triangle'); step(0); };
  if (!touch) inp.focus({preventScroll: true});
}
// Opísané slovo z otázky platí, len keď je presne odpoveďou (Monako je hlavné mesto Monaka).
const hitQ = (q, t) => { const A = q.a.map(norm); return A.some(w => has(t, w)) || (!has(norm(q.q), t) && A.some(w => near(t, w))); };
function step(v) { const x = Z.x; if (!x || x.done) return; x.r.push(v); x.ok += v; x.i++; if (x.i >= XN) return endBlitz(); save(); render(true); }
function endBlitz() {
  const x = Z.x; if (!x || x.done) return;
  x.done = true; xv = 'out'; draft = ''; if (x.i < XN) x.r.push(0); SFX[x.ok ? 3 : 0](); burst(600, 300, 60);
  say(x.ok >= 10 ? 'Ty si ale blesk!' : x.ok >= 5 ? 'Pekne ti to páli!' : 'Zajtra to dáme rýchlejšie.', x.ok >= 5 ? 'joy' : 'calm'); save(); render(true);
}
function closeBlitz() { xv = ''; if (rolled && !late()) return roll(); render(true); }
// ---------- hlavolam: dva obrázky, jedno slovo ----------
// Dva denne, bez časomiery. Tri pokusy za 3, 2 a 1 bod, po chybách pribúda nápoveda. Z.y = {t: chybné pokusy, r: body}.
let pv = false, shownPic = false; // shownPic = práve sa ukazuje riešenie
const picSum = () => (Z.y?.r || []).reduce((a, b) => a + b, 0);
const picOf = i => { const [a, b, x, hint, f] = PICS[(turn() + i * 14) % PICS.length]; return {a, b, x: x.split(', '), hint, f, h: f3(x)}; };
const f3 = x => /^(Červená|Snehul|Popol)/.test(x) ? 'Ktorá rozprávka to je?' : /^(Slneč|Pršip|Autoš|Náuš|Vodop|Volsk)/.test(x) ? 'Spoj ich do jedného názvu' : 'Jedno slovo, dva významy';
const pair = (q, ok) => `<div class="pair ${ok ? 'ok' : ''}" role="img" aria-label="Dva obrázky"><span>${q.a}</span><i>+</i><span>${q.b}</span></div>`;
// Hlavolam dňa sa od tretieho dňa strieda po piatich: mapa, vzácna odpoveď, tipni číslo, obrázky, zoraď to. V 42 dňoch sa nič neopakuje.
// Čo sem nepatrí ostalo len v druhom dni, od tretieho ho nahradila mapa.
const kday = (k = n) => (k - 1) % 42 + 1, kind = (k = n) => { k = kday(k); return k < 3 ? ['pic', 'odd'][k - 1] : ['map', 'rar', 'tip', 'pic', 'ord'][(k - 3) % 5]; };
const turn = () => { const k = kday(); return k < 3 ? 0 : ((k - 3) / 5 | 0) + (/pic|odd/.test(kind()) ? 1 : 0); };
const KIND = {pic: ['Dva obrázky', 'Pozeraj sa poriadne.'], odd: ['Čo sem nepatrí', 'Niekto sa sem zatúlal!'], ord: ['Zoraď to', 'Pomôžeš mi s poriadkom?'], rar: ['Vzácna odpoveď', 'Skús ma prekvapiť!'], tip: ['Tipni číslo', 'Meter mám, len čísla mi chýbajú.'], map: ['Kde to leží?', 'Našla som starú mapu!']};
const oddOf = i => { const [w, hint, f] = ODD[(turn() * 2 + i) % ODD.length]; return {w, hint, f}; };
// Dve štvorice, na každú dva pokusy za 3 a 1 bod. Stav je rovnaký ako pri obrázkoch.
function odd() {
  const m = $('main'), y = Z.y;
  if (!y) {
    m.innerHTML = `<p class="tag">Hlavolam</p><h2>Čo sem nepatrí?</h2><p class="how">Tri veci majú niečo spoločné, jedna nie. Ťukni na ňu. Máš dva pokusy.</p>
     <div class="ex"><p>Príklad</p><div><b>Jablko, hruška, mrkva, slivka</b><span>mrkva</span></div></div><button id="gotit" class="wide">Začať</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { Z.y = {t: [], r: []}; SFX.open(); save(); render(true); };
    $('no').onclick = closePic; return;
  }
  const i = shownPic ? y.r.length - 1 : y.r.length; if (i > 1) return closePic();
  const q = oddOf(i), a = q.w[0];
  m.innerHTML = `<p class="tag">Štvorica ${i + 1} z 2</p>${shownPic ? `<div class="res"><h2>${a}</h2><b class="plus z">${y.r[i]} z 3</b></div><p>${q.f}</p>` : `<h2>Čo sem nepatrí?</h2>${y.t.length ? `<p class="hint">${q.hint}</p>` : ''}`}<div id="opt" class="q4">${shuffled(q.w, n * 5 + i).map(t => `<button data-t="${t}" ${shownPic || y.t.includes(t) ? 'disabled' : ''} class="${shownPic && t === a ? 'good' : ''}">${t}</button>`).join('')}</div>${shownPic ? `<button id="gotit" class="wide">${i ? 'Hotovo' : 'Ďalšia štvorica'}</button>` : ''}`;
  if (shownPic) { $('gotit').onclick = () => { shownPic = false; if (i) return closePic(); render(true); }; return; }
  const done = v => { y.r.push(v); y.t = []; shownPic = true; save(); render(true); if (v) win(); refocus(); };
  $('opt').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.t === a) { const v = y.t.length ? 1 : 3; SFX[3](); burst(600, 300); say(pick(L.yes), 'joy'); return done(v); }
    y.t.push(b.dataset.t); SFX[0](); buzz([60, 40, 60]); if (y.t.length > 1) { say(pick(L.give), 'calm'); return done(0); }
    say(pick(L.miss), 'oh'); save(); render(true); refocus(b.dataset.t);
  };
}
// Po prekreslení vráti fokus na tú istú voľbu, pre klávesnicu a čítačku.
function refocus(t) { if (touch && !t) return; const o = $('opt'), b = [...(o?.querySelectorAll('button') || [])]; const e = b.find(q => (q.dataset.v ?? q.dataset.t) === t && !q.disabled) || (shownPic ? $('gotit') : b.find(q => !q.disabled)); e?.focus({preventScroll: true}); }
// Štyri veci sa ťukajú v poradí. Dva pokusy: 6 a 3 body. Po chybe ostane na mieste to, čo sedí. Z.y.t = poradie z prvého pokusu.
let picks = [];
function order() {
  const m = $('main'), y = Z.y, [q, w, cap, f] = ORD[turn() % ORD.length];
  if (!y) {
    m.innerHTML = `<p class="tag">Hlavolam</p><h2>Zoraď to</h2><p class="how">Ťukaj na veci v správnom poradí. Ďalším ťuknutím sa vec vráti. Máš dva pokusy.</p>
     <div class="ex"><p>Príklad: od najmenšieho</p><div><b>Myš, pes, slon</b></div></div><button id="gotit" class="wide">Začať</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { Z.y = {t: [], r: []}; picks = []; SFX.open(); save(); render(true); };
    $('no').onclick = closePic; return;
  }
  if (y.r.length === 2 && !shownPic) return closePic();
  if (shownPic) {
    m.innerHTML = `<p class="tag">Zoraď to</p><div class="res"><h2>${q}</h2><b class="plus z">${picSum()} zo 6</b></div><ol class="ord">${w.map((t, i) => `<li><b>${t}</b>${cap[i] ? `<span>${cap[i]}</span>` : ''}</li>`).join('')}</ol><p>${f}</p><button id="gotit" class="wide">Hotovo</button>`;
    $('gotit').onclick = () => { shownPic = false; closePic(); }; return;
  }
  const first = /^[0-3]{4}$/.test(y.t[0]) && new Set(y.t[0]).size === 4 && y.t[0] !== '0123' ? [...y.t[0]].map(Number) : null, fix = first ? first.map((v, i) => v === i) : [];
  for (let i = 0; i < 4; i++) if (fix[i]) picks[i] = i; else picks[i] ??= null;
  const seq = shuffled([0, 1, 2, 3], n * 7), mix = seq.every((v, i) => v === i) ? [2, 0, 3, 1] : seq;
  m.innerHTML = `<p class="tag">Zoraď to</p><h2>${q}</h2>${first ? `<p class="hint">Na správnom mieste: ${fix.filter(Boolean).length} zo 4.</p>` : ''}<div id="opt" class="ordb">${mix.map(v => { const at = picks.indexOf(v); return `<button data-v="${v}" ${fix[v] ? 'disabled' : ''} class="${at < 0 ? '' : 'on'} ${fix[v] ? 'good' : ''}" aria-label="${w[v]}${at < 0 ? '' : `, ${at + 1}. v poradí`}"><i>${at < 0 ? '' : at + 1}</i>${w[v]}</button>`; }).join('')}</div><div class="row"><span class="lf" role="img" aria-label="Zostáva pokusov: ${first ? 1 : 2}">${[0, 1].map(j => `<i class="${j < (first ? 1 : 2) ? '' : 'no'}"></i>`).join('')}</span></div>`;
  $('opt').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const v = +b.dataset.v, at = picks.indexOf(v);
    if (at >= 0) { picks[at] = null; SFX[0](); render(true); return refocus(b.dataset.v); }
    picks[picks.indexOf(null)] = v; SFX[1]();
    if (picks.includes(null)) { render(true); return refocus(b.dataset.v); }
    const good = picks.every((v, i) => v === i), o = picks.join(''); picks = [];
    if (!good && !first) { y.t = [o]; SFX[0](); buzz([60, 40, 60]); say(`Na správnom mieste: ${[...o].filter((v, i) => +v === i).length} zo 4. Skús ešte raz.`, 'hmm'); save(); render(true); return refocus(); }
    y.r = good ? first ? [2, 1] : [3, 3] : [0, 0]; y.t = []; shownPic = true;
    if (good) { SFX[3](); burst(600, 300); say(pick(L.yes), 'joy'); } else { SFX[0](); say(pick(L.give), 'calm'); }
    save(); render(true); if (good) win(); refocus();
  };
}
// Vzácna odpoveď: veľa správnych odpovedí, menej bežná má viac bodov (1 až 3). Dva pokusy, chyba body neberie. Pravopis neprekáža, ale podobné názvy sa nesmú zameniť.
const rareOf = i => { const [q, l, no] = RARE[(turn() * 2 + i) % RARE.length]; return {q, no, all: l.flatMap((s, v) => s.split(', ').map(o => { const a = o.split('/'); return {n: a[0], v: v + 1, x: a.map(norm)}; }))}; };
function rareFind(q, text) {
  if (/^\d/.test(q.all[0].n) && /\D\d|\d\D/.test(text.trim())) return null; // 1,5 ani -5 nie sú 15 a 5
  // {o: odpoveď} | {no: prečo nie} | {or: [dve podobné]} | null
  const t = norm(text), no = Object.entries(q.no).flatMap(([k, m]) => list(k).map(w => [w, m])), eq = q.all.find(o => o.x.includes(t) || !/^\d/.test(t) && o.x.includes(t.replace(/ /g, '')));
  if (eq) return {o: eq};
  const bad = no.find(([w]) => w === t); if (bad) return {no: bad[1]};
  if (/^\d/.test(q.all[0].n)) return null; // pri číslach by úsek vety klamal
  let top = null, len = 0; // celé slovo vo vete, dlhší názov má prednosť
  for (const o of q.all) for (const w of o.x) if (w.length > 2 && w.length > len && has(t, w)) { top = o; len = w.length; }
  for (const [w, m] of no) if (w.length > len && has(t, w)) { top = m; len = w.length; }
  if (top) return top.n ? {o: top} : {no: top};
  let d = 9, hit = []; // preklep: najbližší názov, pri zhode dvoch sa babka opýta
  for (const o of q.all) for (const w of o.x) if (w.length > 4 && fold(w[0]) === fold(t[0])) { const k = dist(fold(t), fold(w)); if (k <= (w.length > 7 ? 2 : 1)) { if (k < d) { d = k; hit = [o]; } else if (k === d && !hit.includes(o)) hit.push(o); } }
  for (const [w, m] of no) if (w.length > 4 && w[0] === t[0] && dist(t, w) < d && dist(t, w) <= (w.length > 7 ? 2 : 1)) return {no: m};
  return !hit.length ? null : hit.length > 1 ? {or: hit.slice(0, 2)} : {o: hit[0]};
}
let rareGot = null;
function rare() {
  const m = $('main'), y = Z.y;
  if (!y) {
    m.innerHTML = `<p class="tag">Hlavolam</p><h2>Vzácna odpoveď</h2><p class="how">Napíš jednu správnu odpoveď. Čím menej ľudí by napadla, tým viac bodov.</p>
     <div class="ex"><p>Príklad: ovocie</p><div><b>Jablko</b><span>+1</span></div><div><b>Dula</b><span>+3</span></div></div><button id="gotit" class="wide">Začať</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { Z.y = {t: [], r: []}; SFX.open(); save(); render(true); };
    $('no').onclick = closePic; return;
  }
  const i = shownPic ? y.r.length - 1 : y.r.length; if (i > 1) return closePic();
  const q = rareOf(i);
  if (shownPic) {
    const v = y.r[i], ex = shuffled(q.all.filter(o => o.v === 3 && o !== rareGot && o.n !== rareGot?.n), n * 3 + i).slice(0, 2).map(o => o.n);
    m.innerHTML = `<p class="tag">${q.q}</p><div class="res"><h2>${rareGot ? rareGot.n : 'Nabudúce to vyjde'}</h2><b class="plus z">${v} z 3</b></div>${v === 3 ? '<p>Vzácnejšie to už nejde!</p>' : `<p>Vzácne by bolo: <b>${ex.join(', ')}</b></p>`}<button id="gotit" class="wide">${i ? 'Hotovo' : 'Ďalšia otázka'}</button>`;
    $('gotit').onclick = () => { shownPic = false; rareGot = null; if (i) return closePic(); render(true); }; return;
  }
  const k = y.t.length;
  m.innerHTML = `<p class="tag">Vzácna odpoveď ${i + 1} z 2</p><h2>${q.q}</h2>${FORM}<div class="row"><span class="lf" role="img" aria-label="Zostáva pokusov: ${2 - k}">${[0, 1].map(j => `<i class="${j < 2 - k ? '' : 'no'}"></i>`).join('')}</span><button class="t" id="give">Neviem</button></div>`;
  const done = (v, o) => { rareGot = o || null; y.r.push(v); y.t = []; draft = ''; shownPic = true; save(); render(true); if (v) win(); refocus(); };
  const inp = wireForm('Jedna odpoveď', v => {
    const t = norm(v); if (!t) return; draft = ''; const f = rareFind(q, v);
    if (f?.o) { SFX[f.o.v](); say(['Správne!', 'Pekne, to nenapadne každému.', 'Tak to by mi nenapadlo!'][f.o.v - 1], f.o.v > 1 ? 'joy' : 'calm'); if (f.o.v > 2) burst(600, 300); return done(f.o.v, f.o); }
    SFX[0]();
    if (f) { say(f.no || `Myslíš ${f.or[0].n}, alebo ${f.or[1].n}?`, 'hmm'); return render(true); } // pokus ostáva
    if (y.t.some(x => norm(x) === t)) { say('To už tu bolo.', 'hmm'); return render(true); }
    y.t.push(v.slice(0, 80)); buzz([60, 40, 60]); say(k ? pick(L.give) : 'To v mojom zozname nie je. Skús ešte raz.', k ? 'calm' : 'oh'); if (k) return done(0); save(); render(true);
  });
  sure($('give'), () => { say(pick(L.give), 'calm'); done(0); });
  if (!touch) inp.focus({preventScroll: true});
}
// Tipni číslo: posúva sa ukazovateľ po babkinom metri, jeden pokus. Odchýlka do 5, 10 a 20 % rozsahu dáva 3, 2 a 1 bod.
let tipped = null; // posledný tip, ukazuje sa vedľa správneho čísla
function tape() {
  const m = $('main'), y = Z.y;
  if (!y) {
    m.innerHTML = `<p class="tag">Hlavolam</p><h2>Tipni číslo</h2><p class="how">Nemusíš to vedieť presne. Posuň značku na metri tam, kde to asi bude. Čím bližšie, tým viac bodov.</p>
     <div class="ex"><p>Príklad: koľko dní má rok</p><div><b>Tip 350</b><span>+3</span></div><div><b>Tip 250</b><span>+1</span></div></div><button id="gotit" class="wide">Začať</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { Z.y = {t: [], r: []}; SFX.open(); save(); render(true); };
    $('no').onclick = closePic; return;
  }
  const i = shownPic ? y.r.length - 1 : y.r.length; if (i > 1) return closePic();
  const [q, u, lo, hi, a, f] = TIP[(turn() * 2 + i + 16 * ((n - 1) / 42 | 0)) % TIP.length], year = lo > 1000, at = v => (v - lo) / (hi - lo);
  const num = v => (year ? String(v) : String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0')) + (u ? '\u00a0' + u : ''), ends = `<div class="mt"><span>${num(lo)}</span><span>${num((lo + hi) / 2)}</span><span>${num(hi)}</span></div>`;
  if (shownPic) {
    const v = y.r[i], off = tipped === null ? null : Math.abs(tipped - a), mark = (x, c, t) => `<b class="${c}" style="left:${at(x) * 100}%"><i style="transform:translateX(${-at(x) * 100}%)">${t}</i></b>`;
    m.innerHTML = `<p class="tag">${q}</p><div class="res"><h2>${num(a)}</h2><b class="plus z">${v} z 3</b></div><div class="tape" aria-hidden="true">${mark(a, 'ok', 'Naozaj')}${tipped === null ? '' : mark(tipped, 'ty', 'Tvoj tip')}</div>${ends}<p>${off === null ? '' : off ? `Tvoj tip bol ${num(tipped)}. ` : 'Úplne presne! '}${f}</p><button id="gotit" class="wide">${i ? 'Hotovo' : 'Ďalšie číslo'}</button>`;
    const t0 = performance.now(); // dvojité ťuknutie na Tipujem nesmie výsledok preskočiť
    $('gotit').onclick = () => { if (performance.now() - t0 < 450) return; shownPic = false; tipped = null; if (i) return closePic(); render(true); }; return;
  }
  const st = hi - lo > 2000 ? 10 : 1;
  m.innerHTML = `<p class="tag">Číslo ${i + 1} z 2</p><h2>${q}</h2><div class="tn"><button id="tm1" class="soft" aria-label="Menej">−</button><output id="to" for="tp">?</output><button id="tp1" class="soft" aria-label="Viac">+</button></div><input id="tp" type="range" min="${lo}" max="${hi}" step="${st}" value="${(lo + hi) / 2}" aria-label="${q}" aria-valuetext="Zatiaľ bez tipu">${ends}<button id="ok" class="wide" disabled>Tipujem</button>`;
  const p = $('tp'); let last = 10;
  const show = () => { const v = +p.value; draft = p.value; $('to').textContent = num(v); p.setAttribute('aria-valuetext', num(v)); $('ok').disabled = false; const z = Math.round(at(v) * 20); if (z !== last) { last = z; tone(420 + z * 14, 0, .03, 'triangle', .03); } };
  p.oninput = show; p.onpointerup = show; p.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('ok').click(); } };
  if (/^\d+$/.test(draft) && draft >= lo && draft <= hi) { p.value = draft; show(); }
  const nudge = d => { p.value = +p.value + d * st; show(); }; rapid($('tm1'), () => nudge(-1)); rapid($('tp1'), () => nudge(1));
  $('ok').onclick = () => {
    tipped = +p.value; draft = ''; const d = Math.abs(at(tipped) - at(a)) + 0, v = d <= .0501 ? 3 : d <= .1001 ? 2 : d <= .2001 ? 1 : 0;
    y.r.push(v); shownPic = true; SFX[v](); if (v > 2) burst(600, 300); else if (!v) buzz([60, 40, 60]);
    say(tipped === a ? 'Presne! Akoby to bolo odmerané.' : ['No, to je kus vedľa.', 'Približne áno.', 'Veľmi blízko!', 'Oko ako ostriež!'][v], v > 1 ? 'joy' : v ? 'calm' : 'oh');
    save(); render(true); if (v) win(); refocus();
  };
  if (!touch && document.activeElement !== p) p.focus({preventScroll: true});
}
// Kde to leží? Najprv krajina na mape sveta, potom mesto na mape Slovenska, za každé najviac 3 body. Mapa je v mapa.js a načíta sa až tu.
// Z.y.t = zostávajúce sekundy, keď sa mapa zavrie bez odpovede.
let mapEl = null, mapGo = null, mapLoad = null;
const mapFile = () => mapLoad ||= new Promise((ok, no) => { if (window.MAPA) return ok(); const s = document.createElement('script'); s.src = 'mapa.js'; s.onload = () => window.MAPA ? ok() : no(); s.onerror = no; document.head.append(s); }).catch(e => { mapLoad = null; throw e; });
function mapOff() {
  if (!mapEl) return; const l = mapGo?.left(), y = mapEl.y; mapGo?.stop(); mapEl.remove(); mapEl = mapGo = null; [...document.body.children].forEach(e => e.inert = false);
  if (l) { y.t = [String(l)]; save(); }
}
function mapOn() {
  const y = Z.y, i = y.r.length, z = turn() + 8 * ((n - 1) / 42 | 0), L = window.MAPA[i ? 'sk' : 'svet'];
  mapOff(); mapEl = document.createElement('div'); mapEl.y = y; mapEl.setAttribute('role', 'dialog'); mapEl.setAttribute('aria-modal', 'true'); mapEl.setAttribute('aria-label', 'Kde to leží?');
  [...document.body.children].forEach(e => e.inert = true); document.body.append(mapEl);
  mapGo = window.MAPA.open(mapEl, {k: i ? 'sk' : 'svet', id: L[z % L.length], i, left: num(+y.t[0], 0, 20, 0), timed: S.tm !== false && !plain(), tone,
    done(v) { y.r.push(v); y.t = []; save(); if (v < 1) buzz([60, 40, 60]); },
    next() { if (y.r.length < 2) return mapOn(); const v = picSum(); closePic(); say(v > 4 ? 'Ty to nájdeš aj potme.' : v > 1 ? 'Pekný výlet!' : 'Nevadí, mapu si odložíme.', v > 1 ? 'joy' : 'calm'); },
    close: closePic});
}
function atlas() {
  const m = $('main'), y = Z.y; if (mapEl) return; if (y?.r.length > 1) return closePic();
  const go = () => { const b = $('gotit'), k = n; b.disabled = true; b.textContent = 'Rozbaľujem mapu…';
    mapFile().then(() => { if (!b.isConnected || n !== k) return; Z.y ||= {t: [], r: []}; SFX.open(); save(); mapOn(); }, () => { if (b.isConnected) { b.disabled = false; b.textContent = 'Skúsiť znova'; say('Mapa sa nenačítala. Máš internet?', 'oh'); } }); };
  m.innerHTML = `<p class="tag">Hlavolam</p><h2>Kde to leží?</h2><p class="how">Nájdi na mape krajinu a potom slovenské mesto. ${S.tm === false || plain() ? '' : 'Na každé máš 20 sekúnd.'}</p>
     <div class="ex"><p>Krajina</p><div><b>Presne</b><span>+3</span></div><div><b>Sused</b><span>+2</span></div><div><b>Svetadiel</b><span>+1</span></div><p>Mesto</p><div><b>Trafíš menším pukom</b><span>viac bodov</span></div></div><button id="gotit" class="wide">${y ? 'Pokračovať' : 'Začať'}</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
  $('gotit').onclick = go; $('no').onclick = closePic; mapFile().catch(() => {});
}
// Podržané tlačidlo opakuje krok a po chvíli zrýchli.
function rapid(b, fn) {
  let t = 0; const stop = () => clearTimeout(t);
  b.onpointerdown = e => { e.preventDefault(); if (e.button) return; stop(); let k = 0; const go = () => { if (!b.isConnected) return; fn(); t = setTimeout(go, k++ ? k > 12 ? 25 : 90 : 380); }; go(); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (!e.detail) fn(); };
}
function picture() {
  if (kind() === 'odd') return odd();
  if (kind() === 'ord') return order();
  if (kind() === 'rar') return rare();
  if (kind() === 'tip') return tape();
  if (kind() === 'map') return atlas();
  const m = $('main'), y = Z.y;
  if (!y) {
    m.innerHTML = `<p class="tag">Hlavolam</p><h2>Dva obrázky, jedno slovo</h2><p class="how">Nájdi slovo, ktoré patrí k obom obrázkom. Na každý hlavolam máš tri pokusy.</p>
     <div class="ex"><p>Príklad</p><div><b class="em">🐦 + 🏗️</b><span>žeriav</span></div></div><button id="gotit" class="wide">Začať</button><p class="ct"><button id="no" class="t">Teraz nie</button></p>`;
    $('gotit').onclick = () => { Z.y = {t: [], r: []}; SFX.open(); save(); render(true); };
    $('no').onclick = closePic; return;
  }
  const i = shownPic ? y.r.length - 1 : y.r.length;
  if (i > 1) return closePic();
  const q = picOf(i);
  if (shownPic) {
    m.innerHTML = `<p class="tag">Hlavolam ${i + 1} z 2</p>${pair(q, y.r[i] > 0)}<div class="res"><h2>${q.x[0]}</h2><b class="plus z">${y.r[i]} z 3</b></div><p>${q.f}</p><button id="gotit" class="wide">${i ? 'Hotovo' : 'Ďalší hlavolam'}</button>`;
    $('gotit').onclick = () => { shownPic = false; if (i) return closePic(); render(true); }; return;
  }
  const k = y.t.length, w = q.x[0];
  m.innerHTML = `<p class="tag">Hlavolam ${i + 1} z 2</p><h2>${q.h}</h2>${pair(q)}${k ? `<p class="hint">${k > 1 ? `Začína sa na ${w[0].toUpperCase()}. ` : ''}${q.hint}</p>` : ''}${FORM}<div class="row"><span class="lf" role="img" aria-label="Zostáva pokusov: ${3 - k}">${[0, 1, 2].map(j => `<i class="${j < 3 - k ? '' : 'no'}"></i>`).join('')}</span><button class="t" id="give">Neviem</button></div>`;
  const done = v => { y.r.push(v); y.t = []; draft = ''; shownPic = true; save(); render(true); if (v) win(); };
  const inp = wireForm('Čo ich spája', v => {
    const t = norm(v); if (!t) return; draft = '';
    if (q.x.map(norm).some(s => has(t, s) || near(t, s))) { SFX[3](); burst(600, 300); say(pick(L.yes), 'joy'); return done(3 - k); }
    y.t.push(v); SFX[0](); buzz([60, 40, 60]); say(k < 2 ? pick(L.miss) : pick(L.give), k < 2 ? 'oh' : 'calm'); if (k >= 2) return done(0); save(); render(true);
  });
  sure($('give'), () => { say(pick(L.give), 'calm'); done(0); });
  if (!touch) inp.focus({preventScroll: true});
}
function closePic() { mapOff(); pv = false; shownPic = false; draft = ''; if (rolled && !late()) return roll(); render(true); }
// ---------- výzvy ----------
// Výsledok dňa sa zmestí do krátkeho kódu, takže súťažiť sa dá aj bez servera. Kód neprezrádza odpovede.
// Porovnávajú sa svetlá, lebo body závisia od obtiažnosti. S.duel[deň] = [{k: meno, lv, l: svetlá, s: body, b: bleskovka, p: obrázky}].
let dv = null; // {v: 'board' | 'code' | 'nick', n: deň}
const b64 = {
  to: u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  from: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
};
const sum = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) % 1296; return x.toString(36).padStart(2, '0'); };
const cleanNick = s => String(s).replace(/[\u0000-\u001f<>|]/g, '').trim().slice(0, 14);
const mine = (k = n) => { const z = S.days[k]; return {k: S.nick || 'Ty', me: true, lv: z.lv || 2, l: DAYS[(k - 1) % DAYS.length].map((_, i) => { const r = z.r[i] || {g: []}, b = best(r); return r.ch && b === 3 ? Math.max(1, 4 - r.g.length) : b; }).join(''), b: z.x?.done ? z.x.ok : -1, p: z.y?.r.length === 2 ? z.y.r.reduce((a, b) => a + b, 0) : -1}; };
function encode() { const m = mine(), had = S.pid, t = [n, m.lv, m.l, total(), m.b, m.p, S.nick || '', S.pid ||= b64.to(crypto.getRandomValues(new Uint8Array(3)))].join('|'), c = b64.to(new TextEncoder().encode(t)); if (!had) save(); return 'P1' + sum(c) + c; }
function decode(text) {
  try {
    const m = /P1([0-9a-z]{2})([\w-]{12,120})/.exec(text); if (!m || sum(m[2]) !== m[1]) return null;
    const a = new TextDecoder().decode(b64.from(m[2])).split('|'), [d, lv, , s, b, p] = a.map(Number), q = {k: cleanNick(a[6]) || 'Niekto', lv, l: a[2], s, b, p, ...(/^[\w-]{4}$/.test(a[7]) && {id: a[7]})};
    return Number.isInteger(d) && d > 0 && LV[lv] && /^[0-3]{5}$/.test(q.l) && s >= 0 && s < 100 && b >= -1 && b <= XN && p >= -1 && p <= 6 ? {n: d, q} : null;
  } catch { return null; }
}
const rivals = (k = n) => (S.duel || {})[k] || [];
const lit = q => [...q.l].reduce((a, c) => a + +c, 0);
const EMO = {globe: '🌍', ward: '👵', radio: '📱', skel: '🩺', pc: '💻', chest: '🔎', trap: '🇬🇧', bag: '🎒'};
function challenge() {
  const st = n === today() ? streak() : 0;
  send(`${S.nick ? S.nick + ' ťa vyzýva na povalu' : 'Výzva na povalu'}, deň ${n}\n${byPlace().map(i => EMO[DAYS[dx][i].o] + ['⚫', '🟠', '🟡', '💡'][mine().l[i]]).join(' ')}\n${lit(mine())} z 15 svetiel${st > 1 ? `, séria ${st}` : ''}. Päť vecí denne: staré slová, angličtina, slang aj svet.\n${LIVE ? `${location.origin}/#v=${encode()}` : `Dohraj deň a v Nastaveniach, Záloha a kódy, Vložiť kód vlož túto správu: ${encode()}`}`);
}
function accept(text) { // vráti správu pre hráča
  const m = decode(text); if (!m) return null;
  if (m.n > today()) return 'Táto povala sa ešte neotvorila.';
  const L = ((S.duel ||= {})[m.n] ||= []), i = L.findIndex(q => q.id && m.q.id ? q.id === m.q.id : q.k === m.q.k && q.l === m.q.l);
  if (m.q.id ? m.q.id === S.pid : S.nick && m.q.k === S.nick && S.days[m.n]?.fin && mine(m.n).l === m.q.l) return 'To je tvoja vlastná výzva. Pošli ju ďalej!';
  i < 0 ? L.push(m.q) : L[i] = m.q; if (L.length > 9) L.shift();
  for (const k of Object.keys(S.duel)) if (+k < today() - 14) delete S.duel[k];
  save(); return m;
}
function duelTile() {
  const r = trial() ? [] : rivals();
  if (!r.length) { // výzva zo staršieho dňa sa nestratí, kým si hráč porovnanie nepozrie
    const k = n === today() && Object.keys(S.duel || {}).map(Number).filter(k => k < n && k > n - 8 && rivals(k).length && !S.seen?.['du' + k]).sort((a, b) => b - a)[0];
    return k ? `<button id="duo" data-k="${k}" class="sto due"><span><b>Výzva z ${dateOf(k)}</b><small>${rivals(k).map(q => esc(q.k)).slice(0, 3).join(', ')}: ${dayDone(k) ? 'pozri porovnanie' : 'dohraj a porovnaj sa'}</small></span><i aria-hidden="true">›</i></button>` : '';
  }
  const top = Math.max(...r.map(lit)), me = lit(mine()), names = r.map(q => esc(q.k)).slice(0, 3).join(', ');
  return `<button id="duo" class="sto due"><span><b>${me > top ? 'Svietiš najviac!' : me === top ? 'Remíza na čele!' : 'Niekto svieti viac'}</b><small>Porovnanie: ${names}${r.length > 3 ? ' a ďalší' : ''}</small></span><i aria-hidden="true">›</i></button>`;
}
function openDuel(v, k = n, only) { dv = {v, n: k, only}; // only = len zmena prezývky
  sel = null; draft = ''; SFX.open(); if (v === 'code') say('Prišla ti výzva? Ukáž!', 'joy'); else if (v === 'nick') say('A kto ich vlastne vyzýva?', 'hmm'); else judgeDuel(k); render(true); $('panel').scrollTop = 0; }
function judgeDuel(k) { if (!dayDone(k)) return; const r = rivals(k), me = lit(mine(k)), top = [...r].sort((a, b) => lit(b) - lit(a))[0]; if (top) say(me > lit(top) ? 'Najviac svietiš ty! To je moja krv.' : me === lit(top) ? 'Remíza! Každý dostane koláč.' : `Dnes najviac svieti ${top.k}. Zajtra je nový deň!`, me >= lit(top) ? 'joy' : 'calm'); }
function closeDuel() { if (dv?.v === 'izba') iz?.hide(); EG = null; hush(); if (dv?.up) { const k = dv.up; awake(false); return openPage(k, true); } dv = null; awake(false); if (rolled && !late()) return roll(); $('bub').classList.add('quiet'); render(true); }
function duel() {
  const m = $('main'), v = dv.v;
  if (v === 'tr') return train();
  if (v === 'sits') return sits();
  if (PAGES[v]) return PAGES[v]();
  if (v === 'eg') return egDraw();
  if (v === 'fam') return family();
  if (v === 'liga') return liga();
  if (v === 'par') return party();
  if (v === 'izba') return izbaDraw();
  if (v === 'make') return makeRid();
  if (v === 'rid') return playRid();
  if (v === 'nick') {
    m.innerHTML = `<p class="tag">${dv.only ? 'Prezývka' : 'Výzva'}</p><h2>Akú prezývku uvidia ostatní?</h2><form id="nf"><input id="nick" maxlength="14" autocomplete="off" aria-label="Prezývka" placeholder="Prezývka"></form><button id="gotit" class="wide">Poslať výzvu</button><p id="cp" role="status"></p>${dv.only ? '' : `<p class="how sm">Uvidia ${LIVE ? 'odkaz' : 'kód'} a tvoje svetlá, nie odpovede.</p>`}`;
    $('nick').value = S.nick || '';
    const can = allDone() && !dv.only, ok = e => { e?.preventDefault(); const was = S.nick; S.nick = cleanNick($('nick').value); save(); if (fam.on && S.fam && S.nick && S.nick !== was) famApi('famRename', famKey(), S.nick).then(() => famLoad(), e => { S.nick = was; save(); say(famMsg(e), 'hmm'); }); dv = null; render(); if (can) { say('Nech ukážu, čo vedia!', 'joy'); challenge(); } };
    if (!can) $('gotit').textContent = 'Uložiť';
    $('nf').onsubmit = ok; $('gotit').onclick = ok; if (!touch) $('nick').focus(); return;
  }
  if (v === 'code') {
    m.innerHTML = `<p class="tag">Výzva alebo záloha</p><h2>Vlož správu s kódom</h2><form id="nf"><input id="nick" autocomplete="off" aria-label="Kód" placeholder="Celá správa alebo kód"></form><button id="gotit" class="wide">Otvoriť</button><p id="cp" role="status"></p>`;
    const go = async e => { e?.preventDefault(); let t = $('nick').value; if (!t.trim()) try { t = await navigator.clipboard.readText(); $('nick').value = t.slice(0, 200000); } catch {} openCode(t); };
    $('nf').onsubmit = go; $('gotit').onclick = go; if (!touch) $('nick').focus(); return;
  }
  const k = dv.n, D = DAYS[(k - 1) % DAYS.length], done = dayDone(k); if (done && k < today()) (S.seen ||= {})['du' + k] = 1; const rows = [...(done ? [mine(k)] : []), ...rivals(k)].sort((a, b) => lit(b) - lit(a));
  const cell = l => `<i class="lb l${l}" aria-label="${l} z 3"></i>`;
  m.innerHTML = `<p class="tag">Výzva, deň ${k}</p><h2>${done ? 'Kto svieti najviac' : 'Najprv dohraj povalu'}</h2>${done ? `<div class="duel" role="table"><div class="dr hd2"><span></span>${D.map(p => `<svg viewBox="${CROP[p.o]}" role="img" aria-label="${HOW[p.o].s}">${PLAIN(p.o)}</svg>`).join('')}<b></b></div>${rows.map(q => `<div class="dr ${q.me ? 'me' : ''}"><span>${esc(q.k)}<small>${LV[q.lv].n}</small></span>${[...q.l].map(cell).join('')}<b>${lit(q)}</b></div>`).join('')}</div>${rows.some(q => q.b >= 0 || q.p >= 0) ? `<p class="how sm">${rows.filter(q => q.b >= 0 || q.p >= 0).map(q => `<b>${esc(q.k)}:</b> ${[q.b >= 0 ? `bleskovka ${q.b}` : '', q.p >= 0 ? `${{pic: 'obrázky', odd: 'nepatrí', ord: 'zoradenie', rar: 'vzácna odpoveď', tip: 'tipni číslo', map: 'mapa'}[kind(k)]} ${q.p}` : ''].filter(Boolean).join(', ')}`).join('<br>')}</p>` : ''}` : `<p class="how">Čaká: ${rivals(k).map(q => esc(q.k)).join(', ')}. Porovnanie uvidíš po dohraní.</p>`}<button id="gotit" class="wide">${done ? 'Hotovo' : 'Hrať'}</button>`;
  $('gotit').onclick = () => done || k === n ? closeDuel() : go(k);
}
async function openCode(t) {
  const how = await restore(t, true); if (how && dv?.zal !== t) { dv && (dv.zal = t); if ($('cp')) $('cp').textContent = `Je to záloha, ${how}. Pridám ju k tvojmu postupu?`; $('gotit').textContent = 'Pridať zálohu'; return; }
  const back = how && await restore(t); if (back) { dv = null; menu(false); go(today(), false); return say(back, 'joy'); }
  const rq = rOpen(t); if (rq) return openRid(rq);
  const m = accept(t); if (!m) { if ($('cp')) $('cp').textContent = 'Tento kód nesedí. Skopíruj celú správu.'; return; }
  if (typeof m === 'string') { if ($('cp')) $('cp').textContent = m; else say(m, 'hmm'); return; }
  openDuel('board', m.n); if (!dayDone(m.n)) say(`Vyzýva ťa ${m.q.k}!`, 'joy');
}
// Odkaz s výzvou: #v=kód. Z adresy sa hneď odstráni.
function fromLink() { const t = location.hash, zi = /^#i=([A-Za-z2-9]{5})$/.exec(t); if (zi) { try { history.replaceState(null, '', location.pathname + location.search); } catch {} return void openIzba(zi[1].toUpperCase()); } if (/^#20\d\d$/.test(t) && (eve() || newy())) { try { history.replaceState(null, '', location.pathname + location.search); } catch {} return nyShow(); } if (t === '#impostor' || t === '#opis') { try { history.replaceState(null, '', location.pathname + location.search); } catch {} return openParty(t === '#opis' ? 'op' : 'im'); } if (/^#h=P3/.test(t)) { const q = rOpen(t); try { history.replaceState(null, '', location.pathname + location.search); } catch {} return q ? openRid(q) : say('Tento odkaz je neúplný. Skopíruj ho celý.', 'hmm'); } const r = /^#r=([A-Za-z2-9]{10})$/.exec(t); if (!r && !/^#v=P1/.test(t)) return; try { history.replaceState(null, '', location.pathname + location.search); } catch {} if (r) return !LIVE ? 0 : S.fam?.c !== r[1].toUpperCase() ? openFam(r[1].toUpperCase()) : openFam(); if (S.intro === false || S.intro === undefined) { const m = accept(t); if (m && m.q) say(`Vyzýva ťa ${m.q.k}! Ukáž, čo vieš.`, 'joy'); return; } openCode(t); }
on('hashchange', () => fromLink());
// ---------- rodina online ----------
// Beží len vo verzii na webe s databázou Convex, cez lib/liga.ts. Netreba účet, stačí prezývka a kód. S.fam = {c: kód rodiny, id, t: tajný kľúč}.
const fam = {on: false, b: null, busy: false, wait: 0}; // wait = po chybe sa skúša znova až o chvíľu
const famKey = (F = S.fam) => ({code: F.c, id: F.id, token: F.t});
const famApi = async (f, ...a) => (await ligaApi())[f](...a);
const famMsg = e => e.status ? e.message : 'Nie je spojenie. Skús to o chvíľu.';
// Dohrané dni, ktoré rodina ešte nemá: dnešok aj včerajšok. S.fam.s[deň] = naposledy odoslaný výsledok.
function famDue() {
  const t = today(), F = S.fam; if (!F) return [];
  return [t - 1, t].filter(k => S.days[k]?.fin).map(k => { const m = mine(k), body = {n: k, l: m.l, lv: m.lv, b: m.b, p: m.p}; return {k, body, key: Object.values(body).join('|')}; }).filter(q => F.s?.[q.k] !== q.key);
}
async function famLoad() { // pošle, čo treba, a načíta tabuľku
  const F = S.fam; if (!fam.on || !F || fam.busy) return; fam.busy = true;
  const old = JSON.stringify([fam.b, fam.err]), same = () => S.fam?.t === F.t; let b = null;
  try {
    for (const q of famDue()) {
      await famApi('famSave', famKey(F), q.body);
      if (same()) { S.fam.s = {...Object.fromEntries(Object.entries(S.fam.s || {}).filter(([k]) => +k >= q.k - 1)), [q.k]: q.key}; save(); }
    }
    b = await famApi('famBoard', famKey(F)); if (same()) { fam.b = b; fam.err = ''; fam.wait = 0; }
  } catch (e) { if (same()) { fam.err = famMsg(e); fam.wait = Date.now() + 45e3; if (e.code === 'gone') { delete S.fam; fam.b = null; save(); } } }
  fam.busy = false;
  const show = () => { if (dv?.v === 'fam' || $('fam') && !dv) render(); };
  if (old !== JSON.stringify([fam.b, fam.err])) document.querySelector('.fl.go') ? setTimeout(show, 1700) : show(); // svetlá dňa sa nechajú dosvietiť
}
on('online', () => { fam.wait = 0; famLoad(); });
function famInit() { fam.on = !!LIGA; if (!fam.on) return; if (document.body.dataset.m === 'end') render(); famLoad(); }
function famTile() {
  if (!fam.on || trial() || n !== today()) return '';
  if (S.fam && !fam.busy && Date.now() >= fam.wait && (!fam.b || famDue().length)) setTimeout(famLoad, 0);
  const b = fam.b, k = b ? b.members.filter(m => m.played).length : 0;
  return `<button id="fam" class="sto due"><span><b>${S.fam ? 'Vaša povala' : 'Vaša partia'}</b><small>${!S.fam ? 'Spolu s rodinou či kamarátmi' : b ? `Dnes svieti ${k} ${zo(b.members.length)}${b.spolu > 1 ? `, spolu už ${b.spolu} ${b.spolu < 5 ? 'dni' : 'dní'}` : ''}` : fam.err || 'Načítavam'}</small></span><i aria-hidden="true">›</i></button>`;
}
function openFam(join) { dv = {up: upOf(), v: 'fam', tab: 'day', join}; sel = null; sv = null; draft = ''; SFX.open(); say(S.fam && !join ? 'Pozrime, kto dnes svieti.' : join ? 'Volajú ťa k sebe! Ako ťa majú volať?' : 'Všetci na jednej povale? To chcem vidieť!', 'joy'); render(true); $('panel').scrollTop = 0; if (S.fam) famLoad(); }
function family() {
  const m = $('main'), join = dv.join;
  if (!S.fam || join && join !== S.fam.c) {
    m.innerHTML = `<p class="tag">Rodina alebo partia</p><h2>${join ? 'Pridaj sa k nim' : 'Vaša spoločná povala'}</h2>${join ? '' : '<p class="how">Uvidíte, kto dnes svieti, a spolu si udržíte sériu.</p>'}${join && S.fam ? '<p class="how sm">Zo svojej terajšej partie tým odídeš.</p>' : ''}<form id="nf"><input id="nick" maxlength="14" autocomplete="off" aria-label="Prezývka" placeholder="Prezývka, nie celé meno"></form><button id="gotit" class="wide">${join ? 'Pridať sa' : 'Založiť'}</button><p id="cp" role="status"></p><p class="how sm">Tvoju prezývku a svetlá uvidia len oni. Odísť sa dá kedykoľvek a údaje sa zmažú.</p>`;
    $('nick').value = S.nick || '';
    const ok = async e => {
      e?.preventDefault(); const k = cleanNick($('nick').value); if (!k) { $('cp').textContent = 'Napíš prezývku.'; return; } if ($('gotit').disabled) return; $('gotit').disabled = true;
      try { const old = S.fam, r = await famApi('famJoin', k, join); if (old) famApi('famLeave', famKey(old)).catch(() => {}); S.nick = k; S.fam = {c: r.code, id: r.id, t: r.token}; save(); fam.b = null; fam.wait = 0; if (dv) dv.join = null; SFX[3](); say(join ? 'Vitaj medzi nami!' : 'A teraz ich pozvi!', 'joy'); render(); famLoad(); }
      catch (e) { if ($('cp')) { $('cp').textContent = famMsg(e); $('gotit').disabled = false; } }
    };
    $('nf').onsubmit = ok; $('gotit').onclick = ok; if (!touch) $('nick').focus(); return;
  }
  const b = fam.b, day = dv.tab === 'day', D = DAYS[(today() - 1) % DAYS.length], owner = b?.members.some(q => q.me && q.owner);
  const tot = q => q.rows.reduce((a, r) => a + (r ? lit(r) : 0), 0), out = (q, s) => dv.edit && !q.me ? `<button class="rm" data-rm="${esc(q.id)}" aria-label="Odobrať: ${esc(q.k)}">Odobrať</button>` : s;
  let list = '<p class="how">Načítavam.</p>';
  if (b && day) {
    const now = q => q.rows[q.rows.length - 1], rows = [...b.members].sort((x, y) => (now(y) ? lit(now(y)) : -1) - (now(x) ? lit(now(x)) : -1) || y.played - x.played);
    list = `${b.done ? '' : '<p class="how">Svetlá ostatných uvidíš, keď dnes dohráš.</p>'}<div class="duel"><div class="dr hd2"><span></span>${D.map(p => `<svg viewBox="${CROP[p.o]}" role="img" aria-label="${HOW[p.o].s}">${PLAIN(p.o)}</svg>`).join('')}<b></b></div>${rows.map(q => { const r = now(q); return `<div class="dr ${q.me ? 'me' : ''}"><span>${esc(q.k)}<small>${r ? LV[r.lv].n : ''}</small></span>${out(q, r ? [...r.l].map(l => `<i class="lb l${l}" aria-label="${l} z 3"></i>`).join('') : `<em>${q.played ? 'už svieti' : 'ešte tma'}</em>`)}<b>${r ? lit(r) : ''}</b></div>`; }).join('')}</div>`;
  } else if (b) {
    const rows = [...b.members].sort((x, y) => tot(y) - tot(x)), mon = weekOf(b.today) * 7;
    list = `<div class="duel wkt"><div class="dr"><span></span>${WD.map(w => `<i>${w}</i>`).join('')}<b></b></div>${rows.map(q => `<div class="dr ${q.me ? 'me' : ''}"><span>${esc(q.k)}</span>${out(q, WD.map((_, i) => { const j = b.days.indexOf(mon + i), r = j < 0 ? null : q.rows[j]; return `<i>${r ? lit(r) : j < 0 ? '' : '·'}</i>`; }).join(''))}<b>${tot(q)}</b></div>`).join('')}</div>`;
  }
  m.innerHTML = `<p class="tag">Vaša povala</p><div class="lv tabs"><button data-tab="day" aria-pressed="${day}">Dnes</button><button data-tab="week" aria-pressed="${!day}">Tento týždeň</button></div>${fam.err ? `<p class="hint">${esc(fam.err)}</p>` : ''}${b && b.members.length > 1 ? `<p class="spo">${b.spolu > 1 ? `<b>${b.spolu}</b> ${b.spolu < 5 ? 'dni' : 'dní'} po sebe svietite spolu` : 'Spoločná séria'}<small>${b.spolu > 1 ? 'Stačí, keď denne dohrajú aspoň dvaja.' : 'Rastie každý deň, keď dohrajú aspoň dvaja.'}</small></p>` : ''}${list}${S.days[today()]?.fin ? '<button id="inv" class="wide">Pozvať ďalších</button>' : '<button id="play" class="wide">Hrať</button>'}<p id="cp" role="status"></p><div class="row">${S.days[today()]?.fin ? '' : '<button class="t" id="inv">Pozvať</button>'}${owner && b.members.length > 1 ? `<button class="t" id="edi">${dv.edit ? 'Hotovo' : 'Upraviť'}</button>` : ''}<button class="t" id="lea">Odísť z partie</button></div>`;
  m.querySelectorAll('[data-tab]').forEach(x => x.onclick = () => { dv.tab = x.dataset.tab; render(); });
  if ($('play')) $('play').onclick = () => go(today());
  $('inv').onclick = () => send(`Poď k nám na povalu! Uvidíme, kto dnes svieti najviac:\n${location.origin}/#r=${S.fam.c}`);
  if ($('edi')) $('edi').onclick = () => { dv.edit = !dv.edit; render(); };
  m.querySelectorAll('[data-rm]').forEach(x => sure(x, async () => { try { await famApi('famLeave', famKey(), x.dataset.rm); } catch (e) { fam.err = famMsg(e); } famLoad(); }));
  sure($('lea'), async () => { try { await famApi('famLeave', famKey()); delete S.fam; fam.b = null; save(); closeDuel(); } catch (e) { $('cp').textContent = famMsg(e); } });
}
// ---------- rebríček ----------
// Len vo verzii na webe s databázou. Pozerať sa dá bez účtu, zapísať výsledok len s ním. LIGA stiahne spojenie s databázou až keď ho treba.
const LIGA = process.env.NEXT_PUBLIC_CONVEX_URL ? () => import('@/lib/liga') : null;
const IZBA = process.env.NEXT_PUBLIC_CONVEX_URL ? () => import('./izba.js') : null; // miestnosť pre viac mobilov (game/izba.js), len vo verzii na webe s databázou
const LGK = 'povala-liga'; // {k: prezývka, s: {deň: odoslané body}}, len v tomto prehliadači
const lg = {api: null, on: null, me: null, mail: false, d: {}, err: '', busy: false};
try { lg.on = JSON.parse(localStorage.getItem(LGK)); } catch {}
const LGO = LGK + '-o'; // kto bol prihlásený predtým: jeho odoslané dni sa nezapíšu inému účtu
const ligaKeep = v => { try { if (!v && lg.on) localStorage.setItem(LGO, JSON.stringify(lg.on)); } catch {} lg.on = v; try { v ? localStorage.setItem(LGK, JSON.stringify(v)) : localStorage.removeItem(LGK); } catch {} };
const ligaApi = async () => lg.api ||= await LIGA();
const ligaShow = () => { if (dv?.v === 'liga') { if (!dv.p) render(); } else if ($('lig') && !dv) document.querySelector('.fl.go') ? setTimeout(render, 1700) : render(); };
function ptsOf(k) { const was = n; loadDay(k); const s = total(); loadDay(was); return s; }
const ligaDue = () => trial() || !lg.on || lg.wait > Date.now() ? [] : [today() - 1, today()].filter(k => S.days[k]?.fin && lg.on.s?.[k] === undefined);
async function ligaSend() { // zapíše dohraný dnešok a včerajšok
  if (!LIGA || lg.busy || !ligaDue().length) return; lg.busy = true;
  try {
    const A = await ligaApi();
    for (const k of ligaDue()) {
      const q = mine(k), pts = ptsOf(k), r = await A.save({day: k, pts, lights: q.l, lv: q.lv});
      if (r === 'out') { ligaKeep(null); lg.me = null; break; }
      if (r === 'late' && k === today()) { lg.wait = Date.now() + 6e5; break; } // hodiny telefónu idú popredu, skúsi sa neskôr
      ligaKeep({...lg.on, s: {...Object.fromEntries(Object.entries(lg.on.s || {}).filter(([d]) => +d >= k - 1)), [k]: r === 'ok' ? pts : -1}}); lg.d = {};
    }
  } catch {}
  lg.busy = false;
}
async function ligaLoad(tab = 'day') {
  const t = today(); try { const A = await ligaApi(); await ligaSend(); if (lg.on) { lg.me = await A.me(); if (!lg.me) ligaKeep(null); } lg.d[tab] = {...await A.top(tab, t), t}; lg.err = ''; } catch { lg.err = 'Rebríček sa nepodarilo načítať. Skús to o chvíľu.'; }
  ligaShow();
}
function ligaInit() { if (LIGA && lg.on) ligaLoad(); }
on('online', () => { if (LIGA && lg.on) ligaLoad(); });
function ligaTile() {
  if (!LIGA || trial() || n !== today()) return '';
  if (lg.on && ligaDue().length && !lg.busy) setTimeout(ligaLoad, 0);
  const d = lg.d.day, q = d?.t === today() && d.me;
  return `<button id="lig" class="sto due"><span><b>Rebríček</b><small>${lg.on ? q ? `Dnes ${q.rank}. miesto` : lg.err ? 'Teraz nie je spojenie' : 'Pozri, kto dnes vedie' : 'Porovnaj sa s ostatnými'}</small></span><i aria-hidden="true">›</i></button>`;
}
function openLiga() { dv = {up: upOf(), v: 'liga', tab: 'day', p: ''}; sel = null; sv = null; draft = ''; SFX.open(); say('Kto má dnes najviac bodov?', 'joy'); render(true); $('panel').scrollTop = 0; ligaLoad(); }
const ligaTo = p => { dv.p = p; dv.sent = ''; render(); $('panel').scrollTop = 0; };
const field = (id, label, more) => `<label class="fi">${label}<input id="${id}" ${more}></label>`;
// Formulár: jedno tlačidlo, chyba pod ním. go vráti null pri úspechu alebo hlášku.
function ligaForm(go) {
  const f = $('lf'), b = $('gotit');
  f.onsubmit = async e => {
    e.preventDefault(); if (b.disabled) return; b.disabled = true; $('cp').textContent = 'Moment…'; let r;
    try { r = await go(await ligaApi()); } catch { r = 'Nie je spojenie. Skús to o chvíľu.'; }
    if ($('cp') && r) $('cp').textContent = r; b.disabled = false;
  };
  if (!touch) f.querySelector('input')?.focus();
}
async function ligaIn(k) { let o; try { o = JSON.parse(localStorage.getItem(LGO)); } catch {} ligaKeep({k, s: o && o.k !== k ? {...o.s} : {}}); S.nick ||= k; save(); lg.me = null; lg.d = {}; SFX[3](); say('Vitaj v rebríčku!', 'joy'); dv = {v: 'liga', tab: 'day', p: ''}; render(); await ligaLoad(); return null; }
function liga() {
  const m = $('main'), p = dv.p, head = (t, x = '') => `<p class="tag">Rebríček</p><h2>${t}</h2>${x}`, bk = '<p class="row lgr"><button class="t" id="lbk">Späť na rebríček</button></p>', val = id => $(id).value;
  const NICK = field('lgn', 'Prezývka', 'maxlength="14" autocomplete="username" autocapitalize="off" required'), PW = (l, a) => field('lgp', l, `type="password" autocomplete="${a}" minlength="10" maxlength="100" required`), CODE = field('lgc', 'Kód z e-mailu', 'inputmode="numeric" autocomplete="one-time-code" maxlength="7" required');
  if (p === 'new') {
    m.innerHTML = `${head('Zapíš sa do rebríčka')}<form id="lf">${NICK}${PW('Heslo, aspoň 10 znakov', 'new-password')}<button id="gotit" class="wide">Zapísať sa</button></form><p id="cp" role="status"></p><p class="how sm">Ostatní uvidia prezývku a body, nič viac. Nepíš celé meno. Hrať sa dá aj bez účtu.</p><p class="row lgr"><button class="t" id="lbk">Späť</button><button class="t" id="lto">Už mám účet</button></p>`;
    $('lgn').value = S.nick || ''; $('lto').onclick = () => ligaTo('in');
    ligaForm(async A => { const k = val('lgn').trim(); return await A.signUp(k, val('lgp')) || ligaIn(k); });
  } else if (p === 'in') {
    m.innerHTML = `${head('Prihlás sa')}<form id="lf">${NICK}${PW('Heslo', 'current-password')}<button id="gotit" class="wide">Prihlásiť sa</button></form><p id="cp" role="status"></p><p class="row lgr"><button class="t" id="lbk">Späť</button><button class="t" id="lto">Neviem heslo</button></p>`;
    $('lgn').value = dv.k || ''; $('lto').onclick = () => { dv.k = val('lgn').trim(); ligaTo('lost'); };
    ligaForm(async A => { const k = val('lgn').trim(); return await A.signIn(k, val('lgp')) || ligaIn(k); });
  } else if (p === 'lost') {
    const s = dv.sent;
    m.innerHTML = `${head('Nové heslo')}${lg.mail ? `<form id="lf">${s ? `<p class="how sm">Ak je pri prezývke ${esc(s)} e-mail, prišiel naň kód. Pozri aj spam.</p>${CODE}${PW('Nové heslo, aspoň 10 znakov', 'new-password')}` : NICK}<button id="gotit" class="wide">${s ? 'Nastaviť heslo' : 'Poslať kód'}</button></form><p id="cp" role="status"></p>` : ''}<p class="how sm">${lg.mail ? 'Bez e-mailu pri účte ti heslo zmení len autor hry.' : 'Heslo ti zmení autor hry. Napíš mu svoju prezývku.'}</p>${bk}`;
    if (lg.mail) { if (!s) $('lgn').value = dv.k || ''; ligaForm(async A => { if (s) return await A.reset(s, val('lgc'), val('lgp')) || ligaIn(s); const k = val('lgn').trim(); await A.askCode({kind: 'reset', nick: k}); if (dv?.p === 'lost') { dv.sent = k; render(); } }); }
  } else if (p === 'me') {
    const q = lg.me, s = dv.sent;
    m.innerHTML = `${head(esc(q?.nick || lg.on?.k || ''))}${q?.mail ? q.email ? `<p class="how sm">E-mail na obnovu hesla: ${esc(q.email)} <button class="t" id="lfo">Odobrať</button></p>` : `<form id="lf"><p class="how sm">${s ? `Kód prišiel na ${esc(s)}. Pozri aj spam.` : 'E-mail je dobrovoľný. Použijeme ho, len keď zabudneš heslo.'}</p>${s ? CODE : field('lge', 'E-mail', 'type="email" autocomplete="email" maxlength="254" required')}<button id="gotit" class="wide">${s ? 'Potvrdiť' : 'Poslať kód'}</button></form>` : ''}<p id="cp" role="status"></p><p class="row lgr"><button class="t" id="lou">Odhlásiť sa</button><button class="t" id="lde">Zmazať účet</button></p>${bk}`;
    if ($('lf')) ligaForm(async A => {
      if (s) { if (!await A.confirm(val('lgc'))) return 'Kód nesedí alebo už neplatí.'; lg.me = await A.me(); SFX[3](); ligaTo('me'); $('cp').textContent = 'E-mail je pridaný.'; return; }
      const e = val('lge').trim(), r = await A.askCode({kind: 'add', email: e}); if (r !== 'sent') return {bad: 'Tento e-mail nevyzerá správne.', slow: 'Kódov bolo priveľa. Skús to o hodinu.'}[r] || 'E-mail sa nepodarilo poslať.'; if (dv?.p === 'me') { dv.sent = e; render(); }
    });
    if ($('lfo')) $('lfo').onclick = async () => { try { const A = await ligaApi(); await A.forget(); lg.me = await A.me(); ligaTo('me'); } catch { $('cp').textContent = 'Nie je spojenie. Skús to o chvíľu.'; } };
    const out = f => async () => { try { await (await ligaApi())[f](); } catch { $('cp').textContent = 'Nie je spojenie. Skús to o chvíľu.'; return; } ligaKeep(null); lg.me = null; lg.d = {}; ligaTo(''); ligaLoad(dv.tab); };
    $('lou').onclick = out('signOut'); sure($('lde'), out('leave'));
  } else {
    const d = lg.d[dv.tab], q = d?.me, row = r => `<li class="${r.me ? 'me' : ''}"><b>${r.rank}.</b><span>${esc(r.nick)}</span>${dv.tab === 'day' ? '' : `<small>${r.days} ${r.days === 1 ? 'deň' : r.days < 5 ? 'dni' : 'dní'}</small>`}<b>${r.pts}</b></li>`;
    m.innerHTML = `<p class="tag">Rebríček</p><div class="lv tabs t3">${[['day', 'Dnes'], ['week', 'Týždeň'], ['all', 'Celkovo']].map(([k, t]) => `<button data-tab="${k}" aria-pressed="${dv.tab === k}">${t}</button>`).join('')}</div>${lg.err ? `<p class="hint">${lg.err}</p>` : ''}${!d ? lg.err ? '' : '<p class="how">Načítavam.</p>' : d.rows.length ? `<ol class="lgt">${d.rows.map(row).join('')}${q && !d.rows.some(r => r.me) ? `<li class="gap" aria-hidden="true">···</li>${row({...q, rank: d.far ? '1000+' : q.rank})}` : ''}</ol>` : '<p class="how">Zatiaľ tu nikto nie je. Môžeš byť na čele.</p>'}${lg.on ? q || S.days[today()]?.fin ? '' : '<p class="how sm">Tvoje body pribudnú, keď dnes dohráš.</p>' : '<button id="lnw" class="wide">Zapísať sa do rebríčka</button>'}${S.days[today()]?.fin ? '' : `<button id="play" class="wide ${lg.on ? '' : 'alt'}">Hrať</button>`}<p class="row lgr">${lg.on ? `<button class="t" id="lme">${lg.me?.mail && !lg.me.email ? 'Účet a e-mail na obnovu hesla' : 'Môj účet'}</button>` : '<button class="t" id="lto">Už mám účet</button>'}</p>`;
    m.querySelectorAll('[data-tab]').forEach(x => x.onclick = () => { dv.tab = x.dataset.tab; render(); ligaLoad(dv.tab); });
    if ($('play')) $('play').onclick = () => go(today());
    if ($('lnw')) $('lnw').onclick = () => ligaTo('new');
    if ($('lto')) $('lto').onclick = async () => { ligaTo('in'); try { lg.mail = await (await ligaApi()).mail(); } catch {} };
    if ($('lme')) $('lme').onclick = () => ligaTo('me');
  }
  if ($('lbk')) $('lbk').onclick = () => { ligaTo(''); ligaLoad(dv.tab); };
}
// ---------- babka si pamätá ----------
// Každé stretnuté slovo je kartička. Vracia sa po čoraz dlhšom čase, chyba ju pošle späť na zajtra.
// S.rep[id] = [krabička, deň návratu]. Druhy id: 12-3-e slovo po anglicky, 12-3-a význam, s-rest-2 veta zo situácie, o-5 staré slovo, w-3-a a w-3-e novinka zo sveta, v-butter slovíčko z rýchlych hier.
const GAP = [1, 3, 7, 16, 35, 90], REPID = /^(\d{1,4}-[0-4]-[ae]|s-[a-z]{2,12}-\d{1,2}|o-\d{1,3}|v-[a-z_]{2,24}|w-\d{1,3}-[ae])$/;
const OLDW = PARTY.stare.w.split(';').map(s => s.split('|'));
// Nesprávne možnosti k starému slovu sú z rovnakej skupiny a neznamenajú skoro to isté.
const OLDG = ['hokerlík kredenc šparhelt almara kanape šifonér kasňa', 'ridikül cvikre štrimfle lajblík krpce fertucha šlajer kapsa', 'lavór putňa petrolejka mažiar vahan krhla firhang plajbás bicigeľ hombálka špajza', 'furman drotár handrár mangeľ fajka gramofón kolovrat'].map(s => new Set(s.split(' ')));
const NEARO = [['kasňa', 'almara', 'šifonér', 'kredenc'], ['ridikül', 'kapsa']];
const enOf = p => p.ask ? p.ask[1] : p.e;
const putRep = (id, b) => { (S.rep ||= {})[id] = [b, today() + (GAP[b] || 0)]; };
function cardOf(id) {
  const [a, b, c] = id.split('-');
  if (a === 's') { const s = SITS.find(q => q.id === b), l = s?.l[c]; return l ? {id, t: 's', s, l} : null; }
  if (a === 'o') return OLDW[b] ? {id, t: 'o', w: OLDW[b]} : null;
  if (a === 'v') return EWID[id] ? {id, t: 'v', v: EWID[id]} : null;
  if (a === 'w') return NEWS[b] ? {id, t: 'w' + c, n: NEWS[b]} : null;
  const k = (a - 1) % DAYS.length, p = DAYS[k][b]; return p ? {id, t: c, p, w: c, k} : null;
}
// Čo je dnes na rade: najprv včerajšie chyby, potom najmenej naučené. Tri miesta v kole majú slová z dennej hry, najprv tie, ktoré hráč nevedel.
const NEWD = 3;
function due() {
  const t = today(), out = [], fr = [], seen = new Set(), push = (id, d, b) => { const c = cardOf(id); if (!c) return; const k = c.p ? c.t + (c.t === 'e' ? enOf(c.p) : c.p.o + c.p.a) : id; if (seen.has(k)) return; seen.add(k); out.push({...c, d, b}); };
  for (const [id, [b, d]] of Object.entries(S.rep || {}).sort((x, y) => x[1][0] - y[1][0] || x[1][1] - y[1][1])) if (b < GAP.length && d <= t) push(id, d, b);
  for (let k = Math.max(1, t - 60); k <= t; k++) DAYS[(k - 1) % DAYS.length].forEach((p, i) => {
    const r = S.days[k]?.r[i]; if (!r?.done) return;
    if (!S.rep?.[`${k}-${i}-e`] && k + (r.en === true && k < t ? 2 : 0) <= t) fr.push([r.en === false ? 0 : r.en ? 2 : 1, k, `${k}-${i}-e`, r.en === true && k < t ? 1 : 0]);
    const know = best(r) === 3 && !r.ch, w = `${k}-${i}-a`; if (!S.rep?.[w] && k + (know ? 3 : 1) <= t) fr.push([know ? 2 : 0, k, w, know ? 1 : 0]);
  });
  const old = out.splice(0); fr.sort((x, y) => x[0] - y[0] || y[1] - x[1]); for (const [, k, id, b] of fr) { if (out.length >= NEWD) break; push(id, k, b); }
  const cut = TRN - out.length; return [...old.slice(0, cut), ...out, ...old.slice(cut)];
}
function repOpts({p, w, k}) {
  const key = `${k + 1}-${p.o}`, C = CHOICE[key];
  if (w === 'e') return C ? C.e : [p.ask ? p.ask[1] : p.e, ...(WRONG_EN[key] || [])];
  if (C) return C.a;
  if (WRONG_SK[key]) return [p.a, ...WRONG_SK[key]];
  const rest = [...new Set(DAYS.flatMap((D, d) => D.filter(q => q.o === p.o && !CHOICE[`${d + 1}-${q.o}`] && q.a !== p.a).map(q => q.a)))];
  return [p.a, ...shuffled(rest, k * 7 + 3).slice(0, 2)].map(t => t.split(', uzn')[0]);
}
// ---------- tréning ----------
// Denná porcia: opakovanie, jedna situácia v angličtine, dve staré slová a novinka zo sveta. Čo hráč nevie, príde na konci ešte raz.
// S.tq = dnešný stav {d: deň, s: situácia, i: riadok, n: dokončené kolá}, S.sit = koľkokrát bola situácia dohraná, S.ow a S.nw = koľko starých slov a noviniek už bolo.
let TR = null;
const TRN = 12;
const tq = () => S.tq?.d === today() ? S.tq : S.tq = {d: today(), n: 0};
const nextSit = () => { const q = tq(), c = s => S.sit?.[s.id] || 0; return SITS.find(s => s.id === q.s) || [...SITS].sort((a, b) => c(a) - c(b))[0]; };
const sitSteps = (s, from = 0) => s.l.map((l, i) => ({t: 'sit', s, l, i, id: `s-${s.id}-${i}`})).slice(from);
function trainSteps() {
  const s = nextSit(), old = [0, 1].map(i => (S.ow || 0) + i).filter(i => OLDW[i]), nw = S.nw || 0;
  return [...due().slice(0, TRN), ...sitSteps(s, tq().s === s.id ? tq().i || 0 : 0), ...old.map(i => ({...cardOf('o-' + i), b: 0, fr: true})), ...(NEWS[nw] ? ['a', 'e'].map(k => ({...cardOf(`w-${nw}-${k}`), b: 0, fr: true})) : [])];
}
const trainMin = n => Math.max(2, Math.round(n * .35));
function trainTile() {
  if (trial()) return ''; const st = trainSteps(), n = tq().n, r = due().length;
  return n ? `<button id="trn" class="soft upn"><span>Ešte jeden tréning<small>${nextSit().n}${r ? `, ${r} na opakovanie` : ''}</small></span><i aria-hidden="true">›</i></button>`
    : `<button id="trn" class="wide trn">Tréning<small>${nextSit().n} po anglicky a opakovanie, asi ${trainMin(st.length)} minút</small></button>`;
}
function openTrain(only, sents) { menu(false); sel = null; sv = null; pv = false; hunt = false; draft = '';
  const q = sents || (only ? sitSteps(only) : trainSteps()); TR = {q, i: 0, a: null, ok: 0, n: 0, miss: [], only, sents: !!sents, len: q.length}; dv = {v: 'tr', up: upOf()}; SFX.open(); say(sents ? 'Poskladaj to, nech to dáva zmysel.' : only ? 'Tak poď, budem ti držať palce.' : 'Trochu si precvičíme hlavu.', 'joy'); render(true); $('panel').scrollTop = 0; }
function openSits() { menu(false); sel = null; sv = null; pv = false; hunt = false; dv = {v: 'sits', up: upOf()}; SFX.open(); say('Kam sa vyberieme?', 'joy'); render(true); $('panel').scrollTop = 0; }
function sits() {
  $('main').innerHTML = `<p class="tag">Situácie po anglicky</p><h2>Čo si chceš vyskúšať?</h2><div class="sits">${SITS.map((s, i) => { const c = S.sit?.[s.id] || 0; return `<button data-s="${i}" class="soft">${s.n}${c ? `<small>✓ ${c > 1 ? c + '-krát' : 'hotovo'}</small>` : ''}</button>`; }).join('')}</div>`;
  $('main').querySelectorAll('[data-s]').forEach(b => b.onclick = () => openTrain(SITS[b.dataset.s]));
}
// ---------- angličtina: rozcestník a rýchle hry ----------
// Slovo, ktoré hráč v hre pokazí, sa pridá do opakovania (S.rep, kľúč v-slovo) a vráti sa v tréningu. S.en[hra] = najlepší výsledok.
const EW = VOCAB.flatMap((t, k) => t.w.map(([e, s]) => ({e, s, k, id: 'v-' + e.replace(/ /g, '_')}))), EWID = Object.fromEntries(EW.map(w => [w.id, w]));
let EG = null, egWas = [];
function enBest(k, v) { const o = (S.en ||= {})[k]; if (o === undefined || (k === 'par' ? v < o : v > o)) { S.en[k] = v; return o !== undefined; } return false; }
const egBest = k => { const v = S.en?.[k]; return v === undefined ? '' : 'Najlepšie ' + {par: `${v} s`, cas: v, zvuk: `${v} z 10`, veta: `${v} zo 6`}[k]; };
const mixed = a => shuffled(a, Math.random() * 1e9 | 0);
const egBad = (w, seed) => shuffled(EW.filter(x => x.k === w.k && x !== w), seed * 7 + w.e.length * 31 + w.e.charCodeAt(0)).slice(0, 2);
// Najprv pokazené slová, ktoré sú dnes na rade, potom náhodné. Nedávno hrané idú na koniec.
function egWords(m) {
  const t = today(), due = mixed(EW.filter(w => { const r = S.rep?.[w.id]; return r && r[0] < GAP.length && r[1] <= t; })).slice(0, m / 3 | 0), rest = mixed(EW.filter(w => !due.includes(w)));
  const q = mixed([...due, ...[...rest.filter(w => !egWas.includes(w)), ...rest.filter(w => egWas.includes(w))].slice(0, m - due.length)]); egWas = [...q, ...egWas].slice(0, 90); return q;
}
function egSaw(w, good) { const o = S.rep?.[w.id]; if (!good) { putRep(w.id, 0); if (!EG.miss.includes(w)) EG.miss.push(w); } else if (o && o[1] <= today() && o[0] < GAP.length) putRep(w.id, o[0] + 1); save(); }
function eng() {
  const r = trial() ? 0 : due().length;
  $('main').innerHTML = `<p class="tag">Angličtina</p><h2>Rýchle hry</h2><div class="eng">${EGAMES.map(([k, n, d]) => `<button data-eg="${k}" class="eg-${k}">${ico(k)}<b>${n}</b><small>${egBest(k) || d}</small></button>`).join('')}</div>${trial() ? '' : rowBtn('ent', 'cinka', 'Denný tréning', tq().n ? 'Dnes hotovo, môžeš aj ďalšie kolo' : r ? `Na opakovanie: ${r}` : 'Situácia, slová a novinka zo sveta')}${rowBtn('ens', 'salka', 'Situácie', 'Reštaurácia, letisko, lekár a ďalšie')}`;
  $('main').querySelectorAll('[data-eg]').forEach(b => b.onclick = () => egOpen(b.dataset.eg)); if ($('ent')) $('ent').onclick = () => openTrain(); $('ens').onclick = () => openSits();
}
function egOpen(g) {
  if (g === 'veta') { // vety zo situácií a príklady k slovám z odohraných dní, skladajú sa ako v tréningu
    const q = mixed(SITS.flatMap(s => s.l.map((l, i) => l.b ? `s-${s.id}-${i}` : '')).filter(Boolean)).slice(0, 6).map(id => ({...cardOf(id), b: 0})); dv = {v: 'eng'}; return openTrain(null, q);
  }
  const q = egWords(g === 'par' ? 15 : g === 'zvuk' ? 10 : 60);
  EG = {g, q, i: 0, ok: 0, miss: [], a: null, e: g === 'cas' ? Date.now() + 60000 : Date.now(), done: false}; dv = {v: 'eg', up: 'eng'}; if (g === 'par') egBoard();
  SFX.open(); $('bub').classList.add('quiet'); render(true); $('panel').scrollTop = 0;
}
const egBoard = () => { const b = EG.q.slice(EG.i, EG.i + 5); Object.assign(EG, {L: mixed(b), R: mixed(b), hit: [], on: null, bad: null}); };
const egLater = (ms, f) => { const me = EG, i = me.i; setTimeout(() => { if (EG === me && me.i === i && !me.done) f(); }, ms); }; // po odchode z hry sa už nič nestane
function egEnd() {
  if (!EG || EG.done) return; EG.done = true; hush();
  const v = EG.g === 'par' ? Math.max(1, Math.round((Date.now() - EG.e) / 1000)) : EG.ok; EG.v = v; EG.best = (v > 0) && enBest(EG.g, v); save();
  SFX[3](); burst(600, 300, 60); say(EG.best ? 'Nový rekord! To je moja krv.' : EG.miss.length ? 'Pekne! Čo ušlo, si ešte zopakujeme.' : 'Bez jedinej chyby! Klobúk dole.', 'joy'); render(true); $('panel').scrollTop = 0;
}
function egDraw() {
  const m = $('main'), g = EG.g, w = EG.q[EG.i], name = EGAMES.find(q => q[0] === g)[1], bar = (i, all) => `<div class="tpb" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${i}"><i style="width:${Math.round(100 * i / all)}%"></i></div>`;
  if (EG.done) {
    const big = g === 'par' ? [EG.v, 'sekúnd', '15 dvojíc'] : g === 'cas' ? [EG.v, EG.v === 1 ? 'slovo' : EG.v > 1 && EG.v < 5 ? 'slová' : 'slov', 'za minútu'] : [EG.v, 'z 10 slov', 'na prvé počutie'];
    m.innerHTML = `<p class="tag">${name}</p><div class="fin"><p class="big">${big[0]}</p><div><h2>${big[1]}</h2><p>${EG.best ? 'Nový rekord!' : egBest(g) || big[2]}</p></div></div><button id="gotit" class="wide">Ešte raz</button><p class="ct"><button class="t" id="agn">Iná hra</button></p>${EG.miss.length ? `<p class="how sm">Toto sa ti vráti v tréningu:</p><ul class="learn egm">${EG.miss.slice(0, 8).map(q => `<li><span><b lang="en">${q.e}</b>${q.s}</span>${talks() ? hear(`data-say="${q.e}"`, q) : ''}</li>`).join('')}</ul>` : ''}`;
    $('gotit').onclick = () => egOpen(g); $('agn').onclick = () => openPage('eng', true); m.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say)); return;
  }
  if (g === 'par') {
    const col = (A, s) => A.map(q => { const k = s + q.id, hit = EG.hit.includes(q); return `<button data-p="${k}" ${s === 'e' ? 'lang="en"' : ''} ${hit ? 'disabled' : ''} aria-pressed="${EG.on === k}" class="${EG.bad?.includes(k) ? 'bad' : ''}">${q[s]}</button>`; }).join('');
    m.innerHTML = `${bar(EG.i + EG.hit.length, 15)}<p class="tag">Spoj slovo s prekladom</p><div class="egp" id="egp"><div>${col(EG.L, 'e')}</div><div>${col(EG.R, 's')}</div></div>`;
    $('egp').onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled || EG.bad) return; const k = b.dataset.p, o = EG.on;
      const redo = () => { render(); if (!touch) document.querySelector(`[data-p="${k}"]:not(:disabled)`)?.focus({preventScroll: true}); };
      if (k[0] === 'e' && o !== k && talks()) speak(EWID[k.slice(1)].e);
      if (!o || o[0] === k[0]) { EG.on = o === k ? null : k; if (k[0] === 's') tone(520, 0, .05, 'triangle'); return redo(); }
      EG.on = null; const a = EWID[k.slice(1)];
      if (o.slice(1) === k.slice(1)) {
        EG.hit.push(a); egSaw(a, !EG.miss.includes(a)); tone(523, 0, .1, 'triangle'); tone(784, .08, .18, 'triangle'); buzz(25);
        if (EG.hit.length === 5) { if (EG.i + 5 >= EG.q.length) return egEnd(); redo(); return egLater(350, () => { EG.i += 5; egBoard(); render(); }); } return redo();
      }
      EG.bad = [o, k]; egSaw(EWID[(o[0] === 'e' ? o : k).slice(1)], false); SFX[0](); buzz([50, 40, 50]); redo(); const B = EG.bad; setTimeout(() => { if (EG?.bad === B) { EG.bad = null; render(); } }, 450);
    }; return;
  }
  const done = EG.a !== null, opts = EG.oi === EG.i ? EG.o : (EG.oi = EG.i, EG.o = mixed([w, ...egBad(w, EG.i)]));
  const list = `<div id="opt">${opts.map(q => `<button data-t="${q.id}" ${done ? 'disabled' : ''} class="${done ? q === w ? 'good' : q.id === EG.a ? 'bad' : '' : ''}">${q.s}</button>`).join('')}</div>`;
  const next = () => { EG.i++; EG.a = null; if (EG.i >= EG.q.length) return egEnd(); render(); };
  if (g === 'cas') m.innerHTML = `${timer(60, 'g')}<p class="tag">Správne ${EG.ok}</p><h2 class="egw" lang="en">${w.e}</h2>${list}`;
  else if (!talks()) { m.innerHTML = '<p class="tag">Počúvaj</p><h2>Zvuk je vypnutý</h2><p class="how">Táto hra je celá o počúvaní.</p><button id="gotit" class="wide">Zapnúť zvuk</button>'; $('gotit').onclick = () => { S.snd = true; save(); render(); }; return; }
  else {
    m.innerHTML = `${bar(EG.i + done, 10)}<p class="tag">Čo si počul?</p><button id="ear" class="egl" aria-label="Vypočuť znova">${ico('zvuk')}</button><p class="egw ct" lang="en">${done ? w.e : '&nbsp;'}</p>${list}${done && EG.a !== w.id ? '<button id="gotit" class="wide">Ďalej</button>' : ''}`;
    $('ear').onclick = () => speak(w.e); if (EG.said !== EG.i) { EG.said = EG.i; speak(w.e); } if ($('gotit')) $('gotit').onclick = next;
  }
  $('opt').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || EG.a !== null) return; const good = b.dataset.t === w.id; EG.a = b.dataset.t; if (good) EG.ok++; egSaw(w, good);
    if (good) { tone(523, 0, .1, 'triangle'); tone(784, .08, .2, 'triangle'); buzz(25); } else { SFX[0](); buzz([50, 40, 50]); } render();
    if (g === 'cas') egLater(good ? 250 : 1100, next); else if (good) egLater(900, next);
  };
  if (!touch) (done ? $('gotit') : $('opt').querySelector('button'))?.focus({preventScroll: true});
}
const plain0 = s => s.replace(/[{}]/g, ''), gapOf = s => esc(s).replace(/\{.*?\}/, '<u class="gap">&nbsp;</u>'), full = s => esc(s).replace(/\{(.*?)\}/, '<mark>$1</mark>');
const ear = (t, k = 'ear') => talks() ? `<button class="hear" data-say="${esc(t)}" id="${k}" aria-label="Vypočuť vetu"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button>` : '';
const chips = s => s.replace(/[.,!?]+(?= |$)/g, '').split(' '), low = w => /^(I|I'm|I'd|I'll|I've|ID|IT|Friday|Monday|March|Slovakia|London|Oxford|Manchester|Novák|English)$/.test(w) ? w : w[0].toLowerCase() + w.slice(1);
const flat = s => { const w = chips(s).map(x => x.toLowerCase()); return w.filter(x => x !== 'please').join(' ') + (w.includes('please') ? '+' : ''); };
// Úloha pre kartičku: druh (vyber, poskladaj, napíš), otázka, správna odpoveď a čo sa ukáže potom.
function quiz(c) {
  const wide = c.t === 'sit' && !(S.sit?.[c.s.id] > 0) && c.l.w;
  if (c.t === 'sit' && wide) return {k: 'pick', o: [c.l.a, ...wide.map(x => x[0])], why: Object.fromEntries(wide), en: c.l.a, sk: c.l.s};
  if (c.t === 'sit' || c.t === 's') { const a = chips(c.l.a), has1 = new Set(a.map(x => x.toLowerCase())), more = [...new Set(c.l.b || c.l.w.flatMap(x => chips(x[0])))].filter(x => !has1.has(x.toLowerCase())).slice(0, 3); return {k: 'tile', o: [...a, ...more].map(low), a: [c.l.a, ...(c.l.alt || [])], en: c.l.a, sk: c.l.s}; }
  if (c.t === 'o') { const G = OLDG.find(g => g.has(c.w[0])), rest = OLDW.filter(w => w !== c.w && (!G || G.has(w[0])) && !NEARO.some(g => g.includes(c.w[0]) && g.includes(w[0]))).map(w => w[2]); return {k: 'pick', tag: 'Slovo starých rodičov', h: c.w[0], q: 'Čo to znamená?', o: [c.w[2], ...shuffled(rest, c.id.slice(2) * 31 + 5).slice(0, 2)], f: `${c.w[0]}: ${c.w[2]}`}; }
  if (c.t === 'v') return {k: c.b > 1 && lvOf(null) > 1 ? 'type' : 'pick', tag: 'Ako sa to povie po anglicky?', o: [c.v.e, ...egBad(c.v, today()).map(w => w.e)], acc: [norm(c.v.e)], en: c.v.e, sk: c.v.s};
  if (c.t === 'wa') return {k: 'pick', tag: `Zo sveta, ${c.n.d.toLowerCase()}`, h: c.n.q, o: c.n.o, f: c.n.f};
  if (c.t === 'we') return gapQuiz(c, c.n.e, c.n.s, /\{(.*?)\}/.exec(c.n.e)[1], c.n.w, []);
  if (c.t === 'e') { const w = enOf(c.p), x = EX[w]; if (x) return gapQuiz(c, x[0], x[1], /\{(.*?)\}/.exec(x[0])[1], repOpts(c).slice(1), list(c.p.ask ? c.p.ask[2] : c.p.en)); return {k: 'pick', h: `Ako sa po anglicky povie „${skOf(c.p)}“?`, o: repOpts(c), f: `${skOf(c.p)} = ${w}`}; }
  const p = c.p; return {k: 'pick', tag: HOW[p.o].t, cl: p.clues?.slice(0, 3), h: p.clues ? 'Aké slovo to je?' : p.q, svg: p.svg, o: repOpts(c), f: p.f};
}
const alike = (x, w) => { if (!/^to /.test(w)) x = x.replace(/^to /, ''); return /^[A-Z][a-z]/.test(w) ? x[0].toUpperCase() + x.slice(1) : x; }; // veľké písmeno ani „to“ neprezradí odpoveď
function gapQuiz(c, e, s, w, bad, more) { return {k: c.b > 1 && lvOf(null) > 1 ? 'type' : 'pick', tag: 'Doplň slovo', gap: e, sk: s, o: [w, ...bad.map(x => alike(x.split(' / ')[0], w))].slice(0, 4), acc: [norm(w), ...more], en: plain0(e)}; }
function train() {
  const m = $('main'), c = TR.q[TR.i]; if (!c) return trainEnd(m);
  const z = TR.z ||= quiz(c), a = TR.a, turn = c.t === 'sit', done = a !== null, seed = today() * 13 + TR.i * 7;
  const bar = `<div class="tpb" role="progressbar" aria-label="Tréning" aria-valuemin="0" aria-valuemax="${TR.q.length}" aria-valuenow="${TR.i}"><i style="width:${Math.round(100 * (TR.i + done) / TR.q.length)}%"></i></div>`;
  let h = '';
  if (turn) {
    const pr = c.i && TR.q[TR.i - 1]?.s === c.s ? c.s.l[c.i - 1] : null;
    h = `<p class="tag">${c.s.n}</p>${pr ? `<p class="say me">${esc(pr.a)}</p>` : ''}<div class="say"><small>${c.s.who}</small><b lang="en">${esc(c.l.o)}</b>${ear(c.l.o)}${TR.tl || done || lvOf(null) === 1 ? `<span>${esc(c.l.os)}</span>` : '<button class="t" id="tl">Preložiť</button>'}</div>`;
  } else h = `<p class="tag">${c.again ? 'Ešte raz' : z.tag || (c.t === 's' ? 'Povedz po anglicky' : 'Opakovanie')}</p>`;
  if (done) {
    h += `<div class="tra ${TR.good ? 'yes' : 'nie'}"><b>${TR.good ? TR.near ? 'Takmer, pozor na pravopis' : 'Správne' : 'Nabudúce to dáš'}</b>${z.en ? `<p lang="en">${z.gap ? full(z.gap) : esc(z.en)} ${ear(z.en, 'ear2')}</p><p>${esc(z.sk)}</p>` : `<p><b>${esc(z.o[0])}</b></p><p>${esc(z.f)}</p>`}${!TR.good && z.why?.[a] ? `<p class="hint"><i lang="en">${esc(a)}</i> ${esc(z.why[a])}</p>` : ''}</div><button id="gotit" class="wide">Ďalej</button>`;
  } else {
    if (z.cl) h += `<ul class="clues">${z.cl.map(x => `<li>${x}</li>`).join('')}</ul>`;
    if (z.gap) h += `<h2 lang="en">${gapOf(z.gap)}</h2><p class="how">${esc(z.sk)}</p>`;
    else if (z.sk) h += `<p class="how pov">${turn ? 'Povedz: ' : ''}<b>${esc(z.sk)}</b></p>`;
    else h += `<h2>${esc(z.h)}</h2>${z.svg ? `<div class="flag">${z.svg}</div>` : ''}${z.q ? `<p class="how">${z.q}</p>` : ''}`;
    if (z.k === 'pick') h += `<div id="opt">${shuffled(z.o, seed).map(x => `<button data-t="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
    else if (z.k === 'type') h += FORM + '<div class="row"><span></span><button class="t" id="give">Neviem</button></div>';
    else { const B = shuffled(z.o.map((w, i) => [w, i]), seed); TR.p ||= []; h += `<div class="ans" id="ans" aria-label="Tvoja veta">${TR.p.map(i => `<button data-i="${i}">${esc(z.o[i])}</button>`).join('')}</div><div class="bank" id="bank">${B.map(([w, i]) => `<button data-i="${i}" ${TR.p.includes(i) ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div><button id="chk" class="wide" ${TR.p.length ? '' : 'disabled'}>Skontrolovať</button><p class="ct"><button class="t" id="give">Neviem</button></p>`; }
  }
  m.innerHTML = bar + h;
  m.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  if ($('tl')) $('tl').onclick = () => { TR.tl = true; render(); };
  if (turn && !done && TR.said !== TR.i) { TR.said = TR.i; if (talks()) speak(c.l.o); }
  if (done) { $('gotit').onclick = () => { TR.i++; TR.a = null; TR.z = null; TR.p = null; TR.tl = false; draft = ''; if (TR.i >= TR.q.length) trainDone(); render(true); $('panel').scrollTop = 0; }; return; }
  const end = (good, x, close) => trainMark(c, z, good, x, close);
  if (z.k === 'pick') $('opt').onclick = e => { const b = e.target.closest('button'); if (b) end(b.dataset.t === z.o[0], b.dataset.t); };
  else if (z.k === 'type') { const inp = wireForm('Slovo po anglicky', v => { const x = norm(v); if (!x) return; const sure = z.acc.some(w => has(x, w)); end(sure || z.acc.some(w => near(x, w)), v, !sure); }); $('give').onclick = () => end(false, ''); if (!touch) inp.focus({preventScroll: true}); }
  else {
    $('bank').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { TR.p.push(+b.dataset.i); tone(520, 0, .05, 'triangle'); render(); } };
    $('ans').onclick = e => { const b = e.target.closest('button'); if (b) { TR.p = TR.p.filter(i => i !== +b.dataset.i); render(); } };
    $('chk').onclick = () => { const x = TR.p.map(i => z.o[i]).join(' '); end(z.a.some(w => flat(w) === flat(x)), x); }; $('give').onclick = () => end(false, '');
  }
}
function trainMark(c, z, good, x, close) {
  TR.a = x; TR.good = good; TR.near = good && close; draft = '';
  if (!c.again) { TR.n++; if (good) TR.ok++; const o = S.rep?.[c.id], b = o ? o[0] : c.b || 0; if (c.t !== 'sit' ? true : !good || o && o[1] <= today()) putRep(c.id, good ? Math.min(GAP.length, b + (close ? 0 : 1)) : 0); /* zo situácie sa opakujú len vety, ktoré hráč pokazil */ if (!good) TR.miss.push(c); }
  if (!good && (c.again || 0) < 2) TR.q.push({...(c.t === 'sit' ? cardOf(c.id) : c), again: (c.again || 0) + 1, b: 0}); // najviac dvakrát, inak by kolo nekončilo
  if (!TR.only && !TR.sents && !c.again) { const q = tq(); if (c.t === 'sit') { q.s = c.s.id; q.i = c.i + 1; } if (c.t === 'o' && c.fr) S.ow = +c.id.slice(2) + 1; if (c.t === 'we' && c.fr) S.nw = +c.id.split('-')[1] + 1; }
  if (c.t === 'sit' && !c.again && c.i === c.s.l.length - 1) { (S.sit ||= {})[c.s.id] = Math.min(99, (S.sit[c.s.id] || 0) + 1); if (!TR.only) { const q = tq(); delete q.s; delete q.i; } }
  SFX[good ? 3 : 0](); buzz(good ? 25 : [50, 40, 50]); say(good ? pick(L.yes) : pick(['Nevadí, ešte sa k tomu vrátime.', 'Chybami sa človek učí.', 'Aj mne to trvalo.']), good ? 'joy' : 'calm');
  save(); render(true); if (z.en && talks()) speak(z.en);
}
function trainDone() { if (TR.sents) enBest('veta', TR.ok); else if (!TR.only) tq().n++; save(); SFX[3](); burst(600, 300, 60); say(TR.miss.length ? 'Pekný výkon! Zvyšok si zopakujeme zajtra.' : 'Bez jedinej chyby! Klobúk dole.', 'joy'); }
const known3 = () => { const v = Object.values(S.rep || {}); return [v.filter(q => q[0] > 2).length, v.length]; };
function trainEnd(m) {
  const [k, all] = known3(), M = TR.miss.map(c => { const z = quiz(c); return z.gap ? [/\{(.*?)\}/.exec(z.gap)[1], z.sk] : z.en ? [z.en, z.sk] : [c.t === 'o' ? c.w[0] : z.h, z.o[0]]; });
  m.innerHTML = `<p class="tag">${TR.sents ? 'Vety hotové' : 'Tréning hotový'}</p><h2>${TR.ok} z ${TR.n} na prvý raz</h2><div class="know"><div><i style="width:${all ? Math.max(3, Math.round(100 * k / all)) : 0}%"></i></div><p>V hlave už máš <b>${k}</b>, učíš sa <b>${all - k}</b>.</p></div>${M.length ? `<p class="how sm">Toto sa ti zajtra vráti:</p><ul class="learn">${M.slice(0, 5).map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul>` : ''}<button id="gotit" class="wide">Hotovo</button><p class="ct"><button class="t" id="agn">${TR.only ? 'Iná situácia' : TR.sents ? 'Ďalšie vety' : 'Ešte jedno kolo'}</button></p>`;
  $('gotit').onclick = () => { TR = null; closeDuel(); }; $('agn').onclick = () => TR.only ? openSits() : TR.sents ? egOpen('veta') : openTrain();
}
// ---------- záloha postupu ----------
// Kód P2 = celý postup. Vloženie nič nezmaže, dni a zbierka sa zlúčia.
const squeeze = async (u, C) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new C('deflate-raw'))).arrayBuffer());
async function backup() { save(); const c = b64.to(await squeeze(new TextEncoder().encode(JSON.stringify(S)), CompressionStream)); return 'P2' + sum(c) + c; }
async function restore(text, look) { // look = len povie, čo v zálohe je
  const m = /P2([0-9a-z]{2})([\w-]{40,})/.exec(text); if (!m || sum(m[2]) !== m[1]) return null;
  let o; try { o = JSON.parse(new TextDecoder().decode(await squeeze(b64.from(m[2]), DecompressionStream))); } catch { return null; }
  if (!ok(o)) return null; o = clean(o);
  if (look) return `dohrané povaly: ${Object.values(o.days).filter(z => z.fin).length}, zbierka: ${o.col.length}`;
  if (!Object.values(S.days).some(z => Object.keys(z.r || {}).length)) for (const [k, d] of [['lv', 2], ['big', undefined], ['tm', undefined], ['kb', undefined], ['snd', true]]) if (o[k] !== undefined && (S[k] === d || S[k] === undefined)) S[k] = o[k]; // nové zariadenie prevezme aj nastavenia
  const size = z => (z.fin ? 100 : 0) + Object.values(z.r || {}).filter(r => r.done || r.g?.length).length;
  for (const [k, z] of Object.entries(o.days)) if (+k > 0 && z && z.r && (!S.days[k] || size(z) > size(S.days[k]))) S.days[k] = z;
  S.col = [...new Set([...S.col, ...o.col])];
  for (const [id, z] of Object.entries(o.st || {})) { const q = (S.st ||= {})[id]; if (!q || z.ok && !q.ok) S.st[id] = z; else q.p = [...new Set([...q.p, ...z.p])]; }
  if (!S.fam && o.fam) S.fam = o.fam;
  S.rep ||= {}; for (const [id, z] of Object.entries(o.rep || {})) if (!S.rep[id] || z[0] > S.rep[id][0]) S.rep[id] = z; for (const k of ['ow', 'nw']) S[k] = Math.max(S[k] || 0, o[k] || 0); S.sit ||= {}; for (const [id, c] of Object.entries(o.sit || {})) S.sit[id] = Math.max(S.sit[id] || 0, c);
  for (const [k, v] of Object.entries(o.en || {})) enBest(k, v); S.seen = {...o.seen, ...S.seen}; S.nick ??= o.nick; S.pid ??= o.pid; loadDay(n); S.intro = true; save();
  return `Postup je späť! Dní na povale: ${Object.values(S.days).filter(z => z.fin).length}.`;
}
// ---------- tajomstvo povaly ----------
// Stopa patrí ku dňu. Získa sa dohraním povaly, vynechaná sa dá dohrať jednou krátkou otázkou.
// S.st[id] = {p: dohrané stopy, ok: vyriešené, out: vylúčené mená}. demo = celá záhada naraz z menu, neukladá sa.
let sv = null, demo = null, trialSt = {}; // sv = {s: záhada, v: obrazovka, k: stopa, q: poradie otázky, bad: chyby}
const stState = s => demo || ((trial() ? trialSt : (S.st ||= {}))[s.id] ||= {p: [], ok: false, out: []});
const dayDone = d => { const z = (trial() && box[d]) || S.days[d]; return !!z && (z.fin || Object.entries(z.r).filter(([i, r]) => fini(r, (d - 1) % DAYS.length, i)).length === 5); };
// Kto príde (alebo sa vráti) uprostred záhady, dostane stopy spred svojej prvej povaly v nej rovno. Vynechané preňho nie sú.
let gifted = ''; // pri prvom otvorení sa začne od prvej stopy
function early(s) {
  if (!s || demo || trial()) return s;
  const first = Math.min(...Object.keys(S.days).map(Number).filter(k => S.days[k].fin && k >= s.from)), st = stState(s);
  if (!st.p.length && !st.ok && first > s.from && first < s.from + s.pieces.length && first <= n) { st.p = s.pieces.map((_, i) => i).filter(i => s.from + i < first); gifted = s.id; save(); }
  return s;
}
const foundIn = s => s.pieces.map((_, i) => i).filter(i => stState(s).p.includes(i) || dayDone(s.from + i));
const storyNow = () => STORIES.find(s => n >= s.from && n < s.from + s.pieces.length) || [...STORIES].reverse().find(s => n >= s.from && !(trial() ? trialSt : S.st || {})[s.id]?.ok);
const WD = ['po', 'ut', 'st', 'št', 'pi', 'so', 'ne'], weekday = d => WD[d % 7]; // deň 1 je utorok
const crossed = (st, k) => (st.x || []).includes(k);
const art = a => `<svg class="art" viewBox="0 0 320 190" aria-hidden="true">${a}</svg>`;
function storyTile(go) {
  const s = early(storyNow()); if (!s) return '';
  const f = foundIn(s).length, l = s.pieces.length, ok = stState(s).ok;
  return `<button id="sto" class="sto">${!ok && foundIn(s).includes(n - s.from) ? `<span class="cl0 ${go ? 'go' : ''}">${art(s.pieces[n - s.from].a)}</span>` : ''}<span><b>Tajomstvo: ${s.t}</b><small>${ok ? 'Vyriešené' : f === l ? 'Máš všetky stopy. Rozlúšti ho!' : `Stopa ${f} ${zo(l)}`}</small></span><i aria-hidden="true">${ok ? '✓' : '›'}</i></button>`;
}
function openStory(s = storyNow()) {
  if (!s) return;
  const f = foundIn(s); sel = null; draft = ''; sv = {s, v: stState(s).ok ? 'end' : 'board', k: f.includes(0) && gifted !== s.id ? f[f.length - 1] : 0, q: 0, bad: 0}; // bez prvej stopy by ďalšie nedávali zmysel
  SFX.open(); say(stState(s).ok ? s.end.b : gifted === s.id ? 'Skoršie stopy som ti odložila. Pozri si ich postupne.' : f.length && !f.includes(0) ? 'Najprv nájdime, čo ti ušlo.' : f.length ? L.box[n % L.box.length] : 'Dohraj povalu a niečo ti ukážem.', 'calm'); gifted = ''; render(true);
}
function closeStory() { sv = null; demo = null; draft = ''; if (rolled && !late()) return roll(); if (!twisting()) $('bub').classList.add('quiet'); render(true); }
function story() {
  const m = $('main'), {s, v, k} = sv, st = stState(s), f = foundIn(s), all = f.length === s.pieces.length, go = o => { Object.assign(sv, o); draft = ''; render(true); $('panel').scrollTop = 0; };
  if (v === 'end') {
    m.innerHTML = `<p class="tag">Záhada vyriešená</p><h2>${s.end.h}</h2><div class="old">${art(s.end.a)}</div><p class="how">${s.end.s}</p><button id="gotit" class="wide">Hotovo</button><p class="ct"><button id="no" class="t">Pozrieť stopy</button></p>`;
    $('gotit').onclick = closeStory; $('no').onclick = () => go({v: 'board'}); return;
  }
  if (v === 'miss') { // dohranie vynechanej stopy
    const q = blitzQ(sv.q % XN, s.from + k);
    m.innerHTML = `<p class="tag">Odpovedz a stopa je tvoja</p><p class="how">${q.k}</p><h2>${q.q}</h2>${FORM}<div class="row"><button class="t" id="no">Späť</button><button class="t" id="give">Iná otázka</button></div>`;
    const inp = wireForm('Tvoja odpoveď', x => { const t = norm(x); if (!t) return; draft = '';
      if (hitQ(q, t)) { const more = s.pieces.findIndex((_, i) => i !== k && !f.includes(i) && s.from + i < n); st.p.push(k); if (more >= 0) st.p.push(more); SFX.gem(); say(more < 0 ? 'Tu je! Bola pod kobercom.' : 'Pod kobercom boli hneď dve!', 'joy'); save(); return go({v: 'board'}); }
      SFX[0](); buzz([50, 40, 50]); say('Vedľa, skús znova.', 'oh'); render(true); });
    $('give').onclick = () => go({q: sv.q + 1}); $('no').onclick = () => go({v: 'board', k: f[0] ?? 0}); if (!touch) inp.focus({preventScroll: true}); return;
  }
  if (v === 'who') {
    m.innerHTML = `<p class="tag">${s.t}</p><h2>${s.who.q}</h2><div class="men">${s.who.o.map(o => `<button data-k="${o.k}" class="${crossed(st, o.k) ? 'x' : ''}" ${st.out.includes(o.k) ? 'disabled' : ''}><svg viewBox="-40 -120 80 122" aria-hidden="true">${MEN[o.k]}</svg>${o.n}</button>`).join('')}</div><p class="ct"><button id="no" class="t">Pozrieť stopy</button></p>`;
    m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const o = s.who.o.find(o => o.k === b.dataset.k);
      if (o.ok) { SFX[2](); const sharp = !st.out.length && (st.x || []).length === s.who.o.length - 1 && !crossed(st, o.k); say((s.who.yes || 'Dedko?! No to som si mohla myslieť!') + (sharp ? ' Zápisník ako od detektíva!' : ''), 'joy'); return go({v: 'word', bad: 0}); }
      st.out.push(o.k); SFX[0](); buzz([60, 40, 60]); say(o.no, 'hmm'); save(); render(true); });
    $('no').onclick = () => go({v: 'board'}); return;
  }
  if (v === 'word') {
    m.innerHTML = `<h2>${s.word.q}</h2>${sv.bad ? `<p class="hint">${s.word.h[Math.min(sv.bad, s.word.h.length) - 1]}</p>` : ''}${FORM}<div class="row"><button class="t" id="no">Pozrieť stopy</button>${sv.bad > 1 ? '<button class="t" id="give">Neviem</button>' : ''}</div>`;
    if ($('give')) $('give').onclick = () => { st.ok = true; SFX.gem(); say(`${s.word.a}! ${s.end.b}`, 'calm'); save(); go({v: 'end'}); };
    const inp = wireForm(s.word.ph, x => { const t = norm(x); if (!t) return; draft = '';
      if (list(s.word.x).some(w => has(t, w) || near(t, w))) { st.ok = true; SFX[3](); buzz([30, 50, 30, 50, 80]); burst(600, 300, 70); say(s.end.b, 'joy'); save(); return go({v: 'end'}); }
      SFX[0](); buzz([60, 40, 60]); say(pick(L.miss), 'oh'); go({bad: sv.bad + 1}); });
    $('no').onclick = () => go({v: 'board'}); if (!touch) inp.focus({preventScroll: true}); return;
  }
  const oldS = !demo && [...STORIES].reverse().find(o => o.from < s.from && !stState(o).ok && !S.st?.[o.id]?.ok && foundIn(o).length); // rozohratá záhada nezmizne
  const p = s.pieces[k], have = f.includes(k), miss = s.pieces.findIndex((_, i) => !f.includes(i) && s.from + i < n);
  const thumbs = s.pieces.map((q, i) => { const h = f.includes(i), past = s.from + i < n; return `<button data-i="${i}" class="${i === k ? 'cur' : ''} ${h ? '' : 'q'}" aria-label="${h ? q.n : past ? 'Dohrať vynechanú stopu' : 'Stopa čaká'}" ${h || past ? '' : 'disabled'}>${h ? art(q.a) : past ? '+' : weekday(s.from + i)}</button>`; }).join('');
  // Zápisník: hráč si škrtá možnosti, ktoré podľa stôp nesedia. Hra neprezradí, či škrtá dobre, ukáže sa to až pri lúštení.
  const notes = !st.ok && have && f.length > 1 ? `<div class="sus"><p>${s.who.q} <span>Škrtni, čo nesedí.</span></p><div>${s.who.o.map(o => `<button data-x="${o.k}" aria-pressed="${crossed(st, o.k)}" aria-label="Škrtnúť: ${o.n}"><svg viewBox="-40 -120 80 122" aria-hidden="true">${MEN[o.k]}</svg><i>${o.n}</i></button>`).join('')}</div></div>` : '';
  m.innerHTML = `<p class="tag">Tajomstvo povaly</p><h2>${s.t}</h2>${have ? `${art(p.a)}<p class="how"><b>${p.n}.</b> ${p.s}</p>` : `<p class="how">${miss < 0 ? 'Prvú stopu dostaneš, keď dnes dohráš povalu.' : 'Vynechané stopy získaš krátkou otázkou.'}</p>`}<div class="thumbs" style="--k:${s.pieces.length}">${thumbs}</div>${notes}
   ${st.ok ? '<button id="gotit" class="wide">Ako to dopadlo</button>' : all ? '<button id="gotit" class="wide">Rozlúštiť</button>' : miss >= 0 ? '<button id="gotit" class="wide">Dohrať vynechanú stopu</button>' : have ? `<p class="next">${!f.includes(n - s.from) ? 'Dnešnú stopu dostaneš, keď dohráš povalu.' : s.from + s.pieces.length - 1 === n + 1 ? 'Zajtra príde posledná stopa a rozlúštenie.' : 'Ďalšia stopa čaká zajtra.'}</p>` : ''}${oldS ? `<p class="also">Staršia záhada: <button id="olds" class="t">${oldS.t}</button></p>` : ''}`;
  m.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const x = b.dataset.x, on = !crossed(st, x); st.x = (st.x || []).filter(k => k !== x); if (on) st.x.push(x); tone(on ? 220 : 330, 0, .08, 'triangle'); b.setAttribute('aria-pressed', on); save(); });
  if (oldS) $('olds').onclick = () => openStory(oldS);
  m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; tone(300, 0, .1, 'triangle'); go(f.includes(i) ? {k: i} : {v: 'miss', k: i, q: 0}); });
  if ($('gotit')) $('gotit').onclick = () => st.ok ? go({v: 'end'}) : all ? go({v: 'who'}) : go({v: 'miss', k: miss, q: 0});
}
// ---------- vlastná hádanka pre kamaráta ----------
// Slovo a najviac tri stopy sa zmestia do odkazu #h=kód, nič sa nikam neukladá. Text z odkazu je cudzí, vždy ide cez esc.
const RT = 5; // pokusov
const mineR = {w: '', c: ['', '', '']};
const rCut = (s, k) => String(s ?? '').replace(/[\u0000-\u001f|\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/ +/g, ' ').trim().slice(0, k);
function rPack() { const c = b64.to(new TextEncoder().encode([mineR.w, S.nick || '', ...mineR.c.filter(Boolean)].join('|'))); return 'P3' + sum(c) + c; }
function rOpen(text) {
  const m = /P3([0-9a-z]{2})([\w-]{6,900})/.exec(text); if (!m || sum(m[2]) !== m[1]) return null;
  try { const [w, k, ...c] = new TextDecoder().decode(b64.from(m[2])).split('|'), q = {w: rCut(w, 30), k: cleanNick(k || ''), c: c.map(s => rCut(s, 80)).filter(Boolean).slice(0, 3)}; return norm(q.w) && q.c.length ? q : null; } catch { return null; }
}
function openMake() { menu(false); dv = {up: upOf(), v: 'make'}; sel = null; sv = null; pv = false; hunt = false; draft = ''; SFX.open(); say('Vymysli niečo, čo len tak neuhádnu!', 'joy'); render(true); $('panel').scrollTop = 0; }
function openRid(q) { dv = {v: 'rid', q, t: [], end: null}; sel = null; sv = null; pv = false; draft = ''; SFX.open(); say(q.k ? `Pozri, hádanka od: ${q.k}.` : 'Niekto ti poslal hádanku!', 'joy'); render(true); $('panel').scrollTop = 0; }
function makeRid() {
  const m = $('main');
  m.innerHTML = `<p class="tag">Pošli ju odkazom</p><h2>Vlastná hádanka</h2><form id="nf" class="mkr"><label>Tajné slovo<input id="rw" maxlength="30" autocomplete="off" placeholder="napríklad bryndza"></label><label>Prvá stopa<input id="r0" maxlength="80" autocomplete="off" placeholder="Bez nej by neboli halušky"></label><label>Ďalšie stopy, ak chceš<input id="r1" maxlength="80" autocomplete="off" aria-label="Druhá stopa" placeholder="Ukáže sa po prvej chybe"></label><input id="r2" maxlength="80" autocomplete="off" aria-label="Tretia stopa" placeholder="Ukáže sa po druhej chybe"></form><button id="gotit" class="wide">Poslať hádanku</button><p id="cp" role="status"></p>`;
  $('rw').value = mineR.w; mineR.c.forEach((v, i) => $('r' + i).value = v);
  const keep = () => { mineR.w = rCut($('rw').value, 30); mineR.c = [0, 1, 2].map(i => rCut($('r' + i).value, 80)); };
  m.querySelectorAll('input').forEach(e => e.oninput = keep);
  const ok = e => {
    e?.preventDefault(); keep(); const w = norm(mineR.w), cs = mineR.c.filter(Boolean), no = t => { $('cp').textContent = t; SFX[0](); };
    if (!w) return no('Napíš tajné slovo.'); if (!cs.length) return no('Pridaj aspoň jednu stopu.'); if (cs.some(c => has(norm(c), w))) return no('Tajné slovo je v stope, to by uhádol každý.');
    send(`${S.nick ? S.nick + ' ti posiela hádanku' : 'Mám pre teba hádanku'}: ${cs[0]}\n${LIVE ? `${location.origin}/#h=${rPack()}` : `V Povale otvor Nastavenia, Záloha a kódy, Vložiť kód a vlož túto správu: ${rPack()}`}`);
  };
  $('nf').onsubmit = ok; $('gotit').onclick = ok; if (!touch) $('rw').focus();
}
function playRid() {
  const m = $('main'), {q, t, end} = dv, k = t.length, w = norm(q.w), head = `<p class="tag">${q.k ? `Hádanka od: ${esc(q.k)}` : 'Hádanka pre teba'}</p>`;
  if (end !== null) {
    m.innerHTML = `${head}<div class="res ${end ? 'win' : ''}"><h2>${esc(q.w)}</h2></div><p class="how">${end ? `Uhádnuté na ${k + 1}. pokus.` : 'Tentoraz to nevyšlo.'}</p><button id="gotit" class="wide">Vymyslieť hádanku</button><div class="tiles" style="margin-top:10px"><button id="rsh" class="soft full">Poslať, ako to dopadlo</button></div><p class="ct"><button id="no" class="t">${allDone() ? 'Hotovo' : 'Zahrať si dnešnú povalu'}</button></p><p id="cp" role="status"></p>`;
    $('gotit').onclick = openMake; $('rsh').onclick = () => send(end ? `Tvoju hádanku na Povale mám na ${k + 1}. pokus! ${'⚫'.repeat(k)}💡` : `Tvoja hádanka na Povale ma dostala. ${'⚫'.repeat(RT)}`); $('no').onclick = closeDuel; return;
  }
  const n1 = q.w.trim().split(/\s+/).length, tip = k > 2 ? `Začína sa na ${q.w[0].toUpperCase()} a má ${n1 > 1 ? n1 + (n1 < 5 ? ' slová' : ' slov') : [...q.w].length + ([...q.w].length < 5 ? ' písmená' : ' písmen')}.` : '';
  m.innerHTML = `${head}${tip ? `<p class="hint">${tip}</p>` : ''}<ul class="clues">${q.c.slice(0, k + 1).map(c => `<li>${esc(c)}</li>`).join('')}</ul>${FORM}<div class="row"><span class="lf" role="img" aria-label="Zostáva pokusov: ${RT - k}">${Array.from({length: RT}, (_, j) => `<i class="${j < RT - k ? '' : 'no'}"></i>`).join('')}</span><button class="t" id="give">Neviem</button></div>${k ? `<ul class="tries">${[...t].reverse().map(v => `<li class="v0">${esc(v)}</li>`).join('')}</ul>` : ''}`;
  const fin = v => { dv.end = v; draft = ''; if (v) { SFX[3](); burst(600, 300, 60); say(pick(L.yes), 'joy'); } else { SFX[0](); say(pick(L.give), 'calm'); } render(true); };
  const inp = wireForm('Tvoja odpoveď', x => { const a = norm(x); if (!a) return; draft = ''; if (has(a, w) || near(a, w)) return fin(true); if (t.some(v => norm(v) === a)) { say('To už tu bolo.', 'hmm'); return render(true); } t.push(x.trim()); if (t.length >= RT) return fin(false); SFX[0](); buzz([60, 40, 60]); say(q.c[k + 1] ? 'Vedľa. Tu máš ďalšiu stopu.' : pick(L.miss), 'oh'); render(true); });
  sure($('give'), () => fin(false)); if (!touch) inp.focus({preventScroll: true});
}
// ---------- Impostor: hra pre partiu na jednom telefóne ----------
// Všetci vidia rovnaké slovo, impostor nie. Mená, témy a body sú len v tomto prehliadači, s denným výsledkom nesúvisia.
const PAK = 'povala-partia', par = {names: ['', '', '', ''], on: Object.keys(PARTY), hint: true, two: false, used: [], pts: {}, p: 'set', r: null, g: 'im', md: 'op', o: null};
try { const o = JSON.parse(localStorage.getItem(PAK)); if (o) { const N = arr(o.names).slice(0, 10).map(cleanNick), T = arr(o.on).filter(k => PARTY[k]); if (N.length > 2) par.names = N; if (T.length) par.on = T; par.hint = o.hint !== false; par.two = !!o.two; par.used = arr(o.used).map(String).slice(-400); if (o.g === 'op') par.g = 'op'; if (['uk', 'st'].includes(o.md)) par.md = o.md; } } catch {}
const parSave = () => { try { localStorage.setItem(PAK, JSON.stringify({names: par.names, on: par.on, hint: par.hint, two: par.two, used: par.used, g: par.g, md: par.md})); } catch {} };
const pName = i => par.names[i] || `Hráč ${i + 1}`;
const dice = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
// Každý na svojom mobile: miestnosť s kódom, odkazom a QR. Po znovunačítaní stránky sa hráč vráti tam, kde bol.
let iz = null;
const spolu = () => { try { const o = JSON.parse(localStorage.getItem('povala-izba')); if (/^[A-Z2-9]{5}$/.test(o.code) && Date.now() - o.at < 432e5) return `Späť do miestnosti ${o.code}`; } catch {} return 'Hrať spolu'; };
async function openIzba(join) {
  if (!IZBA) return; menu(false); dv = {up: upOf(), v: 'izba', join}; sel = null; sv = null; pv = false; hunt = false; draft = ''; SFX.open(); say(join ? 'Volajú ťa k sebe! Ako ťa majú volať?' : 'Všetci na jednej povale? To chcem vidieť!', 'joy'); render(true); $('panel').scrollTop = 0;
  try {
    iz ||= (await IZBA()).izba({$, esc, say, SFX, tone, buzz, burst, send, sure, touch, cleanNick, render, close: closeDuel, here: () => !stopped && dv?.v === 'izba', joined: () => { if (dv) dv.join = null; }, nick: k => { if (k && k !== S.nick) { S.nick ||= k; save(); } return S.nick; }});
  } catch { if (dv?.v === 'izba') $('main').innerHTML = '<p class="tag">Miestnosť</p><h2>Nie je spojenie</h2><p class="how">Skús to o chvíľu znova.</p>'; return; }
  if (dv?.v === 'izba') { iz.open(); render(true); }
}
function izbaDraw() { awake(true); if (iz) return iz.draw(dv.join); $('main').innerHTML = '<p class="tag">Miestnosť</p><h2>Otváram dvere</h2>'; }
function openParty(g) { if (g === 'im' || g === 'op') { par.g = g; if (par.p[0] === 'o' !== (g === 'op')) par.p = 'set'; } if (par.p === 'oplay') par.p = 'oready'; menu(false); dv = {up: upOf(), v: 'par'}; sel = null; sv = null; pv = false; hunt = false; draft = ''; SFX.open(); say('Partia na povale? To mám rada!', 'joy'); render(true); $('panel').scrollTop = 0; }
function deal() {
  let pool = par.on.flatMap(k => PARTY[k].w.split(';').map(s => [k, ...s.split('|')])), fr = pool.filter(q => !par.used.includes(q[1])); if (!fr.length) { par.used = []; fr = pool; }
  const [k, w, hint, mean] = fr[dice(fr.length)], N = par.names.length, imps = [dice(N)]; if (par.two && N > 5) { let j; do j = dice(N); while (j === imps[0]); imps.push(j); }
  par.used.push(w); par.r = {k, w, hint, mean, imps, i: 0, up: false, first: dice(N)}; par.p = 'deal'; parSave();
}
let wl = null; // počas hry pre partiu displej nezhasne
const awake = on => { if (!on) { wl?.release?.().catch(() => {}); wl = null; } else if ((!wl || wl.released) && !document.hidden) navigator.wakeLock?.request('screen').then(x => dv?.v === 'par' || dv?.v === 'izba' ? wl = x : x.release()).catch(() => {}); };
function party() { awake(true); if (eve()) setTimeout(tick);
  const m = $('main'), r = par.r, N = par.names.length, go = p => { par.p = p; render(true); $('panel').scrollTop = 0; };
  const op = par.g === 'op'; if (op && par.o && par.p[0] === 'o') return opis(m, go);
  const tabs = `<p class="tag">${eve() ? 'Do polnoci <b id="cd"></b>' : 'Stačí jeden telefón'}</p>${IZBA ? `<button id="izt0" class="sto due"><span><b>${spolu() === 'Hrať spolu' ? 'Každý na svojom mobile' : spolu()}</b><small>Kvíz, Impostor aj Opíš to! cez kód</small></span><i aria-hidden="true">›</i></button>` : ''}<div class="two gms" role="group" aria-label="Hra">${[['im', 'Impostor'], ['op', 'Opíš to!']].map(([k, v]) => `<button data-g="${k}" aria-pressed="${par.g === k}">${v}</button>`).join('')}</div>`;
  const T = Object.keys(PARTY).length, topics = `<details class="tps" ${par.tp ? 'open' : ''}><summary>Témy: ${par.on.length === T ? 'všetky' : `${par.on.length} z ${T}`}</summary><div class="chs" role="group" aria-label="Témy">${Object.entries(PARTY).map(([k, q]) => `<button data-t="${k}" aria-pressed="${par.on.includes(k)}">${q.n}</button>`).join('')}</div></details>`;
  const wire = (keep, re) => {
    if ($('izt0')) $('izt0').onclick = () => { keep(); openIzba(); };
    m.querySelector('.tps').ontoggle = e => par.tp = e.target.open;
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { keep(); par.g = b.dataset.g; par.p = 'set'; parSave(); render(); m.querySelector('[data-g][aria-pressed=true]').focus({preventScroll: true}); });
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t, on = par.on.includes(k); if (on && par.on.length === 1) return say('Aspoň jednu tému nechaj.', 'hmm'); par.on = on ? par.on.filter(x => x !== k) : [...par.on, k]; re(); });
  };
  if (op) {
    m.innerHTML = `${tabs}<p class="how sm">Rozdeľte sa na dva tímy. Jeden hráč opisuje slová, jeho tím háda. Za minútu čo najviac!</p>
     <div class="chs" role="group" aria-label="Spôsob">${[['op', 'Opisovať'], ['uk', 'Ukazovať'], ['st', 'Striedať']].map(([k, v]) => `<button data-m="${k}" aria-pressed="${par.md === k}">${v}</button>`).join('')}</div>${topics}<button id="gotit" class="wide">Hrať</button>`;
    const re = () => { parSave(); const y = $('panel').scrollTop; render(); $('panel').scrollTop = y; }; wire(() => {}, re);
    m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { par.md = b.dataset.m; re(); });
    $('gotit').onclick = () => { opNew(); parSave(); SFX.open(); say('Mačky proti myšiam, to bude mela!', 'joy'); go('oready'); }; return;
  }
  if (par.p === 'set' || !r) {
    m.innerHTML = `${tabs}<p class="how sm">Pre 3 až 10 ľudí. Každý uvidí rovnaké tajné slovo, len impostor nie. Dokola poviete po jednom slove a potom hádate, kto to bol.</p>
     <div class="pls">${par.names.map((v, i) => `<input data-i="${i}" maxlength="14" autocomplete="off" aria-label="Meno, hráč ${i + 1}" placeholder="Hráč ${i + 1}" value="${esc(v)}">`).join('')}</div>
     <div class="row pnr"><button class="t" id="pm" ${N < 4 ? 'disabled' : ''}>Ubrať hráča</button><button class="t" id="pp" ${N > 9 ? 'disabled' : ''}>Pridať hráča</button></div>
     ${topics}
     <div class="chs"><button id="ph" aria-pressed="${par.hint}">Impostor dostane nápovedu</button>${N > 5 ? `<button id="p2" aria-pressed="${par.two}">Dvaja impostori</button>` : ''}</div><button id="gotit" class="wide">Rozdať slová</button>`;
    const keep = () => { m.querySelectorAll('[data-i]').forEach(e => par.names[+e.dataset.i] = cleanNick(e.value)); parSave(); }, re = () => { keep(); const y = $('panel').scrollTop; render(); $('panel').scrollTop = y; };
    m.querySelectorAll('[data-i]').forEach(e => e.onchange = keep);
    $('pp').onclick = () => { keep(); par.names.push(''); re(); }; $('pm').onclick = () => { keep(); par.names.pop(); if (par.names.length < 6) par.two = false; parSave(); render(); };
    wire(keep, re); $('ph').onclick = () => { par.hint = !par.hint; re(); }; if ($('p2')) $('p2').onclick = () => { par.two = !par.two; re(); };
    $('gotit').onclick = () => { keep(); par.pts = {}; deal(); SFX.open(); say('Pozeraj len na svoje slovo!', 'hmm'); go('deal'); }; return;
  }
  if (par.p === 'deal') {
    const im = r.imps.includes(r.i), last = r.i === N - 1;
    m.innerHTML = `<p class="tag">${r.back ? 'Ešte raz' : `${r.i + 1} z ${N}`}</p>` + (!r.up ? `<h2>Telefón má ${esc(pName(r.i))}</h2><p class="how">Ostatní sa nepozerajú.</p><button id="gotit" class="wide">Ukázať moje slovo</button>`
      : `<div class="sec ${im ? 'im' : ''}">${im ? `<b>Ty si impostor</b><span>${par.hint ? `Nápoveda: ${r.hint}` : 'Slovo nevieš. Tvár sa, že áno.'}</span>` : `<small>Tajné slovo</small><b>${r.w}</b>${r.mean ? `<span>${r.mean}</span>` : ''}`}</div><button id="gotit" class="wide">${last || r.back ? 'Skryť' : 'Skryť a podať ďalej'}</button>`);
    $('gotit').onclick = () => { if (!r.up) { r.up = true; tone(440, 0, .12, 'triangle'); buzz(15); return render(true); } r.up = false; if (r.back || last) { r.back = false; r.i = N - 1; say(`Začína ${pName(r.first)}.`, 'joy'); return go('talk'); } r.i++; render(true); }; return;
  }
  if (par.p === 'talk') {
    m.innerHTML = `<p class="tag">${PARTY[r.k].n}</p><h2>Začína ${esc(pName(r.first))}</h2><ol class="how pst"><li>Dokola povedzte po jednom slove, ktoré s tajným súvisí. Nie príliš jasne!</li><li>Dajte si dve kolá.</li><li>Na tri naraz ukážte na podozrivého.</li></ol><button id="gotit" class="wide">Ukázali sme</button><p class="ct"><button class="t" id="pag">Zabudnuté slovo</button></p>`;
    $('gotit').onclick = () => go('vote'); $('pag').onclick = () => go('who'); return;
  }
  const score = k => { r.win = k ? 'im' : 'all'; par.names.forEach((_, i) => { const im = r.imps.includes(i); par.pts[i] = (par.pts[i] || 0) + (k ? im ? k : 0 : im ? 0 : 1); }); };
  if (par.p === 'vote' || par.p === 'who') {
    const v = par.p === 'vote';
    m.innerHTML = `<h2>${v ? 'Na koho ukázalo najviac ľudí?' : 'Kto chce vidieť slovo znova?'}</h2><div class="pls">${par.names.map((_, i) => `<button data-i="${i}">${esc(pName(i))}</button>`).join('')}</div><p class="ct">${v ? '<button class="t" id="pno">Nezhodli sme sa</button> ' : ''}<button class="t" id="pbk">Späť</button></p>`;
    const end = i => { r.hit = r.imps.includes(i); r.out = i; buzz(r.hit ? [30, 50, 80] : [60, 40, 60]); SFX[r.hit ? 3 : 0](); if (r.hit) { say('Mám ťa!', 'joy'); return go('last'); } score(3); say('Impostor vás dobehol!', 'oh'); go('res'); };
    m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (v) return end(i); r.i = i; r.back = true; r.up = false; go('deal'); });
    if ($('pno')) $('pno').onclick = () => end(-1); $('pbk').onclick = () => go('talk'); return;
  }
  if (par.p === 'last') {
    m.innerHTML = `<p class="tag">Odhalený impostor</p><h2>${esc(pName(r.out))}, máš poslednú šancu</h2><p class="how">Povedz nahlas, aké bolo tajné slovo.</p>${r.up ? `<div class="sec"><small>Tajné slovo</small><b>${r.w}</b>${r.mean ? `<span>${r.mean}</span>` : ''}</div><div class="two"><button id="ya">Uhádnuté</button><button id="no">Vedľa</button></div>` : '<button id="gotit" class="wide">Ukázať slovo</button>'}`;
    if (!r.up) $('gotit').onclick = () => { r.up = true; render(true); };
    else { $('ya').onclick = () => { score(2); SFX[2](); say('Prefíkaná líška!', 'oh'); go('res'); }; $('no').onclick = () => { score(0); SFX[3](); burst(600, 300, 60); say('Partia vyhrala!', 'joy'); go('res'); }; } return;
  }
  const im = r.imps.map(i => esc(pName(i))).join(' a ');
  m.innerHTML = `<p class="tag">${r.win === 'all' ? 'Vyhrala partia' : 'Vyhral impostor'}</p><h2>${r.imps.length > 1 ? 'Impostori' : 'Impostor'}: ${im}</h2><p class="how">Tajné slovo: <b>${r.w}</b>${r.mean ? `, ${r.mean}` : ''}</p><ul class="pts">${par.names.map((_, i) => [pName(i), par.pts[i] || 0]).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><span>${esc(k)}</span><b>${v}</b></li>`).join('')}</ul><button id="gotit" class="wide">Ďalšie kolo</button><p class="ct"><button class="t" id="pch">Zmeniť hráčov</button> <button class="t" id="pen">Koniec</button></p>`;
  $('gotit').onclick = () => { deal(); SFX.open(); say('Pozeraj len na svoje slovo!', 'hmm'); go('deal'); }; $('pch').onclick = () => { par.r = null; go('set'); }; $('pen').onclick = () => { par.r = null; par.p = 'set'; closeDuel(); };
}
// ---------- Opíš to!: dva tímy, čo najviac slov, kým beží čas ----------
const OPT = ['Mačky', 'Myši'], OPR = 3, OPM = {op: ['Opisuj', 'Hovor čokoľvek, len nie to slovo ani jeho časť.', 60], uk: ['Ukazuj', 'Bez slov a bez zvukov. Len rukami a nohami.', 120]};
const opMode = () => OPM[par.md === 'st' ? (par.o.turn >> 1) % 2 ? 'uk' : 'op' : par.md];
let opT = 0;
function opNew() { par.o = {turn: 0, pts: [0, 0], list: []}; }
function opWord() {
  const o = par.o, pool = opMode() === OPM.uk ? UKAZ.map(w => [w]) : par.on.flatMap(k => PARTY[k].w.split(';').map(s => s.split('|'))); let fr = pool.filter(q => !par.used.includes(q[0]));
  if (!fr.length) { par.used = []; fr = pool.filter(q => !o.list.some(l => l.w === q[0])); if (!fr.length) fr = pool; }
  const q = fr[dice(fr.length)]; par.used.push(q[0]); o.cur = {w: q[0], mean: q[2], ok: false};
}
const opLeft = () => Math.max(0, Math.ceil((par.o.end - Date.now()) / 1000));
function opTick() {
  clearTimeout(opT); if (dv?.v !== 'par' || par.p !== 'oplay') return; const s = opLeft(), e = $('opt');
  if (e && e.textContent !== `${s}`) { e.textContent = s; e.classList.toggle('hot', s <= 10); if (s && s <= 5) tone(660, 0, .08, 'triangle'); }
  if (!s) { par.o.list.push(par.o.cur); par.p = 'osum'; parSave(); SFX[0](); buzz([200, 80, 200]); say('Čas! Kto má bod navyše?', 'oh'); render(true); $('panel').scrollTop = 0; return; }
  opT = setTimeout(opTick, 200);
}
function opis(m, go) {
  const o = par.o, t = o.turn % 2, md = opMode();
  if (par.p === 'oready') {
    m.innerHTML = `<p class="tag">Kolo ${(o.turn >> 1) + 1} z ${OPR}</p><h2>Hrajú ${OPT[t]}</h2><p class="how"><b>${md[0]}.</b> ${md[1]}</p>${o.turn ? opPts() : ''}<p class="how sm">Telefón si vezme ten, kto bude ${md === OPM.uk ? 'ukazovať' : 'opisovať'}. Ostatní z tímu hádajú.</p><button id="gotit" class="wide">Štart, ${md[2] === 60 ? '60 sekúnd' : '2 minúty'}</button>`;
    $('gotit').onclick = () => { o.list = []; opWord(); o.end = Date.now() + md[2] * 1000; SFX.open(); say(`${OPT[t]}, do toho!`, 'joy'); go('oplay'); opTick(); }; return;
  }
  if (par.p === 'oplay') {
    m.innerHTML = `<p class="tag opl"><span>${md[0]}</span><b id="opt" role="timer">${opLeft()}</b><span>${o.list.filter(l => l.ok).length} b</span></p><div class="sec"><b>${o.cur.w}</b>${o.cur.mean ? `<span>${o.cur.mean}</span>` : ''}</div><div class="two opb"><button id="no" class="soft">Preskočiť</button><button id="ya">Uhádnuté</button></div>`;
    const nx = ok => { if (!opLeft()) return opTick(); o.cur.ok = ok; o.list.push(o.cur); tone(ok ? 880 : 300, 0, .1, 'triangle'); buzz(ok ? 20 : 10); opWord(); render(true); };
    $('ya').onclick = () => nx(true); $('no').onclick = () => nx(false); opTick(); return;
  }
  if (par.p === 'osum') {
    const c = o.list.filter(l => l.ok).length;
    m.innerHTML = `<p class="tag">${OPT[t]}</p><h2 id="opc">${plural(c)}</h2><p class="how sm">Ťukni na slovo, ak treba bod pridať alebo ubrať.</p><div class="chs opw">${o.list.map((l, i) => `<button data-w="${i}" aria-pressed="${l.ok}">${l.w}</button>`).join('')}</div><button id="gotit" class="wide">${o.turn + 1 < OPR * 2 ? `Ďalej hrajú ${OPT[1 - t]}` : 'Kto vyhral?'}</button>`;
    m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const l = o.list[+b.dataset.w]; l.ok = !l.ok; b.setAttribute('aria-pressed', l.ok); $('opc').textContent = plural(o.list.filter(x => x.ok).length); });
    $('gotit').onclick = () => { o.pts[t] += o.list.filter(l => l.ok).length; o.turn++; if (o.turn < OPR * 2) return go('oready'); SFX[3](); burst(600, 300, 60); say('To bol výkon!', 'joy'); go('oend'); }; return;
  }
  const [a, b] = o.pts;
  m.innerHTML = `<p class="tag">Koniec hry</p><h2>${a === b ? 'Remíza!' : `Vyhrali ${OPT[a > b ? 0 : 1]}!`}</h2>${opPts()}<button id="gotit" class="wide">Odveta</button><p class="ct"><button class="t" id="pch">Zmeniť hru</button> <button class="t" id="pen">Koniec</button></p>`;
  $('gotit').onclick = () => { opNew(); go('oready'); }; $('pch').onclick = () => go('set'); $('pen').onclick = () => { par.p = 'set'; closeDuel(); };
}
const plural = c => `${c} ${c === 1 ? 'bod' : c > 1 && c < 5 ? 'body' : 'bodov'}`;
const opPts = () => `<ul class="pts">${OPT.map((k, i) => `<li><span>${k}</span><b>${par.o.pts[i]}</b></li>`).join('')}</ul>`;
// ---------- výmena dňa ----------
let rolled = false; // o polnoci bola povala rozohratá, nová počká
const late = () => n !== today() && !allDone() && (!rolled || grace()) && Object.values(Z.r).some(r => r.done);
function go(k, hello = true) { twOff = 0; loadDay(k); sel = null; M = null; twDone = null; fin0 = 0; draft = ''; rolled = false; twGo = 0; xv = ''; mapOff(); hunt = pv = shownPic = false; sv = null; dv = null; help = false; demo = null; aim = look(); if (hello) greet(); render(); }
function roll() { go(today(), false); say('Polnoc odbila a na povale sú nové veci!', 'joy'); }
// Polnoc na Silvestra: ohňostroj a prípitok, aj uprostred hry pre partiu.
function newYear() { SFX[3](); buzz([60, 60, 60, 60, 200]); [0, 500, 1000, 1600, 2300, 3000].forEach(w => setTimeout(() => burst(250 + Math.random() * 700, 90 + Math.random() * 220, 40), w)); setTimeout(() => say('Šťastný nový rok! Na zdravie!', 'joy'), 50); }
const eve = () => dateOf(today()) === '31. 12.', newy = () => dateOf(today()) === '1. 1.';
// Odpočet do nového roka: 31. 12. visí čas hore na povale, po ťuknutí sa otvorí veľký. Poslednú minútu sa otvorí aj sám, ak hráč práve nič nerieši.
// Polnoc je slovenská, teda 23:00 svetového času. Počas 1. 1. ostáva oslava.
const nyYear = () => +fmtDay.format(new Date()).slice(0, 4) + (eve() ? 1 : 0), nyLeft = () => eve() ? Math.max(0, Date.UTC(nyYear() - 1, 11, 31, 23) - Date.now()) : 0;
const two2 = v => String(v).padStart(2, '0'), nyHms = ms => { const s = Math.ceil(ms / 1000); return [s / 3600 | 0, (s / 60 | 0) % 60, s % 60]; };
const nyOpen = () => !$('ny').hidden;
let nyF = [], nyLast = '', nyNext = 0, nyAuto = false, nyRaf = 0, nyWl = null, nyMood = '';
function nyChip() {
  const on = eve() || newy(), md = mode(); $('nyc').hidden = !on || !['hub', 'start'].includes(md);
  const s = eve() ? nyHms(nyLeft()).map(two2).join(':') : ''; if (on) $('nyc').innerHTML = eve() ? `<span>Do roku ${nyYear()}</span><b>${s}</b>` : `<span>Šťastný rok</span><b>${nyYear()}</b>`;
  if ($('nyend')) $('nyend').textContent = s || 'Šťastný nový rok!';
  if (eve() && nyLeft() < 60000 && !nyAuto && !nyOpen() && ['hub', 'start', 'end'].includes(md) && $('menu').hidden) { nyAuto = true; nyShow(); }
}
function nyShow() {
  menu(false); $('ny').hidden = false; nyLast = ''; nyF = []; nyNext = 0; if (nyLeft() < 60000) nyAuto = true;
  for (const e of ['stage', 'bar', 'dock', 'panel', 'kb', 'nyc', 'nav']) $(e).inert = true;
  $('nyx').focus({preventScroll: true}); navigator.wakeLock?.request('screen').then(w => nyOpen() ? nyWl = w : w.release()).catch(() => {}); cancelAnimationFrame(nyRaf); nyDraw();
}
function nyHide() { $('ny').hidden = true; cancelAnimationFrame(nyRaf); nyWl?.release?.().catch(() => {}); nyWl = null; for (const e of ['stage', 'bar', 'dock', 'panel', 'kb', 'nyc', 'nav']) $(e).inert = false; }
function nyBoom(x, y, big) { const c = pick(['#ffcf4a', '#ff6b4a', '#6fe0cf', '#f7a1c4', '#a9c7ff', '#fff3d3']), n = big ? 70 : 38, v0 = big ? 5.2 : 3.4; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .1, v = v0 * (.55 + Math.random() * .5); nyF.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, c: i % 5 ? c : '#fff'}); } }
function nyDraw() {
  if (!nyOpen() || !$('ny').isConnected) return; nyRaf = requestAnimationFrame(nyDraw);
  const party0 = !eve(), ms = nyLeft(), [h, m, s] = nyHms(ms), last = !party0 && ms <= 10000, key = party0 ? 'ny' : last ? 'l' + s : `${h}:${m}:${s}`;
  if (key !== nyLast) {
    const first = !nyLast, was = nyLast; nyLast = key; const F = $('nyt'), full = party0 ? 'p' : last ? 'l' : 'c';
    $('ny').dataset.p = full;
    if (first || full !== nyMood) { nyMood = full; $('nybab').innerHTML = babkaSvg(full === 'c' ? 'calm' : full === 'l' ? 'oh' : 'joy'); }
    if (party0) {
      F.innerHTML = `<p>Šťastný nový rok!</p><div class="nyb">${nyYear()}</div><p class="nys">Nech ti to celý rok svieti.</p>`;
      $('nygo').innerHTML = '<button id="nysend" class="wide">Poslať prianie</button><button id="nypl" class="wide alt">Na novú povalu</button>';
      if (was) { SFX[3](); [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .16, .5, 'triangle')); for (let i = 0; i < 4; i++) nyBoom(innerWidth * (.2 + .2 * i), innerHeight * (.15 + .1 * (i % 2)), true); }
    } else if (last) { F.innerHTML = `<p>Rok ${nyYear()} o</p><div class="nyb" role="timer">${s}</div>`; $('nygo').innerHTML = ''; tone(s < 4 ? 880 : 660, 0, .16, 'triangle'); buzz(30); }
    else {
      const L = [[h, 'hod'], [m, 'min'], [s, 'sek']];
      if (first || !F.querySelector('.nyd')) { F.innerHTML = `<p>Do roku ${nyYear()} ostáva</p><div class="nyd" role="timer">${L.map(([v, k]) => `<div><b>${two2(v)}</b><span>${k}</span></div>`).join('')}</div>`; $('nygo').innerHTML = '<button id="nyp" class="wide">Zahrať sa s partiou</button><button id="nysend" class="wide alt">Poslať odpočet kamarátom</button>'; }
      else F.querySelectorAll('.nyd b').forEach((b, i) => { const v = two2(L[i][0]); if (b.textContent !== v) { b.textContent = v; b.classList.remove('fl'); void b.offsetWidth; b.classList.add('fl'); } });
    }
    if ($('nyp')) $('nyp').onclick = () => { nyHide(); openParty(); };
    if ($('nypl')) $('nypl').onclick = () => { nyHide(); if (sel === null && !sv && n !== today() && !Object.values(box).length && !late()) roll(); };
    if ($('nysend')) $('nysend').onclick = () => send((eve() ? `Do roku ${nyYear()} ostáva už len ${h ? h + ' h ' : ''}${m} min! Odpočítavaj so mnou:` : `Šťastný nový rok ${nyYear()}! Nech ti celý rok svieti.`) + (LIVE ? `\n${location.origin}/#${nyYear()}` : ''), 'nycp');
    $('nycp').textContent = '';
  }
  const C = $('nyv'), W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); if (C.width !== W * d || C.height !== H * d) { C.width = W * d; C.height = H * d; }
  const g = C.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { g.globalAlpha = .35 + (calm ? .3 : .35 * Math.sin(Date.now() / 700 + i * 2)); g.fillStyle = '#fff3d3'; g.fillRect((i * 137.5) % W, (i * 71.3) % (H * .75), i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5); }
  if (!calm) {
    if (performance.now() > nyNext) { if (nyNext) nyBoom(W * (.1 + Math.random() * .8), H * (.08 + Math.random() * .4), party0 && Math.random() < .5); nyNext = performance.now() + (party0 ? 350 + Math.random() * 500 : last ? 900 : 2600 + Math.random() * 2500); }
    for (let i = nyF.length; i--;) { const q = nyF[i]; q.x += q.vx; q.y += q.vy; q.vx *= .975; q.vy = q.vy * .975 + .045; q.a -= .012; if (q.a <= 0) { nyF.splice(i, 1); continue; } g.globalAlpha = q.a; g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 2.3, 0, 6.3); g.fill(); }
    if (nyF.length > 900) nyF.splice(0, nyF.length - 900);
  }
  g.globalAlpha = 1;
}
$('nyc').onclick = nyShow; $('nyx').onclick = nyHide; $('ny').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); nyHide(); } };
let shown = today();
function tick() {
  setTimeout(nyChip);
  if ($('cd')) $('cd').textContent = left();
  if (rolled && !grace() && sel === null && !twisting() && twDone === null && !fin0 && !blitzing() && !pv && !sv && !dv) return roll();
  const t = today(); if (t === shown) return;
  const was = shown; shown = t; if (n !== was) return;
  sel === null && !twisting() && twDone === null && !fin0 && !blitzing() && !pv && !sv && !dv && !late() && !allDone() ? roll() : rolled = true;
  if (rolled && sel === null && twDone === null && !fin0 && allDone() && !blitzing() && !pv && !sv && !dv) { say('Odbila polnoc. Keď dočítaš, čaká ťa nová povala.', 'joy'); const o = $('main').querySelector('details')?.open, y = $('panel').scrollTop; render(); if (o) { $('main').querySelector('details').open = true; $('panel').scrollTop = y; } }
  if (rolled && late() && sel === null && !sv && !dv) say('Odbila polnoc. Dohraj, nová povala počká.', 'hmm');
  if (dateOf(t) === '1. 1.') newYear();
}
function sync() { if (!document.hidden && dv?.v === 'fam') famLoad(); let s, raw; try { raw = localStorage.getItem(KEY); s = JSON.parse(raw); } catch {} if (raw === kept || !ok(s) || JSON.stringify(s) === JSON.stringify(S)) return; kept = raw; S = clean(s); loadDay(n); delete $('main').dataset.k; render(); }
on('storage', e => { if (e.key === KEY) sync(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }, {signal: ctl.signal});
const clockId = setInterval(tick, 1000); document.addEventListener('visibilitychange', tick, {signal: ctl.signal});
let from = null;
function menu(o) {
  const M = $('menu'), was = !M.hidden; M.hidden = !o;
  for (const e of ['stage', 'bar', 'dock', 'panel', 'kb', 'nav']) $(e).inert = !!o;
  if (!o) { if (was && from?.isConnected) from.focus({preventScroll: true}); return; }
  deepen(); if (!was) { from = document.activeElement; $('mx').focus({preventScroll: true}); }
  $('mcp').textContent = ''; $('nck').textContent = S.nick || 'Pridať'; $('nck').disabled = $('cod').disabled = busy();
  const lock = Z.lv !== null && DAYS[dx].every((_, i) => begun(i));
  $('mlv').innerHTML = lock ? `<p>${lvl(null).n}. Zmeniť sa dá zajtra.</p>` : levels(lvOf(null)) + (Z.lv === null ? '' : '<p class="lvs">Zmena platí od ďalšej veci.</p>'); if (!lock) wireLevels($('mlv'), () => { render(); menu(true); $('mlv').querySelector('[aria-pressed=true]')?.focus({preventScroll: true}); });
  $('snd').textContent = S.snd ? 'Zapnutý' : 'Vypnutý'; $('snd').setAttribute('aria-pressed', S.snd); $('prev').disabled = n === 1;
  $('tms').textContent = S.tm === false ? 'Vypnutá' : 'Zapnutá';
  $('tst').hidden = LIVE && !/skuska/.test(location.search);
  $('big').textContent = S.big ? 'Väčšie' : 'Bežné';
  $('kbl').hidden = !touch; $('kbs').textContent = own() ? 'V hre' : 'V telefóne';
  M.querySelectorAll('.line').forEach(l => { const b = l.querySelector('button'); b.setAttribute('aria-label', `${l.querySelector('h3').textContent}: ${b.textContent}`); });
}
// Všetko, čo hráč už stretol, od najnovšieho. Aj to, čo nevedel.
// Slovníček ukazuje základný tvar, hoci odpoveď na otázku bola skloňovaná.
const BASE = {'Staršieho človeka': 'Starší človek', 'Reštartovať ho': 'Reštartovať', 'Na stolček': 'Stolček', 'Kožu': 'Koža', 'Vestu': 'Vesta', 'Kuchárom': 'Kuchár', 'V kuchynskej skrini': 'Kuchynská skriňa', 'V kabelke': 'Kabelka', 'V bruchu': 'Brucho', 'V telocvični': 'Telocvičňa', 'Do skrine': 'Skriňa', 'Odkaz, teda adresu stránky': 'Odkaz, teda adresa stránky', 'Záclonu alebo záves': 'Záclona alebo záves', 'V skrini': 'Skriňa', 'V župane': 'Župan', 'Sanitku': 'Sanitka', 'Šatku na hlavu': 'Šatka na hlavu', 'Do umývadla': 'Umývadlo', 'Z dôchodku': 'Dôchodok', 'Zásteru': 'Zástera', 'Atmosféru': 'Atmosféra', 'V hrnci': 'Hrniec', 'V komore': 'Komora', 'Skrutku': 'Skrutka', 'Do zásuvky': 'Zásuvka', 'V skrinke': 'Skrinka'};
function words() {
  const seen = new Set(), out = [];
  for (const k of Object.keys(S.days).map(Number).filter(k => k > 0).sort((a, b) => b - a)) DAYS[(k - 1) % DAYS.length].forEach((p, i) => { const q = S.days[k].r?.[i]; if (fini(q, (k - 1) % DAYS.length, i) && !seen.has(p)) { seen.add(p); out.push([p, best(q) === 3, (k - 1) % DAYS.length]); } });
  return out;
}
$('mb').onclick = $('pill').onclick = () => menu(true);
$('nav').onclick = e => {
  const b = e.target.closest('[data-nav]'), k = b?.dataset.nav; if (!k) return;
  if (k === 'dnes') { if (dv) { dv.up = null; closeDuel(); } else $('panel').scrollTop = 0; } else if (dv?.v === k) $('panel').scrollTop = 0; else openPage(k);
}; $('mx').onclick = () => menu(false);
$('menu').onclick = e => { if (e.target === $('menu')) menu(false); };
// Krok späť zavrie menu alebo panel, hru neopustí. Kým je niečo otvorené, je v histórii jeden krok navyše.
let deep = false;
const opened = () => !$('menu').hidden || !!sv || !!dv || pv || sel !== null;
const deepen = () => { if (LIVE && !deep && opened()) try { history.pushState(history.state, ''); deep = true; } catch {} };
on('visibilitychange', () => { if (!document.hidden && (dv?.v === 'par' || dv?.v === 'izba')) awake(true); }); // po návrate do hry displej zas nezhasína
if (LIVE) on('popstate', () => { if (location.hash) return; deep = false; if (!opened()) return; !$('menu').hidden ? menu(false) : sv ? closeStory() : dv ? closeDuel() : pv ? closePic() : back(); deepen(); });
on('keydown', e => { if (e.key === 'Escape') $('menu').hidden ? sv ? closeStory() : dv ? closeDuel() : pv ? closePic() : sel !== null ? back() : hunt && mode() === 'hub' && $('no')?.click() : menu(false); });
$('x').onclick = () => sv ? closeStory() : dv ? closeDuel() : pv ? closePic() : back();
$('tms').onclick = () => { S.tm = S.tm === false; if (twGo) twGo = Date.now() + (twSec(TWIST[dx].t === 'bluff') || 1e6) * 1000; save(); delete $('main').dataset.k; render(); menu(true); };
$('sall').onclick = () => { menu(false); const s = storyNow() || STORIES[0]; demo = {p: s.pieces.map((_, i) => i), ok: false, out: []}; openStory(s); };
$('bak').onclick = async () => { let c; try { c = await backup(); } catch { return $('mcp').textContent = 'V tomto prehliadači sa záloha nedá vytvoriť.'; } send(`Záloha mojej povaly. V hre otvor Nastavenia, Záloha a kódy, Vložiť kód a vlož túto správu. Pošli ju len sebe${S.fam ? ', je v nej aj tvoj vstup do partie' : ''}: ${c}`, 'mcp'); };
$('cod').onclick = () => { menu(false); sv = null; demo = null; openDuel('code'); };
$('nck').onclick = () => { menu(false); sv = null; demo = null; openDuel('nick', n, true); };
$('kbs').onclick = () => { S.kb = own() ? 'sys' : 'own'; save(); render(); menu(true); };
$('big').onclick = () => { S.big = !S.big; save(); render(); menu(true); };
$('snd').onclick = () => { S.snd = !S.snd; hush(); save(); menu(true); SFX[2](); };
const jump = k => { menu(false); go(k); };
$('prev').onclick = () => jump(n - 1); $('nxt').onclick = () => jump(n + 1); $('now').onclick = () => jump(today());
sure($('again'), () => { (trial() ? box : S.days)[n] = fresh(); save(); jump(n); });
function start(h) {
  let s = h && h.S;
  if (!ok(s)) { let raw; try { raw = localStorage.getItem(KEY); s = JSON.parse(raw); } catch {} if (raw && !ok(s)) try { localStorage.setItem(KEY + '-zle', raw); } catch {} } // nečitateľný postup sa odloží
  if (ok(s)) S = clean(s); // kto už hral, úvod nepotrebuje
  if (S.intro === undefined) S.intro = Object.values(S.days).some(d => d.lv);
  if (!ok(s)) try { // z prvej verzie sa prenesie zbierka, jej tri dni sú teraz na konci poradia
    const o = JSON.parse(localStorage.getItem('povala1')), b = DAYS.length - 3;
    if (o) { S.snd = o.snd !== false; o.r.forEach((D, d) => { Object.entries(D).forEach(([i, r]) => { if (r && r.g.some(g => g.l === 3)) S.col.push(`p${b + d}-${i}`); }); if (o.hid[d]) S.col.push('h' + (b + d)); }); }
  } catch {}
  box = Object.fromEntries(obj(h && h.box).map(([k, z]) => [k, cleanDay(z || {})]));
  loadDay(h && h.n > 0 && (h.n !== h.t || h.t === today()) ? h.n : today());
  if (h && DAYS[dx][h.sel]) sel = h.sel;
  aim = look(); if (allDone() && !Z.fin) save();
  draft = (h && h.draft) || '';
  h && h.said ? say(h.said) : allDone() ? present() || say(feast() || 'Vitaj späť! Svetlo nechávam zapnuté.') : S.intro ? greet() : say(L.hi[dx % 3]); size(); render(); requestAnimationFrame(frame); fromLink(); famInit(); ligaInit(); try { if (IZBA && !dv && sessionStorage.getItem('povala-izba-tu')) openIzba(); } catch {}
}
start();

return () => { stopped = true; ctl.abort(); clearInterval(clockId); clearTimeout(rep); clearInterval(rep); clearTimeout(say.t); iz?.stop(); ro.disconnect(); hush(); ac?.close(); };
}
