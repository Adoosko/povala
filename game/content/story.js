// Tajomstvo povaly: záhada na týždeň. Za každý dohraný deň pribudne jedna stopa, v posledný deň sa záhada lúšti.
// from = poradie prvého dňa (1 = utorok 29. 12. 2026). Kresby stôp majú rozmer 320 × 190.
const HAND = 'font-family="var(--hand)" font-size="24" fill="#2b3a67"', TYPE = 'font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" fill="#33180c"';
const paper = (c = '#fbf0d2', s = '') => `<path fill="#0002" d="M16 14h292v170H16z"/><path fill="${c}" d="M12 8h296v84l-4 6 4 6v78H12v-60l4-6-4-6z"/>${s}`;
// Štyria muži z fotky. Kreslia sa rovnako na fotke aj pri výbere páchateľa.
const face = (hair, x = '') => `<path fill="#e9c29a" d="M-7-62H7v14H-7z"/><ellipse cy="-76" rx="16" ry="19" fill="#f0cda6"/><path fill="${hair}" d="M-17-78q-2-22 17-22t17 22q-5-11-17-11t-17 11z"/><g fill="#2a1a18"><circle cx="-6" cy="-76" r="2"/><circle cx="6" cy="-76" r="2"/></g><path fill="none" stroke="#8a4a3a" stroke-width="2" stroke-linecap="round" d="M-6-67q6 5 12 0"/>${x}`;
const body = (c, x = '') => `<path fill="${c}" d="M-26 0v-34q0-16 16-18h20q16 2 16 18V0z"/>${x}`;
export const MEN = {
  karol: body('#8e2b3a') + face('#3a2418', '<path fill="none" stroke="#3a2418" stroke-width="3" d="M-7-70q7-4 14 0"/>') + '<path fill="#c8282a" d="M-24-38h14v30h-14zM10-38h14v30H10z"/><path fill="#fff3d3" d="M-10-36h20v26h-20z"/><path stroke="#8e1a1f" stroke-width="2" d="M-5-36v26M0-36v26M5-36v26"/>',
  kamil: body('#2f5d9a', '<path stroke="#5b2c16" stroke-width="5" d="M-20-46 20-10"/><path fill="#7d4020" d="M10-20h20v18H10z"/>') + face('#a8602f', '<path fill="#24487a" d="M-18-86q18-24 36 0z"/><path fill="#16304f" d="M-20-87h40v5h-40z"/><circle cy="-93" r="3" fill="#f3cf73"/>'),
  klement: body('#d9dfe6', '<path fill="#fff" d="M-14-46h28V0h-28z"/>') + face('#6b5a4a', '<path fill="#fff" stroke="#cfd4dc" d="M-16-88v-10q-10-10 2-16 14-12 28 0 12 6 2 16v10z"/><path fill="#6b5a4a" d="M-9-69q9-7 18 0l-9 2z"/>'),
  jozef: body('#2b2a30', '<g fill="#d9a13a"><circle cy="-38" r="2.4"/><circle cy="-26" r="2.4"/><circle cy="-14" r="2.4"/></g>') + face('#1f1a1c', '<path fill="#3a3436" opacity=".55" d="M8-72q8-2 7 5-6 3-8-1z"/>')
};
export const STORIES = [{
  id: 'k', from: 1, t: 'Kto je K.?',
  pieces: [
    {n: 'List', s: 'List pre Aničku, teda pre babku. Kto ho napísal, nevie dodnes.',
      a: paper('#fbf0d2', `<g ${HAND}><text x="30" y="42">Milá Anička,</text><text x="30" y="76">čakám ťa v nedeľu 15. júla</text><text x="30" y="106">pri studni. Budem sám.</text><text x="190" y="152">Tvoj K.</text></g><g transform="translate(66 146) rotate(-18)"><ellipse rx="17" ry="22" fill="#1d1a1c" opacity=".8"/><g fill="none" stroke="#fbf0d2" stroke-width="1.6" opacity=".7"><ellipse rx="12" ry="16"/><ellipse rx="7.5" ry="10.5"/><ellipse rx="3" ry="5"/></g></g>`)},
    {n: 'Fotka', s: 'Zábava v lete 1962. Traja z nich majú meno na K.',
      a: `<path fill="#0002" d="M16 12h292v176H16z"/><path fill="#fffaf0" d="M12 6h296v178H12z"/><path fill="#c9b48a" d="M22 16h276v124H22z"/><path fill="#a98f62" d="M22 112h276v28H22z"/><g fill="#f3cf73"><circle cx="50" cy="28" r="4"/><circle cx="106" cy="33" r="4"/><circle cx="160" cy="35" r="4"/><circle cx="214" cy="33" r="4"/><circle cx="270" cy="28" r="4"/></g>${['karol', 'kamil', 'klement', 'jozef'].map((m, i) => `<g transform="translate(${58 + i * 68} 140) scale(.92)">${MEN[m]}</g>`).join('')}<g ${HAND} style="font-size:20px" text-anchor="middle"><text x="58" y="160">Karol</text><text x="126" y="160">Kamil</text><text x="194" y="160">Klement</text><text x="262" y="160">Jozef</text><text x="160" y="179">leto 1962</text></g>`},
    {n: 'Lístok na vlak', s: 'Karol odcestoval v sobotu a vrátil sa až v pondelok.',
      a: `<path fill="#0002" d="M24 34h280v132H24z"/><path fill="#e8b27a" d="M20 28h280v52a12 12 0 0 0 0 24v52H20v-52a12 12 0 0 0 0-24z"/><path fill="none" stroke="#8a4a26" stroke-width="2" stroke-dasharray="5 5" d="M226 30v124"/><g ${TYPE}><text x="42" y="58" font-size="15">CESTOVNÝ LÍSTOK</text><text x="42" y="88" font-size="17">Bratislava-Praha</text><text x="42" y="116" font-size="14">tam: so 14. 7. 1962</text><text x="42" y="138" font-size="14">späť: po 16. 7. 1962</text></g><g transform="translate(262 92) rotate(-90)" text-anchor="middle" ${HAND} style="font-size:28px"><text y="8">Karol</text></g>`},
    {n: 'Správa od lekára', s: 'Fraktúra je zlomenina. Kamil v júli písať nemohol.',
      a: paper('#eef4f2', `<path fill="#c8282a" d="M268 22h12v10h10v12h-10v10h-12V44h-10V32h10z"/><g ${TYPE}><text x="30" y="44" font-size="17">LEKÁRSKA SPRÁVA</text><text x="30" y="80" font-size="16">Meno: Kamil, poštár</text><text x="30" y="106" font-size="16">Fraktúra pravej ruky</text><text x="30" y="132" font-size="16">Sadra: 2. 7. - 31. 7. 1962</text></g><path fill="none" stroke="#2b3a67" stroke-width="2.5" d="M206 164q10-18 16 0t16-4 20 2 22-6"/>`)},
    {n: 'Svadobné oznámenie', s: 'Klement mal v tú nedeľu iný program.',
      a: paper('#fff6f2', `<path fill="none" stroke="#d9a13a" stroke-width="2.5" d="M22 18h276v156H22z"/><g fill="none" stroke="#d9a13a" stroke-width="5"><circle cx="150" cy="46" r="14"/><circle cx="170" cy="46" r="14"/></g><g text-anchor="middle" ${HAND}><text x="160" y="94" style="font-size:32px">Klement a Mária</text><text x="160" y="124">budú mať svadbu</text><text x="160" y="152">v nedeľu 15. júla 1962</text></g>`)},
    {n: 'Účet', s: 'Účet spadol spoza komína. Aj na ňom je čierny odtlačok.',
      a: paper('#f3ead0', `<g ${TYPE}><text x="30" y="42" font-size="17">ÚČET, jún 1962</text><text x="30" y="78" font-size="16">Vyčistený komín</text><text x="30" y="104" font-size="16">Spolu: 10 Kčs</text></g><g ${HAND}><text x="30" y="152">Prevzal: Jozef</text></g><g transform="translate(262 134) rotate(14)"><ellipse rx="17" ry="22" fill="#1d1a1c" opacity=".8"/><g fill="none" stroke="#f3ead0" stroke-width="1.6" opacity=".7"><ellipse rx="12" ry="16"/><ellipse rx="7.5" ry="10.5"/><ellipse rx="3" ry="5"/></g></g>`)}
  ],
  who: {q: 'Kto napísal list?', o: [
    {k: 'karol', n: 'Karol', no: 'Karol bol v nedeľu v Prahe. Pozri lístok.'},
    {k: 'kamil', n: 'Kamil', no: 'So sadrou na pravej ruke? Ten nenapísal nič.'},
    {k: 'klement', n: 'Klement', no: 'Ten sa v tú nedeľu ženil!'},
    {k: 'jozef', n: 'Jozef', ok: true}
  ]},
  word: {q: 'Áno, Jozef! Prečo sa však podpísal K.?', ph: 'Čím bol Jozef', x: 'Kominár, kominárik, kominár Jozef', h: ['Pozri sa, za čo bol účet.', 'Čistil komíny. Ako sa volá také povolanie?'], a: 'Kominár'},
  end: {h: 'Tvoj kominár', s: 'Čierne odtlačky boli sadze. Jozef sa hanbil podpísať menom, no k studni prišiel. O rok mali s Aničkou svadbu.', b: 'Vyše šesťdesiat rokov tvrdil, že o liste nič nevie!',
    a: `<path fill="#2c3f6b" d="M0 0h320v190H0z"/><path fill="#f3a65a" d="M0 92h320v40H0z" opacity=".55"/><circle cx="248" cy="60" r="22" fill="#ffe9a8"/><path fill="#4d6b3c" d="M0 128q80-22 160-6t160-4v72H0z"/><g fill="#8b7a68"><path d="M126 116h68v46h-68z"/><path fill="#6d5e4f" d="M126 130h68v4h-68zM126 146h68v4h-68zM146 116h4v14h-4zM172 134h4v12h-4z"/></g><path stroke="#5b2c16" stroke-width="6" d="M132 118V66M188 118V66"/><path fill="#7d4020" d="m118 70 42-28 42 28z"/><path stroke="#d9c6a0" stroke-width="2" d="M160 68v30"/><path fill="#5b7f95" d="M151 98h18v14h-18z"/><g transform="translate(94 172)">${MEN.jozef}<path stroke="#7d4020" stroke-width="4" d="M-34 4v-92"/><path stroke="#1d1a1c" stroke-width="3" d="M-46-92h24M-44-98l20 12M-44-86l20-12M-34-104v24"/></g><g transform="translate(226 172)"><path fill="#e84a8a" d="m-14-50-18 50h64l-18-50z"/><path fill="#fff6" d="M-20-22h40v5h-40z"/>${face('#8a4a26', '<path fill="#8a4a26" d="M-18-80q-6 26 0 32 5-10 3-30zM18-80q6 26 0 32-5-10-3-30z"/><path fill="#ffd466" d="m-4-98 4-5 4 5-4 5z"/>')}</g><path fill="#e8371f" d="M160 34c-12-9-6-18 0-12 6-6 12 3 0 12z"/>`}
}];
