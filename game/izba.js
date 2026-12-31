// Miestnosť pre partiu: každý na svojom mobile. Pravidlá drží server (convex/room.ts), tu je len to, čo hráč vidí.
// Tento súbor nevzniká prevodom, upravuje sa priamo. Hra si ho stiahne, až keď ho treba. G sú pomôcky z game/engine.js.
import './izba.css';
import * as net from '@/lib/izba';
import { PARTY } from './content/party.js';
import { babkaSvg } from './scene.js';

const KEEP = 'povala-izba', HERE = 'povala-izba-tu', GAMES = [['kv', 'Kvíz'], ['im', 'Impostor'], ['op', 'Opíš to!'], ['mix', 'Náhodne']];
const ABOUT = {
  kv: 'Desať otázok, všetci naraz. Správna odpoveď sú 2 body, najrýchlejší má bod navyše. Posledná otázka je za dvojnásobok.',
  im: 'Každý uvidí rovnaké tajné slovo, len impostor nie. Potom hlasujete, kto to je. Od troch hráčov.',
  op: 'Opisuješ alebo ukazuješ slová, ostatní hádajú nahlas. Dvaja hrajú spolu proti rekordu, od štyroch ľudí sú dva tímy.', mix: 'Hru zakaždým vyberie náhoda.',
};
const WAY = { op: 'Slová opisujete, jedno kolo má 60 sekúnd.', uk: 'Slová ukazujete bez reči, jedno kolo má 2 minúty.', st: 'Jedno kolo opisujete, ďalšie ukazujete.' };
const TEAM = ['Mačky', 'Myši'], TCOL = ['#ffcf4a', '#6fd3d8'], LETTER = 'ABCD';
// Farba žiarovky sprevádza hráča celý večer.
const COL = ['#ffcf4a', '#6fd3d8', '#ff9a76', '#a8dc72', '#ff8fb4', '#c9a4ff', '#8dbbff', '#f3efe2', '#e3b98a', '#7fe3b4'];
const form = (n, a, b, c) => `${n} ${n === 1 ? a : n > 1 && n < 5 ? b : c}`, points = n => form(n, 'bod', 'body', 'bodov'), words = n => form(n, 'slovo', 'slová', 'slov');
const store = (s, k, v) => { try { if (v === undefined) return JSON.parse(s.getItem(k)); v === null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { return null; } };
/** Uložená miestnosť, ak v nej hráč bol za posledných 12 hodín. */
export const saved = () => { const o = store(localStorage, KEEP); return o && /^[A-Z2-9]{5}$/.test(o.code) && typeof o.id === 'string' && typeof o.token === 'string' && Date.now() - o.at < 432e5 ? {code: o.code, id: o.id, token: o.token} : null; };

export function izba(G) {
  const {$, esc, SFX, tone, buzz, send, sure, touch} = G;
  let key = null, v = null, off = null, unlink = null, on = true, late = null, err = '', up = false, off0 = 0, tm = 0, pt = 0, busy = false, qrOn = false, tps = false, tapped = -1, fresh = 0, hidAt = 0, led = '';
  const here = () => G.here();
  const now = () => Date.now() + off0, secs = end => Math.max(0, Math.ceil((end - now()) / 1000));
  const url = () => `${location.origin}/#i=${key.code}`;
  const raw = (id, ps) => [...(ps || []), ...v.players].find(p => p.id === id)?.k || 'Hráč', name = (id, ps) => esc(raw(id, ps));
  const color = id => COL[Math.max(0, v.players.findIndex(p => p.id === id)) % COL.length], away = id => !!v.players.find(p => p.id === id)?.away;
  const host = () => v.host === key.id;
  const offline = 'Nie je spojenie. Skús to o chvíľu.';

  function close() { off?.(); unlink?.(); off = unlink = null; clearTimeout(tm); clearTimeout(late); clearInterval(pt); }
  function drop(msg) { // cudzí kľúč z inej karty nechá tak
    close(); if (!key || store(localStorage, KEEP)?.token === key.token) store(localStorage, KEEP, null);
    key = v = null; store(sessionStorage, HERE, null); err = msg || '';
  }
  function watch() {
    if (off || !key) return;
    store(localStorage, KEEP, {...key, at: Date.now()}); store(sessionStorage, HERE, 1);
    off = net.watch(key, got, () => { err = offline; if (here()) draw(); });
    unlink = net.link(x => { clearTimeout(late); if (x) { if (!on) { on = true; if (here()) draw(); } } else late = setTimeout(() => { on = false; if (here()) draw(); }, 2500); });
    net.skew().then(x => { off0 = x; tick(); }, () => {});
    // Server podľa toho vie, kto je naozaj tu a na koho sa nemá čakať.
    net.ping(key); clearInterval(pt); pt = setInterval(() => key && net.ping(key), 20000);
  }
  // Uspatý mobil môže držať mŕtve spojenie aj minútu. Po návrate sa preto otvorí nové.
  const awake = () => { if (document.hidden) { hidAt = Date.now(); return; } if (key && off && here() && hidAt && Date.now() - hidAt > 5000) { close(); net.stop(); on = true; watch(); } hidAt = 0; };
  document.addEventListener('visibilitychange', awake); addEventListener('pageshow', awake);

  let nt = 0;
  function note(t, soft) { // krátka správa dole na obrazovke
    const P = $('panel'); let e = $('izm'); if (!e) { e = document.createElement('p'); e.id = 'izm'; e.setAttribute('role', 'status'); P.append(e); }
    e.textContent = t; e.className = soft ? 'on soft' : 'on'; clearTimeout(nt); nt = setTimeout(() => { e.className = ''; }, 3200);
  }
  const screen = x => `${x.seq}.${x.op?.i ?? ''}`;
  function got(x) {
    if (x.error) { drop(x.gone && v ? 'V tejto miestnosti už nie si.' : x.error); if (here()) draw(true); return; }
    const was = v; v = x; err = '';
    if (!was || screen(was) !== screen(x)) fresh = Date.now();
    if (!was || was.seq !== x.seq) { up = false; tapped = -1; if (was) mood(was); }
    if (led && led !== x.host && here()) note(x.host === key.id ? 'Hru teraz vedieš ty.' : `Hru teraz vedie ${raw(x.host)}.`, true); led = x.host;
    if (!here()) return;
    // Cudzí hlas alebo odpoveď len rozsvieti žiarovku, aby sa pod prstom neprekreslili tlačidlá.
    const still = s => JSON.stringify(s, (k, y) => (k === 'done' || k === 'voted' || k === 'away' ? 0 : y));
    if (was && $('izn') && still(was) === still(x)) return lights();
    draw(!was || was.phase !== x.phase);
  }
  const done = () => v.phase === 'vote' ? v.im.voted : v.kv.done;
  const counter = () => { const ps = v.phase === 'vote' ? v.im.ps : v.kv.ps, L = ps.filter(p => !done().includes(p.id) && !away(p.id)); return !L.length ? 'Všetci hotoví' : L.length === ps.length ? v.phase === 'vote' ? 'Zatiaľ nikto nehlasoval' : 'Všetci rozmýšľajú' : L.length < 4 ? `Čakáme ešte: ${L.map(p => p.id === key.id ? 'ty' : p.k).join(', ')}` : `Hotových je ${ps.length - L.length} z ${ps.length}`; };
  function lights() { $('izn').textContent = counter(); document.querySelectorAll('.zbs [data-p]').forEach(e => { e.classList.toggle('on', done().includes(e.dataset.p)); e.classList.toggle('aw', away(e.dataset.p)); }); }
  function mood(was) {
    const p = v.phase; if (p === was.phase && p !== 'kq') return;
    if (p === 'kr') SFX.open();
    if (p === 'kq') tone(520, 0, .1, 'triangle');
    if (p === 'ka') { const ok = v.kv.mine === v.kv.r; SFX[ok ? 2 : 0](); buzz(ok ? 25 : [50, 40, 50]); }
    if (p === 'kend' || p === 'oend') { SFX[3](); buzz([30, 50, 80]); }
    if (p === 'talk') { SFX.open(); buzz(40); }
    if (p === 'vote') { tone(440, 0, .2, 'triangle'); buzz([40, 40, 40]); }
    if (p === 'last') { SFX[3](); buzz([30, 50, 80]); }
    if (p === 'res') SFX[v.im.win === 'all' ? 3 : 0]();
    if (p === 'oready' && v.op.who === key.id) { tone(660, 0, .15, 'triangle'); buzz(60); }
    if (p === 'oplay') SFX.open();
    if (p === 'osum') { SFX[0](); buzz([200, 80, 200]); }
  }
  /** Pošle ťuknutie. Dvojité rozozná server podľa seq, teda obrazovky, na ktorej hráč ťukol. */
  async function call(f) {
    const wait = setTimeout(() => note('Odosielam, signál je slabý.', true), 1800);
    try { const r = await f(); if (r?.error) note(r.error); return r; } catch { note(offline); } finally { clearTimeout(wait); }
  }
  const act = (a, x = {}) => call(() => net.act(key, {a, seq: v.seq, ...x}));
  const click = (id, f) => { if ($(id)) $(id).onclick = f; };
  // Prekreslenie nesmie presunúť fokus inam, inak by Enter spustil niečo iné, než hráč čaká.
  const spot = e => { if (!e || !$('main').contains(e)) return null; if (e.id) return `#${e.id}`; for (const k of ['a', 'g', 'm', 't', 'i', 'w', 'n', 'rm']) if (e.dataset[k] !== undefined) return `[data-${k}="${CSS.escape(e.dataset[k])}"]`; return null; };
  const draw = top => { const P = $('panel'), y = P.scrollTop, s = top ? null : spot(document.activeElement); G.render(true); P.scrollTop = top ? 0 : y; if (s && document.activeElement !== $('main').querySelector(s)) $('main').querySelector(s)?.focus({preventScroll: true}); };

  function tick() { // čas na obrazovke, odpočítava podľa hodín servera
    clearTimeout(tm); if (!here() || !v) return;
    const p = v.phase, e = $('izt'), end = p === 'oplay' ? v.op.end : p === 'kq' || p === 'kr' ? v.kv.end : 0; if (!e || !end) return;
    const s = Math.min(p === 'kq' ? v.kv.secs : p === 'kr' ? 3 : v.op.secs, secs(end)), hot = p === 'kq' ? 5 : p === 'kr' ? 0 : 10;
    if (e.textContent !== `${s}`) { e.textContent = s; e.closest('.zt')?.classList.toggle('hot', s <= hot); if (s && (p === 'kr' || s <= (p === 'kq' ? 3 : 5))) tone(p === 'kr' ? 440 : 660, 0, .08, 'triangle'); if (p === 'kr') { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); } }
    if (s) tm = setTimeout(tick, 200);
  }

  // ---------- stavebné kusy ----------
  const bulb = (id, k, cls = '', data = '') => `<i class="zb ${cls}" style="--c:${color(id)}" ${data} aria-hidden="true">${esc([...k][0].toUpperCase())}</i>`;
  /** Hodiny ako kruh, ktorý sa vyprázdňuje. */
  const clock = (end, len) => { const s = Math.min(len, secs(end)); return `<span class="zt ${s <= (v.phase === 'kq' ? 5 : 10) ? 'hot' : ''}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><circle class="r" cx="32" cy="32" r="28" pathLength="100" style="animation-duration:${len}s;animation-delay:${Math.min(0, (end - now()) / 1000 - len).toFixed(1)}s"/></svg><b id="izt" role="timer">${s}</b></span>`; };
  const quizPic = q => q.c ? `<img class="zfl" src="/vlajky/${esc(q.c)}.svg" alt="Vlajka, ktorú treba uhádnuť" width="240" height="180">` : '';
  /** Poradie s pruhmi. rows: {id, k, n, u, plus, sub} */
  const board = (rows, unit = points) => { const top = Math.max(1, ...rows.map(r => r.n)); return `<ul class="zr">${rows.map(r => `<li class="${r.id === key.id || r.me ? 'me' : ''}" style="--c:${r.c || color(r.id)};--w:${Math.round(r.n / top * 100)}%">${r.c ? '' : bulb(r.id, r.k, 'on')}<span>${esc(r.k)}${r.sub ? `<small>${r.sub}</small>` : ''}</span>${r.plus ? `<em>+${r.plus}</em>` : ''}<b>${unit ? unit(r.n) : r.n}</b></li>`).join('')}</ul>`; };
  const podium = (rows, unit) => { // najviac traja na stupňoch, pri rovnosti stoja rovnako vysoko
    const L = rows.filter(r => r.n).slice(0, 3).map(r => ({...r, at: 1 + rows.filter(x => x.n > r.n).length})), order = L.length > 1 ? [L[1], L[0], L[2]].filter(Boolean) : L;
    return L.length ? `<ol class="zp">${order.map(r => `<li class="p${r.at}" style="--c:${r.c || color(r.id)};order:0">${bulb(r.id, r.k, 'on')}<b>${esc(r.k)}</b><div><strong>${r.at}</strong><small>${unit(r.n)}</small></div></li>`).join('')}</ol>` : '';
  };
  const babka = (t, m = 'joy') => `<div class="zg">${babkaSvg(m)}<p>${t}</p></div>`;
  const evening = () => { const L = [...v.players].sort((a, b) => b.pts - a.pts); return L.some(p => p.pts) ? `<h3 class="zh">Poradie večera</h3>${board(L.map(p => ({id: p.id, k: p.k, n: p.pts})))}` : ''; };
  const foot = () => `<p class="ct zf">${host() || !away(v.host) ? '' : '<button class="t" id="izv">Prevziať vedenie</button> '}${host() && v.phase !== 'lobby' ? '<button class="t" id="izl">Zmeniť hru</button> ' : ''}<button class="t" id="ize">Odísť</button></p>`;
  const again = () => host() ? '<div class="two zag"><button id="gotit">Ešte raz</button><button id="iza" class="soft">Iná hra</button></div>' : wait(`Ďalšiu hru spustí ${name(v.host)}.`);
  const wait = t => `<p class="izw">${t}</p>`;
  const why = () => v.why ? `<p class="zy">${esc(v.why)}</p>` : '';
  function wire() {
    if ($('izl')) sure($('izl'), () => act('lobby')); if ($('izv')) $('izv').onclick = () => act('host'); click('iza', () => act('lobby'));
    if ($('ize')) sure($('ize'), async () => { const k = key; drop(); net.leave(k).catch(() => {}); G.close(); });
  }
  const page = (m, kind, html) => { m.innerHTML = `<div class="iz ${kind}">${!on || err ? `<p class="zy">${err || 'Spojenie vypadlo, skúšam znova.'}</p>` : ''}${html}</div>`; };

  // ---------- obrazovky ----------
  function door(m, join) { // založiť alebo vstúpiť
    page(m, 'do', `<p class="tag">Každý na svojom mobile</p><h2>${join ? `Miestnosť ${esc(join)}` : 'Hrajte spolu až desiati'}</h2>${err ? `<p class="zy">${esc(err)}</p>` : ''}${join ? '' : `<ul class="zz"><li><b>Kvíz</b> pre všetkých naraz</li><li><b>Impostor</b> a tajné slovo</li><li><b>Opíš to!</b> alebo ukáž</li></ul>`}
      <form id="nf"><input id="nick" maxlength="14" autocomplete="off" aria-label="Prezývka" placeholder="Tvoja prezývka"></form><button id="gotit" class="wide">${join ? 'Vstúpiť' : 'Založiť miestnosť'}</button>
      <p id="cp" role="status"></p>${join ? '<p class="ct"><button class="t" id="izo">Mám iný kód</button></p>' : `<p class="izor">alebo sa pridaj ku kamarátom</p><form id="izf" class="izf"><input id="izc" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Kód miestnosti" placeholder="KÓD"><button>Vstúpiť</button></form>`}
      <p class="how sm">Bez registrácie. Miestnosť po 12 hodinách bez hry zmizne.</p>`); err = '';
    $('nick').value = G.nick() || '';
    const tell = (t, mine, code) => { const e = $('cp'); if (!e) return; e.textContent = t; if (mine) { const b = document.createElement('button'); b.className = 'soft wide'; b.textContent = 'Áno, som to ja'; b.onclick = () => go(null, code, true); e.append(b); } };
    const go = async (e, code, claim) => {
      e?.preventDefault(); const k = G.cleanNick($('nick').value); if (!k) { tell('Najprv napíš prezývku.'); $('nick').focus(); return; } if (busy) return; busy = true; tell('Otváram dvere.');
      let r; try { r = await net.enter(k, code, claim); } catch { r = {error: offline}; } busy = false;
      if (r.error) return tell(r.error, r.mine, code);
      if (key && key.token !== r.token) net.leave(key).catch(() => {}); if (key) drop(); key = r; err = ''; led = ''; G.nick(k); G.joined(); SFX[3](); watch(); if (here()) draw(true);
    };
    // Vyplnený kód má prednosť, aby Enter pri prezývke nezaložil prázdnu miestnosť.
    const typed = () => $('izc')?.value ? ($('izf').requestSubmit(), true) : false;
    $('nf').onsubmit = e => { e.preventDefault(); if (!typed()) go(e, join); }; click('gotit', e => go(e, join));
    click('izo', () => { G.joined(); err = ''; draw(true); });
    if ($('izf')) { $('izc').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }; $('izf').onsubmit = e => { const c = $('izc').value; e.preventDefault(); if (c.length !== 5) return tell('Kód má päť znakov.'); if (!/^[A-HJKMNP-Z2-9]{5}$/.test(c)) return tell('Skontroluj kód. Nikdy v ňom nie je 0, 1, I, L ani O.'); go(e, c); }; }
    if (!touch) $(G.nick() && !join ? 'izc' : 'nick').focus({preventScroll: true});
  }

  function lobby(m) {
    const h = host(), hr = v.players.filter(p => !p.away).length, N = v.players.length, T = Object.keys(PARTY).length, few = v.game === 'im' ? 3 : 2, pick = v.game === 'op' || v.game === 'mix', secret = v.game === 'im' || v.game === 'mix';
    page(m, 'lo', `<p class="tag">Miestnosť, ${N} z 10 hráčov</p>${why()}<div class="izk"><button id="izq" aria-label="Zväčšiť QR kód">${net.qr(url())}</button><div><small>Kód</small><b>${v.code}</b><button id="inv">Poslať odkaz</button></div></div>
      <p id="cp" role="status"></p><ul class="zl">${v.players.map(p => `<li class="${p.id === key.id ? 'me' : ''} ${p.away ? 'aw' : ''}">${bulb(p.id, p.k, p.away ? '' : 'on')}<span>${esc(p.k)}${p.away ? '<small>preč</small>' : p.id === v.host ? '<small>vedie hru</small>' : ''}</span>${h && p.id !== key.id ? `<button data-rm="${esc(p.id)}" aria-label="Odobrať: ${esc(p.k)}">×</button>` : ''}</li>`).join('')}</ul>
      ${h ? `<div class="zgm" role="group" aria-label="Hra">${GAMES.map(([k, t]) => `<button data-g="${k}" aria-pressed="${v.game === k}">${ICON[k]}<span>${t}</span></button>`).join('')}</div>` : `<div class="zgm one"><div>${ICON[v.game]}<h2>${GAMES.find(g => g[0] === v.game)[1]}</h2></div></div>`}<p class="how">${ABOUT[v.game]}${v.game === 'op' ? ` ${WAY[v.md]}` : ''}</p>
      ${h && pick ? `<div class="chs" role="group" aria-label="Spôsob">${[['op', 'Opisovať'], ['uk', 'Ukazovať'], ['st', 'Striedať']].map(([k, t]) => `<button data-m="${k}" aria-pressed="${v.md === k}">${t}</button>`).join('')}</div>` : ''}${h && secret ? `<div class="chs"><button id="ph" aria-pressed="${v.hint}">Impostor dostane nápovedu</button>${hr > 5 ? `<button id="p2" aria-pressed="${v.two}">Dvaja impostori</button>` : ''}</div>` : ''}
      ${h && v.game !== 'kv' && (secret || v.md !== 'uk') ? `<details class="tps" ${tps ? 'open' : ''}><summary>Témy slov: ${v.on.length === T ? 'všetky' : `${v.on.length} z ${T}`}</summary><div class="chs" role="group" aria-label="Témy">${Object.entries(PARTY).map(([k, q]) => `<button data-t="${k}" aria-pressed="${v.on.includes(k)}">${q.n}</button>`).join('')}</div></details>` : ''}
      ${evening()}${foot()}<div class="zst">${h ? `<button id="gotit" class="wide" ${hr < few ? 'disabled' : ''}>${hr < few ? `Treba aspoň ${few === 3 ? 'troch' : 'dvoch'} hráčov` : 'Začať hru'}</button>` : wait(`Hru spustí ${name(v.host)}.`)}</div>`);
    const set = x => call(() => net.set(key, x));
    click('inv', () => send(`Poď sa s nami hrať na povalu! Kód miestnosti je ${v.code}.\n${url()}`)); click('izq', () => { qrOn = !qrOn; $('izq').classList.toggle('bigq', qrOn); }); $('izq').classList.toggle('bigq', qrOn);
    m.querySelectorAll('[data-rm]').forEach(b => sure(b, () => call(() => net.leave(key, b.dataset.rm))));
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => set({game: b.dataset.g})); m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => set({md: b.dataset.m}));
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t, x = v.on.includes(k) ? v.on.filter(y => y !== k) : [...v.on, k]; x.length ? set({on: x}) : note('Aspoň jednu tému nechaj.'); });
    if (m.querySelector('.tps')) m.querySelector('.tps').ontoggle = e => { tps = e.target.open; };
    click('ph', () => set({hint: !v.hint})); click('p2', () => set({two: !v.two})); click('gotit', () => act('start'));
  }

  /** Žiarovky hráčov. Rozsvieti sa tá, ktorej majiteľ už odpovedal. */
  const crowd = ps => `<ul class="zbs">${ps.map(p => `<li>${bulb(p.id, p.k, `${done().includes(p.id) ? 'on' : ''} ${away(p.id) ? 'aw' : ''}`, `data-p="${esc(p.id)}"`)}<small>${p.id === key.id ? 'ty' : esc(p.k)}</small></li>`).join('')}</ul><p class="zn" id="izn" role="status">${counter()}</p>`;
  function kviz(m) {
    const q = v.kv, p = v.phase, open = p === 'ka', rank = [...q.ps].sort((a, b) => b.p - a.p), me = q.ps.find(x => x.id === key.id), good = q.ans?.filter(x => x.to === q.r) || [];
    if (p === 'kr') { page(m, 'kr', `<p class="tag">Kvíz, ${q.n} otázok</p><div class="z321"><b id="izt" class="go">${Math.min(3, secs(q.end))}</b></div><h2>Pripravte sa!</h2><p class="how">Prvá otázka: ${esc(q.k)}</p>`); tick(); return; }
    if (p === 'kend') {
      const top = rank.filter(x => x.p === rank[0]?.p), rows = rank.map(x => ({id: x.id, k: x.k, n: x.p, sub: `${x.ok || 0} z ${q.n} správne`}));
      page(m, 'end', `<p class="tag">Koniec kvízu</p><h2>${!rank[0]?.p ? 'Dnes nikto nesvietil' : top.length > 1 ? 'Remíza na čele!' : top[0].id === key.id ? 'Vyhrávaš!' : `Vyhráva ${esc(top[0].k)}!`}</h2>${podium(rows, points)}${babka(me ? (me.ok || 0) > 7 ? 'Ty máš ale hlavičku!' : (me.ok || 0) > 4 ? 'Pekne, viac ako polovica!' : 'Teraz už vieš viac ako predtým.' : 'To bol výkon!')}${again()}${board(rows)}
        <details class="tps"><summary>Čo sme sa dozvedeli</summary><ul class="zq">${q.all.map(x => `<li>${x.c ? `<img src="/vlajky/${esc(x.c)}.svg" alt="" width="48" height="36">` : `<small>${esc(x.k)}</small><span>${esc(x.q)}</span>`}<b>${esc(x.a)}</b>${x.f ? `<p>${esc(x.f)}</p>` : ''}</li>`).join('')}</ul></details>${evening()}${foot()}`);
      click('gotit', () => act('start')); return;
    }
    const mine = q.mine ?? (tapped < 0 ? undefined : tapped), ok = mine === q.r, m2 = q.x2 ? 2 : 1, plus = id => open && good.some(x => x.by === id) ? m2 * (good[0].by === id && q.ps.length > 1 ? 3 : 2) : 0, short = q.a.every(a => a.length < 17 && a.split(' ').every(w => w.length < 10));
    const say = !q.inn ? 'Riešenie' : mine === undefined ? 'Čas vypršal' : ok ? good[0]?.by === key.id && q.ps.length > 1 ? 'Najrýchlejšia správna odpoveď!' : 'Správne!' : 'Vedľa';
    page(m, open ? 'kq ka' : 'kq', `<div class="zd"><ol class="zc" aria-label="Otázka ${q.i + 1} z ${q.n}">${Array.from({length: q.n}, (_, i) => `<li class="${i < q.i ? 'was' : i === q.i ? 'now' : ''}"></li>`).join('')}</ol>${open ? '' : clock(q.end, q.secs)}<span class="zs">${me ? points(me.p) : ''}</span></div>
      ${open ? `<p class="zv ${ok ? 'ok' : 'no'}" role="status"><b>${say}</b>${plus(key.id) ? `<em>+${plus(key.id)}</em>` : ''}</p>` : ''}
      <p class="zk"><span>${esc(q.k)}</span>${q.x2 ? '<span class="x2">Za dvojnásobok</span>' : ''}</p>${quizPic(q)}<h2>${esc(q.q)}</h2>
      <div class="zo ${short || q.c ? 'duo' : ''}">${q.a.map((a, i) => { const by = open ? q.ans.filter(x => x.to === i) : []; return `<button data-a="${i}" ${open || !q.inn || mine !== undefined ? 'disabled' : ''} class="${open ? i === q.r ? 'ok' : i === mine ? 'no' : 'dim' : i === mine ? 'my' : ''}"><i aria-hidden="true">${open && i === q.r ? '✓' : open && i === mine ? '✕' : LETTER[i]}</i><span>${esc(a)}${open && i === q.r ? '<span class="sr">, správna odpoveď</span>' : open && i === mine ? '<span class="sr">, tvoja odpoveď</span>' : ''}</span>${by.length ? `<span class="zw" title="${by.map(x => name(x.by, q.ps)).join(', ')}">${by.map(x => bulb(x.by, raw(x.by, q.ps), 'on')).join('')}<span class="sr">${by.map(x => name(x.by, q.ps)).join(', ')}</span></span>` : ''}</button>`; }).join('')}</div>
      ${open ? `${q.f ? `<p class="zfa">${esc(q.f)}</p>` : ''}${host() ? '<button id="gotit" class="wide">Ďalej</button>' : ''}<p class="zau"><i style="animation-duration:12s;animation-delay:${Math.min(0, (q.end - now()) / 1000 - 12).toFixed(1)}s"></i></p>${board(rank.map(x => ({id: x.id, k: x.k, n: x.p, plus: plus(x.id)})), null)}${foot()}` : `${q.inn ? '' : wait('Zapojíš sa v ďalšej hre.')}${crowd(q.ps)}`}`);
    m.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const i = +b.dataset.a; if (tapped >= 0) return; tapped = i; tone(440, 0, .1, 'triangle'); buzz(15); m.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; }); b.classList.add('my'); const s = v.seq; if (await act('ans', {i}) === undefined && v?.seq === s) { tapped = -1; if (here()) draw(); } });
    click('gotit', () => act('next')); tick();
  }

  function impostor(m) {
    const r = v.im, p = v.phase, h = host();
    // Obe karty majú rovnaké farby aj riadky, aby impostora neprezradil letmý pohľad.
    const secret = `<small>${r.w ? 'Tajné slovo' : 'Tajné slovo nevieš'}</small><b>${r.w ? esc(r.w) : 'Si impostor'}</b><span>${r.w ? esc(r.mean || 'Nepovedz ho nahlas') : r.hint ? `Nápoveda: ${esc(r.hint)}` : 'Tvár sa, že áno'}</span>`;
    const card = text => `<button id="izu" class="zx ${up ? 'up' : ''}" aria-pressed="${up}">${up ? `${secret}<em>Ťukni a skryje sa</em>` : `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 21v-6a10 10 0 0 1 20 0v6M10 21h28v20H10zM24 29v5"/></svg><b>${text}</b><span>Ťukni, keď sa nikto nepozerá</span>`}</button>`;
    const flip = () => click('izu', () => { up = !up; if (up) tone(440, 0, .12, 'triangle'); buzz(15); draw(); });
    if (!r.inn && p !== 'res') { page(m, 'im', `<p class="tag">Práve sa hrá</p><h2>Impostor</h2>${wait('Zapojíš sa v ďalšom kole.')}${h && p !== 'last' ? `<button id="gotit" class="wide">${p === 'talk' ? 'Hlasovať' : 'Uzavrieť hlasovanie'}</button>` : ''}${foot()}`); if ($('gotit')) sure($('gotit'), () => act(p === 'talk' ? 'vote' : 'close')); return; }
    if (p === 'talk') {
      const i = Math.max(0, r.ps.findIndex(x => x.id === r.first)), order = [...r.ps.slice(i), ...r.ps.slice(0, i)];
      page(m, 'im', `<p class="zk"><span>Téma: ${esc(r.topic)}</span>${v.two && r.ps.length > 5 ? '<span class="x2">Dvaja impostori</span>' : ''}</p>${card('Moje slovo')}
        <ol class="zi"><li>Dokola povedzte po jednom slove, ktoré s tajným súvisí. Nie príliš jasne!</li><li>Dajte si dve kolá a potom hlasujte.</li></ol><h3 class="zh">Poradie</h3><ol class="zor">${order.map(x => `<li class="${x.id === key.id ? 'me' : ''}">${bulb(x.id, x.k, 'on')}<span>${x.id === key.id ? 'ty' : esc(x.k)}</span></li>`).join('')}</ol>
        ${h ? '<button id="gotit" class="wide">Hlasovať</button>' : wait(`Hlasovanie spustí ${name(v.host)}.`)}${foot()}`);
      flip(); if (h) sure($('gotit'), () => act('vote')); return;
    }
    if (p === 'vote') {
      const L = r.ps.filter(x => x.id !== key.id && (!r.tie || r.tie.includes(x.id)));
      page(m, 'im', `<p class="tag">Tajné hlasovanie</p><h2>${r.tie ? 'Zhoda! Hlasujte ešte raz' : 'Kto je impostor?'}</h2>${r.tie ? '<p class="how">Vyberte len z hráčov, ktorí mali najviac hlasov. Pri ďalšej zhode impostor unikne.</p>' : ''}<div class="zvo">${L.map(x => `<button data-i="${esc(x.id)}" aria-pressed="${r.mine === x.id}">${bulb(x.id, x.k, 'on')}<span>${esc(x.k)}</span></button>`).join('')}</div>${crowd(r.ps)}${h ? '<p class="ct"><button class="t" id="izz">Uzavrieť hlasovanie</button></p>' : ''}${foot()}`);
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { tone(440, 0, .1, 'triangle'); buzz(15); act('pick', {who: b.dataset.i}); }); if ($('izz')) sure($('izz'), () => act('close')); return;
    }
    if (p === 'last') {
      const me = r.out === key.id;
      page(m, 'im', `<p class="tag">Odhalený impostor</p><h2>${me ? 'Máš poslednú šancu' : `${name(r.out, r.ps)} má poslednú šancu`}</h2>${r.imp ? `<p class="how">${me ? 'Povedz nahlas, aké bolo tajné slovo. Za správny tip máš bod.' : 'Drž palce, nech uhádne tajné slovo.'}</p>${wait('Ostatní rozhodnú, či to sedí.')}` : `<p class="how">Vypočujte si tip a potom rozhodnite, či sedí.</p>${card('Pozrieť tajné slovo')}<div class="two zag"><button id="ya" class="soft">Uhádnuté</button><button id="no" class="soft">Vedľa</button></div>`}${foot()}`);
      flip(); if ($('ya')) { sure($('ya'), () => act('yes')); sure($('no'), () => act('no')); } return;
    }
    const hit = id => r.votes.filter(y => y.to === id), L = r.ps.map(x => ({id: x.id, k: x.k, n: hit(x.id).length, sub: hit(x.id).map(y => name(y.by, r.ps)).join(', ')})).filter(x => x.n).sort((a, b) => b.n - a.n), all = r.win === 'all';
    page(m, 'end', `<p class="tag">${all ? 'Vyhrala partia' : 'Vyhral impostor'}</p><div class="zu">${r.imps.map(i => bulb(i, raw(i, r.ps), 'on')).join('')}<h2>${r.imps.map(i => name(i, r.ps)).join(' a ')}</h2><small>${r.imps.length > 1 ? 'boli impostori' : 'je impostor'}</small></div><div class="zx up flat"><small>Tajné slovo</small><b>${esc(r.w)}</b>${r.mean ? `<span>${esc(r.mean)}</span>` : ''}</div>${babka(all ? 'Mňa neoklameš!' : r.out && r.imps.includes(r.out) ? 'Uhádnuť slovo na poslednú chvíľu? Klobúk dole.' : 'Ten vás ale vodil za nos!', all ? 'joy' : 'oh')}${again()}${L.length ? `<h3 class="zh">Kto na koho ukázal</h3>${board(L, n => form(n, 'hlas', 'hlasy', 'hlasov'))}` : ''}${evening()}${foot()}`);
    click('gotit', () => act('start'));
  }

  function opis(m) {
    const o = v.op, p = v.phase, me = o.who === key.id, h = host(), pair = o.teams.length === 1, trio = o.teams.length === 3, two = !pair && !trio, t = o.turn % o.teams.length, who = name(o.who, o.ps);
    const mt = o.teams.findIndex(x => x.includes(key.id)), inn = mt >= 0, verb = o.uk ? 'ukazuje' : 'opisuje', guess = o.ps.filter(x => x.id !== o.who);
    const rows = o.pts.map((n, i) => two ? {c: TCOL[i], k: TEAM[i], n, me: i === mt, sub: o.teams[i].map(id => name(id, o.ps)).join(', ')} : {id: o.teams[i][0], k: raw(o.teams[i][0], o.ps), n}).sort((a, b) => b.n - a.n);
    const score = () => pair ? `<p class="zpa"><b>${o.pts[0]}</b>${form(o.pts[0], 'spoločné slovo', 'spoločné slová', 'spoločných slov')}${o.best ? `<small>Rekord v tejto miestnosti: ${o.best}</small>` : ''}</p>` : board(rows);
    if (p === 'oready') {
      const rule = pair ? 'Hráte spolu: každé uhádnuté slovo je spoločný bod.' : trio ? 'Bod má ten, kto slovo opisuje, aj ten, kto ho uhádne.' : `Za každé uhádnuté slovo má tím bod.${inn ? ` Si v tíme ${TEAM[mt]}.` : ''}`;
      page(m, 'op', `<p class="zk"><span>Kolo ${o.turn + 1} z ${o.turns}</span>${two ? `<span class="tm" style="--c:${TCOL[t]}">Hrajú ${TEAM[t]}</span>` : ''}</p><div class="zwh">${bulb(o.who, raw(o.who, o.ps), 'on')}<h2>${me ? `Teraz ${o.uk ? 'ukazuješ' : 'opisuješ'} ty` : `Teraz ${verb} ${who}`}</h2></div><p class="how">${me ? o.uk ? 'Bez slov a bez zvukov. Len rukami, nohami a tvárou.' : 'Hovor čokoľvek, len nie to slovo ani jeho časť.' : !inn ? 'Zapojíš sa v ďalšej hre.' : two && mt !== t ? `Teraz strážiš. Uvidíš slová a keď ${o.uk ? `${who} prehovorí` : `${who} povie zakázané slovo`}, zakričíš Stop.` : 'Hádaj nahlas, čo to je. Tipovať môžeš, koľko chceš.'}</p>${me ? `<button id="gotit" class="wide">Štart, ${o.secs === 60 ? '60 sekúnd' : '2 minúty'}</button>` : inn ? wait(`Čakáme, kým ${who} odštartuje.`) : ''}<p class="how sm">${rule}</p>${o.turn || pair && o.best ? score() : two ? board(rows) : ''}${h && !me ? '<p class="ct"><button class="t" id="izz">Preskočiť hráča</button></p>' : ''}${foot()}`);
      click('gotit', () => act('go')); if ($('izz')) sure($('izz'), () => act('skip')); return;
    }
    if (p === 'oplay') {
      page(m, 'op play', `<div class="zd"><span class="zs l">${me ? o.uk ? 'Ukazuješ ty' : 'Opisuješ ty' : `${o.uk ? 'Ukazuje' : 'Opisuje'} ${who}`}</span>${clock(o.end, o.secs)}<span class="zs">${words(o.good)}</span></div><div class="zcard ${o.cur ? '' : 'g'}">${o.cur ? `${me ? '' : '<small>Toto hádajú súperi, stráž ich</small>'}<b>${esc(o.cur.w)}</b>${o.cur.mean ? `<span>${esc(o.cur.mean)}</span>` : ''}` : `<b>${inn ? 'Hádaj nahlas!' : 'Práve sa hrá'}</b><span>${two ? `Hrajú ${TEAM[t]}` : pair ? 'Tipuj, čo ti napadne' : 'Hádajú všetci'}</span>`}</div>${me ? trio ? `<p class="zn">Kto uhádol?</p><div class="two opb">${guess.map(x => `<button data-n="${esc(x.id)}">${bulb(x.id, x.k, 'on')}${esc(x.k)}</button>`).join('')}</div><button id="no" class="soft wide">Preskočiť slovo</button>` : '<div class="two opb"><button id="no" class="soft">Preskočiť</button><button id="ya">Uhádnuté</button></div>' : foot()}`);
      const nx = (ok, by) => { tone(ok ? 880 : 300, 0, .1, 'triangle'); buzz(ok ? 20 : 10); act('word', {i: o.i, ok, ...(by && {who: by})}); };
      click('ya', () => nx(true)); click('no', () => nx(false)); m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => nx(true, b.dataset.n)); tick(); return;
    }
    if (p === 'osum') {
      const can = me || h, nextWho = o.turn + 1 < o.turns;
      page(m, 'op', `<p class="tag">${two ? TEAM[t] : pair ? 'Spolu' : who}, čas vypršal</p><h2>${two ? 'Toto kolo: ' : 'Uhádnuté: '}${words(o.good)}</h2><p class="how">${can ? trio ? 'Ťukaním na slovo zmeníš, kto ho uhádol.' : 'Skontroluj body. Ťuknutím slovo pridáš alebo uberieš.' : `Body ešte môže opraviť ${who}.`}</p><ul class="zsl">${o.list.map((l, i) => `<li><button data-w="${i}" aria-pressed="${l.ok}" ${can ? '' : 'disabled'}><i aria-hidden="true">${l.ok ? '✓' : '✕'}</i><span>${esc(l.w)}${l.by ? `<small>${name(l.by, o.ps)}</small>` : ''}</span></button></li>`).join('')}</ul>${can ? `<button id="gotit" class="wide">${nextWho ? 'Ďalej' : 'Kto vyhral?'}</button>` : ''}${foot()}`);
      m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
        const i = +b.dataset.w, l = o.list[i]; if (!trio) return act('flip', {i, ok: !l.ok});
        const at = l.ok ? guess.findIndex(x => x.id === l.by) + 1 : 0, by = guess[at]; act('flip', {i, ok: !!by, ...(by && {who: by.id})});
      }); click('gotit', () => act('done')); return;
    }
    const top = Math.max(...o.pts), win = o.pts.flatMap((x, i) => x === top ? [i] : []);
    page(m, 'end', `<p class="tag">Koniec hry</p>${why()}<h2>${pair ? o.rec ? 'Nový rekord!' : `Spolu ${words(o.pts[0])}` : !top ? 'Dnes bez bodov' : win.length > 1 ? 'Remíza!' : two ? `Vyhrali ${TEAM[win[0]]}!` : o.teams[win[0]][0] === key.id ? 'Vyhrávaš!' : `Vyhráva ${name(o.teams[win[0]][0], o.ps)}!`}</h2>${trio ? podium(rows, points) : ''}${babka(pair ? o.rec ? 'Vy si rozumiete aj bez slov!' : 'Nabudúce ešte o jedno viac!' : 'To bol výkon!')}${again()}${score()}${pair ? '' : evening()}${foot()}`);
    click('gotit', () => act('start'));
  }

  // Ťuknutie tesne po zmene obrazovky patrilo ešte tej predošlej, preto sa neráta.
  $('panel').addEventListener('click', e => { if (here() && v && Date.now() - fresh < 450 && e.target.closest('#main button')) { e.stopPropagation(); e.preventDefault(); } }, true);
  return {
    open() { err = ''; key ||= saved(); if (key) watch(); },
    draw(join) {
      const m = $('main'); if (key && join && join !== key.code) return door(m, join);
      if (!key) return door(m, join);
      if (!v) { page(m, 'do', `<p class="tag">Miestnosť ${key.code}</p><h2>Vraciam ťa do hry</h2><p class="how">${on ? 'Chvíľku strpenia.' : offline}</p><p class="ct"><button class="t" id="ize">Odísť z miestnosti</button></p>`); return wire(); }
      const p = v.phase; p === 'lobby' ? lobby(m) : v.kv ? kviz(m) : v.im ? impostor(m) : opis(m); wire();
    },
    /** Zavretie panela. Hráč v miestnosti ostáva, len sa prestane sťahovať jej stav a po chvíli je pre ostatných preč. */
    hide() { close(); v = null; led = ''; store(sessionStorage, HERE, null); $('izm')?.remove(); },
    stop() { close(); net.stop(); document.removeEventListener('visibilitychange', awake); removeEventListener('pageshow', awake); },
  };
}
const svg = d => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const ICON = {
  kv: svg('<path d="M24 5a13 13 0 0 0-7 24c1.5 1.2 2 3 2 5h10c0-2 .5-3.8 2-5A13 13 0 0 0 24 5zM19 39h10M21 44h6"/><path d="M20 16a4 4 0 1 1 5 4c-1 .5-1 1.2-1 2.5"/>'),
  im: svg('<path d="M8 24c0-10 7-17 16-17s16 7 16 17-7 17-16 17S8 34 8 24z"/><path d="M8 20h32v7c0 3-3 5-7 5-5 0-6-5-9-5s-4 5-9 5c-4 0-7-2-7-5z"/>'),
  op: svg('<path d="M6 10h27v18H18l-8 7v-7H6z"/><path d="M38 17h4v17h-4v6l-7-6H20"/>'),
  mix: svg('<rect x="8" y="8" width="32" height="32" rx="7"/><path d="M17 17h.1M31 17h.1M24 24h.1M17 31h.1M31 31h.1"/>'),
};
