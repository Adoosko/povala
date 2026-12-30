// Výzvy. x = presne (slovensky), en = presne (anglicky), c = blízko, w = správny smer.
// n = [čo povedať pri správnom smere, čo povedať pri blízkej odpovedi]
export const CONT = {
  azia: 'azia,asia,tajvan,thaiwan,afganistan,armenia,azerbajdzan,bahrajn,bangladez,bhutan,brunej,cina,china,filipiny,gruzinsko,india,indonezia,irak,iran,izrael,japonsko,japan,jemen,jordansko,kambodza,katar,kazachstan,kirgizsko,kuvajt,laos,libanon,malajzia,maldivy,mjanmarsko,barma,mongolsko,nepal,oman,pakistan,palestina,saudska arabia,singapur,spojene arabske emiraty,emiraty,sri lanka,syria,tadzikistan,taiwan,thajsko,timor,turecko,turkmenistan,uzbekistan,vietnam,korea',
  europa: 'europa,europe,albansko,andorra,belgicko,bielorusko,bosna,bulharsko,cierna hora,cyprus,cesko,dansko,estonsko,finsko,francuzsko,grecko,holandsko,chorvatsko,irsko,island,kosovo,lichtenstajnsko,litva,lotyssko,luxembursko,madarsko,malta,moldavsko,monako,nemecko,norsko,polsko,portugalsko,rakusko,rumunsko,rusko,macedonsko,slovensko,slovinsko,srbsko,spanielsko,svajciarsko,svedsko,taliansko,ukrajina,vatikan,anglicko,britania',
  afrika: 'afrika,africa,alzirsko,angola,benin,botswana,burkina faso,burundi,cad,dzibutsko,egypt,eritrea,etiopia,gabon,gambia,ghana,guinea,kamerun,kapverdy,kena,komory,kongo,lesotho,liberia,libya,madagaskar,malawi,mali,maroko,mauricius,mauritania,mozambik,namibia,niger,nigeria,juhoafricka republika,jar,rovnikova guinea,rwanda,senegal,seychely,sierra leone,somalsko,sudan,svazijsko,tanzania,togo,tunisko,uganda,zambia,zimbabwe'
};
export const DAYS = [
 [
  {k:'Vlajka',q:'Ktorej krajine patrí táto vlajka?',
   svg:'<svg viewBox="0 0 100 60" role="img" aria-label="Zelená vlajka s červeným kruhom"><path fill="#006a4e" d="M0 0h100v60H0z"/><circle cx="45" cy="30" r="20" fill="#f42a41"/></svg>',
   a:'Bangladéš',e:'Bangladesh',x:'banglades,bangladez',en:'',cont:'azia',c:'juzna azia,india,mjanmarsko,barma,pakistan,nepal,bhutan,sri lanka,maldivy',w:'',
   n:['Ázia sedí. Ktorá jej časť?','Si blízko, hľadaj v susedstve.'],
   ask:['Ako sa po anglicky povie vlajka?','flag','flag','vlajka'],
   f:'Kruh je trochu vľavo naschvál. Keď vlajka veje, vyzerá, že je v strede.'},
  {k:'Jedno slovo, viac svetov',q:'Aké slovo sa skrýva za nápovedami?',
   clues:['Medicína: zubár ním nahradí chýbajúci zub.','IT: spája dve časti siete.','Angličtina: rovnako sa volá aj kartová hra.','Život: prejdeš ním cez rieku.'],
   a:'Most',e:'bridge',x:'most,mostik',en:'bridge',c:'lavka,viadukt,nadjazd,podjazd,prepojenie,spojka,spojovnik',w:'stavba,cesta,spojenie,spoj,kabel,implantat,korunka,proteza,router,switch,rieka,voda,lod',
   n:['Smer sedí. Čo robí to isté vo všetkých svetoch?','Si blízko, skús jednoduchšie slovo.'],
   f:'Zubár, sieťový technik aj vodič používajú to isté slovo.'},
  {k:'IT zo života',q:'„Vaša banka“ ti píše, že máš hneď kliknúť a zadať heslo. Ako sa volá tento trik?',
   a:'Phishing',e:'phishing',x:'phishing,fishing,fising,rybarcenie',en:'',c:'scam,spam,smishing,vishing,falosny mail,falosny email,falosna sprava,falosna stranka,podvodny mail,podvodny email,podvodna sprava,socialne inzinierstvo',w:'podvod,podvodnik,utok,kradez,hacker,hackovanie,hack,virus,malver,malware,mail,email,sms,kyberutok',
   n:['Áno, podvod. Má však vlastný názov.','Si blízko. Pomôcka: znie ako rybárčenie.'],
   ask:['Z ktorého anglického slova názov vznikol? Znamená rybárčenie.','fishing','fishing','rybárčenie'],
   f:'Podvodník hodí návnadu a čaká, kto sa chytí. Banka heslo v správe nepýta.'},
  {k:'Reč lekárov',q:'V správe od lekára stojí: hypertenzia. Čo to znamená po našom?',big:'hyper­tenzia',
   a:'Vysoký krvný tlak',e:'high blood pressure',x:'vysoky tlak,vysoky krvny tlak,zvyseny tlak,zvyseny krvny tlak,tlak vysoky',en:'high blood pressure,high pressure',c:'tlak,krvny tlak,nizky tlak,pressure',w:'srdce,cievy,cieva,krv,choroba,obeh,infarkt,mozgova prihoda,cholesterol,napatie,stres',
   n:['Smer sedí, týka sa to srdca a ciev.','Si blízko. A je ho veľa alebo málo?'],
   f:'Hyper znamená nad. Vysoký tlak často vôbec necítiť, preto sa oplatí merať ho.'},
  {k:'Slovo starých rodičov',q:'„Daj to do šifonéra,“ povie babka. Kam to dáš?',big:'šifonér',
   a:'Do skrine',e:'wardrobe',x:'skrina,skrine,do skrine,satnik',en:'wardrobe,closet',c:'komoda,skrinka,regal,policka,polica,kredenc,zasuvka,suplik,truhlica,vesiak,sekretar',w:'nabytok,izba,spalna,satka,saty,oblecenie,kufor,drevo,predsien',
   n:['Smer sedí, je to v byte.','Si blízko, nábytok to je. Čo sa doň dáva?'],
   f:'Chiffon je po francúzsky handra. Šifonér je teda skriňa na handry, aj na tie sviatočné.'}
 ],
 [
  {k:'Slovo vnúčat',q:'„Ten chlap je nejaký sus.“ Aký je?',big:'sus',
   a:'Podozrivý',e:'suspicious',x:'podozrivy,podozrivo,podozrive',en:'suspicious',c:'nedoveryhodny,falosny,neuprimny,klamar,nekaly,pochybny,skryva nieco,neda sa mu verit',w:'zly,zle,divny,cudny,zvlastny,nebezpecny,strasidelny,trapny,weird',
   n:['Smer sedí, nie je to pochvala.','Si blízko. Čo si o ňom myslí detektív?'],
   f:'Skratka zo suspicious, ktorú rozšírila hra Among Us.'},
  {k:'Vlajka',q:'Ktorej krajine patrí táto vlajka?',
   svg:'<svg viewBox="0 0 99 63" role="img" aria-label="Vodorovné pruhy: modrý, čierny, biely"><path fill="#fff" d="M0 0h99v63H0z"/><path fill="#0072ce" d="M0 0h99v21H0z"/><path d="M0 21h99v21H0z"/></svg>',
   a:'Estónsko',e:'Estonia',x:'estonsko',en:'estonia',cont:'europa',c:'pobaltie,baltik,litva,lotyssko,finsko,severna europa,sever europy',w:'',
   n:['Európa sedí. Ktorým smerom ďalej?','Si blízko, hľadaj pri Baltskom mori.'],
   f:'V roku 2007 tu ako prví na svete volili do parlamentu aj cez internet.'},
  {k:'Reč lekárov',q:'Röntgen ukázal zlomenú klavikulu. Ktorá kosť to je?',big:'klavi­kula',
   a:'Kľúčna kosť',e:'collarbone',x:'klucna kost,klucna,klucnu kost',en:'collarbone,collar bone',c:'rameno,plece,lopatka,hrudnik,hrudna kost,rebro,krk,ramenna kost',w:'kost,ruka,noha,kostra,telo,chrbtica,lebka,panva,stehno,stehenna kost,predlaktie,zapastie,koleno',
   n:['Kosť to je, ale na inom mieste.','Si blízko, je to v tejto časti tela.'],
   f:'Clavicula je po latinsky kľúčik, preto kľúčna.'},
  {k:'Jedno slovo, viac svetov',q:'Aké slovo sa skrýva za nápovedami?',
   clues:['Medicína: kĺbová je úlomok, ktorý sa voľne hýbe v kĺbe.','Angličtina: množné číslo je nepravidelné.','Život: bojí sa mačky.','IT: držíš ju v ruke a klikáš.'],
   a:'Myš',e:'mouse',x:'mys,myska',en:'mouse,mice',c:'potkan,hlodavec,skrecok,krysa,klavesnica,touchpad,piskor',w:'zviera,pocitac,chrupavka,kost,koleno,vtak,pes,ryba,ovladac,notebook',
   n:['Smer sedí, jeden zo svetov máš.','Si veľmi blízko.'],
   f:'Jedna mouse, dve mice. Aj kĺbová myš je skutočný lekársky výraz.'},
  {k:'IT zo života',q:'Kolega píše: „Pošli mi URL.“ Čo od teba chce?',big:'URL',
   a:'Odkaz, teda adresu stránky',e:'link / web address',x:'odkaz,link,linku,adresa,adresu,webova adresa,webovu adresu',en:'web address,address',c:'stranka,stranku,webstranka,webstranku,web stranka,domena,domenu',w:'internet,web,pocitac,prehliadac,subor,mail,google,heslo',
   n:['Smer sedí, týka sa to internetu.','Si blízko. Celú stránku ale poslať nevieš, čo teda pošleš?'],
   ask:['Ako sa po anglicky povie adresa?','address','address,adress','adresa'],
   f:'URL je Uniform Resource Locator, riadok hore v prehliadači.'}
 ],
 [
  {k:'Pasca v angličtine',q:'„What is the actual price?“ Čo tu znamená actual?',big:'actual',
   a:'Skutočný',e:'real',x:'skutocny,skutocna,skutocne,realny,realna,ozajstny,naozajstny,ozajstna,naozajstna',en:'real,true',c:'presny,presna,spravny,spravna,pravdivy,platny,platna,konecny,konecna',w:'aktualny,aktualna,aktualne,sucasny,sucasna,terajsi,terajsia,dnesny,dnesna,novy',
   n:['Pasca! Aktuálny je po anglicky current. Skús znova.','Si blízko, hľadaj opak slova zdanlivý.'],
   f:'Actual price je skutočná cena, current price je aktuálna.'},
  {k:'Slovo starých rodičov',q:'„Zatiahni firhang, nech nevidia dnu.“ Čo zatiahneš?',big:'firhang',
   a:'Záclonu alebo záves',e:'curtain',x:'zaclona,zaclonu,zaclony,zaves,zavesy',en:'curtain,curtains',c:'roleta,roletu,rolety,zaluzia,zaluzie,garniza,okenica,okenice',w:'okno,latka,dvere,byt,branka,brana,plot,plachta,svetlo',
   n:['Smer sedí, súvisí to s oknom alebo súkromím.','Si blízko, ale toto je z látky.'],
   f:'Z nemeckého Vorhang. Podobne prišli aj šparhelt či špajza.'},
  {k:'Vlajka',q:'Ktorej krajine patrí táto vlajka?',
   svg:'<svg viewBox="0 0 96 64" role="img" aria-label="Svetlomodrá vlajka s čiernym pruhom a bielymi okrajmi"><path fill="#6da9d2" d="M0 0h96v64H0z"/><path fill="#fff" d="M0 24h96v16H0z"/><path d="M0 26.7h96v10.6H0z"/></svg>',
   a:'Botswana',e:'Botswana',x:'botswana,botsvana',en:'',cont:'afrika',c:'juzna afrika,juh afriky,namibia,zimbabwe,zambia,juhoafricka republika,jar,south africa',w:'',
   n:['Afrika sedí. Sever, stred alebo juh?','Si blízko, je to v susedstve.'],
   ask:['Modrá na vlajke je dážď. Ako je dážď po anglicky?','rain','rain','dážď'],
   f:'Miestna mena sa volá pula, čo znamená dážď. V suchej krajine je vzácny.'},
  {k:'IT zo života',q:'Mobil skončil v Dunaji, no všetky fotky máš stále. Čo ťa zachránilo?',
   a:'Záloha',e:'backup',x:'zaloha,zalohu,zalohovanie,zalohy,zalohovane',en:'backup,back up',c:'cloud,oblak,icloud,google fotky,google photos,google disk,dropbox,onedrive,kopia,kopie,synchronizacia,server,ulozisko',w:'internet,pocitac,notebook,usb,karta,sd karta,disk,pamat,google,ucet,facebook',
   n:['Smer sedí, fotky sú aj inde. Ako sa to volá?','Si blízko, to je miesto. Ako sa volá tá kópia?'],
   f:'Dobré pravidlo: tri kópie, dve rôzne zariadenia, jedna mimo domu.'},
  {k:'Jedno slovo, viac svetov',q:'Aké slovo sa skrýva za nápovedami?',
   clues:['IT: má ho Linux aj každý iný operačný systém.','Angličtina: podľa odboru má aspoň tri rôzne preklady.','Medicína: v bunke ukrýva DNA.','Život: nájdeš ho v orechu.'],
   a:'Jadro',e:'core / kernel / nucleus',x:'jadro,jadierko',en:'core,kernel,nucleus',c:'semeno,semienko,kostka,procesor,stred,centrum,vnutro',w:'bunka,orech,program,system,subor,kod,genom,chromozom,skrupina,ovocie,windows',
   n:['Smer sedí, jeden zo svetov máš.','Si blízko. Čo je úplne vnútri?'],
   f:'V počítači kernel, v bunke nucleus, v reaktore core.'}
 ]
];

// Ku každej výzve: o = vec na povale, it = [názov do zbierky, kresba 40x40], h = babkine hlášky na konkrétne tipy.
export const EXTRA = [
 [
  {o:'globe',it:['Vlajočka Bangladéša','<path stroke="#6e3c1d" stroke-width="3" d="M8 4v34"/><path fill="#006a4e" d="M9 5h27v17H9z"/><circle cx="21" cy="13.5" r="5.5" fill="#f42a41"/>'],
   h:{japonsko:'Japonsko má kruh na bielom, zlatko. Ale svetadiel máš.',japan:'Japonsko má kruh na bielom, zlatko.',jahoda:'Jahoda? Tá je v komore, nie na glóbuse.'}},
  {o:'chest',it:['Most zo stavebnice','<path fill="none" stroke="#c8402c" stroke-width="5" d="M4 32q16-26 32 0"/><path stroke="#7a2418" stroke-width="4" d="M2 22h36M12 22v4M28 22v4"/>'],
   h:{zub:'Zub chýba, to je pravda. Ale čo dáš namiesto neho?',protéza:'Tú mám v pohári. Toto je niečo iné.',kabel:'Káblov je tu plná krabica. Hľadaj ďalej.'}},
  {o:'pc',it:['Háčik na rybičky','<path fill="none" stroke="#9fb3c4" stroke-width="4" stroke-linecap="round" d="M24 5v20a8 8 0 0 1-16 0l6 3"/><circle cx="24" cy="5" r="3" fill="none" stroke="#e8371f" stroke-width="2.5"/>'],
   h:{reklama:'Reklama chce, aby sa kupovalo. Toto chce rovno tvoje heslo.',vyhra:'Výhra? Mne tiež písali, že mám milión.',banka:'Banka to nie je, tá heslo v správe nepýta.'}},
  {o:'skel',it:['Tlakomer','<circle cx="22" cy="17" r="13" fill="#f4f1e6" stroke="#46606b" stroke-width="4"/><path stroke="#e8371f" stroke-width="3" stroke-linecap="round" d="m22 17 6-6"/><path fill="none" stroke="#46606b" stroke-width="3" d="M12 27q-8 4-6 10"/>'],
   h:{stres:'Stres mám, keď pozerám správy. Ale toto je iné slovo.',kava:'Káva ho vie zdvihnúť. A teraz čo?',unava:'To si daj čaj. Hľadáme niečo, čo sa meria.'}},
  {o:'ward',it:['Dedkov vešiak','<path fill="none" stroke="#a8652f" stroke-width="4" stroke-linejoin="round" d="M20 14 4 30h32zM20 14V9a4 4 0 1 1 4-4"/>'],
   h:{kos:'Do koša? Veď sú to dedkove košele!',kosa:'Do koša? Veď sú to dedkove košele!',pracka:'Do práčky? Veď je to čisté!',pracky:'Do práčky? Veď je to čisté!',chladnicka:'Do chladničky? To aj ja, keď hľadám okuliare.',sofer:'Šofér? Ten by sa nám tu nezmestil.'}}
 ],
 [
  {o:'radio',it:['Detektívna lupa','<path stroke="#6e3c1d" stroke-width="6" stroke-linecap="round" d="m25 25 11 11"/><circle cx="17" cy="16" r="11" fill="#bfe6f5" stroke="#d9a13a" stroke-width="4"/>'],
   h:{suseny:'Sušený? To sú hrušky, zlatko.',sucho:'Suchý? To je koláč od susedy.',sused:'Sused? Ten je tiež nejaký taký, to máš pravdu.',pekny:'Pekný? To by vnučka povedala inak.'}},
  {o:'globe',it:['Vlajočka Estónska','<path stroke="#6e3c1d" stroke-width="3" d="M8 4v34"/><path fill="#0072ce" d="M9 5h27v6H9z"/><path fill="#111" d="M9 11h27v6H9z"/><path fill="#fff" d="M9 17h27v6H9z"/>'],
   h:{rusko:'Sused to je, ale vlajka nie.',botswana:'Farby podobné, ale tam je teplejšie.'}},
  {o:'skel',it:['Náhradná kostička','<path fill="#fff7e6" stroke="#cdbf9f" stroke-width="2" d="M10 10a5 5 0 1 1 7 4l9 9a5 5 0 1 1 1 8 5 5 0 1 1-6-6l-9-9a5 5 0 1 1-2-6z"/>'],
   h:{klavir:'Klavír? Ten by sem po rebríku nikto nevyniesol.',klobasa:'Klobása? Najprv hádaj, potom bude večera.',kolovratok:'Kolovrátok je vedľa. Toto máš v tele.'}},
  {o:'chest',it:['Myška na kľúčik','<ellipse cx="20" cy="25" rx="13" ry="9" fill="#9aa0ab"/><circle cx="30" cy="16" r="5" fill="#d9a3ac"/><circle cx="29" cy="25" r="1.8" fill="#111"/><path fill="none" stroke="#d9a3ac" stroke-width="3" d="M8 25q-8-4-3-12"/>'],
   h:{syr:'Syr by som dala do pasce. A kto si poň príde?',pes:'Pes sa mačky nebojí, ten ju naháňa.',macka:'Mačka sa mačky bojí len u susedov.'}},
  {o:'pc',it:['Ohnivko z reťaze','<g fill="none" stroke="#d9a13a" stroke-width="5"><rect x="4" y="13" width="19" height="13" rx="6.5"/><rect x="17" y="13" width="19" height="13" rx="6.5"/></g>'],
   h:{fotka:'Fotku chce suseda. Kolega chce niečo iné.',peniaze:'Peniaze? Takému kolegovi nič neposielaj.',uhorka:'Uhorka je v pohári, tá sa neposiela.'}}
 ],
 [
  {o:'trap',it:['Cenovka','<path fill="#f3cf73" stroke="#a8652f" stroke-width="2" d="M4 20 18 6h17v17L21 37z"/><circle cx="29" cy="12" r="3" fill="#6e3c1d"/><path stroke="#6e3c1d" stroke-width="2.5" d="m13 21 8 8M18 16l8 8"/>'],
   h:{herec:'Herec je actor. Podobá sa, ale nie.',akcia:'Akciu mali v utorok. Toto je iné slovo.',zlava:'Zľava by bola pekná. Ale nie je to ona.'}},
  {o:'ward',it:['Kúsok firhangu','<path stroke="#a8652f" stroke-width="4" stroke-linecap="round" d="M3 6h34"/><path fill="#fff" stroke="#d6cfe0" stroke-width="1.5" d="M6 8h28l-2 26q-4 4-7 0t-6 0-6 0-5 0z"/><path stroke="#d6cfe0" stroke-width="2" d="M13 9v24M20 9v24M27 9v24"/>'],
   h:{zips:'Zips? Ten si zatiahni na bunde.',nohavice:'Nohavice si zatiahni, ale toto je iné.',firma:'Firma? Tá sa zatvára, nie zaťahuje.'}},
  {o:'globe',it:['Vlajočka Botswany','<path stroke="#6e3c1d" stroke-width="3" d="M8 4v34"/><path fill="#6da9d2" d="M9 5h27v18H9z"/><path fill="#fff" d="M9 11h27v6H9z"/><path d="M9 12h27v4H9z"/>'],
   h:{estonsko:'Farby podobné, ale tu je teplejšie.',argentina:'Argentína má v strede slnko. Hľadaj ďalej.'}},
  {o:'pc',it:['Disketa','<path fill="#2f5d9a" d="M4 4h28l5 5v27H4z"/><path fill="#d8dfe6" d="M11 4h17v11H11z"/><path fill="#2f5d9a" d="M22 6h4v7h-4z"/><path fill="#fff3dd" d="M9 20h23v16H9z"/>'],
   h:{ryza:'Do ryže? Telefón možno, fotky nie.',ryba:'Ryba ti ho nevráti.',stastie:'Šťastie praje pripraveným. Tak čo bolo pripravené?',potapac:'Potápača volať netreba, fotky sú doma.'}},
  {o:'chest',it:['Zlatý orech','<path fill="#d9a13a" d="M20 5c14 0 17 12 15 19s-9 12-15 12S7 31 5 24 6 5 20 5z"/><path fill="none" stroke="#8a5a17" stroke-width="2.5" d="M20 5v31M12 11q-4 8 1 18M28 11q4 8-1 18"/>'],
   h:{skrupina:'Škrupinu vyhoď. A čo si necháš?',veverica:'Veverica ho nájde skôr ako ty.',vlasky:'Vlašský je ten orech. A čo je v ňom?'}}
 ]
];
DAYS.forEach((D, d) => D.forEach((p, i) => Object.assign(p, EXTRA[d][i])));

// Ukrytý poklad dňa: nájdeš ho iba svietením.
export const HIDDEN = [
  {x:548,y:236,n:'Stará koruna',t:'Stará koruna! Za tú bol kedysi rožok aj s drobnými späť.',s:'<circle cx="20" cy="20" r="15" fill="#c9ced6"/><circle cx="20" cy="20" r="11" fill="none" stroke="#8b929e" stroke-width="2"/><path fill="none" stroke="#6b7280" stroke-width="3" d="m17 16 5-4v16"/>'},
  {x:832,y:466,n:'Céčko',t:'Céčko! S tými sa voľakedy cez prestávku menilo ako na burze.',s:'<path fill="none" stroke="#ff5f8f" stroke-width="7" stroke-linecap="round" d="M30 10a13 13 0 1 0 0 20"/>'},
  {x:1150,y:640,n:'Angličák',t:'Angličák! Autíčko z Anglicka, preto sa tak volá.',s:'<path fill="#e8371f" d="M3 24q1-7 8-7l5-7h11l6 7q5 0 5 7v4H3z"/><path fill="#bfe6f5" d="m14 17 4-5h4v5zM24 12h3l3 5h-6z"/><circle cx="12" cy="28" r="5" fill="#222"/><circle cx="29" cy="28" r="5" fill="#222"/>'}
];

// ---------- chytáky (len niekedy) ----------
// tr = odpovede, na ktoré chyták láka, tq = čo na to babka. Kto naň neskočí, má 2 body navyše.
Object.assign(DAYS[1][2], {
  q:'Lekár ti dá tri tabletky: „Berte jednu každú polhodinu.“ O koľko minút po prvej prehltneš poslednú?',big:'',strict:true,
  a:'O 60 minút',e:'pill',x:'60,hodina,hodinu,60 minut,60 min,1h,1 h,sestdesiat minut',en:'',
  tr:'hodina a pol,hodinu a pol,1 a pol hodiny,1 5 hodiny,1 5 h,1 5 hodina,poldruha hodiny,jeden a pol hodiny,90 minut,90 min,devatdesiat minut,3 polhodiny,tri polhodiny',
  tq:'Chyták! Prvú si predsa vezmeš hneď.',
  c:'2 hodiny,dve hodiny',w:'polhodina,polhodinu,pol hodiny,30 minut,3 hodiny,tri hodiny',n:['Ráta sa v polhodinách, to áno. Kedy si vezmeš prvú?','Si blízko, uber.'],
  ask:['Ako sa po anglicky povie tabletka?','pill','pill,tablet','tabletka'],
  f:'Prvú berieš hneď, druhú o 30 minút a tretiu o 60. Prestávky sú len dve.',
  it:['Krabička na lieky','<rect x="4" y="12" width="32" height="18" rx="4" fill="#fff8e6" stroke="#2f8f9d" stroke-width="3"/><path stroke="#2f8f9d" stroke-width="2" d="M14 12v18M25 12v18"/><circle cx="9.5" cy="21" r="3" fill="#e8371f"/><circle cx="19.5" cy="21" r="3" fill="#ffcf4a"/>'],
  h:{hned:'Hneď? To by ti prišlo zle.'}});
Object.assign(DAYS[2][0], {w:'sucasny,sucasna,terajsi,terajsia,dnesny,dnesna,novy',tr:'aktualny,aktualna,aktualne',ask:['Actual nie je aktuálny. Ako sa po anglicky povie aktuálny?','current','current,up to date','aktuálny'],tq:'Chyták! Aktuálny je po anglicky current.',n:['Smer sedí, hovorí sa o cene. Ale nie o tom, kedy platí.','Si blízko, hľadaj opak slova zdanlivý.']});
const RW = (CONT.azia + ',' + CONT.europa).split(',').filter(c => !['polsko','indonezia','monako'].includes(c)).join(',');
Object.assign(DAYS[2][2], {
  svg:'<svg viewBox="0 0 96 64" role="img" aria-label="Dva vodorovné pruhy: horný červený, dolný biely"><path fill="#fff" d="M0 0h96v64H0z"/><path fill="#d8111e" d="M0 0h96v32H0z"/></svg>',
  a:'Indonézia, uznáva sa aj Monako',e:'red and white',x:'indonezia,monako',en:'',cont:'',
  tr:'polsko,poland',tq:'Chyták! Poľsko má bielu hore.',
  c:'malajzia,singapur,filipiny,timor,brunej,francuzsko,juhovychodna azia',w:RW,
  n:['Svetadiel môže byť. Hľadaj ostrovy alebo malé kniežatstvo.','Si blízko, je to v susedstve.'],
  ask:['Ako sa po anglicky povie červená a biela?','red and white','red and white,red white,white and red','červená a biela'],
  f:'Obe krajiny majú rovnaké pruhy, Indonézia má len vlajku pretiahnutejšiu.',
  it:['Červeno-biela vlajočka','<path stroke="#6e3c1d" stroke-width="3" d="M8 4v34"/><path fill="#fff" d="M9 5h27v18H9z"/><path fill="#d8111e" d="M9 5h27v9H9z"/>'],
  h:{rakusko:'Rakúsko má bielu v strede. Toto má len dva pruhy.',estonsko:'Tá bola inokedy, zlatko.'}});
// ---------- zvrat dňa: príde po tretej veci ----------
export const TWIST = [
  {t:'bluff',h:'Babka si občas vymýšľa',s:'„Nepál má vlajku, ktorá nie je obdĺžnik.“ Veríš jej?',yes:true,f:'Je to pravda. Nepálska vlajka sú dva trojuholníky nad sebou.',say:'Počúvaj, toto ti poviem. A hádaj, či si nevymýšľam.'},
  {t:'mouse',h:'Myš ti ukradla baterky!',s:'Svetlo zhaslo. V tme jej vidno oči, tak na ne ťukni, kým utečie.',f:'Baterky sú späť.',say:'Jaj! Kto zhasol? Chyť ju!'},
  {t:'riddle',h:'Polica má dvojité dno',s:'Vypadol lístok s hádankou: Čím viac z nej berieš, tým je väčšia. Čo je to?',x:'jama,jamka,jamy,priekopa,ryha,diera,jamu,dieru,vykop,hole,pit',a:'Jama',f:'Jama. Po anglicky hole.',say:'Tento lístok hľadal ešte dedko!'}
];

// ---------- ďalšie uznávané odpovede: [deň, výzva, {x, c, w, en}] ----------
[[0,1,{x:'zubny mostik,zubny most,mosty',c:'spojnica,prechod,brod',w:'zub,protezy,plomba,hub,switch,poker,bridz,lodka,clun,tunel'}],
 [0,2,{x:'fishing,phising,pishing,fisink,fishink',c:'podvodny link,podvodna stranka,podvodna sms,falosna sms,falosny link,falosna banka,smishing,socialny inzinier',w:'podvodna,podvodny,falosne,falosny,oklamanie,klamstvo,lakanie,vylakanie,okradnutie,nabuchanie,trik,scamming,zlodej'}],
 [0,3,{x:'vysoky tlak krvi,mam vysoky tlak,zvyseny tlak krvi,vyssi tlak,vyssi krvny tlak,privysoky tlak',en:'high tension,elevated blood pressure',c:'tlak krvi,problem s tlakom,zly tlak',w:'krvny obeh,arytmia,tep,pulz,srdcova choroba,srdcove ochorenie,mrtvica,mozgova porazka,cukrovka,bolest hlavy,zily,zila'}],
 [0,4,{x:'do skrinky na saty,satnikova skrina,do satnika,satniku,skrina na saty,almara,almary,kasna',en:'cupboard',c:'prebornik,nocny stolik,toaletka,stolik,vstavana skrina',w:'postel,stolicka,stol,miestnost,vesiaky,kosela,garderoba,satnicka'}],
 [1,0,{x:'podozrely,pochybne podozrivy,podozriva,vyzera podozrivo',en:'suspect,shady',c:'pochybna,nie je doveryhodny,klame,nieco taji,taji nieco,tajnostkar,podvodnik,neveryhodny',w:'zlý,divna,cudna,strasny,creepy,zahadny,tajomny,necestny'}],
 [1,1,{x:'estonska republika,estonia',c:'pobrezie baltu,pri baltskom mori,baltske more,pobaltska krajina,baltske staty'}],
 [1,3,{x:'mysi,mysicka,pocitacova mys,mysou',c:'krtko,krtek,piesok,trackpad,krecik',w:'macka,klb,meniskus,pero,mobil,hmyz,muska,pavuk'}],
 [1,4,{x:'odkaz na stranku,adresa stranky,adresu stranky,internetova adresa,internetovu adresu,hyperlink,linka,linky',en:'web link,url address',c:'web stranku,internetova stranka,internetovu stranku,nazov stranky',w:'wifi,siet,obrazok,kod,ip,aplikacia'}],
 [2,0,{x:'skutocna cena,realna cena,opravdivy,faktický,naozajsia,naozaj,v skutocnosti,skutocnost',en:'genuine',c:'vysledny,vysledna,celkovy,celkova,presna cena',w:'cena,suma,teraz,momentalny,momentalna'}],
 [2,1,{x:'zaclonka,zaclonky,zavesu,zaveska,zavesku,zavesik,firanka,firanky,firanku,draperia,draperie',en:'drapes',c:'zaluzii,zatienenie,rolo,zaclonova tyc,drapéria',w:'skrina,miestnost,zips,textil,sukromie'}],
 [2,2,{x:'indonesia,monaco,monacke kniezatstvo',c:'taliansko'}],
 [2,3,{x:'zazalohovane,zazalohoval,zazalohovanie,zalohovanie fotiek,zalohovane fotky,automaticka zaloha,mal zalohu',en:'back-up',c:'v cloude,na cloude,na icloude,v oblaku,skopirovane,skopirovanie,synchronizovane,google drive,amazon photos',w:'online,na internete,v pocitaci,externy disk,flash,flashka,email,ulozene,iny mobil'}],
 [2,4,{x:'jadra,bunkove jadro,jadierka,jadrom',en:'kernels,cores',c:'vnutorna cast,zaklad,podstata,cpu,srdce,duza,kostocka',w:'linux,dna,gen,atom,jablko,mandla,vlassky orech,lieskovec,software,softver'}]
].forEach(([d, i, m]) => Object.entries(m).forEach(([k, v]) => DAYS[d][i][k] += (DAYS[d][i][k] ? ',' : '') + v));
DAYS[1][0].h.pekny = 'Pekný? To by vnučka povedala inak.';
