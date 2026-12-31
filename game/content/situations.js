// Anglické situácie. Riadok: anglicky druhá strana | po slovensky | tvoja odpoveď anglicky | po slovensky | zvyšok.
// Zvyšok: "= slová navyše" je skladanie vety, inak "zlá odpoveď ~ prečo" dvakrát (výber). Iné správne znenie z tých istých slov pridaj za ^. Nové situácie len na koniec, poradie viet nemeniť (opakovanie si ho pamätá).
export const SITS = [];
const sit = (id, n, who, ic, t) => SITS.push({id, n, who, ic, l: t.trim().split('\n').map(r => { const [o, os, a, s, ...w] = r.split('|').map(x => x.trim()); const [x, ...y] = a.split('^'); return {o, os, a: x, ...(y[0] && {alt: y}), s, ...(w[0][0] === '=' ? {b: w[0].slice(1).trim().split(' ')} : {w: w.map(x => x.split(' ~ '))})}; })});
sit('rest', 'V reštaurácii', 'Čašník', 'plate', `
Good evening! Do you have a reservation?|Dobrý večer! Máte rezerváciu?|Yes, a table for two at seven.|Áno, stôl pre dvoch na siedmu.|Yes, I am a table for two. ~ To znamená: Áno, ja som stôl.|Yes, a table for two on seven. ~ Pri hodinách je at: at seven.
Here is the menu. Can I get you something to drink?|Nech sa páči, jedálny lístok. Prinesiem vám niečo na pitie?|Still water, please.|Neperlivú vodu, prosím.|Quiet water, please. ~ Doslovný preklad. Neperlivá je still.|Water without fish, please. ~ To by bola voda bez rýb.
Are you ready to order?|Máte vybrané?|I'd like the chicken with rice.|Dám si kura s ryžou.|= kitchen want price
How is everything?|Chutí vám?|It's delicious, thank you.|Je to vynikajúce, ďakujem.|It's delicate, thank you. ~ Delicate je krehký, jemný.|I taste good, thank you. ~ To znamená, že dobre chutíš ty.
Would you like some dessert?|Dáte si dezert?|No, thanks. I'm full.|Nie, ďakujem. Už mám dosť.|= fool empty for
Can I get you anything else?|Prinesiem vám ešte niečo?|Could we have the bill, please?|Môžeme dostať účet, prosím?|Give me money, please. ~ To znamená: Dajte mi peniaze.|Where is Bill, please? ~ Bill s veľkým B je meno.
Of course. Cash or card?|Samozrejme. Hotovosť alebo karta?|Can I pay by card?|Môžem platiť kartou?|= cart play for`);
sit('letisko', 'Na letisku', 'Pracovníčka letiska', 'plane', `
Good morning. Where are you flying today?|Dobré ráno. Kam dnes letíte?|I'm flying to London.|Letím do Londýna.|= fly in at
Can I see your passport, please?|Ukážete mi, prosím, pas?|Here you are.|Nech sa páči.|Here I am. ~ To znamená: Tu som.|Please. ~ Please je prosba. Keď niečo podávaš, povieš Here you are.
How many bags are you checking in?|Koľko kusov batožiny odovzdávate?|Just one suitcase.|Len jeden kufor.|= once luggages a
Would you like a window or an aisle seat?|Chcete miesto pri okne alebo pri uličke?|A window seat, please.|Miesto pri okne, prosím.|A seat in the window, please. ~ To by bolo sedadlo v okne.|A Windows seat, please. ~ Windows je počítačový systém.
Here is your boarding pass.|Tu je vaša palubná vstupenka.|What time does boarding start?|O koľkej sa začína nástup?|= begins is do
At half past ten, at gate twelve.|O pol jedenástej pri bráne dvanásť.|How do I get to gate twelve?|Ako sa dostanem k bráne dvanásť?|How do I get twelve gates? ~ To sa pýtaš, ako získaš dvanásť brán.|Who is gate twelve? ~ Who je kto.`);
sit('hotel', 'V hoteli', 'Recepčný', 'bed', `
Welcome! How can I help you?|Vitajte! Ako vám pomôžem?|I have a reservation for three nights.|Mám rezerváciu na tri noci.|= on knights since
What name is it under?|Na aké meno?|It's under Novák.|Na meno Novák.|It's by Novák. ~ Rezervácia je under a meno.|It's on Novák. ~ Po anglicky je rezervácia under, teda pod menom.
Could you fill in this form, please?|Vyplníte, prosím, tento formulár?|Sure. Do you have a pen?|Jasné. Máte pero?|= feather is has
Breakfast is from seven to ten.|Raňajky sú od siedmej do desiatej.|Where is breakfast served?|Kde sa podávajú raňajky?|Where does breakfast live? ~ To znamená: Kde bývajú raňajky?|Who is breakfast? ~ Who je kto.
On the ground floor. Here is your key.|Na prízemí. Tu je váš kľúč.|What's the wifi password?|Aké je heslo na wifi?|= passport which how
It's on the key card. Anything else?|Je na karte od izby. Ešte niečo?|Can I leave my luggage here on Sunday?|Môžem si tu v nedeľu nechať batožinu?|= luggages let in`);
sit('cesta', 'Pýtaš si cestu', 'Okoloidúca', 'map', `
Hi! Are you lost?|Dobrý deň! Zablúdili ste?|Yes. How do I get to the station?|Áno. Ako sa dostanem na stanicu?|Yes. How do I become a station? ~ To znamená: Ako sa stanem stanicou?|Yes. How I get to the station? ~ V otázke chýba do: How do I get.
Go straight and turn left at the bank.|Choďte rovno a pri banke doľava.|Is it far from here?|Je to odtiaľto ďaleko?|= father of this
About ten minutes on foot.|Asi desať minút pešo.|Can I take a bus?|Môžem ísť autobusom?|Can I steal a bus? ~ Steal je ukradnúť.|Can I drive you a bus? ~ Take a bus znamená ísť autobusom.
Yes, number five stops over there.|Áno, päťka stojí tamto.|Where can I buy a ticket?|Kde si kúpim lístok?|= by letter card
From the driver, or in the app.|U vodiča alebo v aplikácii.|Could you show me on the map?|Ukážete mi to na mape?|Could you show me your map of teeth? ~ To je mapa zubov.|Can you map me? ~ To znamená: Zmapujete ma?
Sure, we are here.|Jasné, sme tu.|Thank you for your help.|Ďakujem za pomoc.|= helping you're on`);
sit('kaviaren', 'V kaviarni', 'Barista', 'cup', `
Hi there! What can I get you?|Ahoj! Čo si dáte?|Can I have a cappuccino, please?|Môžem dostať kapučíno, prosím?|= take want give
Small, medium or large?|Malé, stredné alebo veľké?|Medium, please.|Stredné, prosím.|Middle, please. ~ Pri veľkostiach sa hovorí medium.|Average, please. ~ Average je priemerný.
For here or to go?|Tu, alebo so sebou?|To go, please.|So sebou, prosím.|I go, please. ~ To znamená: Idem, prosím.|With me, please. ~ Doslovný preklad. Hovorí sa to go.
Would you like anything to eat?|Dáte si niečo na jedenie?|A piece of apple pie, please.|Kúsok jablkového koláča, prosím.|= peace pay pineapple
Do you want cream with that?|Chcete k tomu šľahačku?|No, thank you. That's all.|Nie, ďakujem. To je všetko.|No, thank you. That's ball. ~ Ball je lopta.|No, thank you. I am all. ~ To znamená: Ja som všetko.
That's six pounds fifty.|Bude to šesť libier päťdesiat.|Keep the change.|Drobné si nechajte.|= exchange hold a`);
sit('obchod', 'Kupuješ oblečenie', 'Predavačka', 'shirt', `
Hello, can I help you?|Dobrý deň, pomôžem vám?|I'm just looking, thanks.|Len sa pozerám, ďakujem.|I'm just looking good, thanks. ~ To znamená: Jednoducho vyzerám dobre.|I'm only seeing, thanks. ~ Pozerať sa v obchode je look.
Let me know if you need anything.|Dajte vedieť, ak budete niečo potrebovať.|Do you have this in a bigger size?|Máte to vo väčšej veľkosti?|= greatness big has
Yes, this one is a large.|Áno, toto je L.|Can I try it on?|Môžem si to vyskúšať?|Can I try on? ~ Chýba it: try it on.|Can I test it on you? ~ To by sa predavačke nepáčilo.
The fitting rooms are at the back.|Skúšobné kabínky sú vzadu.|It doesn't fit me.|Nesedí mi to.|= sit don't feet
What about this one?|A čo tento kúsok?|How much is it?|Koľko to stojí?|How many is it? ~ Cena sa pýta how much.|How much are you? ~ To sa pýtaš, koľko stojí predavačka.
It's twenty pounds. It's on sale.|Dvadsať libier. Je v zľave.|Great, I'll take it.|Výborne, beriem.|= steal it's will`);
sit('lekar', 'U lekára', 'Lekárka', 'cross', `
Good morning. What seems to be the problem?|Dobré ráno. Čo vás trápi?|I have a sore throat and a fever.^I have a fever and a sore throat.|Bolí ma hrdlo a mám horúčku.|= sour hot am
How long have you been feeling like this?|Ako dlho sa tak cítite?|Since Monday.|Od pondelka.|For Monday. ~ For je na dĺžku trvania: for two days.|From Monday on fire. ~ On fire je v plameňoch.
Are you taking any medicine?|Beriete nejaké lieky?|Only something for the pain.|Len niečo na bolesť.|= paint drug on
Are you allergic to anything?|Máte na niečo alergiu?|I'm allergic to penicillin.|Mám alergiu na penicilín.|I'm allergic on penicillin. ~ Správne je allergic to.|I'm a penicillin. ~ To znamená: Som penicilín.
Take a deep breath, please.|Zhlboka sa nadýchnite, prosím.|It hurts when I breathe.^When I breathe, it hurts.|Bolí to, keď dýcham.|= breath hurt who
Take these pills three times a day.|Berte tieto tabletky trikrát denne.|Before or after meals?|Pred jedlom alebo po jedle?|Ago or behind meals? ~ Pred a po jedle je before a after.|With or without you? ~ To je pesnička od U2.`);
sit('taxi', 'V taxíku', 'Taxikár', 'car', `
Hi! Where to?|Dobrý deň! Kam to bude?|To the airport, please.|Na letisko, prosím.|= on air plain
No problem. Which terminal?|Žiadny problém. Ktorý terminál?|Terminal two.|Terminál dva.|Two terminals. ~ To sú dva terminály.|Terminal too. ~ Too je tiež alebo príliš.
What time is your flight?|O koľkej vám to letí?|It leaves in two hours.|Odlieta o dve hodiny.|= lives after at
There is a lot of traffic today.|Dnes je hustá premávka.|How long will it take?|Ako dlho to potrvá?|How far will it take? ~ Far je vzdialenosť, nie čas.|How tall will it take? ~ Tall je vysoký.
About forty minutes.|Asi štyridsať minút.|Is there a faster way?|Dá sa ísť rýchlejšie?|= fast more there's
I know a shortcut. Here we are!|Poznám skratku. A sme tu!|Can I have a receipt, please?|Môžem dostať doklad, prosím?|Can I have a recipe, please? ~ Recipe je recept na varenie.|Can I have a deceit, please? ~ Deceit je podvod.`);
sit('zoznam', 'Zoznamuješ sa', 'Nová známa', 'hand', `
Hi, I'm Emma. Nice to meet you!|Ahoj, som Emma. Teší ma!|Nice to meet you too.|Aj mňa teší.|= meat two you're
Where are you from?|Odkiaľ si?|I'm from Slovakia.|Som zo Slovenska.|I'm from Slovenia. ~ Slovenia je Slovinsko.|I'm Slovak Republic. ~ To znamená: Ja som štát.
Oh, I've never been there. What's it like?|Tam som nikdy nebola. Aké to tam je?|It's small but beautiful.|Je malé, ale krásne.|= beauty its bat
And what do you do?|A čo robíš?|I work in an office.|Pracujem v kancelárii.|I do nothing in an office. ~ To znamená, že tam nič nerobíš.|I'm working on an official. ~ Official je úradník.
Do you have any hobbies?|Máš nejaké koníčky?|I like cooking and hiking.^I like hiking and cooking.|Baví ma varenie a turistika.|= kitchen hitting cook
We should go for a coffee sometime.|Mali by sme niekedy zájsť na kávu.|That sounds great!|To znie skvele!|That sounds loud! ~ Loud je hlasno.|That hears great! ~ Znieť je sound, hear je počuť.`);
sit('pohovor', 'Na pracovnom pohovore', 'Personalistka', 'case', `
Thank you for coming. Tell me about yourself.|Ďakujem, že ste prišli. Povedzte mi niečo o sebe.|I have five years of experience in sales.|Mám päťročné skúsenosti s predajom.|= experiment sails since
Why do you want this job?|Prečo chcete túto prácu?|I'm looking for a new challenge.|Hľadám novú výzvu.|I'm looking at a new challenge. ~ Looking at je pozerať sa na. Hľadať je look for.|I'm looking for a new chair. ~ Chair je stolička.
What are your strengths?|Aké sú vaše silné stránky?|I'm reliable and I learn quickly.^I learn quickly and I'm reliable.|Som spoľahlivý človek a rýchlo sa učím.|= relative quick teach
And what about your weaknesses?|A čo slabé stránky?|I sometimes take on too much work.|Niekedy si naložím priveľa práce.|I have no weekends. ~ Weekend je víkend, weakness je slabosť.|I am weak on Mondays. ~ Úprimné, no na pohovor radšej nie.
When can you start?|Kedy môžete nastúpiť?|I can start next month.^Next month I can start.|Môžem nastúpiť budúci mesiac.|= following stop moon
Do you have any questions for us?|Máte na nás nejaké otázky?|Is it possible to work from home?|Dá sa pracovať z domu?|Is it possible to work from a house of cards? ~ House of cards je domček z karát.|Can I sleep at work? ~ To znamená: Môžem v práci spať?`);
sit('vlak', 'Na stanici', 'Pokladníčka', 'train', `
Next, please!|Ďalší, prosím!|Two tickets to Oxford, please.|Dva lístky do Oxfordu, prosím.|= cards in too
Single or return?|Jednosmerný alebo spiatočný?|Return, please.|Spiatočný, prosím.|Back, please. ~ Spiatočný lístok je return.|Married, please. ~ Single je tu jednosmerný, nie slobodný.
When are you coming back?|Kedy sa vraciate?|On Friday evening.|V piatok večer.|= In at the
That's forty pounds.|Bude to štyridsať libier.|Which platform is it?|Ktoré je to nástupište?|Which plate is it? ~ Plate je tanier.|Which flat form is it? ~ Nástupište je platform, jedno slovo.
Platform four. You have to change in Reading.|Nástupište štyri. V Readingu musíte prestúpiť.|How long do I have to change trains?^How much time do I have to change trains?|Koľko mám času na prestup?|= much time exchange
Ten minutes. The train is on time.|Desať minút. Vlak ide načas.|Is this seat taken?|Je toto miesto obsadené?|Is this seat token? ~ Token je žetón.|Did you take this seat from home? ~ To znamená: Zobrali ste si to sedadlo z domu?`);
sit('lekaren', 'V lekárni', 'Lekárnik', 'pill', `
Hello. How can I help?|Dobrý deň. Ako pomôžem?|I need something for a cough.|Potrebujem niečo na kašeľ.|= coffee on cold
Is it a dry cough?|Je to suchý kašeľ?|Yes, and I can't sleep at night.|Áno, a v noci neviem spať.|Yes, and I can't slip at night. ~ Slip je pošmyknúť sa.|Yes, and I can't sheep at night. ~ Sheep je ovca.
Try this syrup. Take it twice a day.|Skúste tento sirup. Berte ho dvakrát denne.|Does it have any side effects?|Má nejaké vedľajšie účinky?|= affects site do
It can make you sleepy, so don't drive.|Môže vás uspať, takže nešoférujte.|Do I need a prescription?|Potrebujem naň predpis?|Do I need a description? ~ Description je opis.|Do I need a subscription? ~ Subscription je predplatné.
No, you don't. Anything else?|Nie, netreba. Ešte niečo?|Some plasters, please.|Náplasti, prosím.|= plastics a pleased
Here you are. Get well soon!|Nech sa páči. Skoré uzdravenie!|Thank you, have a nice day.|Ďakujem, pekný deň.|Thank you, you too are ill. ~ To znamená: Aj vy ste chorí.|Thank you, have a nice die. ~ Pozor, die je umrieť.`);
sit('telefon', 'Telefonuješ', 'Asistentka', 'phone', `
Good morning, Green Dental. How can I help you?|Dobré ráno, zubná klinika Green. Ako pomôžem?|I'd like to make an appointment.|Potrebujem si dohodnúť termín.|= meeting do term
Of course. Is it urgent?|Samozrejme. Je to súrne?|Yes, I have a terrible toothache.|Áno, strašne ma bolí zub.|Yes, my teeth are terrible people. ~ To znamená: Moje zuby sú hrozní ľudia.|Yes, I have a terrible headache. ~ Headache je bolesť hlavy.
Can you come at three today?|Môžete prísť dnes o tretej?|Could you repeat that, please?^Could you say that again, please?|Môžete to, prosím, zopakovať?|= say again return
Three o'clock, this afternoon.|O tretej, dnes poobede.|Yes, that works for me.|Áno, to mi vyhovuje.|Yes, I work for you. ~ To znamená: Pracujem pre vás.|Yes, that walks for me. ~ Walk je kráčať.
Can I have your name?|Ako sa voláte?|Let me spell it for you.|Vyhláskujem vám to.|= spill say to
Thank you. See you at three.|Ďakujem. Vidíme sa o tretej.|See you later, bye.|Dovidenia, zatiaľ.|Listen to you later, bye. ~ Aj v telefóne sa hovorí see you.|Sea you later, bye. ~ Sea je more.`);
sit('izba', 'Problém v hoteli', 'Recepčná', 'bed', `
Reception, how can I help you?|Recepcia, ako vám pomôžem?|The shower in my room doesn't work.^In my room the shower doesn't work.^The shower doesn't work in my room.|V izbe mi nefunguje sprcha.|= don't shout working
I'm sorry to hear that. What's the matter?|To mi je ľúto. Čo sa deje?|There is no hot water.|Netečie teplá voda.|There is no hot weather. ~ Weather je počasie.|It has no hot water in me. ~ Hovorí sa there is no.
I'll send someone up. What's your room number?|Pošlem niekoho hore. Aké máte číslo izby?|It's room three hundred and five.|Je to izba tristopäť.|= tree hundreds or
Is there anything else?|Ešte niečo?|Could I have an extra towel?|Môžem dostať ešte jeden uterák?|Could I have an extra tower? ~ Tower je veža.|Could I have extra one towel? ~ Stačí an extra towel.
Of course. We're sorry for the trouble.|Samozrejme. Ospravedlňujeme sa za problémy.|That's all right.|To je v poriadku.|= write rights is
Would you like to change rooms?|Chcete vymeniť izbu?|Yes, a quieter room would be nice.|Áno, tichšia izba by bola fajn.|Yes, a quiter room would be nice. ~ Quit je prestať. Tichý je quiet.|Yes, a queen's room would be nice. ~ Queen je kráľovná.`);
sit('pocasie', 'Reči o počasí', 'Sused', 'sun', `
Lovely day, isn't it?|Krásny deň, však?|Yes, it's finally warm.^Yes, finally it's warm.|Áno, konečne je teplo.|= hot eventually its
I hope it stays like this.|Dúfam, že to takto vydrží.|They say it's going to rain tomorrow.|Vraj bude zajtra pršať.|They say it's going to train tomorrow. ~ Train je trénovať alebo vlak.|They say it rained tomorrow. ~ Rained je minulý čas.
Really? I'm having a barbecue.|Naozaj? Chystám grilovačku.|You can always move it inside.|Vždy sa dá presunúť dnu.|= remove ever outside
Good idea. Would you like to come?|Dobrý nápad. Chcete prísť?|I'd love to. What should I bring?|S radosťou. Čo mám priniesť?|I love you. What should I bring? ~ To je vyznanie lásky. Pozvanie prijmeš cez I'd love to.|I'd love to. What should I break? ~ Break je rozbiť.
Just yourself! See you at five.|Len seba! Vidíme sa o piatej.|Great, see you then.|Super, vidíme sa.|= than sea when
And bring an umbrella, just in case.|A dáždnik, pre istotu.|Good point!|Dobrá pripomienka!|Good dot! ~ Dot je bodka. Dobrý postreh je good point.|Good pint! ~ Pint je veľké pivo.`);
sit('praca', 'Prvý deň v práci', 'Kolega', 'case', `
Welcome to the team! Did you find us easily?|Vitaj v tíme! Našlo sa to ľahko?|Yes, no problem at all.|Áno, úplne bez problémov.|= every in problems
This is your desk.|Toto je tvoj stôl.|Thanks. Who sits next to me?|Vďaka. Kto sedí vedľa mňa?|Thanks. Who sits on me? ~ To znamená: Kto na mne sedí?|Thanks. Who is my next? ~ Vedľa mňa je next to me.
That's me! Do you want a coffee?|Ja! Dáš si kávu?|Yes, please. Where is the kitchen?|Áno, prosím. Kde je kuchynka?|= chicken are cook
Down the hall. The meeting starts at ten.|Na konci chodby. Porada sa začína o desiatej.|What is the meeting about?|O čom je tá porada?|What is the meaning of life? ~ To je otázka na zmysel života.|What is the meeting on top of? ~ O čom sa pýtaš cez about.
The new project. Any questions so far?|O novom projekte. Zatiaľ nejaké otázky?|Not yet, but I'll ask you.|Ešte nie, ale opýtam sa ťa.|= already question let
Great. Lunch is at twelve.|Super. Obed je o dvanástej.|Can I join you?|Môžem ísť s vami?|Can I enjoy you? ~ Enjoy je užiť si. Pridať sa je join.|Can I join a jungle? ~ To znamená: Môžem sa pridať k džungli?`);
sit('byt', 'Hľadáš byt', 'Majiteľ bytu', 'house', `
Come in! This is the living room.|Poďte ďalej! Toto je obývačka.|It's bigger than I expected.|Je väčšia, než sa dalo čakať.|= then large accepted
The rent is seven hundred a month.|Nájom je sedemsto mesačne.|Are bills included?|Sú v tom energie?|Are Bills inside? ~ Bill je aj meno. Included je zahrnutý.|Are balls included? ~ Balls sú lopty.
Only water. Electricity is extra.|Len voda. Elektrina je zvlášť.|How much is the deposit?|Aká vysoká je kaucia?|= many caution tall
Two months' rent.|Dva mesačné nájmy.|Are pets allowed?|Môžu tu byť zvieratá?|Are pets aloud? ~ Aloud je nahlas. Povolený je allowed.|Are pets loud? ~ To sa pýtaš, či sú zvieratá hlučné.
A cat is fine. When would you like to move in?|Mačka nevadí. Kedy sa chcete nasťahovať?|At the beginning of March.|Začiatkom marca.|= In first on
Let me know by Friday.|Dajte vedieť do piatku.|I'll think about it.|Porozmýšľam o tom.|I'll drink about it. ~ Drink je piť.|I think I am it. ~ To znamená: Myslím, že som to ja.`);
sit('policia', 'Ukradli ti peňaženku', 'Policajtka', 'star', `
Hello. What happened?|Dobrý deň. Čo sa stalo?|Someone stole my wallet.|Niekto mi ukradol peňaženku.|= anyone still wall
Where did it happen?|Kde sa to stalo?|On the underground.|V metre.|Under the ground. ~ To znamená: Pod zemou. Metro je the underground.|In the underwear. ~ Underwear je spodná bielizeň.
When did you notice it?|Kedy ste si to všimli?|About an hour ago.|Asi pred hodinou.|= before our a
What was in it?|Čo v nej bolo?|My ID and two bank cards.|Občiansky preukaz a dve bankové karty.|My idea and two bank cards. ~ Idea je nápad. ID je preukaz.|Me and two bank cards. ~ To znamená, že v nej ležíš aj ty.
You should block the cards right away.|Mali by ste hneď zablokovať karty.|I've already done that.^I've done that already.^I've already done this.^I've done this already.|To už je vybavené.|= yet made this
Good. Please sign this report.|Dobre. Podpíšte, prosím, zápisnicu.|Can I get a copy, please?|Môžem dostať kópiu, prosím?|Can I get a coffee, please? ~ Coffee je káva.|Can I copy you, please? ~ To znamená: Môžem vás napodobniť?`);
sit('vratenie', 'Reklamuješ tovar', 'Predavač', 'bag', `
Next, please. How can I help?|Ďalší, prosím. Ako pomôžem?|I'd like to return these headphones.|Potrebujem vrátiť tieto slúchadlá.|= turn this headaches
Is there anything wrong with them?|Je s nimi niečo zlé?|The left side doesn't work.|Ľavá strana nefunguje.|The left side is lazy. ~ Lazy je lenivý.|The right side doesn't work. ~ Right je pravá.
Do you have the receipt?|Máte doklad?|Yes, I bought them last week.^Yes, last week I bought them.|Áno, mám ich od minulého týždňa.|= buy past it
Would you like a new pair?|Chcete nový pár?|I'd rather have my money back.|Radšej chcem peniaze späť.|I'd rather be money. ~ To znamená: Radšej chcem byť peniaze.|I'd rather have my back back. ~ To znamená: Radšej chcem späť svoj chrbát.
No problem. It will take three days.|Bez problémov. Potrvá to tri dni.|Will it go back to my card?|Vráti sa to na moju kartu?|= does cart on
Yes, to the same card.|Áno, na tú istú kartu.|Thanks for sorting it out.|Vďaka za vybavenie.|Thanks for sporting it out. ~ Vybaviť je sort out.|Thanks for throwing it out. ~ Throw out je vyhodiť.`);
sit('oslava', 'Na oslave', 'Hostiteľka', 'cake', `
Hi, come in! You made it!|Ahoj, poď ďalej! Tak predsa!|Happy birthday! This is for you.^This is for you. Happy birthday!|Všetko najlepšie! Toto je pre teba.|= born four merry
Oh, you shouldn't have!|Ale to netrebalo!|I hope you like it.|Dúfam, že sa ti bude páčiť.|I hope you like me. ~ To znamená: Dúfam, že sa ti páčim.|I hop you like it. ~ Hop je skákať.
Would you like something to drink?|Dáš si niečo na pitie?|I'll have a glass of wine.|Dám si pohár vína.|= vine grass I'd
Red or white?|Červené alebo biele?|I don't mind.|Je mi to jedno.|I don't have a mind. ~ To znamená: Nemám rozum.|I don't care about you. ~ To znamená: Nezáleží mi na tebe.
Do you know everyone here?|Poznáš tu všetkých?|I only know your brother.^I know only your brother.|Poznám len tvojho brata.|= bother no our
Come on, I'll introduce you.|Poď, predstavím ťa.|How do you two know each other?|Odkiaľ sa poznáte?|How do you know two others? ~ Navzájom je each other.|From where do you two know? ~ Pýtame sa How do you know each other.`);
sit('hranica', 'Pasová kontrola', 'Pohraničník', 'pass', `
Passport, please. What's the purpose of your visit?|Pas, prosím. Aký je účel vašej cesty?|I'm here on holiday.^I'm on holiday here.|Som tu na dovolenke.|= in holy for
How long are you staying?|Ako dlho sa zdržíte?|For ten days.|Desať dní.|Since ten days. ~ Pri dĺžke trvania je for, nie since.|Until ten days ago. ~ To znamená: Do pred desiatich dní.
Where will you be staying?|Kde budete bývať?|With friends in Manchester.^In Manchester with friends.|U priateľov v Manchestri.|= By at friendly
Are you carrying any food?|Veziete nejaké jedlo?|Just some chocolate.|Len nejakú čokoládu.|Just some chocolate people. ~ To by boli čokoládoví ľudia.|Only a kitchen. ~ Kitchen je kuchyňa.
Did you pack your bag yourself?|Balili ste si batožinu osobne?|Yes, I packed it myself.|Áno, s balením mi nikto nepomáhal.|= me pick alone
All right. Enjoy your stay!|V poriadku. Príjemný pobyt!|Thank you very much.|Ďakujem pekne.|Thank you very many. ~ Hovorí sa very much.|You're welcome. ~ To je odpoveď na poďakovanie: Niet za čo.`);
sit('trh', 'Na trhu', 'Predajca', 'apple', `
Fresh strawberries! What would you like?|Čerstvé jahody! Čo si dáte?|Half a kilo of strawberries, please.|Pol kila jahôd, prosím.|= strawberry halve kill
Here you go. Anything else?|Nech sa páči. Ešte niečo?|How much are the tomatoes?|Koľko stoja paradajky?|How many are the tomatoes? ~ To sa pýtaš, koľko ich je. Cena je how much.|How are the tomatoes? ~ Pýtaš sa, aké sú, nie koľko stoja.
Two pounds a kilo.|Dve libry za kilo.|That's a bit expensive.|To je trochu drahé.|= expansive bite less
They're from my own garden.|Sú z mojej záhrady.|Can I taste one?|Môžem jednu ochutnať?|Can I test one? ~ Ochutnať je taste.|Can I toast one? ~ Toast je opiecť alebo pripiť si.
Of course! So?|Samozrejme! Tak čo?|They taste really good.|Chutia naozaj dobre.|= test well real
I told you! One kilo?|Vravel som! Kilo?|Yes, and a bag, please.|Áno, a tašku, prosím.|Yes, and a bug, please. ~ Bug je chrobák.|Yes, and a big, please. ~ Big je veľký.`);
sit('kadernik', 'U kaderníka', 'Kaderníčka', 'scissors', `
Hi! What are we doing today?|Dobrý deň! Čo dnes ideme robiť?|Just a trim, please.|Len zastrihnúť, prosím.|Just a trip, please. ~ Trip je výlet.|Just a tram, please. ~ Tram je električka.
How short would you like it?|Ako nakrátko?|About two centimetres shorter.|Asi o dva centimetre kratšie.|= shirt second more
And the fringe?|A ofina?|Leave the fringe as it is.|Ofinu nechajte tak, ako je.|= live like fridge
Is the water too hot?|Nie je voda príliš horúca?|It's fine, thanks.|Je to v poriadku, ďakujem.|It's fire, thanks. ~ Fire je oheň.|I'm a fine, thanks. ~ A fine je pokuta.
So, what do you think?|Tak čo, ako sa páči?|I love it, it looks great.^It looks great, I love it.|Je to krásne, vyzerá to skvele.|= looking greet likes
I'm glad. That's thirty pounds.|To ma teší. Tridsať libier.|Do I pay here?|Platím tu?|Do I play here? ~ Play je hrať.|Do you pay me here? ~ To znamená: Zaplatíte mi tu?`);
sit('kino', 'V kine', 'Predavač lístkov', 'film', `
Hi, which film would you like to see?|Dobrý deň, na ktorý film to bude?|Two tickets for the new comedy.|Dva lístky na novú komédiu.|= at comedian too
The eight o'clock one?|Na ôsmu?|Yes. Is it in English?|Áno. Je to po anglicky?|Yes. Is it in England? ~ England je krajina.|Yes. Is it an Englishman? ~ To sa pýtaš, či je to Angličan.
Yes, with subtitles. Where would you like to sit?|Áno, s titulkami. Kde chcete sedieť?|Somewhere in the middle.|Niekde v strede.|= medium at some
Row seven is free.|Siedmy rad je voľný.|Is there a student discount?|Je zľava pre študentov?|Is there a student disco? ~ Disco je diskotéka.|Is there a discounted student? ~ To znamená: Je tu zlacnený študent?
Yes, if you have your card.|Áno, ak máte preukaz.|I left it at home.|Zostal mi doma.|= forgot house let
No worries, just this time.|Nevadí, ale len dnes.|That's very kind of you.|To je od vás veľmi milé.|That's your kind. ~ To znamená: To je tvoj druh.|That's very child of you. ~ Child je dieťa.`);
sit('auto', 'Požičiavaš si auto', 'Pracovník požičovne', 'car', `
Good afternoon. Do you have a booking?|Dobrý deň. Máte rezerváciu?|Yes, a small car for four days.|Áno, malé auto na štyri dni.|= since cart fore
Can I see your driving licence?|Ukážete mi vodičský preukaz?|Sure, here it is.|Jasné, tu je.|Sure, hear it is. ~ Hear je počuť.|Sure, it's in the lake. ~ Lake je jazero.
Would you like full insurance?|Chcete plné poistenie?|What does it cover?|Čo zahŕňa?|= cower do its
Damage and theft.|Poškodenie a krádež.|Is it petrol or diesel?|Je to benzín alebo nafta?|Is it patrol or diesel? ~ Patrol je hliadka.|Is it a pedal or diesel? ~ Pedal je pedál.
Petrol. Please bring it back with a full tank.|Benzín. Vráťte ho s plnou nádržou.|Where can I leave the car?|Kde môžem nechať auto?|= let who live
At any of our offices. Drive on the left!|V ktorejkoľvek pobočke. Jazdí sa vľavo!|I almost forgot!|Skoro mi to vypadlo z hlavy!|I almost forgave! ~ Forgave je odpustil.|I always forget to drive! ~ To znamená: Vždy zabudnem šoférovať.`);
sit('it', 'Voláš na podporu', 'Technik', 'laptop', `
IT support, what's the problem?|Technická podpora, v čom je problém?|I can't log in to my account.|Neviem sa prihlásiť do účtu.|= bill on count
Have you tried a new password?|Skúsili ste nové heslo?|Yes, but it didn't work.|Áno, ale nepomohlo to.|Yes, but it doesn't have a job. ~ To znamená, že nemá zamestnanie.|Yes, but it didn't walk. ~ Walk je kráčať.
Do you see an error message?|Vidíte chybovú hlášku?|It says my account is locked.|Píše, že účet je zablokovaný.|= looked tells lock
I see. I'll reset it for you.|Rozumiem. Obnovím vám ho.|How long will it take?|Ako dlho to potrvá?|How long is it tall? ~ Tall je vysoký.|How long will you talk? ~ To znamená: Ako dlho budete rozprávať?
Just a minute. Try it now.|Len minútku. Skúste to teraz.|It works now, thank you.^Now it works, thank you.^It works now, thanks.^Now it works, thanks.|Už to funguje, ďakujem.|= worked thanks working
Please choose a strong password.|Zvoľte si silné heslo.|Don't worry, I will.|Nebojte sa, urobím to.|Don't worry, I'm Will. ~ Will je aj meno.|Don't marry, I will. ~ Marry je vydať sa alebo oženiť.`);
sit('sused', 'Hlučný sused', 'Sused', 'note', `
Hi! Is something wrong?|Ahoj! Deje sa niečo?|Could you turn the music down?^Could you turn down the music?|Môžeš stíšiť hudbu?|= off low musician
Oh, sorry. Was it too loud?|Och, prepáč. Bola príliš nahlas?|Yes, my baby is trying to sleep.|Áno, dieťa sa mi snaží zaspať.|Yes, my baby is trying to slip. ~ Slip je pošmyknúť sa.|Yes, my baby is a loud. ~ Loud je hlasný.
I'm really sorry. I had no idea.|Naozaj prepáč. Netušil som.|That's OK, it happens.^It happens, that's OK.|To nič, stáva sa.|= happy its this
How old is your baby?|Koľko má tvoje dieťa?|She's six months old.|Má šesť mesiacov.|She has six months. ~ Vek sa hovorí cez be, nie have.|She's six moons old. ~ Moon je mesiac na oblohe.
Would you like some cake? It's my birthday.|Dáš si tortu? Mám narodeniny.|Happy birthday! Just a small piece.^Just a small piece. Happy birthday!|Všetko najlepšie! Len malý kúsok.|= peace birth few
Come in for a minute!|Poď na chvíľu dnu!|Maybe another time.|Možno inokedy.|Maybe another team. ~ Team je tím.|May be other clock. ~ Inokedy je another time.`);
sit('lietadlo', 'V lietadle', 'Letuška', 'plane', `
Welcome on board. May I see your boarding pass?|Vitajte na palube. Ukážete mi palubnú vstupenku?|I think you're in my seat.|Myslím, že sedíte na mojom mieste.|= sit your on
Oh, sorry, it's one row back.|Prepáčte, je to o rad ďalej.|No problem.|Nič sa nestalo.|No program. ~ Program je program.|You are a problem. ~ To znamená: Vy ste problém.
Chicken or pasta?|Kura alebo cestoviny?|Do you have anything vegetarian?|Máte niečo vegetariánske?|= has nothing vegetables
The pasta is vegetarian.|Cestoviny sú vegetariánske.|Then I'll have the pasta.|Tak si dám cestoviny.|Than I'll have the paste. ~ Paste je pasta, trebárs lepidlo. Tak je then.|Then I'll be the pasta. ~ To znamená: Tak budem cestoviny.
Are you cold?|Je vám zima?|Could I have a blanket, please?|Môžem dostať deku, prosím?|= black blank am
Of course. We land in one hour.|Samozrejme. O hodinu pristávame.|What's the local time?|Koľko je tam miestneho času?|What's the locked time? ~ Locked je zamknutý.|Who is the local time? ~ Who je kto.`);
