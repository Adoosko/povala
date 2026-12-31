'use client';

import { useEffect } from 'react';
import { startGame } from '@/game/engine';

// React vykreslí len kostru. Obsah prvkov s id potom riadi game/engine.js, preto sa komponent už neprekresľuje.
export default function Povala() {
  useEffect(() => startGame(), []);
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return (
    <>
      <div id="stage"><svg id="world" viewBox="0 0 1200 700" role="group" aria-label="Povala"></svg><canvas id="cv"></canvas>
      <svg id="torch" viewBox="0 0 52 130" aria-hidden="true"><path fill="#ffe9a8" d="M4 6h44l-2 8H6z"/><path fill="#c8282a" d="M4 14h44L38 42H14z"/><path fill="#8e1a1f" d="M34 14h14L38 42h-8zM14 42h24v88H14z"/><path fill="#c8282a" d="M14 42h15v88H14z"/><path fill="#fff8e6" d="M21 56h9v18h-9z"/></svg>
      <div id="babka"></div><div id="bub" role="status"></div></div>
      <h1 className="sr">Povala</h1>
      <div id="logo" aria-hidden="true">Povala<small>denná hra</small></div><div id="pop" aria-hidden="true"></div>
      <div id="bar"><button id="pill" aria-label="Deň a obtiažnosť"><span id="dn"></span><span id="ln"></span></button><div><b id="sc" aria-label="Body"></b><button id="mb" className="ic" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div></div>
      <button id="nyc" hidden></button>
      <div id="dock"></div>
      <div id="panel" hidden><div id="main"></div><button id="x" className="ic" aria-label="Späť na povalu"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
      <div id="kb" hidden role="group" aria-label="Klávesnica"></div>
      <div id="ny" hidden role="dialog" aria-label="Odpočet do nového roka"><canvas id="nyv" aria-hidden="true"></canvas><button id="nyx" className="ic" aria-label="Zavrieť"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button><div id="nyt"></div><div id="nygo"></div><p id="nycp" role="status"></p><div id="nybab" aria-hidden="true"></div></div>
      <div id="menu" hidden role="dialog" aria-label="Menu"><div><h2>Povala</h2><button id="mx" className="ic" aria-label="Zavrieť"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      <h3>Obtiažnosť</h3><div id="mlv"></div><div className="line"><h3>Zvuk</h3><button id="snd" className="soft"></button></div>
      <div className="line"><h3>Časomiera</h3><button id="tms" className="soft"></button></div><div className="line"><h3>Písmo</h3><button id="big" className="soft"></button></div><div className="line" id="kbl"><h3>Klávesnica</h3><button id="kbs" className="soft"></button></div>
      <div className="line"><h3>Tréning</h3><button id="trm" className="soft">Precvičiť si</button></div>
      <div className="line"><h3>Angličtina</h3><button id="sim" className="soft">Vybrať situáciu</button></div>
      <div className="line" id="stl"><h3>Tajomstvo</h3><button id="sts" className="soft"></button></div>
      <div className="line"><h3>Partia</h3><button id="pam" className="soft">Impostor a Opíš to!</button></div>
      <div className="line"><h3>Hádanka</h3><button id="ram" className="soft">Vymyslieť vlastnú</button></div>
      <div className="line"><h3>Prezývka</h3><button id="nck" className="soft"></button></div>
      <div className="line" id="lgl"><h3>Rebríček</h3><button id="lgs" className="soft">Otvoriť</button></div>
      <div className="line" id="fml"><h3>Rodina a partia</h3><button id="fms" className="soft"></button></div>
      <h3 id="mcol"></h3><div id="mit"></div><details name="m"><summary>Ako sa hrá</summary><ul className="rul"><li><b>Body</b><span>Približne 1, skoro 2, presne najviac.</span></li><li><b>Anglicky +1</b><span>Za slovo navyše po odpovedi.</span></li><li><b>Rýchlosť +2</b><span>Len pri vlajkách a slangu.</span></li><li><b>Verím si ×2</b><span>Raz za deň. Presná odpoveď za dvojnásobok, inak nič.</span></li><li><b>Chyták</b><span>Občas ťa babka prekvapí.</span></li><li><b>Po dohraní</b><span>Bleskovka a krátky hlavolam.</span></li></ul><p>Prvý deň je bez časomiery a stávky.</p></details><details name="m" id="dic"><summary id="dcs"></summary><ul id="dcl"></ul></details>
      <details name="m" id="old"><summary>Staršie povaly</summary><p>Vynechaný deň sa dá dohrať aj neskôr. Do série sa ráta len deň, v ktorý si stihneš aspoň tri veci.</p><div id="ols" className="test"></div></details>
      <details name="m"><summary>Záloha a kódy</summary><p>Postup je uložený len v tomto prehliadači. Kódom ho prenesieš na iný telefón.</p><div className="test"><button id="bak" className="soft">Zálohovať</button><button id="cod" className="soft">Vložiť kód</button></div><p id="mcp" role="status"></p></details>
      <details name="m" id="tst"><summary>Na skúšanie</summary><div className="test"><button id="prev" className="soft">Predošlý deň</button><button id="nxt" className="soft">Ďalší deň</button><button id="now" className="soft">Dnešok</button><button id="again" className="soft">Vymazať deň</button><button id="sall" className="soft">Celé tajomstvo</button></div></details></div></div>
    </>
  );
}
