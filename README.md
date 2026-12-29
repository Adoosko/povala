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

Postup sa ukladá len v prehliadači hráča. V menu je záloha, ktorá ho kódom prenesie inam.

## Rodinný rebríček

Zapne sa sám, keď má projekt databázu Upstash Redis (premenné `KV_REST_API_URL` a `KV_REST_API_TOKEN`). Na Verceli: Storage, Upstash for Redis, plán Free, pripojiť k projektu a nasadiť znova. Bez databázy hra funguje, len sa rebríček neukáže. Pri `npm run dev` sa použije pamäť procesu.

- `server/kv.ts` úložisko, `server/family.ts` pravidlá, `app/api/family/` cesty
- ukladá sa prezývka, svetlá za deň a odtlačok tajného kľúča, nič viac
