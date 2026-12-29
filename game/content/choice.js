// Úlohy s výberom odpovede (IT a Lekár). Kľúč je 'poradie sady-vec'.
// a = možnosti, e = možnosti pri anglickej otázke. Prvá je vždy správna, hra ich zamieša.
export const CHOICE = {
  '1-pc': {a: ['Reštartovať ho', 'Kúpiť nový', 'Vyčistiť klávesnicu', 'Zavolať operátorovi'], e: ['restart', 'reply', 'repair']},
  '1-skel': {a: ['Niečo je zlomené', 'Niečo je natiahnuté', 'Niečo je opuchnuté', 'Niečo je popálené'], e: ['fracture', 'burn', 'swelling']},
  '2-pc': {a: ['Že nie si robot', 'Že máš vodičák', 'Že máš 18 rokov', 'Že máš dobrý internet'], e: ['traffic light', 'street lamp', 'crossroads']},
  '2-skel': {a: ['Slepé črevo', 'Žlčník', 'Mandle', 'Zub múdrosti'], e: ['appendix', 'tonsils', 'gallbladder']},
  '3-pc': {a: ['Sušienky', 'Kuchári', 'Omrvinky', 'Koreniny'], e: ['biscuit', 'pancake', 'pudding']},
  '3-skel': {a: ['Hrtan', 'Ucho', 'Žalúdok', 'Koleno'], e: ['larynx', 'stomach', 'knee']},
  '4-pc': {a: ['Bluetooth', 'Wi-Fi', 'GPS', 'USB'], e: ['tooth', 'tongue', 'truth']},
  '4-skel': {a: ['Kožu', 'Pečeň', 'Pľúca', 'Mozog'], e: ['skin', 'liver', 'brain']},
  '5-skel': {a: ['Cukrovka', 'Žltačka', 'Astma', 'Dna'], e: ['sugar', 'salt', 'vinegar']},
  '6-pc': {a: ['Vráti ho späť', 'Uloží ho', 'Vytlačí ho', 'Skopíruje ho'], e: ['undo', 'redo', 'delete']},
  '6-skel': {a: ['Chrípka', 'Angína', 'Alergia', 'Kiahne'], e: ['flu', 'cold', 'cough']},
  '7-pc': {a: ['Že sa nenašla', 'Že máš vírus', 'Že treba zaplatiť', 'Že si zadal zlé heslo'], e: ['not found', 'not allowed', 'no signal']},
  '7-skel': {a: ['Spať', 'Jesť', 'Chodiť', 'Rozprávať'], e: ['sleep', 'slip', 'sheep']},
  '8-pc': {a: ['Všetkých dvanásť', 'Jeden', 'Štyri', 'Šesť'], e: ['month', 'mouth', 'moon']},
  '8-skel': {a: ['Málokrvnosť', 'Vysoký tlak', 'Cukrovka', 'Krvácanie z nosa'], e: ['anaemia', 'amnesia', 'asthma']},
  '9-pc': {a: ['Aktualizácia', 'Záloha', 'Tlač', 'Sťahovanie filmu'], e: ['update', 'upload', 'upgrade']},
  '9-skel': {a: ['V bruchu', 'V hrudníku', 'V krku', 'V chrbte'], e: ['belly', 'back', 'chest']},
  '10-pc': {a: ['Do spamu', 'Medzi dôležité', 'Do odoslaných', 'Do rozpísaných'], e: ['prince', 'price', 'print']},
  '10-skel': {a: ['Srdce', 'Zrak', 'Kožu', 'Kĺby'], e: ['heart', 'hurt', 'heat']},
  '11-skel': {a: ['Deti', 'Seniorov', 'Zvieratá', 'Športovcov'], e: ['children', 'chicken', 'kitchen']},
  '12-pc': {a: ['Phishing', 'Streaming', 'Roaming', 'Hosting'], e: ['fishing', 'finishing', 'swimming']},
  '12-skel': {a: ['Vysoký krvný tlak', 'Nízky krvný tlak', 'Vysoká horúčka', 'Vysoký cukor'], e: ['high blood pressure', 'high blood sugar', 'high temperature']},
  '13-pc': {a: ['Odkaz, teda adresu stránky', 'Heslo k účtu', 'Fotku obrazovky', 'Číslo na mobil'], e: ['address', 'dress', 'password']},
  '13-skel': {a: ['Na hodinu', 'Na hodinu a pol', 'Na pol hodiny', 'Na tri hodiny'], e: ['pill', 'pillow', 'pencil']},
  '14-pc': {a: ['Záloha', 'Poistka', 'Tvrdené sklo', 'Lietadlový režim'], e: ['backup', 'background', 'feedback']}
};
// Anglická otázka pri písaných úlohách: dve nesprávne možnosti k správnej odpovedi z days.js a data.js.
export const WRONG_EN = {
  '1-globe': ['Ireland', 'Island'], '1-ward': ['steel', 'stole'], '1-chest': ['crowd', 'clown'], '2-radio': ['amazing', 'boring'], '2-trap': ['always', 'later'],
  '2-chest': ['list', 'lift'], '3-globe': ['Taiwan', 'Finland'], '3-ward': ['lights', 'thighs'], '3-chest': ['pencil / wing / string', 'paper / bird / screw'], '4-globe': ['grey', 'grain'],
  '4-radio': ['fear of moving out', 'fun of meeting others'], '4-ward': ['raincoat', 'apron'], '5-trap': ['cook', 'bus'], '5-chest': ['clue', 'kay'], '5-globe': ['tomato', 'pepper'],
  '5-radio': ['guest', 'goat'], '6-ward': ['glass', 'grass'], '6-globe': ['Gold Coast', 'Elephant Beach'], '6-chest': ['route', 'roof'], '7-trap': ['fabric', 'faculty'],
  '7-radio': ['younger person', 'old boy'], '7-ward': ['bookcase', 'credit'], '8-globe': ['Jordan', 'Germany'], '8-ward': ['sandbag', 'handball'], '8-chest': ['nest / work', 'next / worm'],
  '9-radio': ['to boil', 'to spill'], '9-trap': ['sensible', 'sensational'], '9-globe': ['driver', 'lake'], '10-ward': ['running shoes', 'wooden shoes'], '10-chest': ['look / cattle', 'clock / candle'],
  '10-radio': ['lots of luck', 'living on love'], '11-globe': ['Mauritania', 'Malta'], '11-trap': ['tall school', 'university'], '11-ward': ['shocks', 'sacks'], '11-chest': ['swing', 'king'],
  '12-globe': ['flat', 'flock'], '12-chest': ['fridge', 'bride'], '12-ward': ['warehouse', 'bathrobe'], '13-radio': ['delicious', 'superstitious'], '13-globe': ['Austria', 'Latvia'],
  '13-chest': ['mouth', 'moose'], '14-trap': ['actual', 'currency'], '14-ward': ['certain', 'carton'], '14-globe': ['red and black', 'rat and wheat'], '14-chest': ['corner / colonel / uncle', 'car / carnival / nuclear']
};
// Dve nesprávne slovenské možnosti pre pripomenutie (Babka si pamätá). Majú sedieť tvarom, aby správnu neprezradila gramatika.
export const WRONG_SK = {
  '1-ward': ['Na posteľ', 'Na schod'], '2-radio': ['Skvelé', 'Smutné'], '2-trap': ['Možno', 'Večer'], '3-ward': ['Rukavice', 'Čiapku'],
  '4-radio': ['Že zmešká vlak domov', 'Že ho niekto vyfotí'], '4-ward': ['Topánky', 'Opasok'], '5-trap': ['Šéfom', 'Kominárom'], '5-radio': ['Spoiler', 'Boomer'],
  '6-ward': ['Noviny', 'Lampu'], '7-trap': ['Továreň', 'Farba'], '7-radio': ['Hlučného človeka', 'Bohatého človeka'], '7-ward': ['V umývačke', 'V komore na zemi'],
  '8-ward': ['Pod matracom', 'V banke'], '9-radio': ['Koľko stojí lístok', 'Kto to natočil'], '9-trap': ['Citlivá', 'Hanblivá'], '10-ward': ['Gumené čižmy', 'Teplé papuče'],
  '10-radio': ['Hnevá sa', 'Zaspáva'], '11-trap': ['Na gymnáziu', 'V telefóne'], '11-ward': ['Rukavice', 'Nohavice'], '12-ward': ['Do chladničky', 'Do pivnice'],
  '13-radio': ['Veselý', 'Unavený'], '14-trap': ['Aktuálny', 'Znížený'], '14-ward': ['Dvere na balkón', 'Bránu na dvore'], '15-radio': ['Šetrí', 'Cvičí'],
  '16-trap': ['Na záchode', 'V čistiarni'], '16-ward': ['Jablká', 'Mandarínky'], '17-ward': ['V papučiach', 'V obleku'], '17-radio': ['Kto mu dlhuje peniaze', 'Kto ho naučil čítať'],
  '18-trap': ['Ambulanciu', 'Taxík'], '18-radio': ['Známy', 'Nebezpečný'], '19-ward': ['Uterák okolo pása', 'Šál na ruku'], '20-ward': ['Do hrnca', 'Do pohára'],
  '21-trap': ['Z penziónu', 'Z lotérie'], '21-radio': ['Všetko chváli', 'Všetko kupuje'], '22-trap': ['Dres', 'Kabelku'], '22-ward': ['Na streche stodoly', 'V kuchyni pri peci'],
  '23-ward': ['Šnúrky', 'Šatku'], '23-radio': ['Kávu', 'Polohu'], '24-trap': ['Skončil školu', 'Vyhral v lotérii'], '24-ward': ['V tanieri', 'V termoske'],
  '25-trap': ['Bilión', 'Milión'], '25-ward': ['Ponožky', 'Rukavice'], '26-trap': ['Novinový článok', 'Báseň'], '26-radio': ['Uspáva ho', 'Teší ho'],
  '27-ward': ['Podkúval kone', 'Predával kone na trhu'], '28-trap': ['Skontrolovať ho', 'Opraviť ho'], '28-ward': ['Predá ho na trhu', 'Roztaví ho na lyžice']
};
