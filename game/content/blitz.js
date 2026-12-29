// Extra kolo (bleskovka): šesť druhov krátkych otázok, každý deň dve z každého druhu.
// Zápis: 'otázka|uznané odpovede'. Prvá odpoveď sa ukazuje v riešení. 28 otázok v druhu = 14 dní bez opakovania.
export const BLITZ = [
  {k: 'Hlavné mesto', q: [
    'Francúzsko|Paríž', 'Taliansko|Rím', 'Španielsko|Madrid', 'Nemecko|Berlín', 'Poľsko|Varšava', 'Grécko|Atény', 'Rakúsko|Viedeň',
    'Maďarsko|Budapešť', 'Česko|Praha', 'Portugalsko|Lisabon', 'Švédsko|Štokholm', 'Nórsko|Oslo', 'Fínsko|Helsinki', 'Dánsko|Kodaň',
    'Írsko|Dublin', 'Chorvátsko|Záhreb', 'Slovinsko|Ľubľana', 'Srbsko|Belehrad', 'Rumunsko|Bukurešť', 'Bulharsko|Sofia', 'Ukrajina|Kyjev, Kiev',
    'Japonsko|Tokio', 'Čína|Peking', 'Egypt|Káhira', 'Kuba|Havana', 'Kanada|Ottawa', 'Austrália|Canberra', 'Argentína|Buenos Aires']},
  {k: 'Opak slova', q: [
    'starý|mladý, nový', 'studený|teplý, horúci', 'lacný|drahý', 'smutný|veselý, šťastný', 'tvrdý|mäkký', 'suchý|mokrý, vlhký', 'plný|prázdny',
    'rýchly|pomalý', 'ľahký|ťažký', 'široký|úzky', 'hlboký|plytký', 'ostrý|tupý', 'svetlo|tma, tieň', 'začiatok|koniec, záver',
    'vojna|mier', 'pravda|lož, klamstvo', 'zdravý|chorý', 'kúpiť|predať', 'zaspať|zobudiť sa, zobudiť, prebudiť, vstať', 'smiech|plač', 'hore|dole, dolu',
    'chudobný|bohatý', 'lenivý|usilovný, pracovitý', 'odvážny|bojazlivý, zbabelý, ustráchaný, bojko', 'príchod|odchod', 'sever|juh', 'výhra|prehra', 'priateľ|nepriateľ']},
  {k: 'Dokonči príslovie', q: [
    'Bez práce nie sú…|koláče', 'Kto druhému jamu kope, sám do nej…|spadne, padne', 'Ako sa do hory volá, tak sa z hory…|ozýva', 'Ranné vtáča ďalej…|doskáče', 'Darovanému koňovi na zuby…|nehľaď, nepozeraj', 'Lepší vrabec v hrsti ako holub na…|streche', 'Nie je všetko zlato, čo sa…|blyští, leskne',
    'Jablko nepadá ďaleko od…|stromu', 'Trpezlivosť ruže…|prináša', 'Kto sa pýta, ten sa…|dozvie', 'Komu niet rady, tomu niet…|pomoci', 'Sto ľudí, sto…|chutí', 'Dvakrát meraj, raz…|rež, strihaj', 'Tichá voda brehy…|myje, podmýva',
    'V núdzi poznáš…|priateľa, kamaráta', 'Kto neskoro chodí, sám sebe…|škodí', 'Lož má krátke…|nohy', 'Aká matka, taká…|Katka', 'Mladosť, pochabosť, staroba…|múdrosť, choroba', 'Koľko rečí vieš, toľkokrát si…|človekom, človek', 'Všade dobre, doma…|najlepšie',
    'Hlad je najlepší…|kuchár', 'Pýcha predchádza…|pád', 'Smelému šťastie…|praje', 'Mýliť sa je…|ľudské', 'Hovoriť striebro, mlčať…|zlato', 'Práca chvatná, málo…|platná', 'Vrana k vrane…|sadá']},
  {k: 'Po anglicky', q: [
    'mačka|cat', 'kľúč|key', 'okno|window', 'most|bridge', 'jar|spring', 'lyžica|spoon', 'dážď|rain',
    'sneh|snow', 'zrkadlo|mirror', 'motýľ|butterfly', 'nožnice|scissors', 'ostrov|island', 'mrkva|carrot', 'dáždnik|umbrella',
    'vankúš|pillow', 'teta|aunt', 'streda|Wednesday', 'február|February', 'kuchyňa|kitchen', 'hrdlo|throat', 'jahoda|strawberry',
    'zub|tooth', 'veverička|squirrel', 'cesnak|garlic', 'rebrík|ladder', 'pavúk|spider', 'lekár|doctor, physician', 'zemiak|potato']},
  {k: 'Po slovensky', q: [
    'bread|chlieb', 'horse|kôň', 'knife|nôž', 'autumn|jeseň', 'cheese|syr', 'bone|kosť', 'to laugh|smiať sa, smiať, smiech',
    'thunder|hrom', 'neighbour|sused, suseda, susedka', 'empty|prázdny', 'honey|med', 'forest|les', 'shadow|tieň', 'pharmacy|lekáreň',
    'candle|sviečka', 'button|gombík, tlačidlo', 'yesterday|včera', 'cough|kašeľ', 'onion|cibuľa', 'screen|obrazovka, displej', 'to borrow|požičať si, požičať',
    'spring|jar, pružina, prameň', 'sleeve|rukáv', 'password|heslo', 'lungs|pľúca', 'nephew|synovec', 'towel|uterák', 'broom|metla']},
  {k: 'Jedným slovom', q: [
    'Čo v tele pumpuje krv?|srdce', 'Kde sa liečia zuby?|u zubára, zubár, zubárka, ambulancia', 'Čím sa meria teplota?|teplomer', 'Mláďa kravy|teľa', 'Mláďa koňa|žriebä', 'Zviera s chobotom|slon', 'Koľko strán má trojuholník?|tri, 3',
    'Kto pečie chlieb?|pekár, pekárka', 'Planéta s výraznými prstencami|Saturn', 'Najväčšia planéta Slnečnej sústavy|Jupiter', 'Z čoho sa robí víno?|z hrozna, hrozno, hrozna, vinič', 'Otec tvojho otca|starý otec, dedko, dedo, starký, ded', 'Koľko minút má hodina?|šesťdesiat, 60', 'Najdlhšia rieka na Slovensku|Váh',
    'Kov, ktorý priťahuje magnet|železo, oceľ, nikel, kobalt', 'Kráľ zvierat|lev', 'Zamrznutá voda|ľad', 'Vták, ktorý vie napodobniť reč|papagáj', 'Čím píšeš na tabuľu?|krieda, kriedou, fixka, fixkou', 'Mláďa psa|šteňa, šteniatko', 'Najvyšší vrch Slovenska|Gerlach, Gerlachovský štít',
    'Koľko nôh má pavúk?|osem, 8', 'Čo robia včely?|med, opeľujú, bzučia', 'Prístroj na počúvanie srdca|stetoskop, fonendoskop', 'Druhá mocnina čísla 5|dvadsaťpäť, 25', 'Suchozemské zviera s najdlhším krkom|žirafa', 'Koľko dní má priestupný rok?|366', 'Orgán, ktorým dýchame|pľúca, pľúcami, nos, nosom']}
];
