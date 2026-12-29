// Extra kolo (bleskovka): šesť druhov krátkych otázok, každý deň dve z každého druhu.
// Zápis: 'otázka|uznané odpovede'. Prvá odpoveď sa ukazuje v riešení. 56 otázok v druhu = 28 dní bez opakovania.
export const BLITZ = [
  {k: 'Hlavné mesto', q: [
    'Francúzsko|Paríž', 'Taliansko|Rím', 'Španielsko|Madrid', 'Nemecko|Berlín', 'Poľsko|Varšava', 'Grécko|Atény', 'Rakúsko|Viedeň',
    'Maďarsko|Budapešť', 'Česko|Praha', 'Portugalsko|Lisabon', 'Švédsko|Štokholm', 'Nórsko|Oslo', 'Fínsko|Helsinki', 'Dánsko|Kodaň',
    'Írsko|Dublin', 'Chorvátsko|Záhreb', 'Slovinsko|Ľubľana', 'Srbsko|Belehrad', 'Rumunsko|Bukurešť', 'Bulharsko|Sofia', 'Ukrajina|Kyjev, Kiev',
    'Japonsko|Tokio', 'Čína|Peking', 'Egypt|Káhira', 'Kuba|Havana', 'Kanada|Ottawa, Otava', 'Austrália|Canberra, Kanbera', 'Argentína|Buenos Aires',
    'Belgicko|Brusel', 'Holandsko|Amsterdam', 'Švajčiarsko|Bern', 'Lotyšsko|Riga', 'Litva|Vilnius', 'Estónsko|Tallinn, Talin', 'Island|Reykjavík, Rejkjavik',
    'Turecko|Ankara', 'Izrael|Jeruzalem', 'Thajsko|Bangkok', 'Vietnam|Hanoj', 'Južná Kórea|Soul, Seoul', 'India|Naí Dillí, Nové Dillí, Dillí, Delhi, New Delhi', 'Irán|Teherán',
    'Irak|Bagdad', 'Cyprus|Nikózia', 'Malta|Valletta, Valeta', 'Albánsko|Tirana', 'Bosna a Hercegovina|Sarajevo', 'Čierna Hora|Podgorica', 'Severné Macedónsko|Skopje',
    'Maroko|Rabat', 'Tunisko|Tunis', 'Keňa|Nairobi', 'Brazília|Brazília, Brasília', 'Mexiko|Mexiko, Ciudad de México, Mexico City', 'Peru|Lima', 'Čile|Santiago, Santiago de Chile']},
  {k: 'Opak slova', q: [
    'starý|mladý, nový', 'studený|teplý, horúci', 'lacný|drahý', 'smutný|veselý, šťastný', 'tvrdý|mäkký', 'suchý|mokrý, vlhký', 'plný|prázdny',
    'rýchly|pomalý', 'ľahký|ťažký, náročný, obtiažny', 'široký|úzky', 'hlboký|plytký', 'ostrý|tupý, jemný', 'svetlo|tma, tieň', 'začiatok|koniec, záver',
    'vojna|mier, pokoj', 'pravda|lož, klamstvo, nepravda', 'zdravý|chorý', 'kúpiť|predať, predávať', 'zaspať|zobudiť sa, zobudiť, prebudiť, vstať', 'smiech|plač', 'hore|dole, dolu',
    'chudobný|bohatý', 'lenivý|usilovný, pracovitý, aktívny, snaživý, robotný', 'odvážny|bojazlivý, zbabelý, ustráchaný, bojko', 'príchod|odchod', 'sever|juh', 'výhra|prehra, strata', 'priateľ|nepriateľ',
    'vysoký|nízky, malý', 'čistý|špinavý, znečistený, zašpinený, nečistý', 'silný|slabý', 'krátky|dlhý', 'tenký|hrubý, tlstý', 'otvoriť|zatvoriť, zavrieť', 'vľavo|vpravo, napravo, doprava',
    'dnu|von, vonku', 'láska|nenávisť', 'život|smrť', 'leto|zima', 'skoro|neskoro', 'často|zriedka, málokedy, zriedkavo, občas, málo', 'všetko|nič',
    'vždy|nikdy', 'sladký|kyslý, horký, slaný, trpký', 'hladný|sýty, najedený', 'ticho|hluk, krik, hlasno, hlučno, hlučne, nahlas, rámus', 'pamätať si|zabudnúť, zabúdať', 'nájsť|stratiť', 'dovoliť|zakázať, nedovoliť, nepovoliť',
    'rovný|krivý, šikmý, zakrivený, ohnutý, zahnutý, nerovný', 'spolu|sám, osve, zvlášť, oddelene, osobitne, osamote, samostatne', 'minulosť|budúcnosť, prítomnosť', 'východ|západ', 'kladný|záporný, negatívny', 'zisk|strata', 'zamknúť|odomknúť']},
  {k: 'Dokonči príslovie', q: [
    'Bez práce nie sú…|koláče', 'Kto druhému jamu kope, sám do nej…|spadne, padne', 'Ako sa do hory volá, tak sa z hory…|ozýva', 'Ranné vtáča ďalej…|doskáče', 'Darovanému koňovi na zuby…|nehľaď, nepozeraj', 'Lepší vrabec v hrsti ako holub na…|streche', 'Nie je všetko zlato, čo sa…|blyští, leskne',
    'Jablko nepadá ďaleko od…|stromu', 'Trpezlivosť ruže…|prináša', 'Kto sa pýta, ten sa…|dozvie', 'Komu niet rady, tomu niet…|pomoci', 'Sto ľudí, sto…|chutí', 'Dvakrát meraj, raz…|rež, strihaj', 'Tichá voda brehy…|myje, podmýva',
    'V núdzi poznáš…|priateľa, kamaráta', 'Kto neskoro chodí, sám sebe…|škodí', 'Lož má krátke…|nohy, nôžky', 'Aká matka, taká…|Katka', 'Kto do teba kameňom, ty doňho…|chlebom, chlebíkom', 'Koľko rečí vieš, toľkokrát si…|človekom, človek', 'Všade dobre, doma…|najlepšie',
    'Hlad je najlepší…|kuchár', 'Pýcha predchádza…|pád', 'Smelému šťastie…|praje', 'Mýliť sa je…|ľudské', 'Hovoriť striebro, mlčať…|zlato', 'Práca chvatná, málo…|platná', 'Vrana k vrane…|sadá',
    'Čo sa za mladi naučíš, na starosť akoby si…|našiel', 'Kde sa dvaja bijú, tretí…|víťazí, vyhráva', 'Čo oči nevidia, srdce…|nebolí', 'Kto šetrí, má za…|tri', 'Kto chce kam, pomôžme mu…|tam', 'Bližšia košeľa ako…|kabát', 'Aký pán, taký…|krám',
    'S jedlom rastie…|chuť', 'Vlk sýty, aj ovca…|celá', 'Koniec dobrý, všetko…|dobré', 'Hosť do domu, Boh do…|domu', 'Nehovor hop, kým…|nepreskočíš', 'Bez vetra sa ani lístok…|nepohne, nezachveje', 'Starého psa novým kúskom…|nenaučíš',
    'Zíde z očí, zíde z…|mysle', 'Kto mlčí, ten…|svedčí, súhlasí', 'Čas sú…|peniaze', 'V zdravom tele zdravý…|duch', 'Oko za oko, zub za…|zub', 'Čo môžeš urobiť dnes, neodkladaj na…|zajtra', 'Kde nič nie je, ani smrť…|neberie, nevezme',
    'Kto sa bojí, nech nechodí do…|lesa, hory', 'Veľa psov, zajacova…|smrť', 'Klin sa klinom…|vybíja', 'Remeslo má zlaté…|dno', 'Kto hľadá, ten…|nájde', 'Láska ide cez…|žalúdok', 'Kto sa smeje naposledy, ten sa smeje…|najlepšie']},
  {k: 'Po anglicky', q: [
    'mačka|cat', 'kľúč|key', 'okno|window', 'most|bridge', 'jar|spring', 'lyžica|spoon', 'dážď|rain',
    'sneh|snow', 'zrkadlo|mirror', 'motýľ|butterfly', 'nožnice|scissors', 'ostrov|island', 'mrkva|carrot', 'dáždnik|umbrella',
    'vankúš|pillow', 'teta|aunt', 'streda|Wednesday', 'február|February', 'kuchyňa|kitchen', 'hrdlo|throat', 'jahoda|strawberry',
    'zub|tooth', 'veverička|squirrel', 'cesnak|garlic', 'rebrík|ladder', 'pavúk|spider', 'lekár|doctor, physician', 'zemiak|potato',
    'strecha|roof', 'chlieb|bread', 'vlak|train', 'ryba|fish', 'ruža|rose', 'jeseň|autumn, fall', 'mlieko|milk',
    'kráľ|king', 'kôň|horse', 'stôl|table, desk', 'cukor|sugar', 'vajce|egg', 'hodinky|watch', 'sviečka|candle',
    'hruška|pear', 'lietadlo|plane, airplane, aeroplane, aircraft', 'rukavice|gloves, mittens', 'koleno|knee', 'mravec|ant', 'medveď|bear', 'uhorka|cucumber',
    'hrad|castle', 'štvrtok|Thursday', 'utorok|Tuesday', 'peňaženka|wallet, purse', 'nemocnica|hospital', 'jazero|lake', 'pondelok|Monday']},
  {k: 'Po slovensky', q: [
    'bread|chlieb', 'horse|kôň', 'knife|nôž', 'autumn|jeseň', 'cheese|syr', 'bone|kosť', 'to laugh|smiať sa, smiať, smiech',
    'thunder|hrom, hrmenie, hrmieť', 'neighbour|sused, suseda, susedka', 'empty|prázdny', 'honey|med', 'forest|les', 'shadow|tieň', 'pharmacy|lekáreň',
    'candle|sviečka', 'button|gombík, tlačidlo', 'yesterday|včera', 'cough|kašeľ, kašľať', 'onion|cibuľa', 'screen|obrazovka, displej, monitor, plátno', 'to borrow|požičať si, požičať, požičiavať',
    'spring|jar, pružina, prameň, pero, skočiť, skákať', 'sleeve|rukáv', 'password|heslo', 'lungs|pľúca', 'nephew|synovec', 'towel|uterák, osuška, utierka', 'broom|metla',
    'apple|jablko', 'sheep|ovca, ovce, ovečka', 'spider|pavúk', 'heart|srdce', 'sky|obloha, nebo', 'bridge|most', 'shirt|košeľa',
    'river|rieka', 'duck|kačica, kačka', 'bottle|fľaša', 'chair|stolička, kreslo', 'dream|sen, snívať', 'grandmother|babka, stará mama, babička, starká, babina', 'moon|mesiac',
    'to sleep|spať', 'pig|prasa, sviňa, svinka, prasiatko, ošípaná, čuník', 'island|ostrov', 'bee|včela', 'needle|ihla', 'wing|krídlo', 'pocket|vrecko',
    'scissors|nožnice', 'to forget|zabudnúť, zabúdať', 'sick|chorý', 'soap|mydlo', 'ladder|rebrík', 'fever|horúčka, teplota', 'keyboard|klávesnica']},
  {k: 'Jedným slovom', q: [
    'Čo v tele pumpuje krv?|srdce', 'Kde sa liečia zuby?|u zubára, zubár, zubárka, ambulancia, stomatológ, dentista', 'Čím sa meria teplota?|teplomer', 'Mláďa kravy|teľa, teliatko', 'Mláďa koňa|žriebä, žriebätko', 'Zviera s chobotom|slon', 'Koľko strán má trojuholník?|tri, 3',
    'Kto pečie chlieb?|pekár, pekárka', 'Planéta s výraznými prstencami|Saturn', 'Najväčšia planéta Slnečnej sústavy|Jupiter', 'Z čoho sa robí víno?|z hrozna, hrozno, hrozna, vinič', 'Otec tvojho otca|starý otec, dedko, dedo, starký, ded, deduško, dedušo', 'Koľko minút má hodina?|šesťdesiat, 60', 'Najdlhšia rieka, ktorá celá tečie na Slovensku|Váh',
    'Kov, ktorý priťahuje magnet|železo, oceľ, nikel, kobalt', 'Kráľ zvierat|lev', 'Zamrznutá voda|ľad', 'Vták, ktorý vie napodobniť reč|papagáj, andulka, žako, ara, korela, škorec, kakadu, havran, krkavec, straka, majna', 'Čím píšeš na tabuľu?|krieda, kriedou, fixka, fixkou', 'Mláďa psa|šteňa, šteniatko, psíča', 'Najvyšší vrch Slovenska|Gerlach, Gerlachovský štít',
    'Koľko nôh má pavúk?|osem, 8', 'Čo robia včely?|med, zbierajú nektar, zbierajú peľ, lietajú, zbierajú med, opeľujú, bzučia', 'Prístroj na počúvanie srdca|stetoskop, fonendoskop', 'Druhá mocnina čísla 5|dvadsaťpäť, 25', 'Suchozemské zviera s najdlhším krkom|žirafa', 'Koľko dní má priestupný rok?|366, tristošesťdesiatšesť', 'Orgán, ktorým dýchame|pľúca, pľúcami, nos, nosom',
    'Mláďa mačky|mačiatko, mača', 'Mláďa ovce|jahňa, jahniatko', 'Koľko dní má týždeň?|sedem, 7', 'Koľko sekúnd má minúta?|šesťdesiat, 60', 'Najbližšia hviezda k Zemi|Slnko', 'Prirodzená družica Zeme|Mesiac', 'Čím sa hasí smäd?|vodou, voda, nápojom, pitím, pivo, pivom, čajom, minerálkou, tekutinou',
    'Matka tvojho otca|stará mama, babka, babička, starká, babina', 'Brat tvojej mamy|ujo, strýko, ujko, strýc, ujec, ujčo', 'Kto opravuje autá?|mechanik, automechanik', 'Kto opravuje strechy?|pokrývač, klampiar, strechár', 'Kto strihá vlasy?|kaderník, kaderníčka, holič, barber, frizér, frizérka', 'Najväčší cicavec na svete|veľryba, vráskavec, vráskavec obrovský, modrá veľryba', 'Najrýchlejšie suchozemské zviera|gepard',
    'Hlavné mesto Slovenska|Bratislava', 'Druhé najväčšie mesto Slovenska|Košice', 'Ako sa volá kupola postavená zo snehu?|iglu', 'Z čoho sa robí bryndza?|z mlieka, mlieko, ovčie mlieko, z ovčieho mlieka, syr, hrudka', 'Koľko hráčov má futbalový tím na ihrisku?|jedenásť, 11', 'Koľko strún má bežná gitara?|šesť, 6', 'Koľko kilogramov má tona?|tisíc, 1000, 1 000',
    'Ktorý mesiac má najmenej dní?|február', 'Farba, ktorá vznikne z modrej a žltej|zelená', 'Farba, ktorá vznikne z červenej a bielej|ružová', 'Najvyšší vrch sveta|Everest, Mount Everest, Čomolungma', 'Ráno zvoní a stojí pri posteli|budík', 'Hodiny, ktoré ukazujú čas pieskom|presýpacie, presýpacie hodiny, piesočné', 'Prístroj, ktorý zväčšuje drobné veci|mikroskop, lupa']}
];
