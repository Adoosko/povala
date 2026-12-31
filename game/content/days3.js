import { DAYS, HIDDEN, TWIST, ICO, G, make, fl, bar } from './days.js';
import { CHOICE, WRONG_EN, WRONG_SK } from './choice.js';
import { star, MOUSE } from './days2.js';

// Dni 29 až 42 (26. 1. až 8. 2. 2027). Zápis ako v days2.js. Navyše ws = dve nesprávne slovenské možnosti pre pripomenutie.
// Ďalšie sady pridávaj na koniec N3 aj s miestom v T3 a H3. Nikdy nie doprostred, viaže sa na ne uložený postup.
Object.assign(ICO, {
 soldier:'<path fill="#c8282a" d="M13 16h14v13H13z"/><path fill="#39424e" d="M14 3h12v7H14zM14 29h5v8h-5zM21 29h5v8h-5z"/><circle cx="20" cy="12" r="4" fill="#f0cda6"/><path stroke="#fff3d3" stroke-width="2" d="m13 16 14 13M27 16 13 29"/>',
 clef:'<path fill="none" stroke="#33180c" stroke-width="3" stroke-linecap="round" d="M22 26q-5 0-5-4t6-4 6 6-8 7-10-8 11-12 1-8-3 10l3 20q0 4-4 4"/>',
 bikeb:'<path fill="#aab4bf" d="M6 25q0-15 14-15t14 15z"/><path fill="#6a7078" d="M4 25h32v5H4z"/><circle cx="20" cy="9" r="3" fill="#6a7078"/><path stroke="#6a7078" stroke-width="3" d="m31 22 7-5"/>',
 roller:'<g transform="rotate(-35 20 20)"><rect x="9" y="14" width="22" height="12" rx="3" fill="#d9a86a"/><path stroke="#8a4a26" stroke-width="5" stroke-linecap="round" d="M2 20h5M33 20h5"/></g>',
 buttons:'<g><circle cx="13" cy="15" r="9" fill="#3d8f9a"/><circle cx="27" cy="26" r="9" fill="#e0a63a"/></g><g fill="#33180c"><circle cx="10" cy="15" r="1.6"/><circle cx="16" cy="15" r="1.6"/><circle cx="24" cy="26" r="1.6"/><circle cx="30" cy="26" r="1.6"/></g>',
 sieve:'<path fill="#dfe5ea" stroke="#6a7078" stroke-width="2.5" d="M4 14h22q0 13-11 13T4 14z"/><path stroke="#6a7078" stroke-width="3.5" stroke-linecap="round" d="M26 14h11"/><path stroke="#8b929e" stroke-width="1.5" d="M10 15v9M15 15v11M20 15v9M6 19h18"/>',
 sugar:'<path fill="#fff" stroke="#c9c2b0" stroke-width="2" stroke-linejoin="round" d="m20 6 13 7v14l-13 7-13-7V13z"/><path fill="none" stroke="#c9c2b0" stroke-width="2" d="m7 13 13 7 13-7M20 20v14"/>',
 plug:'<path fill="#39424e" d="M12 14h16v9q0 7-8 7t-8-7z"/><path stroke="#8b929e" stroke-width="3.5" d="M16 5v9M24 5v9"/><path stroke="#39424e" stroke-width="3.5" d="M20 30v8"/>',
 page:'<path fill="#fff8e6" stroke="#a8652f" stroke-width="2" d="M8 4h18l7 7v25H8z"/><path stroke="#8b929e" stroke-width="2" d="M13 15h14M13 21h14M13 27h9"/>',
 phone:'<rect x="10" y="3" width="20" height="34" rx="4" fill="#39424e"/><path fill="#8fd3f4" d="M13 8h14v22H13z"/><circle cx="20" cy="33.5" r="1.6" fill="#fff"/>',
 tooth:'<path fill="#fff" stroke="#8b929e" stroke-width="2" d="M8 12q0-8 8-7 4 2 8 0 8-1 8 7 0 7-3 12l-2 11q-4 3-5-4-2-8-4 0-1 7-5 4l-2-11q-3-5-3-12z"/>',
 bottle:'<path fill="#8fd3a8" d="M16 4h8v8l5 6v18H11V18l5-6z"/><path fill="#fff3d3" d="M11 21h18v8H11z"/><path fill="#3d6fa3" d="M15 2h10v4H15z"/>',
 folder:'<path fill="#e0a63a" d="M4 9h13l3 4h16v22H4z"/><path fill="#ffcf6a" d="M4 17h32v18H4z"/>',
 drip:'<path fill="#cfe9f7" stroke="#5b7f95" stroke-width="2" d="M12 4h16v17q0 6-8 6t-8-6z"/><path stroke="#5b7f95" stroke-width="2.5" d="M20 27v10"/><path fill="#5fb4e0" d="M14 13h12v8q0 4-6 4t-6-4z"/>',
 jar:'<path fill="#e8a13a" d="M9 13h22v20q0 3-3 3H12q-3 0-3-3z"/><path fill="#8a4a26" d="M10 6h20v6H10z"/><path fill="#fff3d3" d="M13 19h14v9H13z"/>',
 cap:'<path fill="#3d6fa3" d="M8 25Q8 9 20 9t12 16z"/><path fill="#274b72" d="M6 24h30q0 6-8 6-10-3-22 0z"/>',
 wrench:'<path fill="#8b929e" d="M31 5q-9-2-11 6l1 4L6 30l5 5 15-15 4 1q8-2 6-11l-6 6-5-5z"/>',
 goat:'<path fill="#e9e2d3" d="M12 14q8-6 16 0l-2 14q-6 9-12 0z"/><path fill="none" stroke="#8a6a3a" stroke-width="3" d="M13 14Q8 10 9 3M27 14q5-4 4-11"/><g fill="#33180c"><circle cx="16" cy="19" r="1.5"/><circle cx="24" cy="19" r="1.5"/></g><path fill="#cfc4ac" d="M18 31h4l-2 7z"/>',
 screw:'<path fill="#8b929e" d="M11 5h18v7H11z"/><path fill="#aab4bf" d="M16 12h8v19l-4 6-4-6z"/><path stroke="#5b636e" stroke-width="2" d="m15 18 10-3M15 24l10-3M15 30l10-3"/>',
 drawer:'<path fill="#a35f35" d="M4 8h32v26H4z"/><path fill="#c98a4f" d="M7 11h26v9H7zM7 23h26v8H7z"/><g fill="#33180c"><circle cx="20" cy="15.5" r="2"/><circle cx="20" cy="27" r="2"/></g>',
 yarn:'<circle cx="20" cy="21" r="13" fill="#e0557a"/><path fill="none" stroke="#a02d50" stroke-width="2" d="M9 16q12-6 22 4M8 22q12-4 21 6M13 11q12 4 14 19"/><path stroke="#8b929e" stroke-width="2.5" d="M5 5l22 24M35 5 14 29"/>',
 hats:'<path fill="#4a5a3a" d="M11 24Q11 8 20 8t9 16z"/><path fill="#33402a" d="M2 25q18-6 36 0-18 9-36 0z"/>',
 candy:'<path fill="#e8371f" d="M4 13l9 7-9 7zM36 13l-9 7 9 7z"/><circle cx="20" cy="20" r="9" fill="#ff8a5c"/><path fill="none" stroke="#fff3d3" stroke-width="2.5" d="M14 24q6-1 12-8"/>',
 warn:'<path fill="#ffcf4a" stroke="#33180c" stroke-width="2.5" stroke-linejoin="round" d="M20 5 37 34H3z"/><path stroke="#33180c" stroke-width="4" stroke-linecap="round" d="M20 15v9M20 29v.2"/>',
 pasta:'<path fill="#e8371f" d="M6 20h28q0 14-14 14T6 20z"/><g fill="none" stroke="#f3cf73" stroke-width="3"><path d="M9 20q3-9 7-2t7-1 8 3"/><path d="M12 16q5-8 9-1t8 2"/></g>',
 shield:'<path fill="#3d6fa3" d="M20 4l14 5v10q0 12-14 18Q6 31 6 19V9z"/><path fill="none" stroke="#fff" stroke-width="3.500" d="m13 20 5 5 9-11"/>',
 ladle:'<path fill="none" stroke="#8b929e" stroke-width="4" stroke-linecap="round" d="M29 5q-3 2-4 6l-5 14"/><path fill="#8b929e" d="M6 23h20q-1 12-10 12T6 23z"/>',
 thumb:'<path fill="#f0cda6" stroke="#a8652f" stroke-width="2" d="M12 18l6-13q6 0 4 10h11q3 2 1 6l-3 11q-1 3-5 3H12z"/><path fill="#3d6fa3" d="M4 17h8v19H4z"/>'
});
const FQ = 'Ktorej krajine patrí táto vlajka?', CQ = 'Aké slovo sa skrýva za nápovedami?';
const N3 = [[ // 29
 ['globe',FQ,'Česko','Czech Republic','česko,čechy,česká republika','czechia,czech republic,czech','poľsko,slovensko','praha,brno',['Smer sedí, je to v Európe.','Si blízko, je to v susedstve.'],'Modrý klin pridali v roku 1920, aby sa vlajka nepliesla s poľskou.',0,{cont:'europa',we:['Slovakia','Slovenia'],svg:fl(96,64,bar(0,0,96,32,'#fff')+bar(0,32,96,32,'#d7141a')+'<path fill="#11457e" d="M0 0l48 32L0 64z"/>','Biely a červený pruh s modrým klinom vľavo')}],
 ['pc','Účet v banke chce dvojstupňové overenie. Čo to je?','Heslo a ešte jeden dôkaz','code','','','','',0,'Ten druhý dôkaz býva kód v mobile. Nikomu ho nehovor, ani keď volá „banka“.',['Zámok na dva kľúče','shield'],{ch:['Dve rovnaké heslá','Heslo napísané dvakrát','Dva mobily vedľa seba'],we:['coat','cold'],ask:['Ako sa po anglicky povie kód?','code','code','kód']}],
 ['ward','„Lekvár je v špajzi.“ Kde ho nájdeš?','V komore','pantry','komora,komore,komory,sklad potravín,komôrka,komôrke','pantry,larder','pivnica,pivnici,sklad,kuchyňa,kuchyni,kredenc,chladnička,chladničke','skriňa,skrini,polica,polici,dom,miestnosť',['Smer sedí, býva tam jedlo.','Si blízko. Je to malá miestnosť pri kuchyni.'],'Z nemeckého Speise, teda jedlo. Kedysi to bola chladnička bez zásuvky.',['Pohár lekváru','jar'],{we:['party','pottery'],ws:['V pivničnom sude','V záhrade']}],
 ['skel','Sestrička ti zavádza infúziu. Kam?','Do žily','vein','','','','',0,'Tekutina ide rovno do krvi. Žila vedie krv do srdca, tepna zo srdca.',['Infúzny vak','drip'],{ch:['Do ucha','Do zuba','Do nechta'],we:['vine','vain']}],
 ['trap','„This jam has no preservatives.“ Čo v ňom nie je?','Konzervanty','preservatives','konzervanty,konzervant,konzervačné látky,konzervačná látka','','chémia,chemikálie,éčka,prísady,prídavné látky,umelé látky,aditíva','cukor,ovocie,farbivá,farbivo,jed,alkohol',['Smer sedí, píše sa to na obale.','Si blízko. Ktorá chémia predlžuje trvanlivosť?'],'Preserve znamená uchovať. Aj zavárať sa povie preserve.',['Etiketa z lekváru','tag'],{tr:'prezervatív,prezervatívy,kondóm,kondómy',tq:'Chyták! V lekvári? To by si babka všimla.',ask:['Preservative nie je to, čo sa zdá. Ako sa po anglicky povie ovocie?','fruit','fruit','ovocie'],we:['flute','suit'],ws:['Kôstky','Vitamíny']}]
],[ // 30
 ['radio','„Dnes len chill.“ Aký bude deň?','Pohodový','relaxed','pohodový,pohoda,oddychový,oddych,kľudný,kľud,pokojný,pokoj,relax,relaxačný,leňošenie,odpočinok,oddychovať,odpočívať,bez stresu,voľno,lenivý,odpočinkový,uvoľnený','relaxed,relaxing,calm,easy','nudný,voľný,doma,nič nerobiť,nič','studený,chladný,zima,dobrý,pekný',['Smer sedí, nikam sa neponáhľaj.','Si blízko. A ako sa pri tom cítiš?'],'Chill je po anglicky aj chlad. Studená hlava, nijaký stres.',['Vankúš na gauč','cloud'],{we:['relative','released'],h:{chilovy:'To už vieme. A po slovensky?'},ws:['Mrazivý','Pracovný']}],
 ['pc','Router na poličke celý deň bliká. Čo vlastne robí?','Rozdeľuje internet zariadeniam','network','','','','',0,'Meno má od slova route, teda trasa. Hľadá cestu pre každý kúsok dát.',['Kábel od routera','plug'],{ch:['Chladí počítač','Ukladá fotky','Nabíja telefóny'],we:['notebook','homework'],ask:['Ako sa po anglicky povie sieť?','network','network,net','sieť']}],
 ['skel','Na dverách ordinácie je ORL. Čo tam liečia?','Uši, nos a krk','nose','','','','',0,'Skratka je z gréčtiny: oto je ucho, rhino nos a larynx hrtan.',['Ušné zrkadielko','ear'],{ch:['Oči','Kožu','Kĺby'],we:['noise','noose'],ask:['Ako sa po anglicky povie nos?','nose','nose','nos']}],
 ['chest',CQ,'Hlava','head','hlava,hlavy,hlavička,hlávka','head','lebka,kapusta','telo,mozog,klinec,mesto,čiapka,štát,kráľ',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Aj po anglicky má klinec hlavu a kapusta tiež: head of cabbage.',['Čiapka','cap'],{we:['heat','heart'],clues:['Klinec: udiera sa po nej kladivom.','Záhrada: kapusta ju má na zjedenie.','Štát: prezident ňou je.','Čiapka: bez nej by nemala na čom sedieť.']}],
 ['ward','„Prines vercajk, opravíme plot.“ Čo prinesieš?','Náradie','tools','náradie,nástroje,náčinie,nástroj','tools,tool,toolbox','kladivo,kliešte,skrutkovač,debnička,klince,pílka,skrutky','materiál,dosky,farba,drevo,rebrík,veci',['Smer sedí, bez toho plot neopravíš.','Si blízko. Zober rovno všetko.'],'Z nemeckého Werkzeug. Dedko vraví, že poriadny vercajk nikomu nepožičia.',['Dedkov kľúč','wrench'],{we:['stools','tolls'],ws:['Raňajky','Povolenie']}]
],[ // 31
 ['trap','„Soldiers must be brave.“ Akí musia byť?','Statoční','brave','statoční,statočný,odvážni,odvážny,smelí,smelý,udatní,udatný,nebojácni,nebojácny,odvaha,hrdinskí,chrabrí,chrabrý,srdnatí,srdnatý,kurážni,kurážny','','silní,silný,hrdinovia,hrdina','rýchli,poslušní,dobrí,múdri,zdraví',['Smer sedí, na vojaka sa to hodí.','Si blízko. Akí sú, keď idú do tmy?'],'V rozprávke je the brave tin soldier, teda statočný cínový vojačik.',['Cínový vojačik','soldier'],{tr:'braví,bravý,bravo,dobre vychovaní,vychovaní',tq:'Chyták! Bravo sa volá na divadle. Vojak potrebuje niečo iné.',ask:['Ako sa po anglicky povie odvaha?','courage','courage,bravery','odvaha'],we:['carriage','cottage'],ws:['Vysokí','Poslušní']}],
 ['globe',FQ,'Nórsko','Norway','nórsko','norway','švédsko,fínsko,dánsko,island','oslo,bergen,vikingovia',['Smer sedí. Hľadaj viac na severe.','Si blízko, sever sedí.'],'V nórskej vlajke je ukrytá dánska: stačí zakryť modrý kríž.',0,{cont:'europa',we:['Nowhere','Narrow'],svg:fl(110,80,bar(0,0,110,80,'#ba0c2f')+bar(30,0,20,80,'#fff')+bar(0,30,110,20,'#fff')+bar(35,0,10,80,'#00205b')+bar(0,35,110,10,'#00205b'),'Červená vlajka s modrým krížom v bielom')}],
 ['pc','Bajt je partia bitov. Koľko ich tam je?','Osem','eight','','','','',0,'Osem, ako dielikov na pizzi. Každý bit je len nula alebo jednotka.',['Dva gombíky','buttons'],{ch:['Dva','Desať','Sto'],we:['height','eighty']}],
 ['skel','Ako dlho si treba umývať ruky mydlom?','Aspoň dvadsať sekúnd','soap','','','','',0,'Je to asi tak dlho, ako keď dvakrát zaspievaš Veľa šťastia, zdravia.',['Mydlo s jeleňom','basin'],{ch:['Dve sekundy','Päť sekúnd','Desať minút'],we:['soup','soak'],ask:['Ako sa po anglicky povie mydlo?','soap','soap','mydlo']}],
 ['radio','„Je to GOAT.“ Čo o tom hráčovi hovoria?','Že je najlepší v histórii','the greatest','najlepší,najlepší v histórii,najlepší zo všetkých,najlepší na svete,najväčší,najväčší v histórii,jednotka,legenda','the greatest,greatest,best,the best,greatest of all time','dobrý,skvelý,výborný,super,úžasný,hviezda,majster','koza,kozel,cap,hráč,futbalista,rýchly,starý',['Smer sedí, je to pochvala.','Si blízko. Pridaj, lepšieho niet.'],'Skratka z greatest of all time. Goat je po anglicky aj koza, preto ten smajlík.',['Kozia bradka','goat'],{we:['the gentlest','the goalkeeper'],h:{koza:'Koza? Písmená sedia, no toto je skratka.'},ws:['Že je tvrdohlavý','Že je najstarší']}]
],[ // 32
 ['ward','„Tá šrauba je voľná.“ Čo treba utiahnuť?','Skrutku','screw','skrutka,skrutku,skrutky,šrób,šróbik,skrutôčka,šróbu,šróby,šróbiky','screw,bolt','matica,maticu,klinec,vrut','kohútik,koleso,opasok,niečo,náradie,skrutkovač',['Smer sedí, drží to veci pokope.','Si blízko. Zoberieš na ňu skrutkovač.'],'Z nemeckého Schraube. Komu šrauba chýba v hlave, ten má bláznivé nápady.',['Zvyšná skrutka','screw'],{we:['screen','scream'],ws:['Uzol','Viečko']}],
 ['trap','„The recipe is on the list.“ Čo je list?','Zoznam','list','zoznam,súpis,menoslov,zoznamček','','zápis,papier,poradie,rebríček,tabuľka,lístok','kniha,recept,jedlo,kuchyňa,nákup',['Smer sedí, sú na tom slová.','Si blízko. Veci sú na ňom pod sebou.'],'Shopping list je nákupný zoznam. Bez neho prinesieš všetko okrem mlieka.',['Nákupný lístok','page'],{tr:'list zo stromu,pošta,obálka,dopis,písmo',tq:'Chyták! List do obálky je letter a zo stromu leaf.',ask:['Ako sa po anglicky povie obálka?','envelope','envelope','obálka'],we:['elevator','element'],ws:['List zo stromu','Obálka']}],
 ['skel','V správe stojí: bilaterálne. Kde je problém?','Na oboch stranách','both','','','','',0,'Bi znamená dva a latus bok. Unilaterálne je len na jednej strane.',['Dvojica gombíkov','buttons'],{ch:['Na ľavej strane','Na chrbte','V hlave'],we:['bath','boat'],ask:['Ako sa po anglicky povie obidva?','both','both','obidva']}],
 ['pc','Appka na svietenie chce čítať tvoje kontakty. Čo spravíš?','Nepovolím jej to','allow','','','','',0,'Baterka kontakty nepotrebuje. Povolenia sa dajú kedykoľvek zmeniť v nastaveniach.',['Zástrčka','plug'],{ch:['Povolím jej všetko','Pošlem jej aj fotky','Zavolám kontaktom'],we:['follow','arrow'],ask:['Ako sa po anglicky povie povoliť?','allow','allow,permit,enable','povoliť']}],
 ['chest',CQ,'Pás','belt / waist','pás,opasok,pásik','belt,waist','remeň,traky','nohavice,auto,karate,judo,boky,šaty,brucho',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'V angličtine je belt remeň aj čierny pás v karate, no waist je časť tela.',['Opasok','trous'],{we:['bell / waste','built / waiter'],clues:['Karate: najlepší ho majú čierny.','Letisko: jazdia po ňom kufre.','Auto: zapni si ho, skôr než sa pohneš.','Telo: meria sa v ňom krajčírskym metrom.']}]
],[ // 33
 ['globe',FQ,'Kuba','Cuba','kuba','cuba','portoriko,dominikánska republika,haiti,jamajka,bahamy','havana,amerika,karibik,stredná amerika,mexiko,panama,kostarika',['Smer sedí. Hľadaj ostrov.','Si blízko, more sedí.'],'Portoriko má takmer rovnakú vlajku, len s prehodenými farbami.',0,{cont:'amerika',we:['Cube','Cub'],svg:fl(100,50,bar(0,0,100,50,'#fff')+bar(0,0,100,10,'#002a8f')+bar(0,20,100,10,'#002a8f')+bar(0,40,100,10,'#002a8f')+'<path fill="#cf142b" d="M0 0l43.300 25L0 50z"/>'+star(14.4,25.500,8,'#fff'),'Modré a biele pruhy, vľavo červený trojuholník s bielou hviezdou')}],
 ['radio','„Celý víkend sme bindžovali seriál.“ Čo robili?','Pozerali časť za časťou','binge-watching','pozerali časť za časťou,pozerali,pozerali seriál,pozerali bez prestávky,pozerali v kuse,pozerať,sledovali,sledovali v kuse,pozerali stále,dívali sa,kukali,čumeli,hltali ho,hltali','watching,binge watching,watched','televízia,televízor,telka,netflix,sedeli pri telke,gauč','jedli,spali,seriál,film,kino,sťahovali,hrali',['Smer sedí, gauč si neoddýchol.','Si blízko. A čo pri tej telke robili?'],'Binge znamená prepchať sa. Kedysi jedlom, dnes seriálmi.',['Filmová klapka','film'],{we:['bird-watching','watch-making'],ws:['Nakrúcali ho','Rozprávali si ho']}],
 ['skel','Prst sa dotkol horúceho hrnca. Čo ako prvé?','Chladiť pod tečúcou vodou','burn','','','','',0,'Chladnou až vlažnou, nie ľadovou vodou, asi dvadsať minút. Maslo patrí na chlieb.',['Hrniec s ranou','pot'],{ch:['Natrieť maslom','Prepichnúť pľuzgier','Priložiť kocky ľadu'],we:['born','barn'],ask:['Ako sa po anglicky povie popálenina?','burn','burn','popálenina']}],
 ['trap','„I love Italian pasta.“ Čo mu chutí?','Cestoviny','pasta','cestoviny,cestovina,špagety,makaróny,rezance','','cesto,halušky','pizza,taliansko,omáčka,syr,jedlo,polievka',['Smer sedí, varí sa to v Taliansku.','Si blízko. Zober všetky tvary naraz.'],'Paste s e na konci je lepidlo alebo nátierka. Jedno písmeno a iný obed.',['Tanier špagiet','pasta'],{tr:'zubná pasta,paštéta,nátierka,pasta na zuby',tq:'Chyták! Tá patrí na kefku, nie na tanier.',ask:['Ako sa po anglicky povie zubná pasta?','toothpaste','toothpaste','zubná pasta'],we:['toothbrush','toothpick'],ws:['Zubná pasta','Paštéta']}],
 ['pc','Prst ti ušiel na Ctrl + P. Čo sa stane?','Otvorí sa tlač','print','','','','',0,'P ako print. Skúsiť si to môžeš v každom prehliadači.',['Kôpka papiera','page'],{ch:['Vloží sa text','Uloží sa súbor','Zavrie sa okno'],we:['paint','point']}]
],[ // 34
 ['ward','„Pozri do šuflíka.“ Kam sa pozrieš?','Do zásuvky','drawer','zásuvka,zásuvky,zásuvke,zásuvku,šuplík,šuplíka','drawer','stolík,stôl,skrinka,skrinky,komoda,komody','skriňa,skrine,krabica,škatuľa,polica,vrecko,taška',['Smer sedí, odkladajú sa tam veci.','Si blízko. Ktorá časť sa vyťahuje?'],'Z nemeckého Schublade. Ten kuchynský s drobnosťami nikto nikdy neuprace.',['Malý šuflík','drawer'],{we:['drawing','driver'],h:{elektrina:'Do tej elektrickej radšej nie.'},ws:['Do pivnice','Pod koberec']}],
 ['pc','Namiesto jedálneho lístka QR kód. Čo to je?','Obrázok, v ktorom je text alebo odkaz','quick','','','','',0,'QR znamená quick response. Neskenuj nálepku, ktorú niekto nalepil cez pôvodnú.',['Kartička z peňaženky','card'],{ch:['Heslo k telefónu','Cena v dolároch','Druh počítačového vírusu'],we:['quiet','quite'],ask:['Ako sa po anglicky povie rýchly?','quick','quick,fast,rapid','rýchly']}],
 ['skel','Keď chrbát štrajkuje, ako pomáha fyzioterapeut?','Cvičením vracia pohyb','exercise','','','','',0,'Physis je po grécky príroda, therapeia liečba. Domáce cviky naozaj rob.',['Vešiak na uterák','hook'],{ch:['Operuje srdce','Predpisuje okuliare','Robí očkovania'],we:['excuse','expensive'],ask:['Ako sa po anglicky povie cvičenie?','exercise','exercise,workout,practice,training','cvičenie']}],
 ['radio','„Som AFK.“ Čo ti kamarát oznamuje?','Že nie je pri počítači','away','nie je pri počítači,nie som pri počítači,odišiel od počítača,odišiel,nie je pri klávesnici,preč od klávesnice,preč od počítača,preč,nie je tam,vzdialil sa,odbehol,nie som tu,nie je online,odskočil si,odskočil,tam nie je,hneď príde,nie som pri klávesnici','away,away from keyboard,not at the computer','je zaneprázdnený,má pauzu,pauza,prestávka,nemá čas,offline','spí,hrá,počítač,klávesnica,ide domov,pracuje',['Smer sedí, neodpíše ti hneď.','Si blízko. Od čoho odišiel?'],'Away from keyboard, preč od klávesnice. Píše sa v hrách, keď niekto odskočí.',['Prázdna stolička','stool'],{we:['awake','award'],ws:['Že sa mu pokazil zvuk','Že práve vyhral']}],
 ['chest',CQ,'Čelo','forehead / cello','čelo,čelá,čielko','forehead,cello,front','husle,violončelo,tvár','hlava,vlasy,orchester,zápal,kolóna,rad,vrásky,hudba',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Nástroj sa celým menom volá violončelo. S hlavou nemá nič spoločné.',['Husľový kľúč','clef'],{we:['before / jelly','forest / hello'],clues:['Orchester: hrá sa na ňom posediačky.','Sprievod: kto ide v ňom, ide prvý.','Horúčka: babka naň priloží dlaň.','Tvár: krčí sa pri premýšľaní.']}]
],[ // 35
 ['trap','„The keys are in the cabinet.“ Kde sú kľúče?','V skrinke','cabinet','skrinka,skrinke,skriňa,skrini,kredenc','','zásuvka,zásuvke,polica,polici,vitrína','stôl,vrecko,dom,izba,dvere,kuchyňa',['Smer sedí, je to nábytok.','Si blízko. Má dvierka.'],'Medicine cabinet je lekárnička na stene. Cabinet je však aj vláda.',['Kľúč od skrinky','key'],{tr:'kabinet,kabinete,zborovňa,zborovni,škola,škole',tq:'Chyták! Učiteľský kabinet by bol office. Tu ide o nábytok.',ask:['Ako sa po anglicky povie učiteľ?','teacher','teacher','učiteľ'],we:['feature','theatre'],ws:['V kabinete','V kabáte']}],
 ['globe',FQ,'Maroko','Morocco','maroko','morocco','alžírsko,tunisko,mauritánia,západná sahara','líbya,marrákeš,marakéš,casablanca,rabat',['Afrika sedí. Hľadaj na severe.','Si blízko, je to v susedstve.'],'Zelená hviezda je nakreslená jedným ťahom. Skús si to.',0,{cont:'afrika',we:['Monaco','Mexico'],svg:fl(96,64,bar(0,0,96,64,'#c1272d')+'<path fill="none" stroke="#006233" stroke-width="3" stroke-linejoin="round" d="M48 17.500l8.500 26.200-22.300-16.200h27.600L39.500 43.700z"/>','Červená vlajka so zelenou obrysovou hviezdou')}],
 ['pc','Neznáme číslo píše: „To som ja, mám nový mobil. Pošli mi peniaze.“ Čo spravíš?','Zavolám mu na staré číslo','money','','','','',0,'V správe ti podvodník vždy odpíše, že je to on. Preto radšej zavolaj.',['Starý telefón','phone'],{ch:['Pošlem menšiu sumu','Pošlem číslo karty','Spýtam sa v správe, či je to on'],we:['monkey','many'],ask:['Ako sa po anglicky povie peniaze?','money','money,cash','peniaze']}],
 ['ward','„Mamka mi štrikuje sveter.“ Čo s ním robí?','Pletie ho','knits','pletie,pletie ho,upletie,plietla,uplietla,pliesť,štrikovať ihlicami','knits,knitting,knit','háčkuje,šije,vyšíva,vyrába,zašíva','perie,kupuje,žehlí,opravuje,oblieka,vlna',['Smer sedí, bude teplý.','Si blízko. Má pri tom dve dlhé ihlice.'],'Z nemeckého stricken. Na háčkovanie stačí jeden háčik, na štrikovanie treba dve ihlice.',['Klbko s ihlicami','yarn'],{we:['kings','knees'],ws:['Perie ho','Kupuje ho']}],
 ['skel','„Vezmite si to nalačno.“ Kedy to asi je?','Aspoň pol hodiny pred jedlom','empty','','','','',0,'Zvyčajne pol hodiny až hodinu pred jedlom alebo dve hodiny po ňom. Presný čas je v letáku.',['Tabletka na ráno','pill'],{ch:['Hneď po obede','Počas večere','Hocikedy, len s vodou'],we:['enemy','entry'],ask:['Ako sa po anglicky povie prázdny?','empty','empty','prázdny']}]
],[ // 36
 ['radio','„Zajtra mám deadline.“ Čo má zajtra?','Termín odovzdania','due date','termín,termín odovzdania,konečný termín,posledný termín,uzávierka,uzávierku,uzávierky,odovzdanie,odovzdáva,musí to odovzdať,posledný deň,lehota,lehotu,mať hotové,musí to dokončiť','due date,time limit,last day','skúška,skúšku,koniec,povinnosť,musí niečo stihnúť,stihnúť','práca,prácu,škola,stres,pohreb,smrť,voľno,schôdza',['Smer sedí, dnes sa asi nevyspí.','Si blízko. Čo sa v ten deň končí?'],'Kedysi to bola čiara, za ktorú väzni nesmeli. Dnes ju kreslí šéf.',['Zakrúžkovaný deň','cal'],{we:['blind date','birth date'],h:{pohreb:'Nikto neumrel, len to tak znie.'},ws:['Pohreb','Narodeniny']}],
 ['skel','„Zhasni, mám migrénu.“ Čo ju trápi?','Záchvaty bolesti hlavy','headache','','','','',0,'Často bolí len jedna polovica hlavy a prekáža svetlo aj hluk, niekedy je aj nevoľno. Pomáha tma a ticho.',['Studený obklad','scarf'],{ch:['Bolesť kolena','Strach z výšok','Druh alergie'],we:['heartbeat','headline'],ask:['Ako sa po anglicky povie bolesť hlavy?','headache','headache','bolesť hlavy']}],
 ['trap','„Read the first paragraph.“ Čo máš prečítať?','Prvý odsek','paragraph','odsek,prvý odsek,odstavec,prvý odstavec,odseky','','kúsok textu,časť textu,úsek,úvod,text','strana,stránka,veta,riadok,kniha,kapitola,slovo,článok',['Smer sedí, je to kus textu.','Si blízko. Končí sa tam, kde sa začína nový riadok.'],'Paragraf v zákone je section. Ten znak § vyzerá ako dve zahryznuté písmená S.',['Kúsok stránky','page'],{tr:'paragraf,prvý paragraf,zákon,zákona',tq:'Chyták! Zákony nechaj právnikom. Tu ide o text.',ask:['Ako sa po anglicky povie zákon?','law','law','zákon'],we:['low','lawn'],ws:['Prvý paragraf zákona','Prvú vetu']}],
 ['pc','Fotka má 4 MB, film 2 GB. Čo zaberie najviac miesta?','1 TB hudby','space','','','','',0,'Terabajt je tisíc gigabajtov, gigabajt tisíc megabajtov.',['Veľký disk','disk'],{ch:['Ten film','Sto takých fotiek','900 MB hier'],we:['spice','spare'],ask:['Ako sa po anglicky povie miesto alebo priestor?','space','space,room,place','priestor']}],
 ['chest',CQ,'Valec','cylinder / roller','valec,valce,valček,valčeky','cylinder,roller','motor,cesto','kruh,rúra,plechovka,auto,cesta,asfalt,koláč,geometria,stroj',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Na cesto je rolling pin, na cestu road roller a v motore cylinder.',['Valček na cesto','roller'],{we:['calendar / ruler','silence / rubber'],clues:['Motor: auto ich má obvykle štyri.','Geometria: plechovka má jeho tvar.','Cestári: jazdí pomaly po horúcom asfalte.','Kuchyňa: menší sa kotúľa po ceste na slíže.']}]
],[ // 37
 ['globe',FQ,'Gabon','Gabon','gabon','','kamerun,kongo,rovníková guinea,sierra leone,rwanda','libreville',['Afrika sedí. Hľadaj na rovníku.','Si blízko, no táto to nie je.'],'Zelená je prales, žltá slnko na rovníku a modrá Atlantický oceán.',0,{cont:'afrika',we:['desert','worst'],ask:['Zelený pruh je dažďový prales. Ako sa po anglicky povie les?','forest','forest,wood,woods','les'],svg:fl(96,72,bar(0,0,96,24,'#009e60')+bar(0,24,96,24,'#fcd116')+bar(0,48,96,24,'#3a75c4'),'Vodorovné pruhy: zelený, žltý, modrý')}],
 ['ward','„Dedko si dal na hlavu širák.“ Čo má na hlave?','Klobúk','hat','klobúk,klobúčik,klobúk so širokou strechou,slamák','hat','čiapka,čiapku,sombrero,baret,pokrývka hlavy','šatka,šál,prilba,vlasy,koruna,parochňa',['Smer sedí, slnko ho nespáli.','Si blízko. Má širokú strechu.'],'Meno má podľa širokej strechy. Nosili ho pastieri aj zbojníci.',['Zbojnícky širák','hats'],{we:['hut','heat'],ws:['Vedro','Šatku']}],
 ['pc','Čo znamená, že program je open source?','Jeho kód smie každý čítať aj meniť','people','','','','',0,'Ľudia ho tak môžu spolu opravovať. Taký je napríklad Firefox alebo Linux.',['Otvorená knižka','book'],{ch:['Nedá sa zavrieť','Funguje len vonku','Nemá žiadnych autorov'],we:['purple','pupil'],ask:['Ako sa po anglicky povie ľudia?','people','people','ľudia']}],
 ['skel','Zubár ráta dospelému zuby. Koľko ich naráta najviac?','32','teeth','','','','',0,'Aj so zubami múdrosti. Deti majú dvadsať mliečnych.',['Mliečny zub','tooth'],{ch:['20','26','40'],we:['tooth','tenth'],ask:['Ako sa po anglicky povie zuby, keď je ich viac?','teeth','teeth','zuby']}],
 ['trap','„Smoking is a health hazard.“ Čo pre zdravie znamená?','Riziko','hazard','riziko,rizikom,nebezpečenstvo,nebezpečie,ohrozenie,hrozba,hrozbu,nebezpečné,riskantné,nebezpečný','risk,danger,threat','škodí,škodlivé,poškodenie,problém','choroba,rakovina,smrť,zlo,cigarety,fajčenie',['Smer sedí, nič dobré to nie je.','Si blízko. Ako sa to povie jedným slovom?'],'Na žltých tabuľkách je hazard výstraha, napríklad biohazard.',['Žltá značka','warn'],{tr:'hazard,hazardná hra,hazardné hry,kasíno,ruleta,karty,gamblerstvo',tq:'Chyták! Hazard v kasíne je gambling. Tu ide o výstrahu.',ask:['Ako sa po anglicky povie pľúca?','lungs','lungs,lung','pľúca'],we:['lunch','lamps'],ws:['Hazardnú hru','Výhru']}]
],[ // 38
 ['chest',CQ,'Lopatka','shoulder blade / spatula','lopatka,lopatky,lopata','shoulder blade,spatula,blade,shovel,trowel,paddle','kosť,vrtuľa','pieskovisko,chrbát,rameno,vedierko,piesok,palacinky,panvica,veterník,mlyn',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Keď sa po anglicky povie shoulder blade, doslova je to čepeľ v pleci.',['Malá naberačka','ladle'],{we:['shoulder bag / spaghetti','roller blade / sparkle'],clues:['Pieskovisko: k nej patrí vedierko.','Kuchyňa: obraciaš ňou palacinky.','Turbína: vietor alebo voda ju roztočí.','Chrbát: plochá kosť pri pleci, sú dve.']}],
 ['radio','„To bolo TMI.“ Prečo sa kamarátka mračí?','Dozvedela sa priveľa','too much information','dozvedela sa priveľa,priveľa informácií,príliš veľa informácií,veľa informácií,priveľa,povedal priveľa,priveľa detailov,nechcela to vedieť,nechcela to počuť,príliš osobné,prezradil priveľa,moc informácií,prehnal to,príliš veľa,viac ako chcela,viac než chcela,toho veľa,bolo to moc,čo nechcela,veľa detailov,moc detailov','too much information,too much info,too much','trápne,hanbí sa,nechutné,súkromné,osobné,intímne,detaily','hnevá sa,smutná,nudí sa,uráža,zlé správy,klamstvo',['Smer sedí, príjemné to nebolo.','Si blízko. Koľko toho počula?'],'Too much information. Hodí sa, keď strýko pri obede opisuje svoju operáciu.',['Zátka do ucha','ear'],{we:['too many invitations','two more minutes'],ws:['Nič nepočula','Dostala zlú známku']}],
 ['skel','Kardiológ lieči srdce. Čo lieči nefrológ?','Obličky','kidneys','','','','',0,'Nephros je po grécky oblička. Za deň prefiltrujú vyše sto litrov tekutiny.',['Čajové sitko','sieve'],{ch:['Nervy','Pečeň','Nechty'],we:['kittens','kitchens']}],
 ['pc','V reklame je internet 300 Mb/s. Čo to číslo hovorí?','Koľko dát príde za sekundu','speed','','','','',0,'Mb je megabit, MB megabajt. Bajt má osem bitov, preto súbor sťahuješ dlhšie, než čakáš.',['Tachometer','meter'],{ch:['Ako ďaleko je router','Koľko stránok existuje','Koľko ľudí je pripojených'],we:['spade','spend'],ask:['Ako sa po anglicky povie rýchlosť?','speed','speed,velocity,pace','rýchlosť']}],
 ['ward','„Tu máš cukrle a neplač.“ Čo dostaneš?','Cukrík','candy','cukrík,cukríky,cukrík na cmúľanie,bonbón,bonbónik,lízanka,sladkosť,cukerka,cukerku,cukríček,lízatko,cukrovinka,niečo sladké','candy,sweet,sweets','čokoláda,čokoládu,žuvačka,dobrota,maškrta','cukor,koláč,jedlo,vreckovka,peniaze,hračka',['Smer sedí, je to sladké.','Si blízko. Cmúľa sa to.'],'Na východe je to cukerka, inde bombón alebo cukrle. Zuby kazia všetky rovnako.',['Cukrík vo vrecku','candy'],{we:['candle','caddy'],ws:['Vreckovku','Hračku']}]
],[ // 39
 ['trap','„Keep your receipt.“ Čo si máš odložiť?','Pokladničný blok','receipt','blok,bloček,blok z pokladne,pokladničný blok,pokladničný doklad,doklad,účtenka,účtenku,účet,paragón,doklad o kúpe,potvrdenka','','faktúra,faktúru,potvrdenie,lístok,papier','peniaze,tovar,nákup,taška,kupón,obchod',['Smer sedí, dostaneš to v obchode.','Si blízko. Vyjde to z pokladne.'],'P sa v ňom nečíta, vraví sa risít. Recept na jedlo je recipe.',['Bloček z obchodu','tag'],{tr:'recept,recept na jedlo,recept od lekára,predpis',tq:'Chyták! Recept na koláč je recipe. Toto treba pri reklamácii.',ask:['Ako sa po anglicky povie obchod?','shop','shop,store','obchod'],we:['ship','chop'],ws:['Recept','Tašku']}],
 ['pc','Prečo má adresa banky na začiatku https?','Spojenie je šifrované','safe','','','','',0,'Znamená to len, že správy po ceste nikto neprečíta. Šifrované spojenie má aj veľa podvodných stránok, čítaj celú adresu.',['Visací zámok','lock'],{ch:['Stránka je určite poctivá','Stránka je slovenská','Stránka je nová'],we:['save','sure'],ask:['Ako sa po anglicky povie bezpečný?','safe','safe,secure','bezpečný']}],
 ['globe',FQ,'Lotyšsko','Latvia','lotyšsko','latvia','litva,estónsko,rakúsko','riga,pobaltie',['Smer sedí. Hľadaj pri Baltskom mori.','Si blízko. Červená je tu tmavšia a biely pruh užší.'],'Rakúsko má jasnejšiu červenú a tri rovnaké pruhy. Tu je biely len tenký.',0,{cont:'europa',we:['Lithuania','Bolivia'],svg:fl(100,50,bar(0,0,100,50,'#9e1b34')+bar(0,20,100,10,'#fff'),'Tmavočervená vlajka s úzkym bielym pruhom')}],
 ['radio','„Potiahni doprava, ak sa ti páči.“ Ako sa volá ten pohyb prstom?','Swajp','swipe','swajp,swajpnúť,swajpnutie,swajpovanie,swipnúť,švajp,švajpnúť,swajpovať,swipovať,svajpovať','swipe,swiping','potiahnutie,posun,potiahnuť,prejdenie prstom,skrolovanie,posunutie','klik,kliknutie,ťuknutie,lajk,zoom,dotyk',['Smer sedí, je to pohyb po displeji.','Si blízko. Teraz to povedz ako mladí.'],'Swipe pôvodne znamenalo rozmachnúť sa. Preslávila ho zoznamka v mobile.',['Mobil po babke','phone'],{we:['sweep','stripe'],ws:['Klik','Zoom']}],
 ['skel','Pacient dostal placebo. Čo to bolo?','Liek bez účinnej látky','medicine','','','','',0,'Po latinsky to znamená „budem sa páčiť“. Porovnáva sa s ním, či nový liek naozaj účinkuje.',['Cukrová tabletka','pill'],{ch:['Silný liek na spanie','Obväz na koleno','Dvojitá dávka'],we:['machine','magazine'],ask:['Ako sa po anglicky povie liek?','medicine','medicine,drug,medication','liek']}]
],[ // 40
 ['ward','„Merkuj na cestu!“ Čo máš robiť?','Dávať pozor','watch out','dávať pozor,dávaj pozor,pozor,dať pozor,sledovať,sleduj cestu,pozerať sa,všímať si,ostražitý,strážiť,sústrediť sa,sústreď sa,pozorný,bacha,sleduj','watch,watch out,be careful,pay attention,look out','pozeraj,pozri sa,pozerať,opatrný,opatrne,počúvať','ísť,utekať,čakať,spomaliť,zastaviť,cesta',['Smer sedí, inak zakopneš.','Si blízko. Oči na cestu a čo ešte?'],'Z nemeckého merken, všimnúť si. Merkovať sa dá aj na deti.',['Zvonček z bicykla','bikeb'],{we:['walk away','wash up'],ws:['Zamiesť ju','Čakať na nej']}],
 ['chest',CQ,'Prameň','spring / strand','prameň,pramene,pramienok','spring,strand,source','studnička,zdroj,žriedlo','voda,vlasy,rieka,vrkoč,hora,les,kronika,história,dejepis',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Spring je prameň, jar, pružina aj skok. Štyri slová v jednom.',['Fľaša minerálky','bottle'],{we:['string / stand','spray / brand'],clues:['Dejepis: stará kronika ním je.','Vrkoč: na zapletenie treba tri.','Les: voda je tam najčistejšia.','Rieka: tam sa narodila.']}],
 ['pc','Mobil píše, že úložisko je plné. Čo pomôže?','Zmazať staré videá','delete','','','','',0,'Veľa miesta berú videá. Najprv ich skopíruj do počítača, zmazanie v mobile ich môže vymazať aj z cloudu.',['Kôš na videá','bin'],{ch:['Nabiť batériu','Vypnúť zvuk','Zvýšiť jas'],we:['deliver','dilute'],ask:['Ako sa po anglicky povie zmazať?','delete','delete,erase,remove','zmazať']}],
 ['trap','„Our host opened the door.“ Kto otvoril?','Hostiteľ','host','hostiteľ,domáci,hostiteľka,domáca,domáci pán,pán domu,majiteľ domu,gazda,gazdiná','','majiteľ,vlastník,správca','kamarát,sused,otec,rodina,vrátnik,čašník',['Smer sedí, bol pri dverách prvý.','Si blízko. U koho sme na návšteve?'],'Host je hostiteľ, guest je hosť. Moderátor v televízii je tiež host.',['Kľúč spod rohožky','key'],{tr:'hosť,host,návšteva,hostia,návštevník',tq:'Chyták! Hosť stojí vonku a zvoní.',ask:['Ako sa po anglicky povie hosť?','guest','guest,visitor','hosť'],we:['ghost','quest'],ws:['Hosť','Zlodej']}],
 ['skel','Čo sa na röntgene ukáže najjasnejšie?','Kosti a zuby','bone','','','','',0,'Objavil ho Wilhelm Röntgen. Prvá snímka človeka ukázala ruku jeho manželky.',['Snímka ruky','bone'],{ch:['Svaly a šľachy','Pľúca plné vzduchu','Koža a tuk'],we:['born','bowl'],ask:['Ako sa po anglicky povie kosť?','bone','bone','kosť']}]
],[ // 41
 ['globe',FQ,'Bahamy','The Bahamas','bahamy,bahamské ostrovy','bahamas,the bahamas','barbados,jamajka,kuba,haiti,dominikánska republika,trinidad,portoriko','nassau,karibik,amerika,florida,svätá lucia',['Smer sedí. Hľadaj ostrovy v teplom mori.','Si blízko, more aj palmy sedia.'],'Ostrovov je asi sedemsto, ľudia žijú len na tridsiatich. Na jednej pláži plávajú prasiatka.',0,{cont:'amerika',we:['Pyjamas','Bananas'],svg:fl(100,50,bar(0,0,100,50,'#00778b')+bar(0,16.67,100,16.67,'#ffc72c')+'<path d="M0 0l43.300 25L0 50z"/>','Tyrkysový, žltý a tyrkysový pruh, vľavo čierny trojuholník')}],
 ['skel','Po koláči nastupuje inzulín. Čo v tele robí?','Pomáha cukru z krvi do buniek','sugar','','','','',0,'Vyrába ho pankreas. Keď chýba, cukor zostáva v krvi a vzniká cukrovka.',['Kocka cukru','sugar'],{ch:['Zráža krv','Tíši bolesť','Zabíja baktérie'],we:['cigar','sure'],ask:['Ako sa po anglicky povie cukor?','sugar','sugar','cukor']}],
 ['radio','„Ukáž outfit!“ Čo chce kamarátka vidieť?','Oblečenie','clothes','oblečenie,oblečené,čo máš na sebe,čo má na sebe,ako si oblečená,ako je oblečená,šaty,handry,ohoz,odev,šatstvo,čo si si obliekla','clothes,clothing,what you are wearing','sukňa,tričko,nohavice,topánky,kabát,štýl,módu,móda,oblek,kostým,look,vzhľad,ako vyzerá','účes,fotku,fotka,izba,tvár,make up',['Smer sedí, ide o vzhľad.','Si blízko. Zober to od hlavy po päty.'],'Outfit je celé oblečenie spolu. Babka vraví parádny ohoz.',['Vešiak','coat'],{we:['clocks','closets'],ws:['Nový účes','Izbu']}],
 ['pc','Súbor má priezvisko .pdf. Čo v ňom nájdeš?','Dokument, ktorý vyzerá všade rovnako','file','','','','',0,'Písmo ani obrázky sa v ňom nerozhádžu. Preto sa tak posielajú zmluvy a faktúry.',['Zložka z úradu','folder'],{ch:['Pesničku','Video','Hru'],we:['life','fire'],ask:['Ako sa po anglicky povie súbor?','file','file','súbor']}],
 ['ward','„Podaj mi žufanku.“ Na čo ju babka potrebuje?','Naberať polievku','ladle','naberať polievku,na polievku,polievka,polievku,naberačka,naberačku,nabrať polievku,naliať polievku','ladle,soup ladle','lyžica,lyžicu,varecha,miešať,miešanie,naberať','jesť,variť,kuchyňa,hrniec,piecť,krájať',['Smer sedí, je to v kuchyni.','Si blízko. Čo sa ňou naberá?'],'Je to naberačka. Pri nej sa pozná, kto má najradšej polievku.',['Babkina naberačka','ladle'],{we:['label','little'],ws:['Zametať','Krájať chlieb']}]
],[ // 42
 ['trap','„He is very sympathetic.“ Aký k tebe je?','Súcitný','sympathetic','súcitný,chápavý,súcití,chápe ma,má pochopenie,účastný,vnímavý,empatický,ohľaduplný,súcitiaci,chápajúci,porozumenie,porozumením','understanding,compassionate,caring','milý,dobrý,láskavý,priateľský,citlivý,ľútostivý,starostlivý,dobrosrdečný','pekný,vtipný,slušný,veselý,šikovný',['Smer sedí, je to dobrý človek.','Si blízko. Aký je, keď ti je smutno?'],'Sympathy card sa posiela, keď niekomu niekto umrie. Je to sústrastný pozdrav.',['Vreckovka na slzy','page'],{tr:'sympatický,sympaťák,sympatie',tq:'Chyták! Sympatický je nice alebo likeable. Tento ti podá vreckovku.',ask:['Ako sa po anglicky povie priateľský?','friendly','friendly','priateľský'],we:['frightened','Friday'],ws:['Sympatický','Zaľúbený']}],
 ['pc','Appka má verziu 2.4. Načo je to číslo?','Aby sa vedelo, ktorá je novšia','new','','','','',0,'Prvé číslo sa zvyčajne mení pri veľkej zmene, druhé pri novinkách a tretie pri opravách.',['Nálepka s číslom','tag'],{ch:['Je to počet autorov','Je to cena v eurách','Je to vek hráčov'],we:['now','knew'],ask:['Ako sa po anglicky povie nový?','new','new','nový']}],
 ['skel','Sestra ti dá na rameno manžetu a nafúkne ju. Čo meria?','Krvný tlak','blood','','','','',0,'Vyjdú dve čísla: vyššie, keď sa srdce stiahne, a nižšie, keď si oddýchne.',['Manžeta','meter'],{ch:['Teplotu','Silu svalov','Hladinu cukru'],we:['blade','flood'],ask:['Ako sa po anglicky povie krv?','blood','blood','krv']}],
 ['radio','„Hodinu len skroluje.“ Čo robí?','Posúva obrazovku prstom','scrolling','posúva obrazovku,posúva prstom,posúva stránku,posúva,pozerá do mobilu,je na mobile,čumí do mobilu,prezerá príspevky,prezerá,listuje,posúva sa nižšie,pozerá sociálne siete,prezerá siete','scrolling,scrolls','pozerá,číta,je na instagrame,instagram,facebook,tiktok,mobil,sociálne siete,surfuje,sleduje videá,prechádza stránky','hrá,píše,telefonuje,pracuje,počítač,nudí sa',['Smer sedí, mobil je horúci.','Si blízko. Čo pri tom robí palec?'],'Scroll je zvitok pergamenu. Aj ten sa čítal posúvaním.',['Unavený palec','thumb'],{we:['strolling','screaming'],h:Object.fromEntries(['skrolovanie','scrolluje','scrolovanie','scrollovanie','roluje','rolluje'].map(w => [w, 'To už vieme. A po slovensky?'])),ws:['Tlačí dokumenty','Nabíja mobil']}],
 ['chest',CQ,'Článok','article / link','článok,články,článoček','article,link','ohnivo,kĺb','noviny,prst,reťaz,zákon,časopis,ústava,novinár,bicykel',['Smer sedí, jeden zo svetov máš.','Si blízko.'],'Najslabší článok reťaze je po anglicky the weakest link.',['Reťaz','chain'],{we:['artist / lunch','ankle / think'],clues:['Ústava: každý jej má svoje číslo.','Reťaz: praskne vždy ten najslabší.','Prst: má ich tri, palec len dva.','Noviny: novinár ho píše do uzávierky.']}]
]];
{
  const from = DAYS.length;
  DAYS.push(...N3.map(make));
  N3.forEach((D, d) => D.forEach(v => {
    const [o, , a, e] = v, m = v[11] || {}, k = `${from + d + 1}-${o}`, r = m.ask ? m.ask[1] : e;
    if (m.ch) CHOICE[k] = {a: [a, ...m.ch], e: [r, ...m.we]}; else { WRONG_EN[k] = m.we; if (m.ws) WRONG_SK[k] = m.ws; }
  }));
}
TWIST.push(
  {t:'riddle',h:'Z police vypadla hádanka',s:'Čím viac ich spravíš, tým viac ich necháš za sebou. Čo je to?',x:'kroky,krok,krokov,stopy,stopa,slapaje,footsteps,steps,footprints',f:'Kroky, po anglicky footsteps. Uznajú sa aj stopy.',say:'Na túto som prišla cestou z obchodu!'},
  null,
  {t:'bluff',h:'Babka si občas vymýšľa',s:'„Eiffelova veža je v lete vyššia ako v zime.“ Veríš jej?',yes:true,f:'Je to pravda. Železo sa v teple roztiahne, preto veža v horúčave trochu podrastie.',say:'Bola som tam na zájazde. Teda skoro.'},
  {...MOUSE,h:'Myš sa vrátila aj s kamarátkou!',say:'Tak to už je drzosť!'},
  {t:'riddle',h:'Zo skrine vypadla hádanka',s:'V lete sa oblieka, v zime vyzlieka. Čo je to?',x:'strom,stromy,listnatý strom,listnaty strom,tree,dub,buk,breza,les,lipa',f:'Listnatý strom, po anglicky tree.',say:'Ja to robím naopak, som rozumná.'},
  null,
  {t:'bluff',h:'Babka si občas vymýšľa',s:'„Zlatá rybka si pamätá len tri sekundy.“ Veríš jej?',yes:false,f:'Je to výmysel. Rybky sa dajú aj cvičiť a pamätajú si celé mesiace.',say:'Naša Zlatka ma vždy spoznala. Asi podľa zástery.'},
  {t:'riddle',h:'Z truhlice vypadla hádanka',s:'Má listy, a nie je strom. Má chrbát, a nebolí ju. Čo je to?',x:'kniha,knižka,knizka,zošit,zosit,book,encyklopédia,encyklopedia',f:'Kniha, po anglicky book.',say:'Túto sme mali v čítanke!'},
  null,
  {...MOUSE,say:'Kto nechal otvorené okno? Už je tu zas!'},
  {t:'bluff',h:'Babka si občas vymýšľa',s:'„Keď zješ veľa mrkvy, budeš vidieť v tme.“ Veríš jej?',yes:false,f:'Je to povesť z vojny. Mrkva očiam prospeje, no nočné videnie z nej nebude.',say:'To mi hovorili, keď som nechcela jesť.'},
  {t:'riddle',h:'Na skrini je napísaná hádanka',s:'Beží celý deň, a predsa neodíde z postele. Čo je to?',x:'rieka,potok,voda,river,stream,riečka,riecka',f:'Rieka, po anglicky river. Jej posteľ je koryto.',say:'Toto mi napísal dedko, keď bol chorý.'},
  null,
  {t:'bluff',h:'Babka si občas vymýšľa',s:'„Dobre zavretý med sa ani po rokoch nepokazí.“ Veríš jej?',yes:true,f:'Je to pravda. Vody má málo a cukru veľa, baktérie sa v ňom nemnožia. Bábätkám do roka však med nepatrí.',say:'Mám tu jeden, ešte od prastarej mamy!'}
);
HIDDEN.push(...[
  ['Jojo','Jojo! Raz som ním trafila luster.',G('#c8282a','<circle cx="20" cy="20" r="5" fill="#ffcf4a"/><path stroke="#fff3d3" stroke-width="2" d="M20 20V2"/>')],
  ['Kolík na bielizeň','Štipec! Chytil bielizeň aj nos.','<path fill="#d9a86a" d="M15 4h5v32h-3zM20 4h5l-2 32h-3z"/><path stroke="#8b929e" stroke-width="3" d="M12 17h16"/>'],
  ['Gumená kačička','Kačička! Plávala v každej vani.','<path fill="#ffcf4a" d="M6 24q8 2 10-4-4-10 5-12t11 8q0 4-3 6 6 0 7 4-2 10-14 10T6 24z"/><circle cx="24" cy="14" r="1.8" fill="#222"/><path fill="#e8371f" d="M31 14h7l-6 5z"/>'],
  ['Kompas','Kompas! Dedko sa s ním stratil dvakrát.',G('#fff8e6','<circle cx="20" cy="20" r="14" fill="none" stroke="#a8652f" stroke-width="3"/><path fill="#c8282a" d="m20 9 4 11h-8z"/><path fill="#39424e" d="m20 31 4-11h-8z"/>')],
  ['Hrnček bez ucha','Hrnček bez ucha! Polievku nie, kvety áno.','<path fill="#5fa3c4" d="M9 10h22l-3 25H12z"/><g fill="#fff3d3"><circle cx="16" cy="20" r="3"/><circle cx="24" cy="25" r="3"/></g>'],
  ['Autíčko na kľúčik','Autíčko! Natiahneš a už je pod kredencom.','<path fill="#e8371f" d="M4 22l6-9h15l6 9h5v8H4z"/><path fill="#bfe6f5" d="m12 15-3 6h9v-6zM20 15v6h8l-4-6z"/><g fill="#222"><circle cx="12" cy="30" r="4"/><circle cx="28" cy="30" r="4"/></g>'],
  ['Stará fotka','Fotka! To som ja, tá s najväčšou mašľou.','<path fill="#fff8e6" d="M5 5h30v30H5z"/><path fill="#b98f5e" d="M8 8h24v20H8z"/><circle cx="20" cy="16" r="4.500" fill="#f0cda6"/><path fill="#7b2b3a" d="M12 28q8-12 16 0z"/>'],
  ['Hrebienok','Hrebienok! Bez neho sa na zábavu nešlo.','<path fill="#7b2b3a" d="M4 10h32v8H4z"/><path stroke="#7b2b3a" stroke-width="2.500" d="M6 18v12M11 18v12M16 18v12M21 18v12M26 18v12M31 18v12"/>'],
  ['Lampášik','Lampášik! Svietil na cestu z polnočnej.','<path fill="#39424e" d="M13 8h14l3 5H10zM10 32h20v4H10z"/><path fill="#ffcf4a" d="M12 13h16v19H12z"/><path fill="#e8371f" d="M20 17q6 7 0 12-6-5 0-12z"/><path fill="none" stroke="#39424e" stroke-width="2.500" d="M14 8q6-8 12 0"/>'],
  ['Papierová loďka','Loďka z novín! Doplávala až po most.','<path fill="#fff8e6" stroke="#8b929e" stroke-width="1.500" d="M3 23h34l-7 11H10zM20 6l10 17H10z"/><path stroke="#c9c2b0" stroke-width="1.500" d="M20 6v17M14 28h12"/>'],
  ['Slamený anjelik','Anjelik zo slamy! Drží pohromade zo zvyku.','<path fill="#e3b85a" d="m20 14 9 22H11z"/><circle cx="20" cy="10" r="5" fill="#f3d58a"/><path fill="#f3d58a" d="M17 17 3 12l3 11zM23 17l14-5-3 11z"/>'],
  ['Puzzle','Kúsok skladačky! Presne tento nám vždy chýbal.','<path fill="#3d8f6a" d="M6 12h9q-3-8 5-8t5 8h9v9q-7-3-7 4t7 5v6H6z"/>'],
  ['Krieda','Krieda! Kreslil sa ňou panák po celom dvore.','<path fill="#fff" stroke="#c9c2b0" stroke-width="1.500" d="m6 28 20-20 7 7-20 20z"/><path fill="#f2b8c6" d="m26 8 7 7 3-5-5-5z"/>'],
  ['Zlatá minca','Čokoládový dukát! Čokoláda už dávno zmizla.',G('#e0a63a','<circle cx="20" cy="20" r="10" fill="none" stroke="#8a5c12" stroke-width="2"/><path fill="#8a5c12" d="m20 12 2.400 5 5.600.7-4 3.800 1 5.500-5-2.700-5 2.700 1-5.500-4-3.800 5.600-.7z"/>')]
].map(([n, t, s], i) => ({x: HIDDEN[i].x, y: HIDDEN[i].y, n, t, s})));
// Uznávané odpovede dní 15 až 42 doplnené po skúške: x = správne, w = smer, c = blízko, e = anglická otázka.
const MORE_B = {
  '3-ward': {c: 'nadkolienky,strample', w: 'gate,gaty,spodne pradlo,podvliekacky'},
  '4-ward': {c: 'pulover,kardigan,vetrovka'},
  '4-radio': {c: 'ostane sama,ostane sam,zostane sama,zostane sam'},
  '5-radio': {c: 'odignoroval,odignorovala,vykaslal,vykaslala,zmizol,zmizla,zablokoval,zablokovala'},
  '5-trap': {c: 'vari,vari obedy,varenie'},
  '15-globe': {x: 'nippon'},
  '15-radio': {x: 'vystatovat,vystatovat sa,vychloubat se,vychlouba se,chlubi sa,chlubi se,chlubit sa,honosi sa,robi sa dolezity,frajerinka,blyska sa,chvastanie,vytahovat sa', e: 'boasting,boasts,boast,brags,flexing,flexes,flex,bragg'},
  '15-chest': {x: 'jazycek,jezik', e: 'tung,tounge'},
  '16-trap': {x: 'almara,almare,almarii,kasna,kasni,kasne', w: 'skrinia', e: 'lavatory,washroom,wash room,rest room,bath room,toilette'},
  '16-ward': {x: 'krompele,hrule,barabole', e: 'spuds,spud'},
  '16-chest': {x: 'ocicko,okom', c: 'kukadlo', e: 'eyes'},
  '17-globe': {x: 'viet nam,vietnamska'},
  '17-ward': {x: 'kupaci plast,kupacom plasti,ranny plast,rannom plasti,domaci plast,domacom plasti,kupelnom plasti,frote plast,nocnom kabate,domaci kabat,kabate na doma,bademantel', c: 'domace oblecenie', w: 'zupa', e: 'robes,gown,house coat'},
  '17-radio': {x: 'zabuchnuta,zabuchnuty,buchol sa,lubim ho,lubim ju,koho lubim,tajny obdivovatel,platonicka,miluje,milovana osoba,vysnivany,vysnivana,vysneny,vysnena,obdivovany', e: 'loved one,sweetheart,lover,beloved,darling,someone he likes,someone she likes,someone i like,person he likes,person she likes,person i like,somebody you like,boy she likes,girl he likes,valentine'},
  '17-chest': {x: 'do kosa,kosom', w: 'kosit', e: 'garbage,garbage can,dustbin,wastebasket,trashcan,rubbish'},
  '18-trap': {x: 'sanka,sanitni,sto dvanast,zachranarska,zachranarsku', w: 'sanky', e: 'medic,gp,dr,general practitioner'},
  '18-radio': {x: 'nahodnik,hoci aky,z davu,akykolvek,nepoznala,nepoznam,nepoznany,bohviektory,bohvieaky,ledajaky,nahodily,okoloiduci,prvy lepsi,ktosi', w: 'nadhodny'},
  '18-chest': {w: 'pohan', e: 'goblet,glasses,chalice,trofy'},
  '19-globe': {x: 'kolumbijska', w: 'kolumbus'},
  '19-ward': {x: 'satek,satecek,babusku,babuska,kosienku,kosienka,bandanu,bandana', c: 'pokryvku hlavy,pokryvka hlavy', w: 'salku', e: 'scarves,shawl,bandana'},
  '19-chest': {x: 'uchom,uchu,usami,ousko', e: 'ears,handel'},
  '20-globe': {x: 'turek,turci'},
  '20-ward': {x: 'nadoba na umyvanie,nadoby na umyvanie,vandlik,vandlika', e: 'washbowl,washtub'},
  '21-trap': {x: 'penziu,penzije,duchod,duchodu', w: 'dochod'},
  '21-globe': {x: 'schweiz,svajcsko,svajciari,helvecia', e: 'swiss'},
  '21-radio': {x: 'kritizovat,kritizovanie,osociva,osocovanie,pomlouva,zosmiesnuje,vysmieva sa,posmieva sa,znevazuje,ponizuje,pise hnusne komentare,hnusne komentare,pise zle veci,pise skarede veci,nema rad nikoho,nema nikoho rad,opluva,zhadzuje,hanit,pluje jed,zly na ludi,hatuje,utoci,spina,spini,kyda', c: 'provokuje', e: 'criticizes,criticises,criticize,criticise,criticizing,critisize,hating,complains,insults'},
  '21-chest': {x: 'dysk', e: 'disks,discs,rim'},
  '22-trap': {x: 'sati,satov', e: 'futbal'},
  '22-ward': {x: 'krytej terase,kryta terasa,zakrytej terase,zakryta terasa,zastresenej terase,pristresok,pristresku,pristreskom,prestreskom,podloubi,chodbicke,chodbicka,arkada,arkade', c: 'prizba,prizbe,prizbu,besiedka,besiedke,podstresi', e: 'porches,patio,terrace,gallery'},
  '22-chest': {x: 'mami,mati,mater,maticka,maticky,mamina', w: 'matej,macka,maska,marka', e: 'mommy,mummy,mama,ma'},
  '23-ward': {x: 'fertuska,fertusku,fertoska,fertosku', w: 'zastavka,zastavku,zastrcka,zastrcku', e: 'epron,pinafore'},
  '23-radio': {x: 'ambient,ambience,pohoda,pohodu,naladicka,atmoska,atmosku,atmo,fluidum', e: 'ambience,ambiance,ambient,energy,aura,atmosfera'},
  '23-chest': {w: 'kara', c: 'kreditka', e: 'kard'},
  '24-trap': {x: 'vyssi post,lepsi post,veduci,veducim,vyssie miesto,lepsie miesto,karierny rast,posunul sa vyssie', c: 'lepsia praca,lepsiu pracu', w: 'postavil,postupne'},
  '24-globe': {x: 'finlandia,suomi,fini,finlandsko', e: 'finnish'},
  '24-ward': {x: 'hrnku,garcek,garcku,garku,hrncok,hrncoku,hrncisko,hrncisku,randlik,randliku,nadobe na varenie,nadoba na varenie', c: 'rajnicka,rajnicke,kotlik,kotliku', e: 'pots,sauce pan,pan,stockpot,casserole'},
  '25-globe': {x: 'cilska,cili,ciele,cil,cilsko,chilska'},
  '25-trap': {x: '1 mld,1mld,mld,10 na 9,10 9,devat nul,deviatimi nulami', w: 'miliardar,miliardari', e: '1000000,miljon'},
  '25-ward': {x: 'dziny,dzinsy,texasky,galoty,trencle,jegerky,pantalony,portky,gace,gatie,podvliekacky,bielizen', c: 'sortky,monterky,tangace', e: 'jeans,slacks,underpants,underwear,boxers,long johns,drawers,briefs'},
  '25-chest': {x: 'rurou,ruru,roura', w: 'ruka,ruky', e: 'pipes,tubes,piping,tubing,pipeline,ofen,ouven'},
  '26-trap': {x: 'romanek', w: 'romanca,romancu,romantika', e: 'books,bookk'},
  '26-radio': {x: 'lezie mu krkom,krkom,nasiera,pije mu krv,nastvava,privadza ho do zurivosti,do zurivosti,nervi,nici mu nervy,zvysuje mu tlak,zdviha mu tlak,dviha mu tlak,zlosti,rozcertuje,prudi,jeduje,jedi,zere ho', e: 'upset,furious,annoyed,irritated,pissed,engry'},
  '26-chest': {x: 'proud,prudenie', c: 'protiprud', e: 'flow,power,curant'},
  '27-ward': {x: 'viedol kone,vodil kone,konskeho povozu,voznica,kociar,kociari,kociarom,kociarnik,prepravca,previezol,ridil povoz,ridil vuz,povoznictvo,mal kone a voz,zapriahal kone,pohanal kone,viezol,dovazal,odvazal,tahal drevo,formanil,furmancil,voziac,rozvoz,rozvoznik,prevoz,na vozoch,vodic povozu,robil s konmi,jezdil s konmi', w: 'vozik,vodil,predaval', e: 'teamster,hauler,haulier,carrier,drove a cart,drove a wagon'},
  '27-chest': {c: 'pantofla,pantofle,pantoflicka,pantof,backora,papuciar', w: 'papula', e: 'house shoes,house shoe,home shoes'},
  '28-trap': {x: 'manipulovat,obsluhovat,mat kontrolu,vladat,kormidlovat,velit,usmernovat,prikazy,prikaz,rozkazovat', c: 'zvladnut,zvladat,koordinovat', w: 'radit', e: 'examine,test,review,checking,checked,checkup,inspection'},
  '28-ward': {x: 'opravuje,oplet,opleta,opletat,vyspravi,spevni,podrotuje,zreparuje,reparuje,dokopy,do poriadku,zadela,da don drot,drotuje,drotovat,odrotovat,zachrani', c: 'zasije', w: 'zaplati,oprasi,sprasi,plati', e: 'mend,mends,repaired,repairing,repares,fixing,patch'},
  '29-globe': {x: 'cr'},
  '29-ward': {x: 'spiz,spize,spizi,spizirna,spizirni,spizarni,spizaren,spiziaren,spiziarni,spizierke,kamra,kamre,zasobaren,zasobarni,sklad na jedlo,sklade na jedlo,potravinovom sklade,miestnost na potraviny,miestnosti na potraviny,miestnosti s jedlom,miestnosti na jedlo,miestnosti so zasobami', c: 'skladisku,skladiku', w: 'komoda,komode', e: 'storeroom,store room,storage,storage room,food storage,pantries,pentri'},
  '29-trap': {x: 'konzervacne prisady,konzervacie,konzervatory,konzervativy,konzervovadla,latky na konzervovanie,konzervovacie latky,konzervovacie prostriedky,predlzenie trvanlivosti', w: 'konzerva,konzervy,konzervu', e: 'friut,frute'},
  '30-radio': {x: 'pohodicka,lezerny,lenosit,relaxovat,relaxovy,leziaci,gauci,valat sa,bez povinnosti,nenarocny,nic nerobenie,nicnerobenie,leharo,leharko,flakat sa,klude,kludovy,bez prace,lenosny,lenosivy,volnejsi', c: 'pomaly', w: 'narocny,pochodovy', e: 'chill,chilling,chilled,relax,lazy,peaceful,peacefull,resting,rest,restful,quiet,laid back,easygoing,cozy,leisure'},
  '30-chest': {c: 'palica,makovica,gebula,lebena', w: 'hlavna,hrava', e: 'heads,hed'},
  '30-ward': {x: 'naradicko', c: 'srobovak,veci na opravu,potrebne veci', w: 'nadobie,nastrojar', e: 'toolkit,toolset,toolbag,equipment,instruments,instrument,gear,kit'},
  '31-trap': {x: 'statecni,statecny,neohrozeni,neohrozeny,nebat sa,nesmu sa bat,nesmie sa bat,neboja sa,bez strachu,nebojazlivi,nebojazlivy,gulati,gule,s gulami', c: 'bojovni,bojovny,odhodlani,odhodlany', w: 'statni,statny,staticki,smeti', e: 'braveness,bravness,boldness,heroism,valor,valour,guts,currage,kurage'},
  '31-globe': {x: 'norge,norvegia', e: 'norwegian,norwegia,norge'},
  '31-radio': {x: 'top,topka,najtop,cislo jedna,cislo 1,cislo jeden,boh,neprekonatelny,legendarny,nema konkurenciu,bezkonkurencny,kral,king,neporazitelny,bozsky,naj', c: 'genius,spickovy,unikat,fenomen', w: 'najmensi,najvyssi', e: 'number one,great,legend,bests'},
  '32-ward': {x: 'sroub,sroubek,sraub,srubka', w: 'srub,skrytka,skrytku,skratka,skratku', e: 'bolts,skru'},
  '32-trap': {x: 'zoznamom,seznam,spisok,listina,soznam,zoznma,vycet,poradovnik', c: 'vypis,prehlad,katalog,register', w: 'zoznamka,zoznamenie,spis', e: 'invelope'},
  '32-chest': {x: 'pasy,pasu,pasom,pasa', e: 'belts,waistline,seatbelt'},
  '33-globe': {x: 'kuby,kube,kubu,kubanska,kubanec', e: 'cuban,kuba'},
  '33-radio': {x: 'dopozerali,maraton,sjizdeli,zhltli,zapozerali,napozerali,prepozerali,videli,kukat,zerali serial,zeral serial,zrali serial,zhliadli,cucali,civeli,vikend pred telkou', w: 'poberali,potierali,pozyvali,pohrali,pozicali,pozehnali', e: 'watch,binge,binged,binging,binge watch,viewing,marathon,wathced'},
  '33-trap': {x: 'testoviny,testovina,tagliatelle,fusilli,penne,nudle,kolienka,vrtulky,slize,tarhona,tortelini,lasagne,lasane,ravioly,ravioli', c: 'noky,gnocchi', w: 'cestovne,cestovka', e: 'tooth paste,tooth past,teeth paste'},
  '34-ward': {x: 'supla,suple,supli,fiok,fioku,fijoku,sublod,sublada,subladi,sublady,zasuvok,zasuvocka,zasuvocky,zasuvecky', c: 'stola,pribornik,pribornika,priehradka,priehradky'},
  '34-radio': {x: 'nepritomny,nie je pritomny,mimo,nehra,nesedi pri pocitaci,nebudem pri pocitaci,nie som online,neni online,nie je dostupny,nedostupny,nesedi za pocitacom,neni pri pocitaci,neni u pocitace,neni za pocitacom,neni tu,daleko od klavesnice,nesedi pri klavesnici,hned sa vrati,hned sa vratim,hned som spat,na wc,na zachode,zachvilu pride,odist,neaktivny,odchadza,neodpovie,vzdialeny od pocitaca,vzdialil,nebude tam,tu neni,zdrhol,brb', c: 'zaneprazdneny', e: 'gone,left,not here,not there,not at computer,not online,offline,absent,brb,be right back,not available,unavailable,not present,afk'},
  '34-chest': {x: 'celom', w: 'celok', e: 'fore head,violoncello,chelo'},
  '35-trap': {x: 'almara,almare,almarka,almarke,kasna,kasni,skrinecka,skrinecke,kastlik,kastliku', c: 'komoda,komode,pribornik,priborniku,regal,regali,botnik,botniku,sekretar,sekretari,linka,linke', e: 'professor,tutor,instructor,educator,lecturer,ticher'},
  '35-globe': {x: 'marocka,marocke,marokanska', e: 'maroco,moroko,marocko,maroko,marroco,moroccan'},
  '35-ward': {x: 'pletenie,pletenim,dopletie,spletie,plietol,napletie,upliest', c: 'z vlny', e: 'knitted,knited,niting,nitting'},
  '36-radio': {x: 'odovzdat,dokoncit,hotovu pracu,konecny den,koniec terminu,limit,posledny moment,posledna moznost,terminovka,zavierka', c: 'posledna sanca,uzavretie', w: 'termit', e: 'end date,final date,final day,closing date,submission date,limit,due time,cut off date,expiration date'},
  '36-trap': {c: 'prvu cast,prva cast,blok textu', w: 'odstavka,odstavku', e: 'laws,legislation,act'},
  '36-chest': {w: 'vales,vajce,valcik', e: 'rolling pin,steamroller'},
  '37-globe': {x: 'gabonska,gabonsko', w: 'gibon', e: 'rainforest,jungle,woodland'},
  '37-ward': {x: 'kalap,kalapu,kovbojak,slamenak,hut', w: 'slamnik,slama,slamka', e: 'hats,sunhat'},
  '37-trap': {x: 'riskuje,riskovat,riskovanie,ohrozuje,ohrozovanie,ohrozit,rizikove,rizikovy,nebezpecnost,hrozi', c: 'poskodzuje,ublizuje,skodlivost,skodenie,skodlivina'},
  '38-chest': {x: 'lopaticka', c: 'obracacka,obracka,stierka,spachtla', w: 'lopticka,lopticku,lopta', e: 'spade,scapula,shoulder bone'},
  '38-radio': {x: 'nechcela vediet,nepotrebovala vediet,nepotrebovala to vediet,nemusela vediet,nemusela to vediet,nemusela to pocut,nechcela pocut,zbytocne informacie,zbytocne podrobnosti,zbytocne detaily,nechcene informacie,neziaduce informacie,prilis podrobne,prilis detailne,prilis sukromne,prilis intimne,prilis dovernosti,prilis mnoho,povedala prilis,povedal prilis,bolo to prilis,privelmi osobne,vela info,moc info,moc toho,toho moc,bolo vela,dozvedela sa moc,presprilis,prehnane info', c: 'nezaujima ju to,vsetko jej povedala', e: 'tmi,too many information,too many informations,too many info,to many information,so much information,too many details,oversharing,overshare,overshared,too personal,too private,unwanted information,more than she wanted,information overload'},
  '38-ward': {x: 'cukrlatko,karamelka,karamelku,cukratko,bombony,mentolka,mentolku,haslerka,haslerku,drops,dropsy', c: 'lentilky,zele,gumeny macik,gumeneho macika,gumene medvediky,pamlsok,cukrovi,cukor na cmulanie,kandizeny cukor', w: 'cukrovka,cukrovku,slavnost,zakusok', e: 'candies,bonbon,bonbons,bon bon,kandy,lollipop,lolipop,lolly,sweetie,sweeties,toffee,caramel,drops,jelly'},
  '39-trap': {x: 'bloky,blocky,potvrdenie o kupe,potvrdenie o nakupe,potvrdenie o platbe,potvrdenie o zaplateni,kvitancia,kvitanciu,stvrdzenka,stvrdzenku,stvrzenka,stvrzenku,ucty,uctu,uctence,pokladnicny listok,listok z pokladne,papierik z pokladne,listocek z obchodu', w: 'poukazka,poukazku', e: 'shops,supermarket,market,mall,shopping,grocery,shopp'},
  '39-globe': {x: 'loty,lotys,lotysi', e: 'lativa,lettland'},
  '39-radio': {x: 'svajpuje,swajpuje,swiip,svipovanie,swipenutie,swipnem', c: 'posuvanie,posuvat,tahanie,prejst prstom,slide,sweep', w: 'swap,gesto', e: 'slide,sliding'},
  '40-ward': {x: 'pozorovat,vnimat,vnimaj,kukat,kukaj,oci otvorene,oci na stopkach,venovat sa ceste,pozornost,pozorne,sustredit,sustredenie,divat sa,divaj sa,diva sa,divej se,hladiet,hlad na cestu,hlidat,v strehu,zaostrit,oko na ceste,zameraj sa,bdiet,civ na cestu,koukat,koukej,cumiet,opatrnost,byt opatrny,ist opatrne,opatrne ist,pozerat sa na cestu,pozerat na cestu,pozeraj na cestu,pozeraj sa na cestu,pozri sa na cestu,pred seba,pozerat kam idem', w: 'stratit', e: 'careful,carefull,attention,beware,caution,cautious,watching,focus,concentrate,take care,be aware,be alert,alert,stay alert,observe,attentive,vigilant,watchful,mind the road,eyes on the road,keep an eye'},
  '40-chest': {w: 'premena,premen,plamen', e: 'fountain,origin,well,lock'},
  '40-trap': {x: 'pozval,organizator,usporiadatel,pohostitel,majitel bytu,vlastnik domu,hospodar,ubytovatel,hostujuci', c: 'hotelier,prenajimatel,moderator', w: 'hostinec'},
  '41-globe': {x: 'bahamska,bahamske', e: 'bahamian'},
  '41-radio': {x: 'obliekla,na seba,na sebe,model,modelik,oblecko,habit,nosi,garderoba,garderobu,ako sa oblieka,co si obliekas,co si oblecies,v com ide,dress,ohodenie,ohod,haby,habky,gvant,gvanty,gwanty,satnik,zvrsky,hadricky,set,sety,zostava,zostavu', c: 'modny kusok,styl obliekania', e: 'wear,attire,apparel,garment,garments,costume,fashion,what she is wearing,what are you wearing,what is she wearing,what i am wearing,what she wears,what you wear,what she has on,wardrobe'},
  '41-ward': {x: 'naberanie polievky,nabranie polievky,nabratie polievky,nabieranie polievky,nalievanie polievky,naliatie polievky,nabera halusky,sberacka,zberacka,nalievacka,gulas,omacku,vyvar,kapustnicu,naberat jedlo,naberat gulas,naberat vyvar,polievkova lyzica,vylovit halusky', c: 'naberanie,nabranie,nabratie,nabieranie,nalievat,nalievanie,naliatie', w: 'polievat,policka,policku', e: 'scoop,scooper,serving spoon'},
  '42-trap': {x: 'sucituje,vcitit,vcitlivy,vcitiv,pochopenim,pochopenia,empatia,empatiu,empatie,rozumie,chape,lutuje ma,luto,ucastlivy,milosrdny,zucastneny,spolucitiaci,spoluciti,citi so mnou', c: 'ludsky,podporuje,sympatizuje,vypocuje,ustretovy,solidarny', w: 'empiricky', e: 'kind,nice,amicable,amiable,outgoing,likeable,sociable'},
  '42-radio': {x: 'prehliada,prehlada,pozera na mobil,pozera mobil,pozera do telefonu,cumi do telefonu,cumi na mobil,cumi do displeja,je na telefone,cuci na mobile,cuci v mobile,kuka do mobilu,kuka na mobil,kuka mobil,kuka do telefonu,pozera tiktok,pozera instagram,pozera videa,pozera reels,pozera prispevky,pozera internet,pozera sa do mobilu,pozera sa na mobil,pozera sa do telefonu,sleduje tiktok,sleduje instagram,sleduje siete,sleduje socialne siete,civi,brouzda,na sietach,socialnych sietach,sedi na mobile,sedi pri mobile,visi na mobile,taha prstom,prstom,po displeji,presuva,hore dole,prehadzuje videa,prochazi,projizdi,prezeranie,diva sa do mobilu,prechadza mobil,prechadza socialne siete,prechadza siete', c: 'je na internete', w: 'prezuva,pocuva', e: 'scrolled,browsing,browses,swiping,surfing,scrol'},
  '42-chest': {w: 'clenok,clenky,clnok', e: 'articel,artical,artikel'},
  '23-globe': {e: 'ucrain,ukranie'},
  '28-chest': {e: 'racquet,raquet'}
};
for (const [k, add] of Object.entries(MORE_B)) {
  const [d, o] = k.split('-'), p = DAYS[d - 1].find(p => p.o === o);
  for (const f in add) if (f !== 'e') p[f] = [p[f], add[f]].filter(Boolean).join(','); else if (p.ask) p.ask[2] += ',' + add.e; else p.en = [p.en, add.e].filter(Boolean).join(',');
}
for (const [d, x] of Object.entries({"19": "hubka,spongia,spongie,handricka,rucnicek,mop,frotak,hadr", "22": "orloj,cifernik,budicek,kukucky,stopky,pendlovky", "26": "lahev,lahva,karafa,demizon,dzbanok,krcazok,bandaska,flasticka,amfora,cutora,ploskacka,kanvica,vazicka", "33": "listnac,orech,javor,jablon,ceresna,stromcek,topol,vrba,gastan,kastan,platan,agat,jasen,hrab,slivka,hruska,krik,ker,duby,listie", "36": "slovnik,ucebnica,atlas,album,kronika,biblia,citanka,zapisnik,dennik,diar,notes,casopis,slabikar", "40": "potocik,potucek,riava,bystrina,tok,prud,dunaj,vah,hron,jarok,jarcek,strumen"})) TWIST[d - 1].x += ',' + x;
// Možnosti prepísané tak, aby správna nevyčnievala dĺžkou ani podrobnosťou. Prvá je správna.
for (const [k, a] of Object.entries({
  '4-pc': ['Bluetooth', 'Hotspot', 'Wi-Fi', 'Ethernet'],
  '8-pc': ['Všetkých dvanásť', 'Iba jeden', 'Každý štvrtý', 'Šesť z nich'],
  '13-pc': ['Adresu stránky', 'Heslo k účtu', 'Fotku obrazovky', 'Číslo na mobil'],
  '18-pc': ['mokry-kaktus-spieva-dedkovi', 'Bratislava2026!', 'qwertz123456', 'JanaKovacova1990'],
  '24-pc': ['Volanie cez mobilnú sieť', 'Fotenie predným fotoaparátom', 'Budík nastavený na ráno', 'Kalkulačka'],
  '26-pc': ['Stráži, čo smie dnu a von', 'Chladí procesor pri hraní', 'Zálohuje fotky na internet', 'Zrýchľuje pripojenie'],
  '27-skel': ['Elektrickú činnosť srdca', 'Elektrickú činnosť mozgu', 'Hladinu cukru v krvi', 'Objem vzduchu v pľúcach'],
  '30-pc': ['Rozdeľuje internet zariadeniam', 'Ochladzuje vzduch v miestnosti', 'Ukladá fotky z telefónov', 'Nabíja telefóny bez kábla'],
  '30-skel': ['Uši, nos a krk', 'Oči a viečka', 'Kožu a nechty', 'Kosti a kĺby'],
  '31-skel': ['Aspoň dvadsať sekúnd', 'Stačia dve sekundy', 'Asi päť sekúnd', 'Najmenej desať minút'],
  '33-skel': ['Chladiť pod tečúcou vodou', 'Natrieť maslom alebo olejom', 'Prepichnúť pľuzgier ihlou', 'Priložiť kocky ľadu'],
  '34-pc': ['Obrázok s textom alebo odkazom', 'Heslo, ktoré odomkne telefón', 'Druh počítačového vírusu', 'Fotka uložená bez farieb'],
  '36-skel': ['Záchvaty bolesti hlavy', 'Strach z malých miestností', 'Bolesť v kolene', 'Alergia na prach'],
  '37-pc': ['Jeho kód smie každý čítať aj meniť', 'Nedá sa vypnúť ani odinštalovať', 'Funguje iba s internetom', 'Nemá žiadnych autorov'],
  '40-pc': ['Zmazať staré videá', 'Nabiť batériu doplna', 'Vypnúť zvuk', 'Zvýšiť jas displeja'],
  '41-skel': ['Pomáha cukru z krvi do buniek', 'Pomáha krvi zrážať sa pri rane', 'Tíši bolesť a znižuje horúčku', 'Zabíja baktérie'],
  '41-pc': ['Dokument na čítanie a tlač', 'Pesničku na počúvanie', 'Video z mobilu', 'Hru, ktorá sa dá nainštalovať'],
  '42-pc': ['Ukazuje, ktorá je novšia', 'Ukazuje počet autorov', 'Je to cena v eurách', 'Je to najnižší vek hráčov']
})) CHOICE[k].a = a;

// Kde je anglické slovo skoro rovnaké ako slovo z otázky (fraktúra, Kuba), pýta sa doplnok na iné slovo z tej istej témy.
Object.entries({
  '1-skel': ['Ako sa po anglicky povie zlomený?', 'broken', 'broken', 'zlomený', 'spoken', 'woken'],
  '3-chest': ['Pero v gauči je pružina. Ako je pružina po anglicky?', 'spring', 'spring,coil', 'pružina', 'string', 'spin'],
  '2-chest': ['List príde v obálke. Ako je obálka po anglicky?', 'envelope', 'envelope', 'obálka', 'elephant', 'elevator'],
  '10-chest': ['Zámok odomkne kľúč. Ako je kľúč po anglicky?', 'key', 'key', 'kľúč', 'knee', 'monkey'],
  '2-skel': ['Čaká ťa operácia. Ako je operácia po anglicky?', 'surgery', 'surgery,operation', 'operácia', 'sugar', 'surprise'],
  '8-skel': ['Ako sa po anglicky povie krv?', 'blood', 'blood', 'krv', 'flood', 'blond'],
  '10-pc': ['Ako sa po anglicky povie kráľ?', 'king', 'king', 'kráľ', 'kin', 'ring'],
  '21-skel': ['Ako sa po anglicky povie liek?', 'medicine', 'medicine,drug,medication,remedy', 'liek', 'medal', 'magazine'],
  '21-chest': ['Ako sa po anglicky povie koleso?', 'wheel', 'wheel', 'koleso', 'while', 'whale'],
  '23-globe': ['Modrý pruh je obloha. Ako je obloha po anglicky?', 'sky', 'sky', 'obloha', 'ski', 'skin'],
  '24-skel': ['Ako sa po anglicky povie krvácať?', 'bleed', 'bleed,bleeding', 'krvácať', 'blend', 'breed'],
  '11-globe': ['Maurícius je ostrov. Ako sa povie po anglicky ostrov?', 'island', 'island,isle', 'ostrov', 'Iceland', 'inland'],
  '19-globe': ['Kolumbia je známa kávou. Ako sa povie po anglicky káva?', 'coffee', 'coffee', 'káva', 'coffin', 'copy'],
  '25-globe': ['Na vlajke je hviezda. Ako je hviezda po anglicky?', 'star', 'star', 'hviezda', 'stair', 'scar'],
  '28-globe': ['Rastú tam obrovské baobaby. Ako sa povie po anglicky strom?', 'tree', 'tree', 'strom', 'three', 'free'],
  '33-globe': ['Pestujú tam cukrovú trstinu. Ako sa povie po anglicky cukor?', 'sugar', 'sugar', 'cukor', 'cigar', 'shower'],
  '35-globe': ['Na juhu Maroka je púšť. Ako je púšť po anglicky?', 'desert', 'desert', 'púšť', 'dinner', 'forest']
}).forEach(([k, [q, a, w, sk, ...no]]) => {
  const [d, o] = k.split('-'), p = DAYS[d - 1].find(x => x.o === o);
  p.ask = [q, a, w, sk]; if (CHOICE[k]) CHOICE[k].e = [a, ...no]; else WRONG_EN[k] = no;
});

// Doplnené po skúške očami staršieho hráča (dni 6 až 14).
for (const [k, add] of Object.entries({
  '6-ward': {x: 'ocuale,spekule,skla na oci'},
  '6-globe': {x: 'pobrezie slonovej kosti,pobrezie slonov', c: 'burkina,togo,benin,sierra leone,senegal,nigeria'},
  '6-chest': {c: 'korunka,kmen,zuby', w: 'vysledok,konar,vetva,adresar,folder'},
  '7-trap': {c: 'satin,saten,flanel,plys,frote', w: 'sukna,nit'},
  '7-radio': {x: 'stara generacia,generacia po vojne,generaciu po vojne', c: 'dospelych,staromodny,staromodneho,zaostaly,zaostaleho,ludi nad 50,babku'},
  '7-ward': {x: 'almara,almare,kuchynsky nabytok,kuchynskom nabytku', c: 'sekretar,sekretari'},
  '8-globe': {x: 'dzamajka', c: 'trinidad,dominika,grenada,portoriko,antily,karibske ostrovy'},
  '8-ward': {x: 'damska taska,damskej taske,rucna taska,rucnej taske,taske na plece', c: 'mesci,mestek,mesteku,burze,sacok,sacku,etui,ruksak,ruksaku', w: 'kosik,kosiku'},
  '8-chest': {x: 'sit', c: 'pletivo,udica,kabel'},
  '9-radio': {x: 'kto je vinny,kto to spravil,kto zomrie,skonci film,dopadol film,vysledok', c: 'co bude dalej,ako to bude dalej,podrobnosti,detaily,o com to je,ukazka,posledny diel'},
  '9-trap': {x: 'triezva,uvazujuca,premyslava,rozumova,pri zmysloch', c: 'seriozna,bystra,spolahliva,normalna,vyrovnana', w: 'poriadna,vychovana'},
  '9-globe': {x: 'laoska,laotska', c: 'tailand,thajland,mjanmar,siam,kampucia,malajzia'},
  '10-ward': {x: 'capicky,papuce z koze,kozene papuce', c: 'kapce,backory,valenky,snehule,tanecky', w: 'onucky'},
  '10-chest': {x: 'zamka', c: 'zapadka,retiazka,zamknutie,uzamykanie'},
  '10-radio': {x: 'rehni sa,rehli sa,vysmiaty,vysmiata,smieska,je mu to smiesne,posmieva sa', c: 'usmev,smajlik,raduje sa,zartuje,robi si srandu,zabava,je to smiesne,dobru naladu,vesely,pobavil sa', w: 'srandicky'},
  '11-globe': {c: 'maledivy,maldivy'},
  '11-trap': {x: 'cviciaren,sportova sala,sportovej sale,gymnastickej sale', c: 'tanecna sala,tanecnej sale,sale,sportove centrum,sportovom centre,sportcentrum', w: 'cviceni,wellness'},
  '11-ward': {x: 'zoky', c: 'silonky,siltovky,pancuska,kapce'},
  '11-chest': {c: 'trakt,pavilon,oddelenie,cast budovy,perie'},
  '12-globe': {x: 'bangla des,bangla dess', c: 'bengalsko,indicky polostrov'},
  '12-chest': {c: 'premostenie,spojenie'},
  '12-ward': {x: 'satne skrine,kredenc na saty', c: 'satna,garderoba'},
  '13-radio': {x: 'nedoveryhodny,pochybny,neda sa mu verit', c: 'nespolahlivy,zakerny,neseriozny,nieco skryva,tajnostkarsky,nemozem mu verit,lstivy,pokrytecky,podliak', w: 'nesympaticky,hrozny,otravny'},
  '13-globe': {c: 'pobaltsky stat,litovsko'},
  '13-chest': {x: 'mis', c: 'hrabos,hryzec,syslik'},
  '14-trap': {x: 'realisticka,fakticka,pravdiva', c: 'plna,cista,zakladna,trhova', w: 'povodna,akciova,bez zlavy'},
  '14-ward': {x: 'zavesovina,zavesovinu', c: 'paravan,zastena,markiza,clona,spanska stena'},
  '14-globe': {c: 'bali', w: 'san marino'},
  '14-chest': {c: 'obsah,bunka,orech'},
  // Dni 15 až 42 po skúške s vyše dvetisíc odpoveďami.
  '15-globe': {x: 'japonci,japonec,vychadzajuceho slnka,vychadzajuce slnko', w: 'tokio,osaka'},
  '15-radio': {x: 'frajeruje,machri,vyvysuje sa,nafukuje sa,stavia sa', c: 'namysleny,namysla si,zavideli,egoista'},
  '15-chest': {c: 'nemcina,nemecky', w: 'pery,papula,hlas'},
  '16-trap': {x: 'satna,satne', c: 'predizbe,predizba', w: 'chodbe,spalni,hacku'},
  '16-ward': {x: 'krumpir,krumpla,grulky,ziemniaky', c: 'bataty,batat,kelo,kapusta,kapustu', w: 'hrach,kukurica,krompac'},
  '16-chest': {c: 'viecko,obocie,rasa', w: 'slza,lico,okno'},
  '17-globe': {x: 'vietnamci', w: 'hanoj,saigon'},
  '17-ward': {x: 'rannom kabate,ranny kabat,nocny plast,nocnom plasti,plasti po dome,spaci kabat,domacom kabate', w: 'trenkach,domacom'},
  '17-radio': {x: 'milovana,tuzi,ctitel,tajny ctitel,zalusk,chodit s nim,s nim chodit', w: 'chlapec,kamos,kamoska,rande,baba'},
  '17-chest': {x: 'kosicek', c: 'vedro,kontajner,popolnica', w: 'basketbal'},
  '18-trap': {x: 'auto so sirenou,sanitne auto,zachranne auto,pohotovostnu sluzbu,rzp', w: 'sestricku,sestra'},
  '18-radio': {x: 'volajaky,dajaky,len tak,z nicoho nic', c: 'priemerny', w: 'hocico,cudak'},
  '18-chest': {x: 'poharky', c: 'krigel,kelimok,flasa'},
  '19-globe': {w: 'bogota'},
  '19-ward': {x: 'satenku', c: 'turban,cepiec', w: 'saka,salka'},
  '19-chest': {x: 'vucho', c: 'drzadlo,rucicka,usny lalok', w: 'otvor,diera,ruka'},
  '20-globe': {w: 'blizky vychod,ankara'},
  '20-ward': {x: 'skaf,skafa,vajling,vajlinga,vajdling,vajdlinga', c: 'kybel,kybla,kyblik,kyblika,dzber,dzbera', w: 'dzban,krhla'},
  '21-trap': {x: 'penzijny,penzijneho', c: 'socialka,zo statu,socialna poistovna,socialnej poistovne', w: 'zivotne minimum'},
  '21-globe': {w: 'bern,zeneva,zurich,alpy'},
  '21-radio': {x: 'siri zlobu,ublizuje,sikanuje,pise zle,nic sa mu nepaci,vsetko sa mu nepaci,nema rad ludi,zlomyselny,rype,rypak', c: 'podpichuje,hada sa,robi zle', w: 'klame,klamar'},
  '21-chest': {x: 'harddisk,hdd', c: 'cedecko,dvd,rafik,puk', w: 'gula,usb'},
  '22-trap': {c: 'rucho,handry', w: 'rifle,overal'},
  '22-ward': {x: 'pred chalupou,pred dverami', c: 'altanok,altanku,prahu,prah,predzahradka,pod strechou', w: 'lavici'},
  '22-chest': {c: 'mutter,mutra', w: 'babka,matika'},
  '23-globe': {x: 'ukrajinsko', w: 'kyjev,kijev,odesa,zelensky'},
  '23-ward': {w: 'sukna,suknu,handra,handru'},
  '23-radio': {x: 'vajb,filing,genius loci,duch miesta,dobru auru', c: 'duch,utulnost,utulna,vyzaruje', w: 'vyzdoba,vyzdobu,vzhlad'},
  '23-chest': {w: 'zlozka,zaznam,spis,visacka'},
  '24-trap': {x: 'posun v praci,zvysenie funkcie,posunuli ho vyssie,vyssi flek,lepsi flek', c: 'zvysenie platu,zvysili plat,pridane,bonus', w: 'povolenie'},
  '24-globe': {w: 'helsinki,laponsko,sever'},
  '24-ward': {x: 'papinak,papinaku,kastrolku,nadobe na polievku', w: 'termoske,pekac,pekaci'},
  '25-globe': {x: 'cilania,cilan', w: 'santiago'},
  '25-trap': {x: 'tisic krat milion,1000 mil,deset na devatou'},
  '25-ward': {x: 'riflaky,sulovky,sustaky,teplacky', c: 'elastaky,plavky', w: 'sukna,suknu,tenisky'},
  '25-chest': {c: 'sifon,valec', w: 'odpad,plech,ruza'},
  '26-trap': {c: 'romanticku knihu,romanticka kniha,knizka,knizku,dielo', w: 'spis'},
  '26-radio': {x: 'do varu,vyprovokuje,zneprijemnuje,na mozog,pije krv', c: 'trapi ho,trapi,prekaza,neda mu pokoj,rozrusi,ublizuje,desi', w: 'spomienky'},
  '26-chest': {w: 'zapcha,kolona,volt,volty,prut'},
  '27-globe': {x: 'armenci', w: 'jerevan,ararat'},
  '27-ward': {x: 'pohonic,pohonic koni,pohunek,konar,vozataj,s konmi a vozom,konskom voze,koc s konmi', c: 'jazdec,taxikar', w: 'kuchar,kucharom,kominar,dorucovatel'},
  '27-chest': {w: 'cizma,cizmy'},
  '28-trap': {x: 'obsluhuj,rid ho,rid,prikazovat,sterovat,sefovat', c: 'programovat,pustit', w: 'vypnut'},
  '28-globe': {w: 'indicky ocean'},
  '28-ward': {x: 'obtoci,omota,obkruti,zaflikuje,flika,flikuje,zceli,do kopy,platuje', c: 'prilepi,utesni,zakryje,skrutkuje'},
  '28-chest': {c: 'petarda,vesmirna lod,palka,hokejka', w: 'svetlica'},
  '29-globe': {x: 'cesi', c: 'ceskoslovensko,morava'},
  '29-ward': {x: 'spajzke,spajze,spajza,spizka,komorecke,komorecka,kumbale,kumbal,sklad jedla', c: 'sklepe,sklep,lednici,lednice,lednicka', w: 'vitrina,vitrine,skrinke,skrinka'},
  '29-trap': {x: 'proti kazeniu,nepokazil,nekazil', c: 'chemicke pridavky,pridavky,stabilizatory', w: 'aromy,arom'},
  '30-radio': {x: 'vylihovat,pohodke,ziadny stres,lezerko,nic sa nebude robit,nic nerobime,valanie,flakaci', c: 'dovolenka,prazdninovy,prijemny', w: 'zabavny'},
  '30-chest': {c: 'kotrba,celo', w: 'krk,klobuk,srdce,vlasy'},
  '30-ward': {c: 'sekera,sekeru,vrtacka,vrtacku,francuzak,mlatok,lopata,lopatu,motyka,motyku'},
  '31-trap': {x: 'odvazlivci,odvazlivec,neustraseny,neustraseni,nebojsovia,bohatierski', c: 'tvrdi,tvrdy', w: 'pripraveni,trpezlivi,verni'},
  '31-globe': {x: 'nori', w: 'skandinavia,viking,fjordy,oslo'},
  '31-radio': {x: 'neprekonany,nikto nie je lepsi,nikto ho neprekona,elita', c: 'borec,macher,vitaz,frajer,talent,profesional,sampion', w: 'messi,ronaldo,kapitan'},
  '32-ward': {c: 'zavit,klincek,hrebik', w: 'nit,cap,hmozdinka'},
  '32-trap': {c: 'obsah,suhrn,sumar,index,menu,poznamky,papierik', w: 'program'},
  '32-chest': {x: 'bezpecak', c: 'remienok,driek,talia'},
  '33-globe': {x: 'kubanci', c: 'dominikana', w: 'ostrov,karibske more,fidel,havana'},
  '33-radio': {x: 'maratonovali,sjeli,prehltli,hladeli na serial,hladeli', c: 'flakali sa,boli doma'},
  '33-trap': {x: 'carbonara,farfalle,motyliky', c: 'knedle,rizoto,knedla', w: 'kolieska'},
  '34-ward': {x: 'suplate,suplata,suplete,priecinok,priecinka,priecinku', c: 'kredenc,kredenca', w: 'sklep,sklepa'},
  '34-radio': {x: 'nehraje,nehrajem,nebude hrat,bude hned spat,vzdaleny,nie je pri pc,nie som pri pc,neni pri pc,nesedi pri pc,nie je pri kompe,nie som pri kompe,neni pri kompe,nesedi pri kompe,odisiel od pc', c: 'konci,nejde hrat,nemoze pisat,nemoze', w: 'ide spat'},
  '34-chest': {x: 'cele,celisko', c: 'basa,kontrabas', w: 'obocie,lico,spanok,klavir'},
  '35-trap': {c: 'suplik,supliku,suflik,sufliku,policke,satnik,satniku', w: 'predsien,predsieni'},
  '35-globe': {x: 'marokanci', c: 'alzir,tunis', w: 'rabat'},
  '35-ward': {x: 'strikuje ihlicami', c: 'tvori,priada,robi rucne', w: 'pecenie'},
  '36-radio': {x: 'dedlajn,dedline,krajny datum,konecny datum,posledny datum,musi to byt hotove,koniec lehoty', c: 'pisomka,pisomku,test,projekt,musi stihat,konecna', w: 'slavnost'},
  '36-trap': {c: 'pasaz,stat,blok,strofa,strofu', w: 'vetu,odrazka,odrazku'},
  '36-chest': {x: 'stvorvalec', c: 'piest,valcovadlo', w: 'kuzel,tuba'},
  '37-globe': {w: 'rovnik,libreville'},
  '37-ward': {c: 'baretka,baretku,turban,hucka,hucku,siltovka,siltovku,burinka,burinku,cylinder'},
  '37-trap': {c: 'nezdrave,nici,zabija,zabijak,ujma,ujmu,zhorsuje,pohroma', w: 'zle'},
  '38-chest': {c: 'naberacka,vareska,varecha', w: 'rebro,listy'},
  '38-radio': {x: 'hovoril moc,prezradila moc,povedal moc,povedala moc,povedal vsetko,prehnane detaily,nepotrebne informacie,zahltili', c: 'neprijemne,trapas,zhnusena,znechutena,sokovana,zahanbena', w: 'tajomstvo'},
  '38-ward': {x: 'na cmulanie', c: 'medvedikov,gumkacov,gumkace,haribo,keksik,horalka,horalku,napolitanka,napolitanku,pusinka,pusinku,mnamka,mnamku', w: 'pernik'},
  '39-trap': {x: 'potvrdenie z obchodu,listok o zaplateni,ekasa,papierik z obchodu', c: 'papierik,listocek,stvrdenie,zarucny list', w: 'vstupenka,vstupenku,objednavka,objednavku'},
  '39-globe': {w: 'vilnius,tallin,letisko,riga'},
  '39-radio': {x: 'slajd', c: 'presunut,presun,skrol,skrolovat,scroll,prejdenie,prejst,tah,tah prstom,mavnutie'},
  '40-ward': {x: 'kam ides,kam idem,obozretny,obzeraj sa,obzerat sa,rozhliadnut sa,rozhliadat sa,rozhliadni sa,dbat,oci na cestu,otvor oci,pozri na cestu', c: 'obzri sa', w: 'citat znacky'},
  '40-chest': {c: 'studna,studienka,studanka,vyvieracka,vrelo,potok', w: 'gejzir'},
  '40-trap': {x: 'vlastnik bytu,u koho sme,tam byva,obyvatel domu', w: 'recepcny,komornik,sluha,znamy,oslavenec'},
  '41-globe': {c: 'kajmanske ostrovy,karibske ostrovy,puerto rico,antigua', w: 'karibske more,nassau'},
  '41-radio': {x: 'co nosis,odevy,vohoz,ohodenost,stylizacia,stylizaciu,kombinacia,kombinaciu', c: 'doplnky,imidz,image,kabelka,kabelku,bluzka,bluzku,mikina,mikinu', w: 'postava,postavu'},
  '41-ward': {x: 'na naberanie,naberanie jedla,na knedle,na jusku', c: 'na halusky,na varenie', w: 'pokrievka,pokrievku,zobrat jedlo'},
  '42-trap': {x: 'lutuje,lutujuci,polutuje,utesuje,utesi,sustrastny', c: 'pozorny,prijemny,podporny,podporujuci,povzbudzuje,nezny,ochotny,citovy,pomaha'},
  '42-radio': {x: 'kuka videa,kuka tiktok,kuka instagram,kuka reelska,preklikava,cumi do obrazovky,prechadza prispevky,prechadza si mobil,pozera tik tok,surfuje po nete,surfuje na internete,zabija cas na mobile', c: 'na nete,na internete,fejsbuk,cumi', w: 'flaka sa,lenosi,klika'},
  '42-chest': {c: 'odsek,kusok,ocko,paragraf', w: 'koliesko,reportaz,sprava'}
})) { const [d, o] = k.split('-'), p = DAYS[d - 1].find(p => p.o === o); for (const f in add) p[f] = [p[f], add[f]].filter(Boolean).join(','); }
// Slová, ktoré nesedeli, a presnejšie poznámky.
for (const [k, f, w] of [['27-ward', 'x', 'formanil'], ['21-globe', 'c', 'dansko'], ['17-globe', 'c', 'severna korea'], ['20-globe', 'c', 'cyprus'], ['36-radio', 'w', 'volno']]) {
  const [d, o] = k.split('-'), p = DAYS[d - 1].find(p => p.o === o); p[f] = p[f].split(',').filter(v => v.trim() !== w).join(',');
}
const CITY = 'To je mesto. A ktorá je to krajina?';
Object.entries({
  '39-globe': {litva: 'Si blízko, je to hneď vedľa.', estonsko: 'Si blízko, je to hneď vedľa.', riga: CITY}, '24-globe': {estonsko: 'Si blízko, stačí preplávať záliv.', helsinki: CITY},
  '18-trap': {vrtulnik: 'Si blízko. A čo príde po ceste s húkačkou?'}, '29-globe': {praha: CITY}, '31-globe': {oslo: CITY}, '33-globe': {havana: CITY}, '35-globe': {rabat: CITY},
  '41-globe': {nassau: CITY}, '20-globe': {ankara: CITY}, '37-globe': {libreville: CITY}, '15-globe': {tokio: CITY}, '17-globe': {hanoj: CITY}, '19-globe': {bogota: CITY}, '21-globe': {bern: CITY}, '23-globe': {kyjev: CITY}, '25-globe': {santiago: CITY}, '27-globe': {jerevan: CITY}
}).forEach(([k, h]) => { const [d, o] = k.split('-'); Object.assign(DAYS[d - 1].find(p => p.o === o).h, h); });
{ const g = (d, o) => DAYS[d - 1].find(p => p.o === o); g(28, 'ward').n = ['Kdeže preč s ním! Hrniec sa ešte zachráni.', g(28, 'ward').n[1]]; g(23, 'globe').n = [g(23, 'globe').n[0], 'Si blízko. Hľadaj nášho najväčšieho suseda.']; }
