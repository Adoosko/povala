# Povala

Slovenská denná hra. Hráč svieti baterkou po babkinej povale, vyberá veci a odpovedá na otázky. Nové úlohy sú každý deň o polnoci slovenského času.

## Spustenie

```bash
npm install
npm run dev
```

## Kde čo je

- `app/` stránka, štýly a ikona
- `components/Povala.tsx` kostra obrazovky
- `game/engine.js` pravidlá, body, časomiera, kamera a svetlo
- `game/scene.js` kresby povaly a babky
- `game/content/` otázky

## Tajomstvo povaly

Záhada na týždeň je v `game/content/story.js`. `from` je poradie prvého dňa, za každý deň je jedna stopa a v posledný deň sa záhada lúšti.

## Pridanie nového dňa

Uložený postup hráčov sa viaže na poradie sád. Nový deň preto pridávaj vždy na koniec `DAYS`, spolu so záznamom v `TWIST` a `HIDDEN`. Otázky typu IT (`pc`) a Lekár (`skel`) potrebujú aj možnosti v `choice.js`. Bez nich sa odpoveď píše.

Postup sa ukladá len v prehliadači hráča.
