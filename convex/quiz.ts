import { BLITZ } from '../game/content/blitz.js';
import { PARTY } from '../game/content/party.js';

// Otázky do kvízu v miestnosti: bleskovka, staré slová, slang a vlajky. Tri nesprávne možnosti sú odpovede na iné otázky z rovnakej skupiny.
export type Item = { k: string; q: string; a: string[]; r: number };
type Raw = { k: string; q: string; a: string; no: string[]; of: string[] };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
const SLANG = 'cringe|trápny;sus|podozrivý;vibe|atmosféra;crush|kto sa mi páči;bestie|najlepšia kamarátka;random|náhodný;hejter|kto všetko kritizuje;rizz|šarm;red flag|varovný signál;noob|začiatočník;fail|neúspech;lag|oneskorenie;FOMO|strach, že niečo zmeškám;ghosting|prestať sa ozývať;flexiť|chváliť sa;no cap|neklamem;ASAP|čo najskôr;BRB|hneď som späť;LOL|smejem sa nahlas;DM|súkromná správa;IDK|neviem;BTW|mimochodom;OMG|bože môj;spoiler|prezradený koniec;binge|pozrieť celý seriál naraz;IRL|v skutočnom živote;NP|v pohode, nie je za čo;chill|pohoda;AFK|nie som pri počítači;GOAT|najlepší všetkých čias';
const FLAGS = 'NO Nórsko;SE Švédsko;FI Fínsko;DK Dánsko;IS Island;IE Írsko;IT Taliansko;FR Francúzsko;ES Španielsko;PT Portugalsko;DE Nemecko;BE Belgicko;NL Holandsko;CH Švajčiarsko;AT Rakúsko;PL Poľsko;CZ Česko;HU Maďarsko;SI Slovinsko;HR Chorvátsko;RS Srbsko;BG Bulharsko;GR Grécko;TR Turecko;UA Ukrajina;EE Estónsko;LV Lotyšsko;LT Litva;AL Albánsko;MK Severné Macedónsko;CY Cyprus;GB Spojené kráľovstvo;US Spojené štáty;CA Kanada;MX Mexiko;BR Brazília;AR Argentína;CL Čile;PE Peru;UY Uruguaj;CU Kuba;JM Jamajka;JP Japonsko;CN Čína;KR Južná Kórea;IN India;NP Nepál;TH Thajsko;VN Vietnam;IL Izrael;SA Saudská Arábia;EG Egypt;MA Maroko;TN Tunisko;KE Keňa;ZA Juhoafrická republika;NG Nigéria;AU Austrália;NZ Nový Zéland;PK Pakistan';
const emoji = (c: string) => String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0)));
// Pri druhu Jedným slovom musia možnosti patriť k sebe. Otázky mimo týchto skupín sa v kvíze nepoužijú.
const GROUP: [RegExp, string][] = [[/^Koľko|krát |^Polovica|^Tretina|mocnina/, 'n'], [/^Mláďa/, 'm'], [/^Kto /, 'k'], [/^Z čoho/, 'z'], [/^Farba/, 'f'], [/^(Samec|Samica|Zviera|Suchozemské|Vták|Najväčší cicavec|Najrýchlejšie|Kráľ zvierat)/, 'v'], [/^(Prístroj|Čím sa meria)/, 'p']];
// Slová s blízkym významom sa nestretnú v jednej otázke.
const NEAR = ['zly,protivny,drzy,lakomy,zbabelec,bojazlivy,hlupy', 'pod,dole,dolny,nizky,plytky', 'von,vonku', 'menej,malo,nic', 'stary,starsi,posledny', 'strata,prehra,neuspech', 'odist,odchod,vystupit', 'z mlieka,zo smotany', 'z dreva,z obilia', 'zlato,najlepsie,dobre', 'zakazat,nesuhlas', 'skrina,skrina na saty,kuchynska skrina,truhlica', 'taska,mala kabelka,platena taska', 'umyvadlo, co sa prenasa,nadoba na chrbat', 'trapny,neuspech', 'atmosfera,pohoda', 'neklamem,v skutocnom zivote', 'smejem sa nahlas,boze moj'].map((s) => s.split(','));

export const POOL: Raw[][] = [
  ...BLITZ.map((c) => c.q.flatMap((s) => {
    const [q, a] = s.split('|'), no = a.split(', '), g = c.k === 'Jedným slovom' ? GROUP.find(([re]) => re.test(q))?.[1] : '';
    return g === undefined ? [] : [{ k: c.k, q, a: no[0], no, g }];
  })).map((L) => L.map(({ g, ...x }) => ({ ...x, of: L.filter((y) => y.g === g).map((y) => y.a) }))),
  ...[['Staré slovo', PARTY.stare.w.split(';').map((s) => { const [w, , m] = s.split('|'); return [w, m]; }).filter((x) => x[0] !== 'fajka')], ['Slang a skratky', SLANG.split(';').map((s) => s.split('|'))]]
    .map(([k, L]) => (L as string[][]).map(([q, a]) => ({ k: k as string, q, a, no: [a], of: (L as string[][]).map((x) => x[1]) }))),
  FLAGS.split(';').map((s) => ({ k: 'Vlajka', q: emoji(s.slice(0, 2)), a: s.slice(3), no: [s.slice(3)], of: FLAGS.split(';').map((x) => x.slice(3)) })),
];

/** Možnosti k otázke. r je poradie správnej. */
export function options(x: Raw, dice: (n: number) => number): Item {
  const bad = new Set(x.no.map(norm)), a = [x.a], clash = (o: string) => bad.has(norm(o)) || NEAR.some((g) => g.includes(norm(o)) && a.some((y) => g.includes(norm(y))));
  const from = [...new Set(x.of)];
  while (a.length < 4 && from.length) { const [o] = from.splice(dice(from.length), 1); if (!clash(o)) a.push(o); }
  const r = dice(a.length); [a[0], a[r]] = [a[r], a[0]];
  return { k: x.k, q: x.q, a, r };
}
/** n otázok z rôznych druhov, ktoré v miestnosti ešte neboli. */
export function quiz(n: number, asked: string[], dice: (n: number) => number) {
  const out: Item[] = [], kinds: number[] = [];
  while (out.length < n) {
    if (!kinds.length) kinds.push(...POOL.map((_, i) => i));
    const L = POOL[kinds.splice(dice(kinds.length), 1)[0]], used = new Set([...asked, ...out.map((x) => x.k + x.q)]);
    let fresh = L.filter((x) => !used.has(x.k + x.q)); if (!fresh.length) fresh = L.filter((x) => !out.some((o) => o.q === x.q));
    out.push(options(fresh[dice(fresh.length)], dice));
  }
  return { out, asked: [...asked, ...out.map((x) => x.k + x.q)].slice(-400) };
}
