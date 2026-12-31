// Miestnosť pre partiu: každý na svojom mobile. Pravidlá drží server (convex/room.ts), tu je len to, čo hráč vidí.
// Tento súbor nevzniká prevodom, upravuje sa priamo. Hra si ho stiahne, až keď ho treba. G sú pomôcky z game/engine.js.
import * as net from '@/lib/izba';
import { PARTY } from './content/party.js';

const KEEP = 'povala-izba', HERE = 'povala-izba-tu', GAMES = [['kv', 'Kvíz z povaly'], ['im', 'Impostor'], ['op', 'Opíš to!'], ['mix', 'Náhodne']];
const ABOUT = {
  kv: 'Desať otázok, všetci naraz. Správna odpoveď sú 2 body, najrýchlejší má bod navyše.', im: 'Každý uvidí rovnaké tajné slovo, len impostor nie. Od troch hráčov.',
  op: 'Jeden opisuje slová, ostatní hádajú nahlas. Od štyroch ľudí hráte v dvoch tímoch.', mix: 'Hru zakaždým vyberie náhoda.',
};
const TEAM = ['Mačky', 'Myši'], plural = c => `${c} ${c === 1 ? 'bod' : c > 1 && c < 5 ? 'body' : 'bodov'}`;
const store = (s, k, v) => { try { if (v === undefined) return JSON.parse(s.getItem(k)); v === null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { return null; } };
/** Uložená miestnosť, ak v nej hráč bol za posledných 12 hodín. */
export const saved = () => { const o = store(localStorage, KEEP); return o && /^[A-Z2-9]{5}$/.test(o.code) && typeof o.id === 'string' && typeof o.token === 'string' && Date.now() - o.at < 432e5 ? {code: o.code, id: o.id, token: o.token} : null; };

export function izba(G) {
  const {$, esc, say, SFX, tone, buzz, burst, send, sure, touch} = G;
  let key = null, v = null, off = null, unlink = null, on = true, late = null, err = '', up = false, off0 = 0, tm = 0, busy = false, qrOn = false, tps = false, tapped = -1;
  const here = () => G.here();
  const now = () => Date.now() + off0, secs = end => Math.max(0, Math.ceil((end - now()) / 1000));
  const url = () => `${location.origin}/#i=${key.code}`;
  const name = (id, ps) => { const p = [...(ps || []), ...v.players].find(p => p.id === id); return p ? esc(p.k) : 'Hráč'; };
  const host = () => v.host === key.id;
  const offline = 'Nie je spojenie. Skús to o chvíľu.';

  function close() { off?.(); unlink?.(); off = unlink = null; clearTimeout(tm); clearTimeout(late); }
  function drop(msg) { close(); key = v = null; store(localStorage, KEEP, null); store(sessionStorage, HERE, null); err = msg || ''; }
  function watch() {
    if (off || !key) return;
    store(localStorage, KEEP, {...key, at: Date.now()}); store(sessionStorage, HERE, 1);
    off = net.watch(key, got, () => { err = offline; if (here()) draw(); });
    unlink = net.link(x => { clearTimeout(late); if (x) { if (!on) { on = true; if (here()) draw(); } } else late = setTimeout(() => { on = false; if (here()) draw(); }, 2500); });
    net.skew().then(x => { off0 = x; }, () => {});
  }
  function got(x) {
    if (x.error) { drop(x.gone && v ? 'V tejto miestnosti už nie si.' : x.error); if (here()) { say('Tá miestnosť je zamknutá.', 'hmm'); draw(true); } return; }
    const was = v; v = x; err = '';
    if (!was || was.seq !== x.seq) { up = false; tapped = -1; if (was) mood(was); }
    if (!here()) return;
    // Cudzí hlas zmení len počítadlo, aby sa pod prstom neprekreslili tlačidlá.
    const count = s => JSON.stringify(s, (k, y) => (k === 'done' || k === 'voted' ? 0 : y));
    if (was && $('izn') && count(was) === count(x)) { $('izn').textContent = counter(); return; }
    draw(!was || was.phase !== x.phase);
  }
  const counter = () => v.phase === 'vote' ? `Hlasovalo ${v.im.voted} z ${v.im.ps.length}` : `Odpovedalo ${v.kv.done} z ${v.kv.ps.length}`;
  function mood(was) {
    const p = v.phase, me = key.id;
    if (p === was.phase && p !== 'kq') return;
    if (p === 'kq' && v.kv.i === 0) { SFX.open(); say('Kto má v hlave najviac svetla?', 'joy'); }
    if (p === 'ka') { const ok = v.kv.mine === v.kv.r; SFX[ok ? 2 : 0](); buzz(ok ? 25 : [50, 40, 50]); say(ok ? v.kv.ans.find(a => a.to === v.kv.r).by === me && v.kv.ps.length > 1 ? 'Najrýchlejšie zo všetkých!' : 'Správne!' : v.kv.mine === undefined ? 'Čas vypršal.' : 'Vedľa! Teraz to už vieš.', ok ? 'joy' : 'oh'); }
    if (p === 'kend') { SFX[3](); burst(600, 300, 60); say('To ste mi ale hlavičky!', 'joy'); }
    if (p === 'talk') { SFX.open(); buzz(40); say('Pozeraj len na svoje slovo!', 'hmm'); }
    if (p === 'vote') { tone(440, 0, .2, 'triangle'); buzz([40, 40, 40]); say('Tak kto to je?', 'hmm'); }
    if (p === 'last') { SFX[3](); buzz([30, 50, 80]); say('Mám ťa!', 'joy'); }
    if (p === 'res') { const w = v.im.win === 'all'; SFX[w ? 3 : 0](); if (w) burst(600, 300, 60); say(w ? 'Partia vyhrala!' : 'Impostor vás dobehol!', w ? 'joy' : 'oh'); }
    if (p === 'oready') say(v.op.who === me ? 'Teraz ty!' : 'Pripravte sa!', 'joy');
    if (p === 'oplay') SFX.open();
    if (p === 'osum') { SFX[0](); buzz([200, 80, 200]); say('Čas! Kto má bod navyše?', 'oh'); }
    if (p === 'oend') { SFX[3](); burst(600, 300, 60); say('To bol výkon!', 'joy'); }
  }
  /** Pošle ťuknutie. Obrazovku zmení až odpoveď servera, preto druhé ťuknutie počas čakania nič nerobí. */
  async function call(f) {
    if (busy) return; busy = true;
    try { const r = await f(); if (r?.error) say(r.error, 'hmm'); return r; } catch { say(offline, 'hmm'); } finally { busy = false; }
  }
  const act = (a, x = {}) => call(() => net.act(key, {a, seq: v.seq, ...x}));
  const click = (id, f) => { if ($(id)) $(id).onclick = f; };
  const draw = top => { const P = $('panel'), y = P.scrollTop; G.render(true); P.scrollTop = top ? 0 : y; };

  function tick() { // čas na obrazovke, odpočítava podľa hodín servera
    clearTimeout(tm); if (!here() || !v) return;
    const e = $('izt'), end = v.phase === 'oplay' ? v.op.end : v.phase === 'kq' ? v.kv.end : 0; if (!e || !end) return;
    const s = Math.min(v.phase === 'kq' ? 15 : 60, secs(end)); if (e.textContent !== `${s}`) { e.textContent = s; e.classList.toggle('hot', s <= (v.phase === 'kq' ? 5 : 10)); if (s && s <= (v.phase === 'kq' ? 3 : 5)) tone(660, 0, .08, 'triangle'); }
    if (s) tm = setTimeout(tick, 200);
  }

  // ---------- obrazovky ----------
  function door(m, join) { // založiť alebo vstúpiť
    m.innerHTML = `<p class="tag">Každý na svojom mobile</p><h2>${join ? `Miestnosť ${esc(join)}` : 'Spoločná hra až pre desiatich'}</h2>${err ? `<p class="hint">${esc(err)}</p>` : ''}
      <form id="nf"><input id="nick" maxlength="14" autocomplete="off" aria-label="Prezývka" placeholder="Tvoja prezývka"></form><button id="gotit" class="wide">${join ? 'Vstúpiť' : 'Založiť miestnosť'}</button>
      ${join ? '<p class="ct"><button class="t" id="izo">Mám iný kód</button></p>' : `<p class="how izor">alebo sa pridaj ku kamarátom</p><form id="izf" class="izf"><input id="izc" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="Kód miestnosti" placeholder="KÓD"><button>Vstúpiť</button></form>`}
      <p id="cp" role="status"></p><p class="how sm">Bez registrácie. Miestnosť po 12 hodinách bez hry zmizne.</p>`;
    $('nick').value = G.nick() || '';
    const go = async (e, code) => {
      e?.preventDefault(); const k = G.cleanNick($('nick').value); if (!k) { $('cp').textContent = 'Najprv napíš prezývku.'; $('nick').focus(); return; } if (busy) return; busy = true; $('cp').textContent = 'Otváram dvere.';
      let r; try { r = await net.enter(k, code); } catch { r = {error: offline}; } busy = false;
      if (r.error) { if ($('cp')) $('cp').textContent = r.error; return; }
      if (key) { net.leave(key).catch(() => {}); drop(); } key = r; err = ''; G.nick(k); G.joined(); SFX[3](); say(code ? 'Vitaj medzi nami!' : 'A teraz ich pozvi!', 'joy'); watch(); if (here()) draw(true);
    };
    $('nf').onsubmit = e => go(e, join); click('gotit', e => go(e, join));
    click('izo', () => { G.joined(); err = ''; draw(true); });
    if ($('izf')) { $('izc').oninput = e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); }; $('izf').onsubmit = e => { const c = $('izc').value; e.preventDefault(); if (!/^[A-HJKMNP-Z2-9]{5}$/.test(c)) { $('cp').textContent = 'Kód má päť znakov.'; return; } go(e, c); }; }
    if (!touch) $(G.nick() && !join ? 'izc' : 'nick').focus({preventScroll: true});
  }
  const table = (rows, unit) => `<ul class="pts">${rows.map(([k, p, me, x]) => `<li class="${me ? 'me' : ''}"><span>${k}${x ? `<small>${x}</small>` : ''}</span><b>${unit ? unit(p) : p}</b></li>`).join('')}</ul>`;
  const evening = () => { const L = [...v.players].sort((a, b) => b.pts - a.pts); return L.some(p => p.pts) ? `<h3 class="izh">Poradie večera</h3>${table(L.map(p => [esc(p.k), p.pts, p.id === key.id]))}` : ''; };
  const foot = () => `<p class="ct">${host() ? `${v.phase === 'lobby' ? '' : '<button class="t" id="izl">Zmeniť hru</button> '}` : `<button class="t" id="izv">Prevziať vedenie</button> `}<button class="t" id="ize">Odísť</button></p>`;
  const again = () => host() ? '<button id="gotit" class="wide">Hrať ďalej</button>' : `<p class="how sm">Ďalšiu hru spustí ${name(v.host)}.</p>`;
  const wait = t => `<p class="how izw">${t}</p>`;
  function wire() {
    if ($('izl')) sure($('izl'), () => act('lobby')); if ($('izv')) sure($('izv'), () => act('host'));
    if ($('ize')) sure($('ize'), async () => { const k = key; drop(); net.leave(k).catch(() => {}); G.close(); });
  }

  function lobby(m) {
    const h = host(), N = v.players.length, T = Object.keys(PARTY).length, words = v.game !== 'kv', few = v.game === 'im' ? 3 : 2;
    m.innerHTML = `<p class="tag">Miestnosť, ${N} z 10</p><div class="izk"><button id="izq" aria-label="Ukázať QR kód">${net.qr(url())}</button><div><small>Kód</small><b>${v.code}</b><button id="inv" class="soft">Poslať odkaz</button></div></div>
      <p id="cp" role="status"></p><ul class="izp">${v.players.map(p => `<li class="${p.id === key.id ? 'me' : ''}">${esc(p.k)}${p.id === v.host ? '<small>vedie hru</small>' : ''}${h && p.id !== key.id ? `<button data-rm="${esc(p.id)}" aria-label="Odobrať: ${esc(p.k)}">×</button>` : ''}</li>`).join('')}</ul>
      ${h ? `<div class="two gms g4" role="group" aria-label="Hra">${GAMES.map(([k, t]) => `<button data-g="${k}" aria-pressed="${v.game === k}">${t}</button>`).join('')}</div>` : `<h2>${GAMES.find(g => g[0] === v.game)[1]}</h2>`}<p class="how sm">${ABOUT[v.game]}</p>
      ${h && words ? `${v.game !== 'im' ? `<div class="chs" role="group" aria-label="Spôsob">${[['op', 'Opisovať'], ['uk', 'Ukazovať'], ['st', 'Striedať']].map(([k, t]) => `<button data-m="${k}" aria-pressed="${v.md === k}">${t}</button>`).join('')}</div>` : ''}${v.game !== 'op' ? `<div class="chs"><button id="ph" aria-pressed="${v.hint}">Impostor dostane nápovedu</button>${N > 5 ? `<button id="p2" aria-pressed="${v.two}">Dvaja impostori</button>` : ''}</div>` : ''}
        <details class="tps" ${tps ? 'open' : ''}><summary>Témy slov: ${v.on.length === T ? 'všetky' : `${v.on.length} z ${T}`}</summary><div class="chs" role="group" aria-label="Témy">${Object.entries(PARTY).map(([k, q]) => `<button data-t="${k}" aria-pressed="${v.on.includes(k)}">${q.n}</button>`).join('')}</div></details>` : ''}
      ${h ? `<button id="gotit" class="wide" ${N < few ? 'disabled' : ''}>${N < few ? `Čakáme aspoň na ${few === 3 ? 'troch' : 'dvoch'} hráčov` : 'Začať hru'}</button>` : wait(`Hru spustí ${name(v.host)}.`)}${evening()}${foot()}`;
    const set = x => call(() => net.set(key, x));
    click('inv', () => send(`Poď sa s nami hrať na povalu! Kód miestnosti je ${v.code}.\n${url()}`)); click('izq', () => { qrOn = !qrOn; $('izq').classList.toggle('bigq', qrOn); }); $('izq').classList.toggle('bigq', qrOn);
    m.querySelectorAll('[data-rm]').forEach(b => sure(b, () => call(() => net.leave(key, b.dataset.rm))));
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => set({game: b.dataset.g})); m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => set({md: b.dataset.m}));
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t, x = v.on.includes(k) ? v.on.filter(y => y !== k) : [...v.on, k]; x.length ? set({on: x}) : say('Aspoň jednu tému nechaj.', 'hmm'); });
    if (m.querySelector('.tps')) m.querySelector('.tps').ontoggle = e => { tps = e.target.open; };
    click('ph', () => set({hint: !v.hint})); click('p2', () => set({two: !v.two})); click('gotit', () => act('start'));
  }

  function kviz(m) {
    const q = v.kv, open = v.phase === 'ka', rank = [...q.ps].sort((a, b) => b.p - a.p);
    if (v.phase === 'kend') {
      const top = rank.filter(p => p.p === rank[0]?.p);
      m.innerHTML = `<p class="tag">Koniec kvízu</p><h2>${!rank[0]?.p ? 'Dnes nikto nesvietil' : top.length > 1 ? 'Remíza na čele!' : `Vyhráva ${esc(top[0].k)}!`}</h2>${table(rank.map(p => [esc(p.k), p.p, p.id === key.id]), plural)}${again()}
        <details class="tps"><summary>Správne odpovede</summary><ul class="learn xl">${q.all.map(x => `<li><b><span>${esc(x.k)}: ${esc(x.q)}</span></b> ${esc(x.a)}</li>`).join('')}</ul></details>${evening()}${foot()}`;
      click('gotit', () => act('start')); return;
    }
    const mine = q.mine ?? (tapped < 0 ? undefined : tapped), flag = q.k === 'Vlajka';
    m.innerHTML = `<p class="tag opl"><span>${q.i + 1} z ${q.n}</span>${open ? '<b></b>' : `<b id="izt" role="timer">${Math.min(15, secs(q.end))}</b>`}<span>${plural(q.ps.find(p => p.id === key.id)?.p || 0)}</span></p>
      <p class="izs">${flag ? 'Ktorej krajine patrí?' : esc(q.k)}</p><h2 class="${flag ? 'izfl' : ''}">${esc(q.q)}</h2>
      <div class="iza">${q.a.map((a, i) => `<button data-a="${i}" ${open || !q.inn || mine !== undefined ? 'disabled' : ''} class="${open ? i === q.r ? 'ok' : i === mine ? 'no' : 'dim' : i === mine ? 'my' : ''}">${esc(a)}${open && q.ans.some(x => x.to === i) ? `<small>${q.ans.filter(x => x.to === i).map(x => name(x.by, q.ps)).join(', ')}</small>` : ''}</button>`).join('')}</div>
      ${open ? `${host() ? '<button id="gotit" class="wide">Ďalej</button>' : ''}${table(rank.map(p => [esc(p.k), p.p, p.id === key.id]))}` : `<p class="how sm" id="izn" role="status">${counter()}</p>`}`;
    m.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const i = +b.dataset.a; if (tapped >= 0) return; tapped = i; tone(440, 0, .1, 'triangle'); buzz(15); m.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; }); b.classList.add('my'); const s = v.seq; busy = false; if (await act('ans', {i}) === undefined && v?.seq === s) { tapped = -1; if (here()) draw(); } });
    click('gotit', () => act('next')); tick();
  }

  function impostor(m) {
    const r = v.im, p = v.phase, h = host(), secret = r.w ? `<small>Tajné slovo</small><b>${esc(r.w)}</b>${r.mean ? `<span>${esc(r.mean)}</span>` : ''}` : `<b>Ty si impostor</b><span>${r.hint ? `Nápoveda: ${esc(r.hint)}` : 'Slovo nevieš. Tvár sa, že áno.'}</span>`;
    if (!r.inn && p !== 'res') { m.innerHTML = `<p class="tag">Práve sa hrá</p><h2>Impostor</h2>${wait('Zapojíš sa v ďalšom kole.')}${h && p !== 'last' ? `<button id="gotit" class="wide">${p === 'talk' ? 'Hlasovať' : 'Uzavrieť hlasovanie'}</button>` : ''}${foot()}`; click('gotit', () => act(p === 'talk' ? 'vote' : 'close')); return; }
    if (p === 'talk') {
      const i = Math.max(0, r.ps.findIndex(x => x.id === r.first)), order = [...r.ps.slice(i), ...r.ps.slice(0, i)];
      m.innerHTML = `<p class="tag">Téma: ${esc(r.topic)}</p><button id="izu" class="sec izu ${up && r.imp ? 'im' : ''}">${up ? `${secret}<em>Ťukni a skryje sa</em>` : '<b>Moje slovo</b><span>Ťukni, keď sa nikto nepozerá</span>'}</button>
        <ol class="how pst"><li>Dokola povedzte po jednom slove, ktoré s tajným súvisí. Nie príliš jasne!</li><li>Dajte si dve kolá a potom hlasujte.</li></ol><p class="how"><b>Poradie:</b> ${order.map(x => x.id === key.id ? '<b>ty</b>' : esc(x.k)).join(', ')}</p>
        ${h ? '<button id="gotit" class="wide">Hlasovať</button>' : wait(`Hlasovanie spustí ${name(v.host)}.`)}${foot()}`;
      click('izu', () => { up = !up; if (up) tone(440, 0, .12, 'triangle'); buzz(15); draw(); }); if (h) sure($('gotit'), () => act('vote')); return;
    }
    if (p === 'vote') {
      m.innerHTML = `<p class="tag">Tajné hlasovanie</p><h2>Kto je impostor?</h2><div class="pls">${r.ps.filter(x => x.id !== key.id).map(x => `<button data-i="${esc(x.id)}" aria-pressed="${r.mine === x.id}">${esc(x.k)}</button>`).join('')}</div><p class="how sm" id="izn" role="status">${counter()}</p>${h ? '<p class="ct"><button class="t" id="izz">Uzavrieť hlasovanie</button></p>' : ''}${foot()}`;
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { tone(440, 0, .1, 'triangle'); buzz(15); act('pick', {who: b.dataset.i}); }); if ($('izz')) sure($('izz'), () => act('close')); return;
    }
    if (p === 'last') {
      const me = r.out === key.id;
      m.innerHTML = `<p class="tag">Odhalený impostor</p><h2>${me ? 'Máš poslednú šancu' : `${name(r.out, r.ps)} má poslednú šancu`}</h2>${r.imp ? `<p class="how">${me ? 'Povedz nahlas, aké bolo tajné slovo.' : 'Drž palce, nech uhádne tajné slovo.'}</p>${wait('Ostatní rozhodnú, či to sedí.')}` : `<p class="how">Vypočujte si tip. Sedí?</p><div class="sec">${secret}</div><div class="two"><button id="ya">Uhádnuté</button><button id="no">Vedľa</button></div>`}${foot()}`;
      click('ya', () => act('yes')); click('no', () => act('no')); return;
    }
    const L = r.ps.map(x => [esc(x.k), r.votes.filter(y => y.to === x.id).length, x.id === key.id, r.votes.filter(y => y.to === x.id).map(y => name(y.by, r.ps)).join(', ')]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    m.innerHTML = `<p class="tag">${r.win === 'all' ? 'Vyhrala partia' : 'Vyhral impostor'}</p><h2>${r.imps.length > 1 ? 'Impostori' : 'Impostor'}: ${r.imps.map(i => name(i, r.ps)).join(' a ')}</h2><p class="how">Tajné slovo: <b>${esc(r.w)}</b>${r.mean ? `, ${esc(r.mean)}` : ''}</p>${again()}${L.length ? `<h3 class="izh">Kto na koho ukázal</h3>${table(L)}` : ''}${evening()}${foot()}`;
    click('gotit', () => act('start'));
  }

  function opis(m) {
    const o = v.op, p = v.phase, me = o.who === key.id, h = host(), two = o.teams.length === 2 && o.ps.length > 3, t = o.turn % o.teams.length, who = name(o.who, o.ps);
    const mt = o.teams.findIndex(x => x.includes(key.id)), team = i => two ? TEAM[i] : name(o.teams[i][0], o.ps), inn = mt >= 0, verb = o.uk ? 'ukazuje' : 'opisuje';
    const pts = () => table(o.pts.map((x, i) => [team(i), x, i === mt, two ? o.teams[i].map(id => name(id, o.ps)).join(', ') : '']));
    if (p === 'oready') {
      m.innerHTML = `<p class="tag">Kolo ${o.turn + 1} z ${o.turns}</p><h2>${me ? `Teraz ${o.uk ? 'ukazuješ' : 'opisuješ'} ty` : `Teraz ${verb} ${who}`}</h2><p class="how">${me ? o.uk ? 'Bez slov a bez zvukov. Len rukami a nohami.' : 'Hovor čokoľvek, len nie to slovo ani jeho časť.' : !inn ? 'Zapojíš sa v ďalšej hre.' : two && mt !== t ? `Hádajú ${TEAM[t]}. Ty uvidíš slová a dávaš pozor, či ${o.uk ? 'nehovorí' : 'nepovie zakázané slovo'}.` : 'Hádaj nahlas, čo to je.'}</p>${me ? '<button id="gotit" class="wide">Štart, 60 sekúnd</button>' : wait(`Čakáme, kým ${who} odštartuje.`)}${pts()}${h && !me ? '<p class="ct"><button class="t" id="izz">Preskočiť hráča</button></p>' : ''}${foot()}`;
      click('gotit', () => act('go')); if ($('izz')) sure($('izz'), () => act('skip')); return;
    }
    if (p === 'oplay') {
      m.innerHTML = `<p class="tag opl"><span>${me ? o.uk ? 'Ukazuješ ty' : 'Opisuješ ty' : `${o.uk ? 'Ukazuje' : 'Opisuje'} ${who}`}</span><b id="izt" role="timer">${Math.min(60, secs(o.end))}</b><span>${o.good} b</span></p>${o.cur ? `<div class="sec">${me ? '' : '<small>Toto hádajú súperi</small>'}<b>${esc(o.cur.w)}</b>${o.cur.mean ? `<span>${esc(o.cur.mean)}</span>` : ''}</div>` : `<div class="sec"><b>${inn ? 'Hádaj nahlas!' : 'Práve sa hrá'}</b><span>${two ? `Hrajú ${TEAM[t]}` : 'Hádajú všetci'}</span></div>`}${me ? '<div class="two opb"><button id="no" class="soft">Preskočiť</button><button id="ya">Uhádnuté</button></div>' : ''}`;
      const nx = ok => { tone(ok ? 880 : 300, 0, .1, 'triangle'); buzz(ok ? 20 : 10); act('word', {i: o.i, ok}); };
      click('ya', () => nx(true)); click('no', () => nx(false)); tick(); return;
    }
    if (p === 'osum') {
      const can = me || h;
      m.innerHTML = `<p class="tag">${team(t)}</p><h2>${plural(o.good)}</h2><p class="how sm">${can ? 'Ťukni na slovo, ak treba bod pridať alebo ubrať.' : `Body ešte môže opraviť ${who}.`}</p><div class="chs opw">${o.list.map((l, i) => `<button data-w="${i}" aria-pressed="${l.ok}" ${can ? '' : 'disabled'}>${esc(l.w)}</button>`).join('')}</div>${can ? `<button id="gotit" class="wide">${o.turn + 1 < o.turns ? 'Ďalej' : 'Kto vyhral?'}</button>` : ''}${foot()}`;
      m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const i = +b.dataset.w; act('flip', {i, ok: !o.list[i].ok}); }); click('gotit', () => act('done')); return;
    }
    const top = Math.max(...o.pts), win = o.pts.flatMap((x, i) => x === top ? [i] : []);
    m.innerHTML = `<p class="tag">Koniec hry</p><h2>${win.length > 1 ? 'Remíza!' : two ? `Vyhrali ${TEAM[win[0]]}!` : `Vyhráva ${team(win[0])}!`}</h2>${pts()}${again()}${evening()}${foot()}`;
    click('gotit', () => act('start'));
  }

  return {
    open() { err = ''; key ||= saved(); if (key) watch(); },
    draw(join) {
      const m = $('main'); if (key && join && join !== key.code) return door(m, join);
      if (!key) return door(m, join);
      if (!v) { m.innerHTML = `<p class="tag">Miestnosť ${key.code}</p><h2>Otváram dvere</h2><p class="how">${err || (on ? 'Chvíľku strpenia.' : offline)}</p><p class="ct"><button class="t" id="ize">Odísť z miestnosti</button></p>`; return wire(); }
      const p = v.phase; p === 'lobby' ? lobby(m) : v.kv ? kviz(m) : v.im ? impostor(m) : opis(m); wire();
      if (!on || err) m.insertAdjacentHTML('afterbegin', `<p class="hint">${err || 'Spojenie vypadlo, skúšam znova.'}</p>`);
    },
    /** Zavretie panela. Hráč v miestnosti ostáva, len sa prestane sťahovať jej stav. */
    hide() { close(); v = null; store(sessionStorage, HERE, null); },
    stop() { close(); net.stop(); },
  };
}
