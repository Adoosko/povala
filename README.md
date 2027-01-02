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

## Rodina a partia

Uzavretá skupina do 12 ľudí bez registrácie: prezývka, svetlá za deň a spoločná séria. Beží na databáze Convex ako rebríček a zapne sa spolu s ním.

- `convex/family.ts` pravidlá, `lib/liga.ts` volania z hry, `tests/family.test.mjs` testy
- ukladá sa prezývka, svetlá za deň a odtlačok tajného kľúča, nič viac
- `server/` a `app/api/family/` sú stará verzia nad Upstash, hra ju už nevolá

## Hra na viacerých mobiloch

Miestnosť až pre desať ľudí s päťznakovým kódom, odkazom `/#i=KÓD` a QR. Hrá sa kvíz z obsahu povaly, Impostor alebo Opíš to!, prípadne hru vyberie náhoda.

- `convex/room.ts` pravidlá a stav, `convex/quiz.ts` výber otázok, `tests/room.test.mjs` testy
- `convex/otazky.ts` otázky do kvízu: základné vedomosti, ktoré by mal vedieť každý. Nepatria sem rekordy, letopočty vynálezov ani málo známe mená, tie môžu byť v zaujímavosti po odpovedi
- `game/izba.js` obrazovky, `lib/izba.ts` živé spojenie. Tieto dva súbory sa upravujú priamo tu
- tajné slovo, rolu impostora a riešenie kvízu pošle server len tomu, kto ich má vidieť
- nová hra potrebuje vlastnú fázu v `room.ts` a obrazovku v `izba.js`

