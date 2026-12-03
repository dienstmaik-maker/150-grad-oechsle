// 150 Grad Öchsle: Zahlen. Alle Konstanten und Tabellen des Spiels. Seit 13.1 eigene Datei, vorher in index.html.
// Lädt vor kern.js und oberflaeche.js, alle Namen sind global.
'use strict';
/* ================= Daten ================= */
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const SORTEN={
  riesling:{name:'Riesling',farbe:'weiss',ertrag:4,zucker:0,preis:6,minL:18,maxL:360,reife:.12,sektStar:true},
  mueller:{name:'Müller-Thurgau',farbe:'weiss',ertrag:5.6,zucker:-4,preis:3,minL:6,maxL:96,reife:.05},
  silvaner:{name:'Silvaner',farbe:'weiss',ertrag:5,zucker:-2,preis:4,minL:6,maxL:120,reife:.07},
  spaetb:{name:'Spätburgunder',farbe:'rot',ertrag:3.8,zucker:2,preis:5.5,minL:12,maxL:180,reife:.10,sektStar:true},
  portug:{name:'Portugieser',farbe:'rot',ertrag:6,zucker:-5,preis:2.8,minL:3,maxL:48,reife:.04},
  troll:{name:'Trollinger',farbe:'rot',ertrag:5.6,zucker:-3,preis:3.2,minL:6,maxL:60,reife:.05}
};
// Version 11.4: Rebsorten in drei Rollen, nur in neuen Partien (S.rollen). Jedes Gebiet hat eine Menge-Sorte (ab Start), eine Sekt-Sorte (ab R_SORTE2)
// und eine Spitzen-Sorte (ab R_SORTE3). Die Sorten einer Rolle haben dieselben Werte und unterscheiden sich nur in Name und Farbe,
// gemessen werden also drei Profile statt 15 Sorten. Menge startet mit den Werten des alten Müller-Thurgau, Spitze mit denen des alten Rieslings,
// die Sekt-Sorte liegt dazwischen und ist als einzige Sekt-Star. Die sechs alten Sorten oben bleiben für Spielstände von vor 11.4 unberührt.
const ROLLEN={
  menge:{name:'Menge-Sorte',satz:'trägt viel und ist früh verkaufsreif',ertrag:5.6,preis:3,minL:6,maxL:96,reife:.05},
  sekt:{name:'Sekt-Sorte',satz:'gibt den Regional-Sekt',ertrag:5.05,preis:4.5,minL:9,maxL:144,reife:.08,sektStar:true},
  spitze:{name:'Spitzen-Sorte',satz:'trägt wenig, bringt die beste Qualität und reift lange',ertrag:4.44,preis:9,minL:18,maxL:360,reife:.12}
};
// 17 neue Kennungen für 15 Namen (Riesling und Silvaner gibt es in zwei Rollen). Kennungen nie umbenennen, sie stehen in Spielständen und ab 11.4 im Album.
const SORTEN_ROLLEN={
  me_mueller:['menge','Müller-Thurgau','weiss'],me_weissb:['menge','Weißburgunder','weiss'],me_silvaner:['menge','Silvaner','weiss'],me_dornf:['menge','Dornfelder','rot'],me_troll:['menge','Trollinger','rot'],
  se_elbling:['sekt','Elbling','weiss'],se_riesling:['sekt','Riesling','weiss'],se_graub:['sekt','Grauburgunder','weiss'],se_chard:['sekt','Chardonnay','weiss'],se_bacchus:['sekt','Bacchus','weiss'],se_schwarzr:['sekt','Schwarzriesling','rot'],
  sp_riesling:['spitze','Riesling','weiss'],sp_spaetb:['spitze','Spätburgunder','rot'],sp_scheu:['spitze','Scheurebe','weiss'],sp_gewuerz:['spitze','Gewürztraminer','weiss'],sp_silvaner:['spitze','Silvaner','weiss'],sp_lemb:['spitze','Lemberger','rot']
};
// Schalter für die Messung: 1 = neue Partien bekommen die Rollen. Mit 0 startet auch ein neues Spiel mit den alten Sorten (Lauf s114_alt).
const ROLLEN_NEU=1;
// Seit 13.3.1 (Bauplan 13.3, Maik 21.11.2026): eine Öchsle-Tabelle für alle sechs Gebiete. Der feste Wärme-Zuschlag warm wirkt nicht mehr,
// weder auf das Öchsle im Juni noch auf die Temperatur. warm bleibt nur als Schild (gebietArt: Warm, Mitte, Kühl). Das Wetter von Jahr zu Jahr bleibt.
// Seit 17.4.3 (Annahme 10 im Bauplan 17.4.3): die Schwellen aus Konzept 17 Teil 3 Abschnitt 3 (Kabinett 73, Spätlese 85, Auslese 105, Beerenauslese 125,
// Trockenbeerenauslese 150, Eiswein 125), der Tafelwein ohne Schwelle, EIS_OE_SCHWELLE (110) geht darin auf. Bis 17.4.2: tafel 50, kab 75, aus 95, Eiswein ab tafel.
// Der Qualitätswein (qba, 60) ist seit 17.4.3.4 als Schwelle raus. Die Stufe qba bleibt, weil jeder Sekt sie trägt (SEKT_GRUND).
const MIN_NORMAL={tafel:0,kab:73,spat:85,aus:105,ba:125,tba:150,eis:125};
// Boni je Gebiet, ohne Eintrag gilt 1 oder 0: preisF (Faktor auf jeden Preis), wettPlus (Punkte bei Wettbewerben),
// seit 6.0 (Schritt 3) ertragF (Faktor auf die Lese-Menge) und sektPreisF (Faktor auf den Sekt-Preis). Steckbrief und Gegner rechnen sie mit (regionF).
// Seit 13.4.1 (Bauplan 13.4, Maik 21.11.2026): jedes Gebiet hat einen Weg und genau eine Stärke und ein Problem. edelF, edelSpatF, edelAus und frost sind weg.
// Bis 17.4.1 (seit 17.4.2 raus): weg war der eigene Weg im Herbst der Spitzen-Sorte: edel (warm, Edelfäulnis bis November), frost (kühl, Eiswein bis Dezember), beide (Mitte, mit Tendenz).
// Neu dazu: aukPreisF (Faktor auf Startgebot und Gebote bei Auktionen), reifeF (Faktor auf den Wertzuwachs in der Flasche), festF (Faktor auf das Ansehen
// aus Festen), handLohnF (Faktor auf den Lohn der Erntehelfer, die von Hand lesen), aukF (Faktor auf die Chance einer Auktion).
// Seit 13.5.5 (Bauplan 13.5, Maik 21.11.2026): steil:1 heißt, Erntemaschine und Vollernter fahren dort nicht (Mosel). Düngerstreuer, Laubschneider und Abfüllanlage gehen überall.
// Der Aufschlag auf den Lohn der Handlese (handLohnF) steht an der Mosel seitdem neutral auf 1, sonst wäre sie doppelt bestraft. Die Konstante bleibt als Stellschraube für 14.2. spiel ist der Satz zur Spielweise, erst der Hinweis für die erste Partie.
// Seit 17.4.1.6 (Maik 01.12.2026, Entscheidung 6 im Bauplan 17.4.1): Die alten Gebiets-Boni oben (preisF, wettPlus, aukPreisF, reifeF, festF, handLohnF, aukF, steil)
// und das Feld warm sind weg, es gilt nur noch die Klimagruppe (klima) nach Konzept 17. ertragF 1,1 trägt jetzt Rheinhessen (+10 % Menge), die Mosel bekommt +10 % Ansehen in 17.6.4.
// Texte sind Seit 17.4.1.2: klima ist die Klimagruppe nach Konzept 17 Teil 1 Abschnitt 6 (Maik 01.12.2026, Frage 2 im Bauplan 17.4.1): warm, mittel oder kuehl.
const REGIONEN={
  mosel:{name:'Mosel',sorten:['riesling','mueller','spaetb'],klima:'mittel',text:'Steile Schieferhänge, Riesling-Land, mittleres Klima. Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders. Dafür ist an der Mosel alles Ansehen 10 % mehr wert.',min:MIN_NORMAL},
  rheingau:{name:'Rheingau',sorten:['riesling','spaetb','silvaner'],klima:'warm',text:'Berühmtes Riesling-Land mit warmem Klima. Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter. Dafür ist Eiswein schwer, weil der Winter selten richtig kalt wird.',min:MIN_NORMAL},
  rheinhessen:{name:'Rheinhessen',sorten:['mueller','silvaner','portug'],klima:'mittel',ertragF:1.1,text:'Silvaner-Land mit mittlerem Klima. Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders. Dafür trägt Rheinhessen als großes Weinbaugebiet 10 % mehr.',min:MIN_NORMAL},
  pfalz:{name:'Pfalz',sorten:['riesling','mueller','portug'],klima:'warm',text:'Warmes Land an der Weinstraße mit milden Wintern. Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter. Dafür ist Eiswein schwer, weil der Winter selten richtig kalt wird.',min:MIN_NORMAL},
  franken:{name:'Franken',sorten:['silvaner','mueller','spaetb'],klima:'kuehl',text:'Kühle Silvaner-Heimat mit kalten Wintern. Die Trauben sammeln langsamer Öchsle. Dafür bleiben die Trauben im kalten Herbst gesund, und der Eiswein, der König der Weine, gelingt hier am besten.',min:MIN_NORMAL},
  wuerttemberg:{name:'Württemberg',sorten:['troll','riesling','spaetb'],klima:'kuehl',text:'Kühles Rotwein-Land mit Trollinger und kalten Wintern. Die Trauben sammeln langsamer Öchsle. Dafür bleiben die Trauben im kalten Herbst gesund, und der Eiswein, der König der Weine, gelingt hier am besten.',min:MIN_NORMAL}
};
// Version 7.0 (Schritt I): Texte für den Steckbrief. stufe aus den Messungen von Schritt H (Präsident auf Mittel in der Mitte: Rheinhessen und Pfalz
// um Jahr 100, Rheingau und Mosel 108 bis 122, Franken und Württemberg 116 bis 117 mit großer Streuung und weniger Geld). Franken und Württemberg
// sind nach Maiks Wunsch die riskanten Eiswein-Gebiete für Könner. stil ist das Spielstil-Schild, sekt das Sekt-Potenzial (1 bis 3 Flaschen),
// lohnt und strat (zwei bis drei Schritte) stehen im Steckbrief bei "Neues Spiel" und unter "Dein Gebiet".
// Seit 13.4.1: Die Schilder leicht, mittel, riskant (stufe, stil, GEBIET_STUFE) sind weg. spiel ist der Satz zur Spielweise aus dem Bauauftrag,
// erst der Hinweis bei der Gebietswahl. Wortlaut seit 13.8, ebenso lohnt und strat.
// Seit 17.4.5 ohne die Sätze zu Wegen, Edelfäulnis und Eiswein je Gebiet (alter Wortlaut in _geschichte entwurf.md).
// Seit 17.4.1.6: spiel, lohnt und strat nennen statt der alten Boni die Klimagruppe, bei Mosel und Rheinhessen ihre 10 %.
// Plus der mittleren Gebiete als Satz für den Steckbrief (GEBIET_PLUS), die 10 % Ansehen der Mosel rechnet das Spiel erst ab 17.6.4.
const GEBIET_PLUS={mosel:['10 % mehr Ansehen','Alles Ansehen ist hier 10 % mehr wert.'],rheinhessen:['10 % mehr Menge','Die Reben tragen 10 % mehr.']};
// Seit 18.1.2 ohne strat: Die Partie spielt immer mit Rollen (S.rollen, ROLLEN_NEU), die Schritte stehen in GEBIET_ROLLEN.strat (gebietText).
const GEBIET_TEXT={
  mosel:{spiel:'Ausgewogen: edelsüße Weine und Eiswein gelingen beide ordentlich',sekt:3,lohnt:'Auf Riesling-Auslese setzen, Sekt in kühlen Jahren'},
  rheingau:{spiel:'Prädikatsweine gelingen leichter, Eiswein ist schwer',sekt:3,lohnt:'Riesling darf lange reifen'},
  rheinhessen:{spiel:'Ausgewogen: edelsüße Weine und Eiswein gelingen beide ordentlich',sekt:1,lohnt:'Auf große Mengen setzen'},
  pfalz:{spiel:'Prädikatsweine gelingen leichter, Eiswein ist schwer',erst:'Empfohlen für die erste Partie',sekt:2,lohnt:'Riesling darf lange reifen, auch als Sekt'},
  franken:{spiel:'Die Trauben sammeln langsamer Öchsle, dafür gelingt Eiswein am besten',sekt:1,lohnt:'Geduld, die Trauben reifen langsam'},
  wuerttemberg:{spiel:'Rotwein-Land, Eiswein gelingt hier am besten',sekt:2,lohnt:'Auf Rotwein setzen'}
};
// Version 11.4: Sorten nach Rollen je Gebiet (Menge, Sekt, Spitze, in dieser Reihenfolge kommen sie auch) und die zweite Fassung von lohnt und strat.
// REGIONEN_ROLLEN erbt alles andere vom Gebiet, eine umgestellte Zahl in REGIONEN gilt also für beide.
const GEBIET_ROLLEN={
  mosel:{sorten:['me_mueller','se_elbling','sp_riesling'],lohnt:'Auf Ansehen setzen',
    strat:['Müller-Thurgau trägt viel und ist nach 6 Monaten verkaufsreif, damit kommt am Anfang Geld rein.','Mittleres Klima: Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders. Dafür ist hier alles Ansehen 10 % mehr wert.','Der Elbling kommt als Weingutsbesitzer für den Sekt, der Riesling als Weinbaurat auf den Südhang.']},
  rheingau:{sorten:['me_weissb','se_riesling','sp_spaetb'],lohnt:'Das warme Klima nutzen, die Trauben reifen schnell',
    strat:['Weißburgunder trägt viel und ist nach 6 Monaten verkaufsreif, der Start ist entspannt.','Warmes Klima: Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter. Dafür ist Eiswein schwer, weil der Winter selten richtig kalt wird.','Der Riesling kommt als Weingutsbesitzer für den Sekt, der Spätburgunder als Weinbaurat auf den Südhang.']},
  rheinhessen:{sorten:['me_silvaner','se_graub','sp_scheu'],lohnt:'Viel ernten, die Reben tragen 10 % mehr',
    strat:['Silvaner trägt viel und bringt schon nach 6 Monaten Geld, der Start ist entspannt.','Mittleres Klima: Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders. Dafür trägt Rheinhessen als großes Weinbaugebiet 10 % mehr, also viel lesen und viel verkaufen.','Der Grauburgunder kommt als Weingutsbesitzer für den Sekt, die Scheurebe als Weinbaurat auf den Südhang.']},
  pfalz:{sorten:['me_dornf','se_chard','sp_gewuerz'],lohnt:'Das warme Klima nutzen, die Trauben reifen schnell',
    strat:['Dornfelder trägt viel und ist nach 6 Monaten verkaufsreif, damit kommt am Anfang Geld rein.','Warmes Klima: Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter. Dafür ist Eiswein schwer, weil der Winter selten richtig kalt wird.','Der Chardonnay kommt als Weingutsbesitzer für den Sekt, der Gewürztraminer als Weinbaurat auf den Südhang.']},
  franken:{sorten:['me_mueller','se_bacchus','sp_silvaner'],lohnt:'Geduld, am Ende lockt der Eiswein',
    strat:['Müller-Thurgau trägt viel und ist nach 6 Monaten verkaufsreif, damit kommt am Anfang Geld rein.','Kühles Klima: Die Trauben sammeln langsamer Öchsle. Dafür bleiben die Trauben im kalten Herbst gesund, und der Eiswein, der König der Weine, gelingt hier am besten.','Der Bacchus kommt als Weingutsbesitzer für den Sekt, der Silvaner als Weinbaurat auf den Südhang.']},
  wuerttemberg:{sorten:['me_troll','se_schwarzr','sp_lemb'],lohnt:'Rotwein-Land, am Ende lockt der Eiswein',
    strat:['Trollinger trägt viel und ist nach 6 Monaten verkaufsreif, damit kommt am Anfang Geld rein.','Kühles Klima: Die Trauben sammeln langsamer Öchsle. Dafür bleiben die Trauben im kalten Herbst gesund, und der Eiswein, der König der Weine, gelingt hier am besten.','Der Schwarzriesling kommt als Weingutsbesitzer für den Sekt, der Lemberger als Weinbaurat auf den Südhang.']}
};
const REGIONEN_ROLLEN={};
for(const r of Object.keys(REGIONEN)) REGIONEN_ROLLEN[r]=Object.assign(Object.create(REGIONEN[r]),{sorten:GEBIET_ROLLEN[r].sorten});
// Eignung der Rebsorte im Gebiet: 1 = sehr gut, .85 = gut, .7 = geht noch. Wirkt als Faktor auf die Qualitätspunkte.
const EIGNUNG={mosel:{riesling:1,mueller:.85,spaetb:.7},rheingau:{riesling:1,spaetb:.85,silvaner:.7},rheinhessen:{silvaner:1,mueller:.85,portug:.7},
  pfalz:{riesling:1,portug:.85,mueller:.7},franken:{silvaner:1,mueller:.85,spaetb:.7},wuerttemberg:{troll:1,riesling:.85,spaetb:.7}};
// Version 6.0 (Schritt 3): Sterne am Preis. Faktor je Stern der Sorte im Gebiet, zusätzlich zu den Qualitätspunkten, in preis, lotWert und leseWert.
// Die Gegner bekommen den Faktor für ★★★, weil sie mit ihrer besten Sorte rechnen. Neutral gestellt (1), abgestimmt wird in Schritt 4.
const STERN_PREIS_3=1, STERN_PREIS_2=1, STERN_PREIS_1=1;
// Von 13.3.5 bis 17.6.4.1 war ans das Ansehen bei der Anmeldung (Federweißer 3, Tafelwein 3, Qualitätswein 5, Kabinett 6, Spätlese 8, Auslese 14,
// Beerenauslese 22, Trockenbeerenauslese 34, Eiswein 28), seitdem gilt ANSEHEN17.wein je Weinstil und Pflegestufe (Abschnitt Konzept 17).
// Seit 14.5.1 (Annahme 24 im Bauplan 14.5): jury ist der Wert der Weinstufe bei der Jury (bis 14.4 als qp in den Qualitätspunkten), noch ungenutzt bis 14.5.7.
// Seit 14.5.4 (Entscheidungen 31 und 49): preis ist der Listenpreis bei 50 Punkten Qualität, die alten Preise mal 1,3 (bis 14.5.3: 3, 2,5, 4,5, 7, 10,5, 17, 38, 75, 60).
// Der Eiswein hat einen Preis, seine drei Wertstufen nach den Öchsle (EIS_WERT, Faktor 1, 1,3, 1,7) sind weg.
// Seit 17.4.5 ohne lese und edel je Stufe (Leseart und Edelfäulnis bis 17.4.2), welche Trauben ein Wein nimmt, steht in STIL_TRAUBEN (Abschnitt Konzept 17).
// Seit 17.6.3.1 ohne preis je Stufe, die Flaschenpreise stehen in PREIS17.flasche (Abschnitt Konzept 17). Bis dahin: Federweißer 3,90, Tafelwein 3,25,
// Qualitätswein 5,85, Kabinett 9,10, Spätlese 13,65, Auslese 22,10, Beerenauslese 52, Trockenbeerenauslese 110,50, Eiswein 91.
const STUFEN={
  feder:{name:'Federweißer',rang:0,jury:2,geb:0},
  tafel:{name:'Tafelwein',rang:1,jury:3,geb:0},
  qba:{name:'Qualitätswein',rang:2,jury:6,geb:0},
  kab:{name:'Kabinett',rang:3,jury:10,geb:60},
  spat:{name:'Spätlese',rang:4,jury:14,geb:90},
  aus:{name:'Auslese',rang:5,jury:18,geb:130},
  ba:{name:'Beerenauslese',rang:6,jury:24,geb:200},
  tba:{name:'Trockenbeerenauslese',rang:7,jury:30,geb:300},
  eis:{name:'Eiswein',rang:8,jury:28,geb:300}
};
// Seit 13.3.2 (Bauplan 13.3, Maik 21.11.2026): zwei Schlösser je Wein. Der Rang gibt ihn frei (FREI, Schlüssel wein_ und die Stufe), der Deckel muss reichen.
// Der Deckel wirkt schon übers Öchsle (oeGrenze). Wer mehr Öchsle hat, als sein Rang erlaubt, meldet die höchste erlaubte Stufe an. Die Auslese geht seitdem mit und ohne Edelfäulnis.
// WEIN_ROLLE: welche Stufen eine Rolle überhaupt machen darf. Die Menge-Sorte hat nie Edelfäulnis und keine Auslese, Auslese und höher gibt es nur von der Spitzen-Sorte.
// Die Sekt-Sorte macht keinen Stillwein, nur Sekt (seit 13.3.3, sektSorte). Sorten ohne Rolle (Messläufe mit ROLLEN_NEU=0) dürfen alles.
// Seit 17.4.3 (Annahmen 8 und 12 im Bauplan 17.4.3): ohne Qualitätswein, die Sekt-Sorte macht Sekt oder bei der Lese Tafelwein aus allen Trauben.
const WEIN_ROLLE={menge:['feder','tafel','kab','spat'],sekt:['tafel'],spitze:['feder','tafel','kab','spat','aus','ba','tba','eis']};
// Seit 14.4.1 (Bauplan 14.4 Zeitleiste): Ereignisse. Die Weinhandlung kommt LADEN_AB bis LADEN_BIS Jahre nach dem Gutsherrn, je Partie gewürfelt. Der Export kommt ohne Medaille
// EXPORT_SPAET Jahre nach dem Winzermeister. Die erste Auktion kommt frühestens AUK_ERST_AB und spätestens AUK_ERST_JAHRE Jahre nach dem Jungwinzer. Startwerte.
const LADEN_AB=3, LADEN_BIS=7, EXPORT_SPAET=5, AUK_ERST_AB=2;
// Seit 14.4.2 (Bauplan 14.4 Zeitleiste, Grundsatz der drei Sorten, Maik 24.11.2026): eine Tabelle für alle Freischaltungen, jede hängt an genau einer Sache.
// Leitsatz: Der Rang gibt Rechte, das Leben bringt Gelegenheiten, die Arbeit bringt Lohn. Bis 14.2 gab es dazu Rang plus Abstand, Pflegestufe (pfl) und Fläche (ha).
// 1. Am Rang: r ist der Rang (Index in RAENGE), frei ab dem Monat des Aufstiegs. bis ist der Rang, ab dem es wieder weg ist.
// 2. Verdient: tat ist eine Tat des Spielers (S.taten, tatMerk in kern.js), sie zählt einmal und bleibt (Annahme 19). qba: der erste Qualitätswein
//    (oder höher) ist angemeldet, medaille: jede Medaille bei der Landesprämierung, sekt: die erste Flasche Sekt liegt fertig im Sektkeller.
// 3. Ereignis (ev): kommt unangekündigt ab Jahre nach dem Aufstieg in den Rang r (S.rangMon). Ein ab als Liste [von, bis] wird je Partie fest gewürfelt
//    (fest Thema 14). Hat ein Ereignis auch eine Tat, kommt es mit der Tat oder spätestens als Ereignis (der Export). Der Rangtext nennt Ereignisse nicht vorab.
// Nur die Manager hängen bis zur Etappe für Köpfe und Helfer noch an Rang plus Abstand (r und ab ohne ev, Annahme 28), ihr Abstand steht weiter im Rangtext.
// name steht im Rangtext der Manager und in freiText, bote ist die Zeile im Winzerboten, wenn Verdientes, ein Ereignis oder ein Manager nach dem Abstand kommt.
// Beim Export gibt es zwei Zeilen: bote mit der Medaille, boteEv als Ereignis. Neue Zeilen sind
// Beerenauslese und Eiswein kommen nur über den Weg des Gebiets im Herbst (weg_eigen), die Trockenbeerenauslese nur über das Wagnis (weg_tba), dazu der fremde Weg (weg_fremd).
// Feder-, Tafel- und Qualitätswein gelten für jede Rolle, die sie machen darf. laub_hand ist der Laubschnitt von Hand, masch_laub nur noch die Maschine.
// hintertuer ist seit 14.4.6 gebaut, presse (Rang 9, seit 14.5) ist seit 17.6.2.1 weg (Annahme 4). ausduennen seit dem Nachtrag zu 14.5.2 am Gutsherrn (Annahme 32).
// Seit 17.4.3 (Annahme 9 im Bauplan 17.4.3): Die Wege des Gebiets sind Weinstufen am Rang, an denselben Rängen wie bisher: Beerenauslese und Eiswein mit dem
// Verbandsvorstand (bis dahin eigener Weg, Rang 7), Trockenbeerenauslese mit dem Vizepräsidenten (bis dahin Wagnis, Rang 8). Der fremde Weg (Rang 8) fällt weg,
// der Qualitätswein (Rang 1) auch. Die Kellerhelfer kommen mit dem ersten angemeldeten Wein als Jungwinzer (Tat wein1, Frage 3, Antwort A).
const FREI={wein_feder:{r:0},wein_tafel:{r:0},wein_kab:{r:2},wein_spat:{r:3},wein_aus:{r:7},wein_ba:{r:7},wein_eis:{r:7},wein_tba:{r:8},
  makler:{r:1},auktion:{r:1},spende:{r:2},auktion_oft:{r:2},land:{r:3},laub_hand:{r:3},
  sorte_sekt:{r:4},sektkeller:{r:4},weinfest:{r:4},hintertuer:{r:4},ausduennen:{r:5},sorte_spitze:{r:6},botschafter:{r:6},bund:{r:7},hoffest:{r:7},kontrolle:{r:8},
  // Stufen der Leute: Erntehelfer am Rang, Lagerarbeiter Stufe 2 am Rang (Annahme 26), Stufe 1 und 3 verdient. Eine höhere Stufe bringt die fehlenden mit,
  // Leute fallen nie zurück (S.leuteSt). Namen und Arbeiten bleiben bis zur Etappe für Köpfe und Helfer, wie sie sind.
  helfer1:{r:1},helfer2:{r:3},helfer3:{r:5},lagerarb1:{tat:'wein1'},lagerarb2:{r:2},lagerarb3:{tat:'sekt'},
  // Seit 14.7.2 (Bauplan 14.7, Annahmen 1 bis 3): zwei Köpfe, jede Stufe kommt genau mit ihrem Rang, ohne Abstand. Der Kellermeister ist kein Kopf mehr.
  // Die Rangmeldung nennt sie (RAENGE.neu). Seit 18.1.2 ohne bote (auch der Düngerstreuer), der Winzerbote meldet Einträge ohne ab, tat und ev nicht (boteArt).
  mgr_handel1:{r:2,name:'die Handels-Managerin'},
  mgr_handel2:{r:4,name:'Stufe 2 für die Handels-Managerin'},
  mgr_handel3:{r:6,name:'Stufe 3 für die Handels-Managerin'},
  mgr_weingut1:{r:3,name:'der Weingut-Manager'},
  mgr_weingut2:{r:4,name:'Stufe 2 für den Weingut-Manager'},
  mgr_weingut3:{r:5,name:'Stufe 3 für den Weingut-Manager'},
  masch_duenger:{r:2,name:'der Düngerstreuer'},
  masch_klein:{r:3},masch_abfuell:{r:3,name:'die Abfüllanlage'},masch_gross:{r:5},masch_abfuell2:{r:6,name:'der Ausbau der Abfüllanlage'},masch_laub:{r:7,name:'der Laubschneider'},
  // Die Sektanlage kommt mit dem ersten eigenen Sekt, zusammen mit Lagerarbeiter Stufe 3. Preis und Wirkung bleiben.
  sekt_anlage:{tat:'sekt',name:'die Degorgier- und Abfüllanlage im Sektkeller',bote:'🍾 Für deinen Sektkeller gibt es jetzt die Degorgier- und Abfüllanlage. Mit ihr kostet jede Flasche Sekt weniger, ausbauen kannst du sie in der Kellerei.'},
  // Ereignisse: Export mit der ersten Medaille, sonst EXPORT_SPAET Jahre nach dem Winzermeister. Weinhandlung LADEN_AB bis LADEN_BIS Jahre nach dem Gutsherrn.
  // Die Spitzenlage kommt einmal, im ersten Auktionsmonat 10 Jahre nach dem Weinbaurat (seit 13.4.9).
  export:{tat:'medaille',r:3,ab:EXPORT_SPAET,ev:1,name:'der Exporthandel',bote:'🚢 Deine Medaille hat sich herumgesprochen: Händler aus dem Ausland fragen nach deinem Wein. Der Export ist offen, er zahlt mehr, vor allem für die guten Stufen.',
    boteEv:'🚢 Ein Händler aus dem Ausland klopft an und will deinen Wein. Der Export ist offen, er zahlt mehr, vor allem für die guten Stufen.'},
  laden:{r:5,ab:[LADEN_AB,LADEN_BIS],ev:1,name:'die eigene Weinhandlung',bote:'🏪 Ein Laden in der Stadt wird frei, und du bekommst den Schlüssel. Ab jetzt hast du eine eigene Weinhandlung, das Regal füllst du im Weinhandel.'},
  spitzenlage:{r:6,ab:10,ev:1,name:'die Spitzenlage unter dem Hammer'}};
// Bis 17.4.2 (seit 14.6.2, Prüfregel A2, Maik 25.11.2026): Weine ohne eigenen Eintrag in FREI hingen am Rang ihres Wegs, so wie es oben steht: Beerenauslese und Eiswein
// am eigenen Weg des Gebiets oder am fremden Weg, die Trockenbeerenauslese an weg_tba. Bis 14.6.1 fragte die Anmeldung nach wein_ba, wein_eis und wein_tba,
// die es nicht gibt, und bekam "frei". Ein Schlüssel ohne Eintrag ist seit 14.6.2 gesperrt (frei in kern.js).
// STUFE_WEG ist seit 17.4.3 weg, jede Weinstufe hat ihren Schlüssel wein_ in FREI.
// Wann etwas Verdientes oder ein Ereignis kommt, für freiText.
const TAT_TEXT={wein1:'mit deinem ersten angemeldeten Wein ab Tafelwein, sobald du Jungwinzer bist',medaille:'mit deiner ersten Medaille bei der Landesprämierung',sekt:'mit deinem ersten eigenen Sekt'};
const EV_TEXT={export:'mit deiner ersten Medaille bei der Landesprämierung, sonst irgendwann ab dem Rang {rang}',laden:'irgendwann ab dem Rang {rang}, wenn in der Stadt ein Laden frei wird',spitzenlage:'irgendwann ab dem Rang {rang}'};
// Seit 13.5.1: Stufen der Erntehelfer und Lagerarbeiter, was sie je Stufe können, die Zeile im Winzerboten je Stufe und die kleine Geschichte des ersten Menschen der Gruppe.
// Sie steigen von selbst auf, ohne Kauf und ohne höheren Lohn. Wortlaut seit 13.8.
// Seit 13.5.8 (Maik 22.11.2026, Entscheidung 7): Die Erntehelfer düngen, sobald der Boden auf HELFER_DUENG Prozent fällt (vorher 70), damit der Jahresschnitt
// sicher über BODEN_GUT bleibt und der Boden-Zähler wie bei einem guten Spieler steigt. Startwert, gemessen in 13.5.8 gegen den Test-Spieler.
// Lagerarbeiter Stufe 3 kommt seit 14.4.2 mit dem ersten eigenen Sekt (bis 14.2 mit dem Rebstock der Sekt-Sorte), bis dahin macht der Spieler den Sekt von Hand.
const HELFER_DUENG=80;
// Seit 14.2.3: Erntehelfer schneiden und düngen ab Stufe 1, wenn du es abgibst, mit dem Zuwachs ihrer Stufe (ZUWACHS).
// Seit 14.4.3: Die Stufen der Erntehelfer haben eigene Namen (stufen)
// Seit 14.7.3 (Bauplan 14.7, Annahme 20): Aus den Lagerarbeitern werden die Kellerleute mit Kellerhelfern, Kellergesellen und Kellermeister, der Schlüssel lagerarb bleibt.
// Kellerhelfer keltern und warten die Maschinen (Annahme 21), Kellergesellen füllen ab, der Kellermeister macht den Sekt. Neue Texte sind
// Seit 14.7.4 (Annahme 22): Draußen bringt jede Stufe eine neue Arbeit, Winzergesellen den Laubschnitt, Rebmeister das Ausdünnen.
// Seit 17.8.5 (Bauplan 17.8.5, Annahme 4): draußen in weiblicher Mehrzahl (Entscheidung "Draußen arbeiten Frauen, drinnen Männer"), drinnen männlich.
const LEUTE_ST={helfer:{name:'Erntehelferinnen',stufen:['Erntehelferinnen','Winzergesellinnen','Rebmeisterinnen'],kann:['lesen, düngen und schneiden, beim Schnitt halten sie nur den Stand','dazu der Laubschnitt, beim Schnitt halber Zuwachs','dazu das Ausdünnen und das Nachpflanzen, beim Schnitt fast wie du']},lagerarb:{name:'Kellerleute',stufen:['Kellerhelfer','Kellergesellen','Kellermeister'],kann:['keltern und die Maschinen warten','abfüllen und Etiketten kleben','den Sekt machen']}};
const LEUTE_BOTE={helfer:['🧑‍🌾 Ab jetzt schneiden und düngen Erntehelferinnen jeden Weinberg auf Automatik, nur deinen Chef-Weinberg machst du selbst. Sie halten aber nur den Stand. Hast du noch keine, kommt die erste, sobald deine Familie die Reben nicht mehr allein schafft.','✂️ Aus deinen Erntehelferinnen sind Winzergesellinnen geworden: Beim Schnitt bringen sie halben Zuwachs, dazu machen sie den Laubschnitt auf Automatik.','🌱 Aus deinen Winzergesellinnen sind Rebmeisterinnen geworden: Sie schneiden fast wie du, dünnen auf Automatik aus und pflanzen nach. Die Reben dafür kauft dein Weingut-Manager.'],
  lagerarb:['🛢️ Dein erster Wein ist angemeldet. Ab jetzt keltern deine Kellerhelfer und warten nach der Lese die Maschinen.','🍾 Aus deinen Kellerhelfern sind Kellergesellen geworden: Ab jetzt füllen sie ab und kleben die Etiketten.','🥂 Dein erster Sekt ist fertig. Ab jetzt macht dein Kellermeister den Sekt, Verfahren und Hefezeit wählst du.']};
const LEUTE_ERST={helfer:'🧑‍🌾 Der alte Winzer bringt eine junge Frau aus dem Dorf mit, die jeden Hang hier seit der Kindheit kennt. „Die weiß, wo der Dünger hingehört“, sagt er. Das ist deine erste Erntehelferin.',
  lagerarb:'🛢️ Der alte Winzer kommt mit einem großen, stillen Mann durchs Hoftor. „Der kann anpacken. Und er redet wenig.“ Das ist dein erster Kellerhelfer.'};
const LESE={reif:'nur reife Trauben',ueber:'nur überreife Trauben',alles:'reife und überreife'};
const WETTER={sonnig:['☀️','sonnig'],mild:['⛅','mild'],regen:['🌧️','Regen'],kalt:['🌥️','kalt'],frost:['❄️','Frost']};
// Boden: verliert jeden Monat BODEN_MONAT Punkte (in einem Regenmonat BODEN_REGEN) und mit jeder Lese 4. Einmal Düngen bringt 30, erlaubt sind drei Mal im Jahr.
// Seit 11.5 (Teil D, Maik 20.11.2026): Die Anzeige zeigt 4.000 Reben je Hektar statt 1.000. Im Spielstand und in der Rechnung bleibt alles, wie es ist,
// nur Zahl, Preis und Ertrag je Rebe rechnen bei der Anzeige mit STOCK_F um. So ändert sich am Geld nichts, und alte Spielstände brauchen keinen Umbau.
const STOCK_F=4; const HA_REBEN=1000, FASS_PREIS=1.2, FLASCHE_PREIS=.35, DUENGER_HA=250, BODEN_MONAT=3, BODEN_REGEN=5;
// Seit 18.1.3 (Bauplan 18.1.3 Annahme 6): Zahlen aus den Zahlen-Sätzen des Spielführers, die die Logik bis dahin als Ziffer hatte, gleiche Werte.
// FASS_SCHRITT Liter je Fass-Kauf (fassKaufFuer), FASS_MAX Monate im Fass, ab denen ein Wein verdirbt (lotRest, verfallListe), START_FLASCHEN leere Flaschen
// beim Start (neuesSpiel), TAFELWEIN_RUHE Monate, die Tafelwein und Qualitätswein in der Flasche ruhen, FEDER_HALTBAR Monate, die Federweißer hält
// (lagerBasis), DISPO_ZINS Zinsen je Monat auf ein Konto im Minus (monatWeiter), DUENG_GELB Boden in Prozent, ab dem Düngen ansteht (aufgaben, e1-09).
const FASS_SCHRITT=500, FASS_MAX=7, START_FLASCHEN=3000, TAFELWEIN_RUHE=2, FEDER_HALTBAR=3, DISPO_ZINS=.01, DUENG_GELB=70;
// Seit 14.7.4 (Bauplan 14.7, Annahme 10): Bodenstand in Prozent je Weinberg, BODEN_START beim Start (wie bis 14.7.3 der Stand fürs Gut), höchstens DUENG_MAX Düngungen
// je Weinberg und Jahr (bis 14.7.3 drei fürs Gut). Gezahlt wird DUENGER_HA je Hektar des Weinbergs.
const BODEN_START=80, DUENG_MAX=3;
// Seit 13.2.1 (Bauplan 13.2, Maik 21.11.2026): Boden-Stufen für das ganze Weingut, auch für neu gekauftes Land. Am Jahresende zählt ein Bodenschnitt
// ab BODEN_GUT Prozent als gutes Jahr (S.bodenZ +1), ein schlechtes zählt 0, der Boden fällt nie. Die Stufe S.bodenSt steigt, sobald der Zähler
// ihre Schwelle in BODEN_SCHWELLE erreicht. Je Stufe BODEN_ST_OE Grad mehr Deckel (ab 13.2.3) und BODEN_ST_MENGE mehr Menge.
// Startwerte, Stellschrauben für 14.2.
// Seit 14.2.5: BODEN_SCHWELLE in Bodenpunkten je Lage (bis 14.2.4 gute Bodenjahre 0, 10, 37, 85), höchstens BODEN_MAX Punkte (Annahme von Claude, wie EP_MAX).
const BODEN_STUFEN=['Rohboden','Fruchtboden','Gutsboden','Terroir'], BODEN_SCHWELLE=[0,10,40,90], BODEN_MAX=100, BODEN_GUT=90, BODEN_ST_MENGE=.05;
// Seit 14.2.6 (Entscheidungen 24 und 28): Der Boden hebt den Deckel nicht mehr (BODEN_ST_OE 0, bis 14.2.5: 4, seit 17.4.5 ganz raus). Seit 14.5.2 gibt der Boden seine Qualität gleitend (QUAL_BODEN).
// Seit 13.2.2 (Bauplan 13.2): Rebpflege je Sorte (f.pflSt, Zähler f.pflZ), das Rebalter mit Jungreben ist weg. Am Jahresende zählt eine Sorte mit Reben,
// die bis Ende April geschnitten wurde (f.schnitt), PFLEGE_GUT, sonst geht der Zähler um PFLEGE_PATZER zurück, höchstens bis 0. Die Stufe ist die höchste
// Schwelle in PFLEGE_SCHWELLE, die der Zähler erreicht, sie fällt also erst, wenn er darunter rutscht. Neue Reben übernehmen die Stufe ihrer Sorte.
// Menge: früher trug der Setzling SETZ_MENGE nach seinem Zählerstand, ab Rebstock galt PFLEGE_MENGE je Rolle, seitdem STUFE_MENGE (weiter unten).
// Preisbonus PFLEGE_PREIS je Stufe (bis 14.5.3 nur bei der Spitzen-Sorte), je Stufe PFLEGE_ST_OE Grad mehr Deckel (ab 13.2.3).
const PFLEGE_STUFEN=['Jungrebe','Rebstock','Premier Cru','Grand Cru'], PFLEGE_SCHWELLE=[0,5,12,20], PFLEGE_GUT=1, PFLEGE_PATZER=2;
// Seit 14.2.6 (Entscheidung 24, Annahme 14): Die Pflege hebt den Deckel nicht mehr (PFLEGE_ST_OE 0, bis 14.2.5: 4, seit 17.4.5 ganz raus), PFLEGE_PREIS steht auf 0 (bis 14.2.5: 0, 0, 5, 15 Prozent).
// Bis 17.6.6.6 standen hier noch SETZ_MENGE (0,4, 0,48, 0,55, 0,63, 0,7) und PFLEGE_MENGE (Menge- und Sekt-Sorte 1, 1, 1, Spitzen-Sorte 1, 0,9, 0,8), beide rechnete
// das Spiel nicht mehr, seit STUFE_MENGE gilt (Nachrechnung in 17.6.6.2, Bauplan 17.6.6 Annahme 7). Die alten Prüfskripte _p1454.js nennen PFLEGE_MENGE noch.
// Von 14.5.4 bis 17.6.3.1: Grand Cru 15 Prozent mehr Preis (PFLEGE_PREIS 0, 0, 0, 0,15). Seit 17.6.3 steckt Grand Cru nur in den Qualitätspunkten (PREIS17.qual).
// DECKEL_BASIS steht seit dem Nachtrag zu 14.5.4 beim Klima je Weinberg (unten, Abschnitt 14.5).
// Seit 13.2.4 (Bauplan 13.2): Rebschnitt von Hand je Sorte von Januar bis SCHNITT_BIS (3 = April), SCHNITT_HA Euro je Hektar der Sorte, so viel wie das Düngen.
// Wer bis Ende April schneidet, hat ein gutes Pflegejahr (13.2.2). Die Abgabe an die Erntehelfer kommt in 13.5.
const SCHNITT_HA=DUENGER_HA, SCHNITT_BIS=3;
// Seit 13.2.5 (Bauplan 13.2): Stufen auf der Flasche. Ab Pflegestufe NAME_PFLEGE_AB (Premier Cru) steht sie im Weinnamen, ab Boden-Stufe NAME_BODEN_AB (Terroir)
// der Zusatz "vom Terroir", höchstens diese zwei Zusätze. Festgehalten bei der Lese (l.pfl, l.bst), keine neuen Felder auf dem Siegelbrett, keine neuen Klassen.
const NAME_PFLEGE_AB=2, NAME_BODEN_AB=3;
// Reben-Abnutzung: Zum Jahreswechsel geht je Sorte ein Teil der Reben ein. VERLUST nennt je Stufe [ab Bodenschnitt, von Prozent, bis Prozent].
// Frost kommt obendrauf: zwei Frostmonate im Winter (Januar, Februar, Dezember) FROST_2 Punkte, drei FROST_3, Spätfrost zur Blüte SPAETFROST.
// Der Rebenpreis schwankt von Januar bis März um REBEN_SCHWANK. STEUER gilt für dich und die Gegner, GEGNER_ABNUTZ ist ihr Nachpflanzen je Hektar und Jahr.
const VERLUST=[[70,0,1],[50,4,7],[35,7,11],[0,12,18]], FROST_2=2, FROST_3=4, SPAETFROST=2, REBEN_SCHWANK=.3, STEUER=.2, GEGNER_ABNUTZ=150;
// ===== Seit 14.2 (Bauplan 14.2 Pflege, Erziehungsform und Boden, 23.11.2026). Alle Zahlen sind Startwerte, gemessen wird in Meilenstein 15.
// Bestehende Konstanten, die in 14.2 neue Werte bekommen, ändern sich in ihrer Unteretappe: VERLUST (erste Zeile 0 bis 1 Prozent) und
// PFLEGE_STUFEN (Jungrebe) in 14.2.2, FREI.helfer2 (Premier Cru der Menge-Sorte) in 14.2.3, BODEN_SCHWELLE (0, 10, 40, 90 Punkte) in 14.2.5,
// DECKEL_BASIS (90, 90, 104), BODEN_ST_OE und PFLEGE_ST_OE (0), BODEN_ST_QP (Liste), LAUB_QP (5) und PFLEGE_PREIS (0) in 14.2.6.
// Entwicklungspunkte je Weinberg (f.ep): 0 bis EP_MAX, Premier Cru ab EP_PREMIER, Grand Cru ab EP_GRAND, Rebstock nach EP_REBSTOCK_JAHRE Chef-Jahren
// der Form (Flachbogen 7,5, Kordon 9, Einzelpfahl 12 Punkte, Kordon bis 17.6.1 7,5).
const EP_MAX=100, EP_GRAND=90, EP_REBSTOCK_JAHRE=3; // EP_PREMIER steht seit 17.6.1 im Abschnitt Konzept 17 (Rebschnitt), 45 Punkte
// Erziehungsform je Weinberg: Punkte je Jahr mit dem Chef (ep), Rebschnitt je Hektar in der Erziehung bis Rebstock (haErz) und danach (ha),
// Maschine (masch: 1 jede Erntemaschine, 'voll' nur der Vollernter, 0 nie). Seit 14.5.3 (Entscheidungen 30, 32, 39, 40 und 42) gilt jede Form für jede Sorte
// (bis 14.4 der Einzelpfahl nur für die Spitzen-Sorte mit nur, der Kordon mit Maschine ab Rebstock).
// Seit 14.5.1 (Bauplan 14.5, Entscheidungen 30, 32 und 39): qual Punkte der Form in der Qualität, menge Anteil der Menge für jede Sorte,
// schutz am Kordon der Anteil, den Spätfrost noch kostet (formSchutz, bis 17.4.1 auch Regen im Oktober). qual seit 14.5.2, menge und schutz seit 14.5.3.
// Seit 17.6.1 (Teil 2 Abschnitt 3, Bauplan 17.6.1 Annahme 1): Kordon ep 3,0 (bis 17.6.1 2,5), siehe Abschnitt Konzept 17 (Rebschnitt).
const FORMEN={flach:{name:'Flachbogen',ep:2.5,haErz:250,ha:250,masch:1,qual:5,menge:1},kordon:{name:'Kordon',ep:3,haErz:500,ha:375,masch:'voll',qual:10,menge:.95,schutz:.5},pfahl:{name:'Einzelpfahl',ep:4,haErz:750,ha:750,masch:0,qual:15,menge:.9}};
// Empfohlene Form je Rolle für den alten Winzer, die Vorauswahl in den Lehrjahren und den Test-Spieler (Annahme 11).
const FORM_PASST={menge:'flach',sekt:'kordon',spitze:'pfahl'};
// Seit 14.5.3: Wetterverluste, die der Kordon zur Hälfte abfängt (FORMEN.kordon.schutz, Annahme 9): Spätfrost lässt SPAETFROST_MENGE der Menge
// (bis 14.5.2 als Zahl in wachse). Bis 17.4.1 auch Regen im Oktober (REGEN_OKT_MENGE), seit 17.4.2 schützt der Kordon nur noch vor Spätfrost.
const SPAETFROST_MENGE=.7; // REGEN_OKT_MENGE (.9) ist seit 17.4.2 weg, Regen kostet jetzt je Woche (KARTE_WIRKUNG)
// FORM_WIRKUNG (Menge und Qualität je Rolle und Form) ist seit 14.5.3 weg, die Menge steht in FORMEN.menge, die Qualität in FORMEN.qual.
// Wirkung je Pflegestufe für alle Rollen gleich: Jungrebe, Rebstock, Premier Cru, Grand Cru. Ersetzen PFLEGE_MENGE, SETZ_MENGE und PFLEGE_QP.
const STUFE_MENGE=[.5,1,1,1]; // Grand Cru seit 17.7.4 1 statt 0,9 (Maik 01.12.2026, Frage 1 A im Bauplan 17.7.4: der Mengenabschlag war nur mit dem 15-Prozent-Aufschlag gedacht, der seit 17.6.3 weg ist)
 // STUFE_QPF ist seit 14.5.2 weg, die Pflege zählt in der Qualität über QUAL_PFLEGE_AB und QUAL_PFLEGE_EP
// Zuwachs nach dem, der schneidet oder düngt: der Chef ganz, Erntehelfer je Stufe (Index 1 bis 3).
const ZUWACHS={chef:1,helfer:[0,0,.5,.9]};
// Anteil der Punkte aus dem Rebschnitt und aus einem guten Bodenjahr (9 zu 1, Startwert nach Entscheidung 37). Chef-Grenze vorbereitet, 3 heißt keine.
// Seit 14.4.3 (Entscheidungen 12, 15 und 17): Der Rebschnitt zählt ganz für die Rebe (EP_SCHNITT 1, EP_BODEN 0, bis 14.2 0,9 und 0,1), die Chef-Grenze ist 1
// (bis 14.2 3, keine Grenze, Maik 01.12.2026 Frage 3 im Bauplan 17.6.1: bleibt 1). Wie der Chef zugeteilt wird, sagt CHEF_RAT (ganz unten).
// Verwildern und Premier Cru stehen seit 17.6.1 im Abschnitt Konzept 17 (Rebschnitt). GC_HALTEN (1) ist seit 17.6.1 weg.
const EP_SCHNITT=1, EP_BODEN=0, CHEF_SCHNITT_MAX=1;
// Bodenpunkte je Lage und gutem Jahr, wenn der Chef düngt (Entscheidung 39).
const BODEN_PUNKTE={einfach:1.5,hoehe:2,sued:3.5};
// ANS_JE_QP (1 Ansehen je 10 Punkte Qualität bei der Anmeldung, seit 14.5.6, bis dahin 5) ist seit 17.6.4.1 weg, die Qualität zählt über die Pflegestufe (ANSEHEN17.wein).
// Seit 17.4.1.4 kommen die Jahrhundertjahre aus dem Jahrgang (JH_PHASEN und JH_PAUSE im Abschnitt Konzept 17). JH_ERST 91 und JH_STREU 2 sind weg.
// Laubschnitt von Hand LAUB_HAND_HA Euro je Hektar. Die Skala der Qualitätspunkte (QP_MIN, QP_MAX, QP_MAX_JH, JH_ZUSCHLAG, SONNE_QP_MAX) ist seit 14.5.2 weg.
const LAUB_HAND_HA=500;
// Seit 14.5.5 (Entscheidungen 19 und 34, Bauplan 14.5): der dritte Schlüssel je Wein, so viele Punkte Qualität braucht die Weinstufe (pruefeQualitaet).
// Bis 14.5.4 war es der Anspruch aus 14.2.6 (Entscheidung 32: 0, 0, 15, 30, 40, 50, 60, 70, Eiswein 50), ausgeschaltet mit ANSPRUCH_PREIS und ANSPRUCH_ANS 0, beide sind weg.
const ANSPRUCH={feder:0,tafel:5,qba:10,kab:25,spat:40,aus:55,ba:70,tba:85,eis:70};
// Seit 14.2.4: Texte zur Erziehungsform und zum Laubschnitt von Hand.
const FORM_RAT={menge:'Der alte Winzer rät zum Flachbogen: „Der trägt viel, der Schnitt ist billig, und die Maschine darf lesen. Genau das will die Menge-Sorte.“',
  sekt:'Der alte Winzer rät zum Kordon: „Am Kordon hängen die Trauben gleichmäßig und luftig, das gibt den feinsten Sekt. Er ist teurer im Schnitt und hält Spätfrost und Herbstregen besser aus. Lesen darf ihn nur der Vollernter, bis dahin liest die Hand.“',
  spitze:'Der alte Winzer rät zum Einzelpfahl: „Jeder Stock steht für sich, das gibt wenig Menge, aber die besten Trauben, und am Pfahl wächst der Weinberg am schnellsten zum Grand Cru.“'};
const FORM_PFAHL_HAND='Am Einzelpfahl liest du immer von Hand, eine Maschine passt nicht in den Weinberg.';
const FORM_WAHL_SATZ='Die Form wählst du einmal für den Weinberg. Wer später umstellt, fängt mit der Erziehung von vorn an.';
// Seit 14.5.3 (Annahme 11): Maschinen-Regel im Fenster der Formwahl (Lehr- und Gesellenjahre) und im Weinkompendium.
const FORM_MASCH_SATZ='Den Flachbogen darf jede Erntemaschine lesen, den Kordon nur der Vollernter, den Einzelpfahl nie eine Maschine.';
const FORM_VORAUS='Vorausgewählt ist die Form, die der alte Winzer empfiehlt. Du kannst sie ändern.';
// Seit 14.2.5: Winzerbote, wenn eine Lage eine neue Boden-Stufe erreicht.
const BODEN_LAGE_BOTE='🌱 {lage}: Der Boden ist jetzt {stufe}.';
const VERSION='18.1';   // seit 18.1.6.3 der fertige Meilenstein 18.1 (Versionsregel, geht vorab online mit 18.1.7), seit 18.1.5.5 die Etappe 18.1.5, seit 18.1.4.5 die Etappe 18.1.4, seit 18.1.3.5 die Etappe 18.1.3, seit 18.1.2.5 die Etappe 18.1.2, seit 17.9.5 der fertige Meilenstein 17.9 (Versionsregel), seit 17.9.9.5 die Etappe 17.9.9, seit 17.9.8.6 die Etappe 17.9.8, seit 17.9.7.7 die Etappe 17.9.7, seit 17.9.1.8 die Etappe 17.9.1, seit 17.8.8.9 der fertige Meilenstein 17.8, seit 17.8.7.8 die Etappe 17.8.7, seit 17.8.5.5 die Etappe 17.8.5, seit 17.8.4.6 die Etappe 17.8.4, seit 17.8.3.6 die Etappe 17.8.3, seit 17.8.2.7 die Etappe 17.8.2 (Regel 13 der Meilenstein-Notiz 17.8), davor 17.7 seit 17.7.9.9 wieder der Meilenstein (während 17.7.9.9 kurz 17.7.9), seit 17.7.9.8 wieder der Meilenstein 17.7 (während 17.7.9.8 kurz 17.7.9), seit 17.7.9.4 wieder der Meilenstein 17.7, seit 17.7.9.1 die Etappe 17.7.9, seit 17.7.7.9 der Meilenstein 17.7 (Regel 15 der Meilenstein-Notiz 17.7), seit 17.7.8.6 die Etappe 17.7.8, seit 17.7.5.2 die Etappe 17.7.5, seit 17.7.4.4 die Etappe 17.7.4 (Regel 15 der Meilenstein-Notiz 17.7), seit 17.6.7 der Meilenstein 17.6, seit 17.6.6.6 die Etappe 17.6.6, seit 17.6.5.6 die Etappe 17.6.5, seit 17.6.4.5 die Etappe 17.6.4, seit 17.6.3.5 die Etappe 17.6.3, seit 17.6.2.5 die Etappe 17.6.2, seit 17.6.1.5 die Etappe 17.6.1 (Regel 12 der Meilenstein-Notiz 17.6), seit 17.5.6.6 der fertige Meilenstein 17.5 (Regel 14), seit 17.5.5.6 die Etappe 17.5.5, seit 17.5.4.5 die Etappe 17.5.4, seit 17.5.3.6 die Etappe 17.5.3, seit 17.5.2.7 die Etappe 17.5.2, seit 17.5.1.6 die Etappe 17.5.1 (Regel 14 der Meilenstein-Notiz 17.5), seit 17.4.6.6 der fertige Meilenstein 17.4 (Regel 12), seit 17.4.5.5 die Etappe 17.4.5, seit 17.4.4.7 die Etappe 17.4.4, seit 17.4.3.6 die Etappe 17.4.3, seit 17.4.2.6 die Etappe 17.4.2 (Regel 12 der Meilenstein-Notiz 17.4), seit 17.4.1.9 die Etappe 17.4.1 (Bauplan 17.4.1, Versionsregel), seit 17.3.8 der fertige Meilenstein (Versionsregel), seit 17.3.1 (Regel 9 der Meilenstein-Notiz 17.3): die Etappe, an der gebaut wird. Davor 16.9.1 seit dem Zusammenführen 15 und 16 (26.11.2026)
// Seit 13.3.6 (Maik 21.11.2026): Im Umbau starten neue Partien ohne Spielführer, sonst verspricht er Dinge nach den alten Rängen.
// Seit 17.8.4 (Bauplan 17.8.4, Annahme 2, Maik 21.11.2026): Neue Partien starten wieder mit Spielführer, alte Spielstände behalten ihren Schalter (S.fu.an).
// Messläufe stellen ihn nur im Arbeitsspeicher auf 0 (Regel 2 der Meilenstein-Notiz 17.8).
const FU_START=1;
const KEYS=['rebenreich-1','rebenreich-2','rebenreich-3'], SLOT_KEY='rebenreich-slot', TON_KEY='rebenreich-ton';
// Seit 11.5 (Teil C2, Maik 20.11.2026): realistische Löhne. Das Arbeitsamt bietet LOHN_MIN bis LOHN_MAX im Monat (bis 11.4: 200 bis 500 €, Startlohn 350, Vermittlung 300).
// LOHN_F ist der gemeinsame Faktor auf alle Löhne (Angestellte und Manager), eingestellt über die Dosis-Reihe der Messung. lohnF rechnet einen Lohn damit um, auf 10 € gerundet.
// Die Erntemaschine deckt seitdem MASCH_HELFER Hektar ab und liest MASCH_LEISTUNG Reben (bis 11.4: 3 Hektar, 3.000 Reben, 28.000 €, Wartung 100 € je Punkt).
// MASCH_LEISTUNG seit 13.5.9 15.000 Reben, gleich den MASCH_HELFER 15 Hektar weiter unten (bis 13.5: 6.000).
const HELFER_LEISTUNG=3000, MASCH_LEISTUNG=15000, MASCH_PREIS=140000, WARTUNG=300, LOHN_MIN=1800, LOHN_MAX=2400, LOHN_START=2000, VERMITTLUNG=1000, ZINS=.06, SEKT_KOSTEN=.8;
const LOHN_F=1, LOHN_ALT=[200,500];
// Leute-Regel seit 11.5 (Teil C1, Maik 20.11.2026): Bis ALLEIN_HA Hektar Reben, ALLEIN_FASS Liter Fassraum und ALLEIN_FL leere Flaschen schafft die Familie alles allein
// und liest ihre ALLEIN_HA Hektar selbst. Darüber braucht es das ganze Jahr je REBEN_JE_HELFER angebaute Reben (3 Hektar) einen fest angestellten Erntehelfer,
// jeder liest HELFER_LEISTUNG Reben (oben, dreimal so viel wie bis 11.4). Eine Erntemaschine im Einsatz deckt MASCH_HELFER Hektar ab (bis 11.4 "zählt wie so viele Helfer", das war dasselbe).
// Zahlen bis 11.4, für Messläufe: ALLEIN_HA, ALLEIN_FASS und ALLEIN_FL 0, REBEN_JE_HELFER, HELFER_LEISTUNG und HAND_REBEN 1000, FASS_JE_LAGERARB 10000, FLASCHEN_JE_LAGERARB 20000, ABF_FLASCHEN 25000.
// Ein Lagerarbeiter betreut FASS_JE_LAGERARB Liter Fassraum und FLASCHEN_JE_LAGERARB leere Flaschen, zusätzlich zu dem, was die Familie schafft. Fehlen Leute, sperrt "Nächster Monat".
// Seit 13.5.9 (Nachtrag 3, Maik 22.11.2026): Es gibt höchstens eine Erntemaschine (MASCH_EINE), sie deckt MASCH_HELFER 15 Hektar ab (bis 13.5: 6) und liest
// so viele Reben, wie sie abdeckt. Alles darüber lesen die Erntehelfer von Hand, einer je REBEN_JE_HELFER, die Löhne bremsen dort bewusst.
const ALLEIN_HA=4, ALLEIN_FASS=10000, ALLEIN_FL=10000, REBEN_JE_HELFER=3000, MASCH_HELFER=15, MASCH_EINE=1, FASS_JE_LAGERARB=30000, FLASCHEN_JE_LAGERARB=60000;
/* ---- Etappe 3: Ränge, Gegner, Auktionen, Wettbewerbe, Export ---- */
// START_GELD: seit 7.0 (Schritt C, Maik 16.11.2026) 60.000 € statt 40.000 €, weil am Start nur die ★★★-Sorte geht und Riesling erst nach 18 Monaten Geld bringt. Endgültig in Schritt H.
const START_JAHR=2027, START_GELD=60000;
// Seit 13.3.8 (Nachtrag 3): Vermögen = Geld minus offener Kredit + Wein im Keller (WEIN_WERT seines Listenwerts, ohne Deckel beim Großhandel) + Weinberge.
// Maschinen, Gebäude und der feste Landwert je Hektar (bis 13.3.7 LANDWERT 15.000 €) zählen nicht mehr. Ein Hektar Weinberg ist VERM_GRUND mal Sorte (VERM_SORTE
// je Rolle) mal Pflegestufe (VERM_PFLEGE) mal Boden-Stufe (VERM_BODEN), kahles Land VERM_GRUND mal Boden mal VERM_KAHL. Pflanzen lohnt sich immer (Maik).
// VERM_GRUND ist der alte Landwert (seit 14.1). Sorten ohne Rolle (Messläufe mit ROLLEN_NEU=0) zählen wie die Menge-Sorte.
// Die Gegner haben keine Stufen und bekommen eine Schätzung (gVerm): Boden und Pflege nach dem Spieljahr, als wäre jedes Jahr gut, die Fläche zuerst Menge,
// dann Sekt, dann Spitze nach der Wunschfläche GEGNER_FL (26 Menge, 8 Sekt, der Rest Spitze, Nachtrag 3).
const VERM_GRUND=15000, VERM_SORTE={menge:1,sekt:1.5,spitze:3}, VERM_PFLEGE=[1,1.25,1.5,2], VERM_BODEN=[1,1.25,1.5,5], VERM_KAHL=.5, GEGNER_FL=[['menge',26],['sekt',8],['spitze',Infinity]];
// Aufstiegstempo: Die ersten HA_FREI Hektar kosten im Monat HA_KOSTEN_KLEIN, jeder weitere HA_KOSTEN.
// Der Großhandel kauft je Monat für MARKT_FREI Euro zum vollen Preis, je Rang für MARKT_RANG, je Stufe des Exporthandels für MARKT_EXPORT und je bepflanztem Hektar über HA_FREI für MARKT_HA mehr.
// Seit 4.2 (Paket 3, 15.11.2026) hängt das Budget vor allem an der Fläche, damit ein großes Gut nicht ärmer ist als ein kleines. Verkäufe an Weinhandlungen zählen seit Paket 9 nicht mehr mit. Darüber fällt der Preis bis auf MARKT_MIN, erreicht nach dem MARKT_BREIT-fachen des Budgets.
// Jede Weinhandlung nimmt im Monat 1 bis LADEN_MAX mal LADEN_MENGE Flaschen, seit Paket 9 nur Wein, der zu ihrem Wunsch passt (ladenPasst).
// Seit 5.1 (Paket 10) kommen je bepflanztem Hektar über HA_FREI LADEN_HA Flaschen dazu, über denselben Flächenwert wie MARKT_HA (haUeber). Sie zahlen LADEN_AUF mal den Listenpreis. Der Wein im Keller zählt beim Vermögen nur mit WEIN_WERT seines Listenwerts (bis 13.3.7 höchstens mit dem, was der Großhandel in einem Jahr zum vollen Preis kauft).
// Die Gegner fangen mit GEGNER_START ihrer Stärke an und wachsen über GEGNER_JAHRE Jahre auf GEGNER_ENDE.
// Seit 10.3 (B13): Am Deckel zahlt ein Gegner weiter und bekommt das Ansehen, baut aber den Keller aus statt Land zu kaufen.
// Seit 11.5 (Teil B) ist das der Deckel seines Rangs (gegnerDeckel). GEGNER_HA_MAX gilt nur noch für Messläufe mit HA_NEU=0.
// Gemessen am 19.11.2026 (54 Partien, Mittel): Ohne diesen Ausgleich wäre der erste Gegner erst in Jahr 147 statt 140 am Ziel.
const HA_FREI=3, HA_KOSTEN_KLEIN=50, HA_KOSTEN=300, MARKT_FREI=3000, MARKT_RANG=250, MARKT_EXPORT=1000, MARKT_HA=900, MARKT_MIN=.25, MARKT_BREIT=.75, GEGNER_START=.5, GEGNER_ENDE=4, GEGNER_JAHRE=100, GEGNER_HA_MAX=30, LADEN_MENGE=30, LADEN_HA=5, LADEN_MAX=3, LADEN_AUF=1.2, WEIN_WERT=.5;
const WO={mosel:'an der Mosel',rheingau:'im Rheingau',rheinhessen:'in Rheinhessen',pfalz:'in der Pfalz',franken:'in Franken',wuerttemberg:'in Württemberg'};
// Zehn Stufen. ha ist beim Spieler die bepflanzte Fläche (flaecheBep), bei den Gegnern ihre Fläche.
// Hürden seit 7.0 (Schritt H, 16.11.2026): abgestimmt auf rund 120 Spieljahre. Seit 11.5 (Teil A) ist alles Ansehen verdoppelt, der Präsident steht bei 10.000 statt 9.200. Der Test-Spieler wird auf Mittel in der Mitte in Jahr 109 Präsident (h16_gesamt_warm10).
// Seit 11.5 (Teil C2, Maik 20.11.2026): "Präsident in drei Generationen". Die oberen Ansehenshürden sind der Schlussregler fürs Tempo: Weinbaurat 1.500 statt 1.400,
// Verbandsvorstand 4.000 statt 2.500, Vizepräsident 8.000 statt 5.600, Präsident 12.000 statt 10.000, dazu 30 Mio. € Vermögen statt 24,5. Ziel ist der Präsident vor der Übergabe in Jahr 120.
// Gemessen mit l115_staffel (54 Partien, Mittel): Mosel, Rheingau, Rheinhessen und Pfalz im Median in Jahr 114, 31 von 36 Partien vor Jahr 120.
// Seit 13.3.5 (Bauplan 13.3, Startwerte aus dem Bauauftrag): Vizepräsident 6.000 Ansehen und 29 Hektar (bis 13.2: 8.000 und 33), Präsident 8.500 und 33 (bis 13.2: 12.000 und 40).
// Der höchste Besitz deckel ist nach der Regel neu gerechnet: Verbandsvorstand 36 statt 41, Vizepräsident 41 statt 50. R0 bis R7 bleiben.
// Seit 13.3.7: neu nennt die Hauptsachen der Wunschstrategie (Nachtrag 3), schlicht formuliert, Wortlaut seit 13.8.
// Seit 14.7.2: dazu die Stücke mit (K) aus dem Bauplan 14.4 (Köpfe), Wort für Wort, nur klein am Anfang und ohne Punkt, weil die Stücke mit Komma aneinanderhängen.
// Seit 13.3.8 (Nachtrag 3, Maik 22.11.2026): Flächen-Hürden fest 3, 7, 14, 18, 24, 27, 28, 28, 28 Hektar bepflanzt, Besitz-Deckel 5, 9, 17, 32, 42, 47, ab dem Weinbaurat 50
// (Wunschfläche des nächsten Ziels mal 1,25). ans und verm sind hier die heutigen Werte, die Hürde rechnet RANG_HUERDE unten daraus.
// Seit 17.6.4.4 (Maiks Antwort A auf Frage 1 im Bauplan 17.6.4, Annahme 9): Jungwinzer, Winzer und Winzermeister brauchen kein Ansehen (ans 0, beim Winzermeister
// auch ansW 0), weil Weine erst ab Spitzenqualität Ansehen bringen (Teil 2). Bis dahin ans 30, 120 und 210 (ansW 300). Fläche und Vermögen bleiben, ab Weingutsbesitzer alles wie bisher.
const RAENGE=[
  {name:'Neuling',kurz:'Neuling',ans:0,ha:0,verm:0,rahmen:20000,haAlt:0,deckel:5},
  {name:'Jungwinzer',kurz:'Jungwinzer',w:'Jungwinzerin',kw:'Jungwinzerin',ans:0,ha:3,verm:100000,rahmen:40000,haAlt:3,deckel:9,neu:['Erntehelferinnen'],kauf:['Land beim Makler im Rathaus']},   // seit 17.9.9.3 ohne den geschenkten Hang, den kündigt der alte Winzer selbst an (r3-0)
  {name:'Winzer',kurz:'Winzer',w:'Winzerin',kw:'Winzerin',ans:0,ha:7,verm:250000,rahmen:80000,haAlt:4,deckel:17,neu:['Kabinett','Spenden fürs Dorf','dein Kellergeselle füllt ab und klebt die Etiketten','die Handels-Managerin verkauft an die Weinhandlungen'],kauf:['der Düngerstreuer']},
  {name:'Winzermeister',kurz:'Winzermeister',w:'Winzermeisterin',kw:'Winzermeisterin',ans:0,ansW:0,ha:14,verm:600000,rahmen:160000,haAlt:5,deckel:32,neu:['Spätlese','die Landesprämierung','Winzergesellinnen mit dem Laubschnitt von Hand','der Weingut-Manager schreibt den Einsatzplan fürs Düngen und Schneiden'],kauf:['die Erntemaschine','die Abfüllanlage','mit der ersten Spätlese der Edelstahltank im Keller']},
  {name:'Weingutsbesitzer',kurz:'Gutsbesitzer',w:'Weingutsbesitzerin',kw:'Gutsbesitzerin',ans:600,ha:18,verm:1500000,rahmen:300000,haAlt:6,deckel:42,neu:['{sorte} für den Sekt','das Weinfest','kühle Höhenlagen bei den Auktionen','deine Handels-Managerin verkauft an Großhandel und Export, dein Weingut-Manager kauft Fassraum und Flaschen'],kauf:['der Sektkeller']},
  {name:'Gutsherr',kurz:'Gutsherr',w:'Gutsherrin',kw:'Gutsherrin',ans:1000,ha:24,verm:3500000,rahmen:300000,haAlt:8,deckel:47,neu:['Rebmeisterinnen','das Ausdünnen im August','dein Weingut-Manager stellt die Leute ein'],kauf:['die Schatzkammer im Keller','der große Vollernter']},
  {name:'Weinbaurat',kurz:'Weinbaurat',w:'Weinbaurätin',kw:'Weinbaurätin',ans:1500,ha:24,verm:6000000,rahmen:300000,haAlt:10,deckel:50,neu:['{sorte} für den steilen Südhang','Land am Südhang bei den Auktionen','das Amt des Weinbotschafters','deine Handels-Managerin verkauft im eigenen Laden'],kauf:['der Ausbau der Abfüllanlage','das Gästehaus für einen dritten Lesetrupp']},
  {name:'Verbandsvorstand',kurz:'Vorstand',w:'Verbandsvorständin',kw:'Vorständin',ans:4000,ha:28,verm:12000000,rahmen:300000,haAlt:13,deckel:50,neu:['Auslese sowie Beerenauslese und Eiswein','das Hoffest','der Bundeswettbewerb'],kauf:['der Laubschneider','mit der ersten Auslese der Barrique-Keller']},
  {name:'Vizepräsident',kurz:'Vizepräsident',w:'Vizepräsidentin',kw:'Vizepräsidentin',ans:6000,ha:28,verm:16000000,rahmen:300000,haAlt:16,deckel:50,neu:['Trockenbeerenauslese','du kannst Kontrollen anregen'],kauf:[]},
  {name:'Präsident des Weinbauverbands',kurz:'Präsident',w:'Präsidentin des Weinbauverbands',kw:'Präsidentin',ans:8500,ha:28,verm:30000000,rahmen:300000,haAlt:20,deckel:50,neu:['der Stuhl im Festsaal','das Amt an der Spitze des Verbands','der Weg zur Weltweinschau'],kauf:[]}
];
// Seit 11.5 (Teil B): Fläche neu. Die Hürden (ha, bepflanzt) gehen bis 40 Hektar statt bis 20, haAlt sind die Werte bis 11.4.
// deckel ist der höchste Besitz je Rang, seit 13.3.8 nach Nachtrag 3 (bis 13.3.7: ein Viertel mehr, als der nächste Rang verlangt), für niemanden mehr als 50 (Maik 20.11.2026).
// Er gilt für dich (haDeckel) und für die Gegner (gegnerDeckel). Wer aus einem alten Spielstand mehr Land hat, behält es und kann nur nichts dazukaufen.
// HA_NEU=0 holt für Messläufe die Regeln bis 11.4 zurück: alte Hürden, kein Deckel für dich, GEGNER_HA_MAX für die Gegner, beim Makler ein Hektar im Jahr.
const HA_NEU=1;
for(const r of RAENGE){const neu=r.ha; Object.defineProperty(r,'ha',{get:()=>HA_NEU?neu:r.haAlt,enumerable:true})}
// Seit 13.3.8 (Nachtrag 3): Je Akt führt eine Hürde und gilt ganz (HUERDE_FUEHRT, Faktor 1), die anderen beiden gelten zu HUERDE_REST ihres Wunschwerts.
// RANG_AKT nennt den Akt je Rang (Neuling zählt zum ersten). Hürde = Wunschwert (ansW, vermW) mal Faktor, gerundet.
// Seit 14.1: Die Wunschwerte für Ansehen und Vermögen sind so gesetzt, dass die Hürden ihre Werte von 13.3.7 behalten (heutiger Wert durch Faktor).
// Die Flächen-Hürden stehen fest in ha (Nachtrag 3), die 0,7 im zweiten und dritten Akt stecken dort schon drin (26, 34, 38 und 40 Hektar Wunschfläche mal 0,7).
const RANG_AKT=[1,1,1,1,2,2,2,3,3,3], HUERDE_FUEHRT={1:'ha',2:'verm',3:'ans'}, HUERDE_REST=.7;
const huerdeF=(i,k)=>HUERDE_FUEHRT[RANG_AKT[i]]===k?1:HUERDE_REST;
// Ausnahme Winzermeister (Maik 22.11.2026): ansW 300 gemessen, der Test-Spieler hat um Jahr 26 in Mosel 210 und Pfalz 224 Ansehen,
// mal 0,7 ergibt die Hürde 210. Ohne das blieb er beim Winzer stecken, weil Kabinett und Landesprämierung erst mit R3 kommen.
RAENGE.forEach((r,i)=>{for(const k of ['ans','verm']){r[k+'W']=r[k+'W']??r[k]/huerdeF(i,k); Object.defineProperty(r,k,{get:()=>Math.round(r[k+'W']*huerdeF(i,k)),enumerable:true})}});
// Seit 17.7.8 (Maik 02.12.2026, Antwort A, Bauplan 17.7.8 Annahmen 1 und 2): Jede Spielstufe hat eigene Ansehens-Schwellen der Ränge (Index wie RAENGE),
// statt eines Faktors auf jedes Ansehen. Sie gelten nur für dich (ansHuerde in kern.js). Die Nachbarn steigen weiter nach RAENGE[i].ans auf (Grundschwelle),
// weil ihr Ansehen nie über den Faktor lief. Fläche und Vermögen bleiben für alle Stufen gleich (RAENGE).
// Werte: Grundschwelle geteilt durch den alten Faktor (Lehrjahre 1,25, Gesellenjahre 1,2, Meisterprüfung 1,12, Stand 17.7.5), unter 1.000 auf volle 10,
// darüber auf volle 50 gerundet. Jeder Wein bringt seitdem in jeder Stufe genau die Punkte aus ANSEHEN17. Stellschraube fürs Tempo je Stufe.
// Seit 17.7.9 (ANS_F weg, Bauplan 17.7.9 Annahme 3): Werte aus 17.7.8 mal (1 minus 0,286 mal Anteil der Wettbewerbe am Ansehen im Kurzlauf r178),
// Anteil Lehrjahre 34,4 %, Gesellenjahre 32,1 %, Meisterprüfung 29,7 %, gleich gerundet. Bis 17.7.9: 480 … 6.800, 500 … 7.100, 540 … 7.600.
// Seit 17.7.9.8 gerade Zahlen (Maik 02.12.2026: "lieber gerne gerade Zahlen, nicht 6.950. Da wären mir 7.000 lieber"): unter 1.000 auf volle 50,
// ab 1.000 auf volle 100, Präsident auf volle 500. Werte aus 17.7.9.2 davor: 430, 720, 1.100, 2.900, 4.350, 6.150 / 450, 750, 1.150, 3.050, 4.550, 6.450 /
// 490, 810, 1.250, 3.250, 4.900, 6.950. Lehrjahre Weingutsbesitzer 400 statt 450 hat Maik bestätigt ("dann passt die Reihe perfekt").
const ANS_STUFE={
  einfach:[0,0,0,0,400,700,1100,2900,4400,6000],
  mittel: [0,0,0,0,450,750,1200,3100,4600,6500],
  schwer: [0,0,0,0,500,800,1300,3300,4900,7000]
};
// Ab welcher Stufe (Index in RAENGE) etwas geht. RANG_ALT rechnet die sechs Ränge alter Spielstände um.
// Seit 13.3.4 kommen die Ränge aus FREI, dort stehen auch Makler, Weinbotschafter und Kontrollen.
const R_MAX=RAENGE.length-1, R_AUKTION=FREI.auktion.r, R_MAKLER=FREI.makler.r, R_LAND=FREI.land.r, R_BUND=FREI.bund.r, R_LADEN=FREI.laden.r, R_BOTSCHAFT=FREI.botschafter.r,
  R_HOFFEST=FREI.hoffest.r, R_KONTROLLE=FREI.kontrolle.r, R_SPITZE=FREI.spitzenlage.r, RANG_ALT=[0,1,3,5,7,9];
// Version 7.0 (Schritt C): Freischalt-Plan aus Schritt A. Die Rebsorten kommen nacheinander nach ihren Sternen im Gebiet (sortenFolge):
// die ★★★-Sorte von Anfang an, die ★★-Sorte ab R_SORTE2, die ★-Sorte ab R_SORTE3. Seit 13.3.4 aus FREI: Sekt-Sorte und Sektkeller ab R4, Spitzen-Sorte ab R5,
// der Exporthandel seit 14.4.2 mit der ersten Medaille oder als Ereignis (FREI.export, R_EXPORT ist der Rang des Ereignisses und die erste Exportstufe), Kellerausbau seit 13.5.8 mit dem ersten Wein der Stufe (KELLER_WEIN, weiter unten).
const R_SORTE2=FREI.sorte_sekt.r, R_SORTE3=FREI.sorte_spitze.r, R_SEKT=FREI.sektkeller.r, R_EXPORT=FREI.export.r, SORTE_RANG=[0,R_SORTE2,R_SORTE3];
// Version 7.0 (Schritt D): drei Manager statt Gutsverwalter, nach dem Plan aus Schritt A ("Fundament für 7.0" in der Projektnotiz).
// MANAGER: je Stufe der Bereich, die Stufe und welche Aufgaben (seit 13.5.1 kommt die Stufe über FREI, Schlüssel mgr_ mit Bereich und Stufe, rang liest dort nach) (Schlüssel aus MGR_AUFGABEN) sie dazubringt.
// kosten: Einstellen (Stufe 1) oder Befördern, aus MGR_KOSTEN. lohn: Monatslohn auf dieser Stufe, aus MGR_LOHN, läuft über die Löhne.
// Kosten und Lohn stehen bis Schritt H auf 0 (neutral, wie der frühere Verwalter). Startwerte für Schritt H: 5.000 / 20.000 / 60.000 € und 500 / 1.000 / 2.000 € im Monat.
// Seit 14.7.2 (Bauplan 14.7): zwei Köpfe statt drei, Handels-Managerin und Weingut-Manager, der Kellermeister als Kopf und seine schnellere Reife sind weg.
// Spielstand: S.manager={handel|weingut:{stufe,an:{aufgabe:1},zuletzt,puffer}}, die Reserve der Daueraufträge wie bisher in S.dauer.reserve.
// Seit 11.5 (Teil C1, Maik 20.11.2026): Manager sind Pflicht. Sie kommen mit dem Rang von selbst (mgrKommen), Einstellen, Befördern und Entlassen gibt es nicht mehr,
// und die Kosten dafür entfallen (bis 11.4: 5.000, 20.000 und 60.000 €). Für Messläufe: hSet({code:'MANAGER.forEach(e=>e.kosten=[5000,20000,60000][e.stufe-1])'}).
// MGR_GLEICH=1: Der Manager kommt im Monat des Aufstiegs. 0 nur für Messläufe: erst beim nächsten Weiterblättern, so hat ihn der Test-Spieler bis 11.4 eingestellt.
// Seit 11.5 (Teil C2, Maik 20.11.2026): Löhne je Stufe 2.200, 3.500 und 5.500 € (bis 11.4: 500, 1.000 und 2.000), mal LOHN_F. e.lohn liest beides erst beim Abruf.
const MGR_KOSTEN=[0,0,0], MGR_LOHN=[2200,3500,5500];
const MGR_GLEICH=1;
// Seit 18.1.3 (Bauplan 18.1.3 Annahme 3), Werte aus mgrDarf, dauerAuftrag und mgrHandel (Rest in Monaten, lotRest: Fass bis zum Abfüllen, Flasche bis zum Lagerende):
// MGR_REST_WEG Rest, ab dem ein Wein weg muss (der Manager verkauft ihn immer, der Dauerauftrag nimmt ihn ganz, er geht aus dem Regal),
// MGR_REST_REIF Rest, ab dem der Manager einen Reifen-Wein (ord 'r') verkaufen darf.
const MGR_REST_WEG=2, MGR_REST_REIF=12;
// Schritt E: Geldgrenze je Kopf, so viel bleibt mindestens auf dem Konto, Auswahl im Fenster des Kopfs. Seit 14.7.2 (Annahme 5) nimmt der Weingut-Manager seine
// für Fassraum, Flaschen und das Einstellen, die Handels-Managerin ihre wie bisher. Ohne Weingut-Manager gilt MGR_PUFFER_START (Wartung durch die Kellerhelfer ab 14.7.3).
const MGR_PUFFER=[0,20000,50000,100000,250000], MGR_PUFFER_START=20000;
// Schritt F: tab ist der Hauptreiter, in dem die Zeile des Managers oben steht. bild ist das Porträt in bilder/ (seit Schritt I), ohne Bild zeigt die Zeile das Symbol.
// w:1 heißt weiblich (seit Schritt I macht eine Frau den Handel, Maik 16.11.2026), mgrG(b) liefert dann "Deine", "sie", "eine" und so weiter.
const MGR_BEREICHE={
  handel:{name:'Handels-Managerin',sym:'🤝',ort:'Stadt',tab:'stadt',bild:'manager-handel.jpg',w:1},
  weingut:{name:'Weingut-Manager',sym:'🌿',ort:'Weingut',tab:'gut',bild:'manager-weingut.jpg'}
};
const MGR_G=[{Dein:'Dein',dein:'dein',Er:'Er',er:'er',ihn:'ihn',ein:'ein',den:'den'},{Dein:'Deine',dein:'deine',Er:'Sie',er:'sie',ihn:'sie',ein:'eine',den:'die'}];
// Seit 14.7.2 (Bauplan 14.7): Aufgaben der zwei Köpfe. Die Handels-Managerin nimmt nur den Verkauf ab, der Weingut-Manager plant, kauft ein und stellt ein.
// plan ist der Einsatzplan, sein Fenster kommt in 14.7.4. warten ist keine Aufgabe eines Kopfs mehr, die Maschinen warten ab 14.7.3 die Kellerhelfer.
// Seit 13.5.4 (Bauplan 13.5) machen die Köpfe nur Büro, Wettbewerbswein und Hoffest wählt immer der Spieler. Neue Texte sind
const MGR_AUFGABEN={
  laeden:{kurz:'Weinhandlungen beliefern',text:'Jeden Monat die Weinhandlungen mit passenden Weinen beliefern, dazu den Federweißen an den Weinhändler'},
  handel:{kurz:'an den Großhandel verkaufen',text:''},   // seit 14.7.6 aus VERKAUF_TEXT.handel (unten bei MGR_PREIS_MIN)
  export:{kurz:'auch in den Export verkaufen',text:'Beim Verkauf auch den Exporthandel nutzen, wenn er mehr zahlt als das Inland'},
  plan:{kurz:'Einsatzplan',text:'Den Einsatzplan fürs Düngen und Schneiden schreiben, je Weinberg'},
  fass:{kurz:'Fassraum kaufen',text:'Nach der Lese fehlenden Fassraum kaufen, damit deine Kellerleute keltern können'},
  flaschen:{kurz:'Flaschen kaufen',text:'Leere Flaschen für angemeldete Fässer kaufen, die deine Kellerleute dann abfüllen'},
  helfer:{kurz:'Erntehelferinnen einstellen',text:'Fehlende Erntehelferinnen einstellen, auch die Fahrerinnen für die Maschinen. Vor der Lese die Helferinnen für die Handlese, danach gehen sie wieder'},
  lager:{kurz:'Kellerleute einstellen',text:'Fehlende Kellerleute einstellen'},
  regal:{kurz:'Regal füllen',text:'Das Regal deiner Weinhandlung füllen'}
};
// Reihenfolge je Rang wie im Freischalt-Plan, so stehen sie auch im Aufstiegstext.
const MANAGER=[
  // Seit 14.7.2 (Annahme 3): Handels-Managerin Weinhandlungen samt Federweißem, dann Großhandel und Export, dann das Regal.
  // Weingut-Manager Einsatzplan, dann Fassraum und Flaschen, dann Erntehelfer, Fahrer, Helfer für die Handlese und Kellerleute einstellen.
  {bereich:'handel',stufe:1,aufgaben:['laeden']},
  {bereich:'weingut',stufe:1,aufgaben:['plan']},
  {bereich:'handel',stufe:2,aufgaben:['handel','export']},
  {bereich:'weingut',stufe:2,aufgaben:['fass','flaschen']},
  {bereich:'weingut',stufe:3,aufgaben:['helfer','lager']},
  {bereich:'handel',stufe:3,aufgaben:['regal']}
].map(e=>Object.defineProperty(Object.defineProperty(Object.assign(e,{kosten:MGR_KOSTEN[e.stufe-1]}),'lohn',{get:()=>lohnF(MGR_LOHN[e.stufe-1]),enumerable:true}),'rang',{get:()=>FREI['mgr_'+e.bereich+e.stufe].r}));
// Schummelei: Kälteeinbruch im November, Panschen, Weinkontrolle. Alle Zahlen an einer Stelle. Die Sabotage ist seit 13.5.9 raus (bis 13.6: SAB_ und WSAB_).
// Seit 13.4.1: Frost im Winterwetter (Dezember bis Februar) für alle Gebiete gleich, der alte Wert der Mitte (Annahme von Claude, frost je Gebiet ist weg).
const WINTER_FROST=.25;
const ZUCKER_MAX=20, ZUCKER_ERLAUBT=10, SCHMIER_ANTEIL=.1, SCHMIER_MIN=2000;
// STRAFE_ANS_WEITER (10 Ansehen je weiterem gepanschten Wein im 3. Akt) ist seit 17.6.4.3 weg, es gilt ANSEHEN17.verfaelscht je Fund (Bauplan 17.6.4 Annahme 7).
const STRAFE_MIN=10000, STRAFE_ANS=30, BESTECH_MIN=5000, BESTECH_MAX=50000, BESTECH_NEIN_ANS=20;
// Version 10.0 (Spielende, Paket 1): Amtszeit und Wahl. Als Präsident ist alle WAHL_JAHRE Jahre Wahl, gerechnet in Monaten ab dem Amtsantritt.
// WAHL_UMFRAGE Monate vorher kommt die Umfrage, ab da läuft der Wahlkampf. Die Stimmung im Verband (0 bis 100) startet bei STIMM_START,
// nach einer Abwahl bei STIMM_ALT. Der Herausforderer ist die Marke auf dem Balken: MARKE_START, je gewonnener Wahl MARKE_PLUS mehr, höchstens MARKE_MAX.
// Stimmenkauf: KAUF_PREIS für KAUF_PLUS Punkte, höchstens KAUF_MAX je Wahl, fliegt mit KAUF_SKANDAL auf und kostet dann KAUF_STRAFE Stimmung.
// Die ersten beiden Zeilen hat Maik am 18.11.2026 gewählt. STIMM_PLUS (Anteil vom gewonnenen Ansehen) und STIMM_MONAT (Abzug je Monat) stellt das Prüfskript ein:
// Startwert war .2 und 1. Gemessen am 18.11.2026 (54 Partien über 150 Jahre auf Mittel, volles Programm): mit .2 lag die Stimmung am Wahltag bei 85, mit .16 bei 68 (Ziel 65 bis 75).
// STIMM_MINUS lässt Abzüge beim Ansehen voll durchschlagen. Seit 11.5 (Teil A) ist alles Ansehen verdoppelt, deshalb sind STIMM_PLUS (vorher .16) und STIMM_MINUS (vorher 1) halbiert, die Stimmung schlägt aus wie vorher.
// Seit 13.6.9 (Nachtrag 3, Maik 22.11.2026): Die erste Wahl kommt WAHL_ERSTE Monate nach dem Amtsantritt, die Umfrage damit gleich mit dem Amt.
// Danach alle WAHL_JAHRE Jahre wie bisher.
const WAHL_ERSTE=12;
const WAHL_JAHRE=5, WAHL_UMFRAGE=12, STIMM_START=60, STIMM_ALT=40, MARKE_START=50, MARKE_PLUS=5, MARKE_MAX=70;
const KAUF_PREIS=300000, KAUF_PLUS=5, KAUF_MAX=2, KAUF_SKANDAL=.2, KAUF_STRAFE=15;
const STIMM_PLUS=.08, STIMM_MONAT=1, STIMM_MINUS=.5;
// Version 10.1 (Spielende, Paket 2): Weltweinschau und die zwei Enden. Die ersten zwei Zahlen hat Maik am 18.11.2026 gewählt.
// STIFT_FAKTOR: Preis der Stiftung im Verhältnis zur verpassten Spende. MARKE_ABWAHL: so weit sinkt die Marke nach einer Abwahl, nie unter MARKE_START.
// Seit 13.6.4 ist AMT_MIN weg (die Familie wartet nicht mehr auf den Präsidenten). Seit 13.6.3 stehen Monate und Feld der Weltweinschau bei KRONEN.
// Derselbe Wein darf jedes Jahr wieder antreten (Variante 3, Maik 19.11.2026).
const STIFT_FAKTOR=2, MARKE_ABWAHL=10;
// Seit 13.6.3 (Bauplan 13.6, Maik 21.11.2026): Weltweinschau mit drei Kronen in fester Reihenfolge, jedes Jahr genau eine Klasse mit einem Wein.
// Anmeldung im WELT_ANM (Januar, zusammen mit den Prädikatsweinen), die Schau im WELT_MONAT (Juni), gewertet beim Monatswechsel danach.
// Verloren heißt nächstes Jahr dieselbe Klasse noch mal, eine gewonnene Krone bleibt, auch nach einer Abwahl. KRONE_ANS Ansehen je Krone, seit 13.6.8 als Endwert ohne ANS_F (seit 17.7.9 gibt es ANS_F gar nicht mehr).
// KRONEN: stufen sind die zugelassenen Weine (sekt: ein Sekt), fav der große Favorit der Klasse (Namen seit 13.8), p seine mittleren Punkte.
// Der Favorit hat p ± WELT_FAV_W, die acht anderen Weingüter p − WELT_FELD_AB[0] bis p − WELT_FELD_AB[1], dazu DIFF.feld.
// Startwerte (Bau 13.6.3): p gegen die besten passenden Weine des Test-Spielers ab Jahr 90 (sechs Gebiete), Zielchancen Sekt 60, Prädikat 50,
// Rarität 35 Prozent, mit dem Jahrhundertwein (JH_QP) 70. Gemessen wird in 14.1. WELT_FAV_PLUS: neutraler Haken für stärkere Favoriten in der Meisterprüfung (13.7).
const WELT_ANM=0, WELT_MONAT=5, WELT_FAV_W=8, WELT_FELD_AB=[35,15], WELT_FAV_PLUS=0, KRONE_ANS=140;
// Seit 13.7.5 (Entscheidung 10): Form des Favoriten aus seinem Wurf ±WELT_FAV_W, stark ab +WELT_FORM_AB, schwach ab −WELT_FORM_AB, sonst wie immer.
// Auf Stufen mit DIFF.form steht sie in der Rangliste und im Monat WELT_FORM_MON (Mai) im Winzerboten. Wortlaut seit 13.8, {fav} ist der Favorit.
const WELT_FORM_AB=3, WELT_FORM_MON=4;
const WELT_FORM={stark:['in starker Form','{fav} soll einen Wein im Keller haben, über den ganz Europa spricht.'],
  normal:['in gewohnter Form','{fav} tritt an wie jedes Jahr, stark, aber ohne Überraschung.'],
  schwach:['in schwacher Form','Bei {fav} soll der Jahrgang nicht gelungen sein, heißt es unter den Kennern.']};
// Seit 14.5.7 (Entscheidung 36): KRONEN.p 100, 125 und 135 (bis 14.5.6: 43, 51 und 160), die Jury rechnet mit juryPunkte in kern.js.
const KRONEN=[
  {k:'sekt',name:'Sekt-Krone',sym:'🍾',sekt:1,stufen:[],was:'einem Sekt',fav:'Maison Tessancourt, Champagne',p:100,gesch:'Seit sieben Generationen lagern die Tessancourts ihre Flaschen in Kreidekellern unter Reims, tiefer als jeder Kirchturm im Ort hoch ist. Madame Éloïse Tessancourt rüttelt die besten Flaschen bis heute von Hand und sagt, ein Schaumwein verrate seine Eile beim ersten Schluck. Bei der Weltweinschau hat das Haus die Sekt-Krone öfter geholt als alle anderen zusammen.'},
  {k:'praed',name:'Prädikats-Krone',sym:'🍷',stufen:['kab','spat','aus'],was:'einem Kabinett, einer Spätlese oder einer Auslese',fav:'Weingut Uferstein, Wachau',p:125,gesch:'Die Steinterrassen von Uferstein hängen in der Wachau steil über der Donau, und Großvater Leopold hat sie nach jedem Hochwasser Stein für Stein neu aufgeschichtet. Seine Enkelin Theresa liest erst, wenn der Herbstnebel vom Fluss abzieht, keinen Tag früher. Ihre Spätlesen gelten als die feinsten der Welt.'},
  {k:'rar',name:'Raritäten-Krone',sym:'💎',stufen:['ba','eis','tba'],sorten:['menge','sekt','spitze'],was:'einer Beerenauslese, einem Eiswein oder einer Trockenbeerenauslese',fav:'Hollóvár Pince, Tokaj',p:135,gesch:'Unter der Rabenburg Hollóvár liegen die Keller so tief im Vulkanstein, dass die Wände schwarz vom Kellerschimmel sind. Die Familie Szalay wartet dort jedes Jahr auf die Edelfäulnis und zählt die Beeren einzeln, wenn sie kommt. Wer gegen Hollóvár um die Raritäten-Krone antritt, braucht schon einen Jahrhundertwein.'}];
// Nachtrag vor 14.6.1 (Maik 25.11.2026, Entscheidung "Die letzte Krone verlangt alle drei Sorten"): KRONEN[i].sorten nennt die Rollen, von denen
// vor der Anmeldung zu dieser Krone mindestens ein eigener Jahrgang verkauft sein muss (S.sorteVerk, gemerkt in kompVerkauf). Nur die Raritäten-Krone,
// die zugleich der Sieg ist. KRONE_SORTE_TEXT: Satz bei der Anmeldung, {krone} die Krone, {fehlt} die fehlenden Sorten.
const KRONE_SORTE_TEXT={lang:'Für die {krone} brauchst du von jeder deiner drei Sorten einen eigenen verkauften Jahrgang. Es fehlt noch ein verkaufter Jahrgang {fehlt}.',
  kurz:'dir fehlt noch ein verkaufter Jahrgang {fehlt}',
  info:' Für die {krone} brauchst du vorher von jeder deiner drei Sorten einen eigenen verkauften Jahrgang.'};
// Seit 13.8.6: die Feier zu jeder Krone, {wein} ist der Siegerwein. Die dritte Krone ist zugleich der Sieg.
const KRONE_FEIER={
  sekt:['{wein} hat Maison Tessancourt geschlagen, und Madame Tessancourt gratuliert mit einem kleinen, sehr französischen Nicken.','Am Holzbogen zieht der Bürgermeister die erste Fahne hoch, die 🍾 Sekt-Krone.','Daneben hängen noch zwei leere Haken. „Die kriegen wir auch voll“, sagt er.'],
  praed:['{wein} hat Weingut Uferstein geschlagen, und Theresa schickt eine Karte mit einem einzigen Wort: „Verdient.“','Am Holzbogen zieht der Bürgermeister die zweite Fahne hoch, die 🍷 Prädikats-Krone.','Ein Haken ist noch frei. „Für die Raritäten-Krone“, sagt er und schaut dich dabei sehr lange an.'],
  rar:['{wein} hat sogar Hollóvár Pince geschlagen, und das im eigenen Dorf.','Am Holzbogen zieht der Bürgermeister die dritte Fahne hoch, jetzt ist kein Haken mehr frei.','Er hat Tränen in den Augen und behauptet, das sei der Rauch vom Feuerwerk.']};
const WELT_GUETER=['Château Belmont, Frankreich','Tenuta Montefiore, Italien','Bodega Sierra Alta, Spanien','Quinta do Vale Dourado, Portugal','Weingut Hochrain, Österreich','Domaine du Lac, Schweiz','Eagle Canyon Estate, Kalifornien','Southern Cross Vineyards, Australien','Kaapse Hoop, Südafrika','Viña Cóndor, Chile','Finca Los Andes, Argentinien','Kiwi Ridge Winery, Neuseeland'];
// ki: Tempo der Gegner, eingestellt mit dem Test-Spieler in Schritt H von 7.0 (16.11.2026). Der erste Gegner wird Präsident auf Schwer in Jahr 106 bis 112,
// auf Mittel um Jahr 139, auf Einfach in 170 Jahren nie. Das alte Ziel "auf Schwer jede vierte Partie" gilt seit 11.6 nicht mehr.
// Seit 11.6 (Maik 20.11.2026): Auf Schwer steht das Ansehen des Spielers wie auf Mittel bei 1 (vorher 0,9). Es bleiben die schnelleren Gegner (ki) und das stärkere
// Wettbewerbsfeld (feld). Ziel (Maik 20.11.2026 spät): Der Test-Spieler ist in 40 bis 50 % der Partien vor dem ersten Gegner Präsident (vorher 45 bis 60 %).
// Gemessen am 20.11.2026 (54 Partien über 170 Jahre, damals mit Schädlingen auf allen Stufen): mit ki 0,77 ist er in 36 von 54 Partien vorn (67 %), mit 0,79 in 31 von 54 (57 %).
// Daraus hochgerechnet steht ki auf Schwer bei 0,81, gemessen am 20.11.2026 (l116_schwer_ki81): Er ist in 26 von 54 Partien vorn (48 %), einmal gleichauf. Im Fenster, keine Korrektur.
// Der erste Gegner wird seit 11.5 später Präsident als oben steht: auf Schwer im Schnitt in Jahr 133 (mit ki 0,81, in 47 von 54 Partien), auf Mittel um Jahr 158 und nur in jeder neunten Partie.
// geld: Startgeld der Stufe, ohne Eintrag gilt START_GELD (Einfach hat 20.000 € Polster). biet: Faktor auf die Bietlust der Gegner bei Land, neutral 1, nur Stellschraube.
// schaed (Schädlingsjahr der Meisterprüfung, seit 13.7.2 ohne Wirkung) ist seit 17.4.5 raus.
// name und text sind nur Anzeige: seit 11.6 Lehrjahre, Gesellenjahre, Meisterprüfung (Maik 20.11.2026 spät). kurz ist das alte Wort, es steht in Grau über dem Namen auf dem Knopf beim neuen Spiel.
// Die Schlüssel einfach, mittel, schwer bleiben, an ihnen hängen Spielstände und Bestenliste.
// Seit 13.7.5 (Bauplan 13.7): Erschwernisse der Meisterprüfung, nur auf Stufen mit dem Eintrag, die alten bleiben in jedem Akt. 1. Akt: markt [Schritt, unten, oben]
// für die Weinpreise (sonst MARKT_SCHWANK), land wie markt für S.landF auf Startgebot und alle Gebote der Auktionen (sonst fest 1, der Makler bleibt fest),
// klug: die Gegner bieten bis AUK_KLUG vom Wert des Loses (AUK_WERT_HA), marktSatz: Satz zum Markt im Winzerboten (MARKT_SATZ). 3. Akt: marke Punkte mehr für den
// Herausforderer beim Amtsantritt und als Untergrenze nach der Abwahl, fav Punkte mehr für die Favoriten der Weltweinschau, form: ihre Form in Worten (WELT_FORM).
// Seit 15.6.8 (Korrekturplan Runde 1, Maik 26.11.2026): ans gedreht für das Tempo von normal (Präsident, Kurzlauf je 12 Partien über 120 Jahre).
// Lehrjahre 1,25 auf 0,97 (J74 auf J95, Soll J95), Gesellenjahre 1 auf 0,9 (J100 auf J108,5, Soll J107), Meisterprüfung 1 auf 0,84 (J103 auf 5 von 12 bis J120, Soll um J120 bis J125).
// Seit 17.7.4 (Korrektur-Runde 1, Kurzlauf Runde 0: Präsident Lehrjahre J111,5 bis J115 statt J90, Gesellen und Meister keiner): Lehrjahre 0,97 auf 1,02, Gesellenjahre 0,9 auf 0,95, Meisterprüfung 0,84 auf 0,89.
// Seit 17.7.5 (Korrektur-Runde 2, Kurzlauf Runde 1: Präsident Lehrjahre J109,5 und J111,5 statt J90 und J95, Gesellen J119 nur 1 von 12, Meister keiner; geeichte Schritte statt höchstens 0,05, Weichenstellung A der Lenk-Sitzung): Lehrjahre 1,02 auf 1,25, Gesellenjahre 0,95 auf 1,2, Meisterprüfung 0,89 auf 1,12.
// Seit 17.7.8 (Maik 02.12.2026, Antwort A: "das versteht kein Spieler") ist ans gestrichen: Das Tempo stellen die Ansehens-Schwellen je Stufe (ANS_STUFE bei RAENGE).
// Bis 17.7.8 stand hier ans 1,25 (Lehrjahre), 1,2 (Gesellenjahre) und 1,12 (Meisterprüfung), ein Faktor auf jede Ansehens-Gutschrift des Spielers.
// Das Bestehen der Meisterprüfung (Präsident bis J120) hat keinen eigenen Regler, es folgt dem ans der Meisterprüfung: 0,85 acht von 12, 0,84 fünf, 0,83 drei, 0,8 einer.
const DIFF={
  einfach:{name:'Lehrjahre',kurz:'Einfach',text:'Sonne satt und Zeit zum Lernen. Du startest mit einem dicken Polster, und die Nachbarn lassen es gemütlich angehen. Genau richtig für die erste Partie.',ki:.45,feld:-4,biet:1,geld:80000,marktMin:1},   // marktMin seit 15.6.7 (Kurzlauf schwach: 0,6 zwölf, 0,8 eine, 1 keine Pleite vor J40)
  mittel:{name:'Gesellenjahre',kurz:'Mittel',text:'So ist das Winzerleben gedacht. Die Nachbarn sind fleißig, aber mit guter Arbeit bist du vor ihnen an der Spitze.',ki:.6,feld:0,biet:1,land:[.03,.85,1.15]},
  schwer:{name:'Meisterprüfung',kurz:'Schwer',text:'Trau dich! Die Nachbarn sind schnell, die Konkurrenz ist stark, und der Herbst verzeiht wenig. Wer hier Präsident wird, hat es sich verdient.',ki:.81,feld:3,biet:1,markt:[.09,.75,1.25],land:[.09,.75,1.25],klug:1,marktSatz:1,marke:5,fav:5,form:1}
};
// Seit 13.7.7 (Entscheidung 11, Maik 22.11.2026): Die Meisterprüfung (MEISTER_STUFE) ist gesperrt, bis auf diesem Gerät einmal in den Gesellenjahren (MEISTER_VON)
// ein Weingut übergeben wurde. Die Freischaltung liegt beim Gerät unter eigenem Schlüssel wie das Album, nicht im Spielstand, und reist mit der Sicherung.
// Lehrjahre zählen nicht. Ein Spielstand in den Gesellenjahren ab der Generation MEISTER_GEN auf dem Gerät schaltet beim Start frei. Laufende Meisterprüfungen spielen weiter.
const MEISTER_KEY='oechsle-meister', MEISTER_STUFE='schwer', MEISTER_VON='mittel', MEISTER_GEN=2, MEISTER_SPERRE='zuerst Gesellenjahre';
// Seit 14.5.7 (Entscheidung 36): ws, die Punkte der Gegner bei Wettbewerben, je 40 höher (WETT_FELD_PLUS, bis 14.5.6: 18 bis 30, 26 bis 42, 14 bis 40).
// Die Zahlen stehen ausgeschrieben, weil WETT_FELD_PLUS erst weiter unten steht.
const GEGNER_TYP={
  vorsicht:{name:'Hannelore Brück',art:'die Vorsichtige',eink:[9000,12000],ans:[16,24],biet:.4,med:.2,ws:[58,70],weine:['einen Kabinett','eine Spätlese','einen Tafelwein']},
  qualitaet:{name:'Konrad Steinfeld',art:'der Qualitätsfanatiker',eink:[8000,13000],ans:[20,30],biet:.45,med:.45,ws:[66,82],weine:['eine Auslese','eine Beerenauslese','eine Spätlese','eine Trockenbeerenauslese']},
  zocker:{name:'Ricky Maurer',art:'der Zocker',eink:[-1000,21000],ans:[8,24],biet:.5,med:.25,ws:[54,80],weine:['einen Tafelwein','eine Auslese','einen Kabinett','eine Beerenauslese']}
};
// Version 7.0 (Schritt G): Generationswechsel nach dem Fundament aus Schritt A. Zum Jahreswechsel nach je GEN_JAHRE Spieljahren übernimmt die nächste Generation (S.gen).
// Es bleiben Fläche, Reben, Keller, Wein, Maschinen, Leute, Manager, Exporthandel, alle Freischaltungen und der Rang. Vom Ansehen bleibt ERB_ANSEHEN,
// die Erbschaftssteuer ERB_STEUER geht aufs Vermögen (vermoegen, bei den Gegnern gVerm), damit Landkauf kurz vorher nichts spart.
// Reicht das Geld nicht, wird der Rest ein Kredit über ERB_LAUFZEIT Monate (S.kredit.erb), der nicht gegen den Kreditrahmen zählt. Pleite geht daran niemand.
// Die Zeitung kündigt die Übergabe GEN_VORAUS Jahre vorher an. Die Gegner übergeben nach denselben Regeln ein bis drei Jahre später (g.genVers) an einen Erben gleicher Art.
// GEN_BILD: die Flasche im Regal (Anfang), mit dem Kellerschlüssel auf dem Küchentisch (Übergabe) und offen im Festsaal (Sieg), seit Schritt I.
const GEN_JAHRE=40, ERB_ANSEHEN=.8, ERB_STEUER=.2, ERB_LAUFZEIT=48, GEN_VORAUS=2;
const GEN_BILD={anfang:'flasche-regal',uebergabe:'flasche-kueche',sieg:'flasche-festsaal'};
const ERB_NAMEN={t:['Anna','Lena','Marie','Johanna','Clara','Paula','Greta','Ida'],s:['Paul','Jonas','Felix','Lukas','Emil','Anton','Jakob','Karl']};
const GEGNER_ERBE={
  vorsicht:{namen:['Johanna','Margarete','Luise','Henriette','Mathilde','Ida'],text:(alt,neu,wo)=>`${alt} übergibt ihr Weingut ${wo} an ihre Tochter ${neu}. „Erst mal bleibt alles, wie es ist“, sagt die neue Chefin.`},
  qualitaet:{namen:['Friedrich','Maximilian','Leopold','Ferdinand','Konstantin','Albrecht'],text:(alt,neu,wo)=>`${alt} übergibt sein Weingut ${wo} an seinen Sohn ${neu}. Der soll schon als Kind die Öchsle im Kakao gemessen haben.`},
  zocker:{namen:['Kevin','Dustin','Marvin','Ronny','Jason','Mike'],text:(alt,neu,wo)=>`${alt} übergibt sein Weingut ${wo} an seinen Sohn ${neu}. Erste Amtshandlung: ein Sportwagen mit Weinkiste im Kofferraum.`}
};
// Version 7.0 (Schritt C): ein Exporthandel ab R_EXPORT statt der vier Länder. Er zahlt je nach Wein mehr als das Inland (EXPORT_F, die besten Werte der früheren Länder)
// und nimmt mit jedem Rang mehr ab: Je Exportstufe steigt das Budget des Großhandels um MARKT_EXPORT, eine Stufe je Rang ab R_EXPORT, höchstens EXPORT_STUFEN.
// Bis Schritt H so gestellt, dass ab Gutsherr dieselbe Menge wie früher mit vier Ländern geht. S.exLage.ex schwankt jeden Monat zwischen 0,9 und 1,12.
const EXPORT_STUFEN=4, EXPORT_F={einfach:1.12,sekt:1.25,spaet:1.3,edel:1.5};
const EXPORT_ZEILEN=[['einfach','Tafelwein bis Kabinett'],['sekt','Sekt'],['spaet','Spätlese und Auslese'],['edel','Beerenauslese, Trockenbeerenauslese und Eiswein']];
const WUNSCH={weiss:'Weißwein',rot:'Rotwein',sekt:'Sekt',edel:'Auslese und höher'};
const NACHBARN=['Familie Kessler','Winzer Albrecht','Gebrüder Thielen','Winzerin Maas','Familie Dörr','Winzer Paulus','Winzerin Ohlig','Familie Brandner'];
const GUETER=['Weingut Dreistein','Weingut Zur Alten Kelter','Weingut Rosenhang','Winzerhof Falkenruh','Weingut Sommerau','Weingut Am Kirchpfad','Weingut Hohlweg','Weingut Sonnenlay','Winzerhof Mertensgrund','Weingut Abtsgarten','Weingut Lindenhof','Weingut Silberbach'];
const WETTNAME={land:'Landesprämierung',bund:'Bundeswettbewerb',welt:'Weltweinschau'};
const PREISE={
  welt:[{m:'🌍',t:'Platz 1',ans:100,qp:10,geld:10000},{m:'🥈',t:'Platz 2',ans:64,qp:7,geld:5000},{m:'🥉',t:'Platz 3',ans:40,qp:5,geld:2000}],
  land:[{m:'🥇',t:'Gold',ans:24,qp:6,geld:0},{m:'🥈',t:'Silber',ans:18,qp:4,geld:0},{m:'🥉',t:'Bronze',ans:12,qp:2,geld:0}],
  // Seit 17.6.4.3 (Teil 2, Annahme 5): Gold, Silber, Bronze (bis dahin Platz 1, 2, 3), ans setzt der Abschnitt Konzept 17 aus ANSEHEN17.bund (15, 8, 4).
  // gAns sind die alten Werte, die Gegner rechnen weiter damit (Annahme 11). Das Zeichen 🏆 bleibt für Gold, daran hängen Medaillen-Zählung und Album.
  bund:[{m:'🏆',t:'Gold',gAns:50,qp:10,geld:5000},{m:'🥈',t:'Silber',gAns:32,qp:7,geld:2500},{m:'🥉',t:'Bronze',gAns:20,qp:5,geld:1000}]
};
// Paket D: schwankende Preise, Ereignisse und das Neue je Rang. Alle Zahlen an einer Stelle.
// LAGER_SCHWANK: so weit schwanken Fassraum und Flaschen. REBEN_ANGEBOT: Rabatt auf eine Sorte je Monat in der Pflanzzeit.
// Eigene Weinhandlung: verkauft im Monat Regalwein bis LADEN_EIGEN Euro Listenwert zum LADEN_EIGEN_F-Fachen. Weinbotschafter: BOTSCHAFT_ANS jeden Januar.
// Hoffest: kostet HOFFEST_PREIS, bringt HOFFEST_ANS Ansehen mal Wetter-Faktor. Kontrolle anregen: Fund kostet den Gegner ANREG_ANS, Fehlalarm dich ANREG_FEHL.
// PANSCH: so oft panschen die Gegner im Oktober. Spitzenlage: SPITZE_HA Hektar ab SPITZE_START, bringt SPITZE_ANS Ansehen. Ihr Klima steht seit dem Nachtrag zu 14.5.4 in KLIMA_LAGE (bis dahin SPITZE_OE 5).
const LAGER_SCHWANK=.2, REBEN_ANGEBOT=.15, LADEN_EIGEN=6000, LADEN_EIGEN_F=1.45, BOTSCHAFT_ANS=20, HOFFEST_PREIS=180000, HOFFEST_ANS=32;
const HOFFEST_WETTER={sonnig:1.25,mild:1,regen:.7,kalt:.85,frost:.85};
const BESTEN_KEY='oechsle-besten';
// Seit 14.4.6 (Entscheidung 58): ANREG_ANS 150 und ANREG_FEHL 50 (bis 14.4.5 60 und 6).
// Seit 18.1.3 (Bauplan 18.1.3 Annahme 2): Euro je Hektar der Gegner, bis dahin feste Zahlen in gegnerMonat. Chancen und Ansehen der Gegner stellt 18.4 neu ein.
// faeule und faeulePoker: Graufäule ohne und mit Eiswein-Poker, pansch und panschZocker: Gewinn beim Panschen, eisFrost und eisOhne: Eiswein-Poker mit und ohne Frost.
const GEGNER_EUR_HA={faeule:1500,faeulePoker:2500,pansch:1000,panschZocker:2500,eisFrost:3000,eisOhne:2500};
const ANREG_ANS=150, ANREG_FEHL=50, PANSCH={zocker:.4,vorsicht:.08,qualitaet:.04}, SPITZE_HA=2, SPITZE_START=200000, SPITZE_ANS=30, LOHN_BILLIG=1900;
// Paket 4 (15.11.2026): Ziele fürs Geld und Land ohne Auktionsglück.
// Makler: ab Jungwinzer Land zum MAKLER_PREIS je Hektar, nur wenn für den nächsten Rang allein noch Land fehlt. Auktionen bleiben deutlich billiger.
// Seit 11.5 (Teil B) wächst sein Angebot mit dem Rang: MAKLER_HA Hektar im Jahr je Rang (Idee Maik 20.11.2026, Zahlen von Claude). Bis 11.4 war es immer einer.
// Weinfest: ab Winzermeister bis zum Hoffest, einmal im Jahr von Juni bis August, kostet WEINFEST_PREIS und bringt WEINFEST_ANS Ansehen mal Wetter-Faktor.
// Kellerausbau: drei Stufen (KELLER_PREISE), seit 8.6 gestaffelt nach KELLER_RANG: Jungwinzer, Winzermeister, Gutsherr (Maik 18.11.2026, vorher alle ab Jungwinzer). Jede Stufe kürzt die Reifezeit von Prädikatswein und Eiswein in der Flasche um einen Monat, und jeder Wein gewinnt beim Reifen KELLER_REIFE schneller an Wert.
// Seit 11.6: KELLER_NAMEN gibt den drei Stufen im Kellerausbau Namen, nur für die Anzeige. S.keller bleibt die Zahl der Stufen.
// Seit 13.5.8 (Maik 22.11.2026, Entscheidung 9): Die Freigabe hängt nicht mehr am Rang (KELLER_RANG ist weg), sondern am ersten angemeldeten Wein der Stufe in KELLER_WEIN:
// bis 14.4.1 Stufe 1 mit dem ersten Kabinett, Stufe 2 mit der ersten Spätlese, Stufe 3 mit der ersten Auslese (seit 14.4.2 siehe unten). Ein höherer Wein gibt die Stufen darunter mit frei. Die Wirkung bleibt.
const MAKLER_PREIS=45000, MAKLER_HA=[0,1,1,1,2,2,2,3,3,3], WEINFEST_PREIS=30000, WEINFEST_ANS=10, KELLER_PREISE=[50000,120000,250000], KELLER_NAMEN=['Edelstahltank','Schatzkammer','Barrique-Keller'], KELLER_REIFE=.1, KELLER_WEIN=['spat',null,'aus'], R_WEINFEST=FREI.weinfest.r;
// Seit 14.4.2 (Grundsatz der drei Sorten): Stufe 1 (Edelstahltank) mit der ersten Spätlese, Stufe 2 (bis 17.6.5.1 Großes Holzfass, seitdem Schatzkammer) am Rang KELLER_RANG (Gutsherr),
// Stufe 3 (Barrique-Keller) mit der ersten Auslese. Je Stufe gilt entweder der Wein in KELLER_WEIN oder der Rang in KELLER_RANG.
// KELLER_ROLLE ist weg (13.3.7 bis 14.2: Stufe 2 mit der ersten Spätlese der Spitzen-Sorte), es zählt jede Sorte.
const KELLER_RANG=[null,5,null];
// Seit 13.3.7 (Nachtrag 3): Beim Aufstieg zum Jungwinzer schenkt der alte Winzer GESCHENK_HA Hektar kahlen, einfachen Hang, der Makler übergibt ihn. Text Wortlaut seit 13.8.
const GESCHENK_HA=1, GESCHENK_TEXT='🎁 Der alte Winzer schiebt dir einen Umschlag über den Zaun: einen Hektar kahlen Hang am Dorfrand, geschenkt. „Hab ich vor vierzig Jahren gekauft und nie bepflanzt. Bei dir wird das was.“ Die Papiere liegen beim Makler im Rathaus, pflanzen musst du selbst.';
// Seit 13.8.6 (Bauplan 13.8, Maik 22.11.2026): Zeile im Winzerboten zur neuen Pflegestufe ({sorte}) und zur Boden-Stufe, dazu die Momente, die einmal je Partie kommen (S.gesch).
// Terroir hat keinen eigenen Satz, dort bleibt die alte Zeile. suedAuk kommt mit dem ersten ersteigerten Südhang, auch der Spitzenlage, als Zeile im nächsten Winzerboten.
const PFLEGE_BOTE=[null,'✂️ {sorte} ist jetzt Rebstock! Ab diesem Jahr gibt es die volle Ernte.','✂️ {sorte} ist jetzt Premier Cru. Gute Pflege zahlt sich aus, der Deckel steigt.','✂️ {sorte} ist jetzt Grand Cru, die höchste Pflegestufe.'];
const BODEN_BOTE=[null,['🌱 Fruchtboden! Dein Boden hebt den Deckel, der Kabinett rückt näher.','Beim Hacken kommen die ersten Regenwürmer hoch, dick wie Bleistifte, und der alte Winzer strahlt, als hätte er Gold gefunden.'],['🌱 Gutsboden! Jetzt reicht es für die erste Spätlese.']];
const GESCH_TEXT={rebstock:'🍇 Der alte Winzer geht die Zeilen ab, zupft an einem Blatt und nickt. „Jetzt sind es Reben.“',
  premier:'🏷️ Die Druckerei bringt die neuen Etiketten, zum ersten Mal steht „Premier Cru“ auf deiner Flasche. Das erste klebst du selbst, ganz gerade, mit beiden Daumen.',
  suedAuk:'🍀 Beim ersten Spatenstich auf deinem neuen Südhang staunst du: Der Boden ist dunkel und locker, als hätte ihn jemand jahrelang gepflegt. Der Makler zuckt mit den Schultern, der Vorbesitzer sei wohl ein heimlicher Gärtner gewesen. Für die Spitzen-Sorte hättest du kein besseres Stück finden können.',
  vollendet:'🌄 Dein Weinberg ist vollendet. Die Alten sagen, auf so einem Boden kommen bald die ganz großen Jahre.'};
// Seit 13.8.7 (Maik 22.11.2026): Feier-Fenster beim ersten Grand Cru je Rolle und beim vollendeten Weinberg (Terroir und Spitzen-Sorte Grand Cru, egal was zuletzt kommt).
// Nur Geschichte, kein Bonus. Seit 17.8.3 (Bauplan 17.8.3, Maik 22. und 23.11.2026) hat jede Feier Timos eigenes Bild, die Texte passen zur Erziehungsform im Bild:
// Menge im Flachbogen am Draht (feier-grandcru-menge, Bild A mit der Wimpelkette), Sekt am Kordon mit kurzen Zapfen, Spitze im Herzbogen am Einzelpfahl im Steilhang.
// flasche ist die Feier "Erste Grand-Cru-Flasche" (S.gesch.gcFlasche, geschichteMonat in kern.js), einmal je Partie beim ersten abgefüllten Wein mit Grand Cru auf dem Etikett.
// Bis 17.8.2 teilten die drei Grand-Cru-Feiern das Bild herbst, der vollendete Weinberg hatte spitzenlage. Wortlaut endgültig (Regel 6 der Meilenstein-Notiz 17.8).
const GC_FEIER={
  menge:{bild:'feier-grandcru-menge',ort:'🍇 Im Weinberg',h:'Grand Cru für den {sorte}',p:['Dein {sorte} ist jetzt Grand Cru, die höchste Pflegestufe, und ab der nächsten Lese steht es auch auf dem Etikett.','Jede Rute liegt im flachen Bogen am Draht, so gleichmäßig, dass die Nachbarn extra am Hang vorbeikommen und so tun, als wären sie nur spazieren.','Abends hängt eine Wimpelkette über den Zeilen, es gibt ein Glas auf der Bank vor der Scheune, und {ratte} bekommt ein Extrastück Käse.']},
  sekt:{bild:'feier-grandcru-sekt',ort:'🍾 Bei den Sektreben',h:'Grand Cru für den {sorte}',p:['Dein {sorte} ist Grand Cru, und der Sekt daraus perlt so fein wie nie.','Am alten Kordon, dem dicken Arm am Draht, sitzen die kurzen Zapfen wie Perlen an einer Schnur, Jahr für Jahr sauber zurückgeschnitten.','Die Blaskapelle übt schon ein Lied dafür, es heißt vorläufig „Grand Cru mit Kohlensäure“, und beim ersten Korkenknall erschrickt nicht einmal {ratte}.']},
  spitze:{bild:'feier-grandcru-spitze',ort:'☀️ Am Südhang',h:'Grand Cru für den {sorte}',p:['Dein {sorte} am Südhang ist Grand Cru, die höchste Pflegestufe für deinen Spitzenwein.','Im Steilhang steht jede Rebe an ihrem eigenen Pfahl, die Ruten zum Herz gebogen, und der Bürgermeister flüstert, als stünde er in der Kirche.','Zum vollendeten Weinberg fehlt nur noch der Boden, aber die Reben sind schon so weit.']},
  vollendet:{bild:'feier-vollendet',ort:'🌄 Am Südhang',h:'Der vollendete Weinberg',p:['Terroir im Boden, Grand Cru am Südhang: Dein Weinberg ist vollendet.','Das halbe Dorf steigt den steilen Hang hinauf, sogar der Pfarrer, der sonst nur bergab geht.','Oben steckst du ein kleines Schild in die Erde: „Hier hat alles gepasst.“']},
  flasche:{bild:'feier-flasche',ort:'🍾 Zwischen den Reben',h:'Die erste Flasche Grand Cru',p:['Die Druckerei bringt die goldenen Etiketten, und zum ersten Mal steht „Grand Cru“ auf einer Flasche {sorte} aus deinem Keller.','Am Abend trägst du sie mit zwei Gläsern hinaus zu den Reben, von denen sie stammt, und stellst sie auf das alte Fass am Weg.','Beim ersten Schluck sagt keiner ein Wort, nur {ratte} raschelt im Laub und tut, als hätte sie es schon immer gewusst.']}};
const FESTE={weinfest:{name:'Weinfest',preis:WEINFEST_PREIS,ans:WEINFEST_ANS,text:'Ein Weinfest im Hof mit Zelt, Musik und deinem Wein',kurz:'Musik, Zwiebelkuchen und dein Wein für Nachbarn und Gäste'},hoffest:{name:'Hoffest',preis:HOFFEST_PREIS,ans:HOFFEST_ANS,text:'Ein großes Fest für das ganze Dorf',kurz:'Musik, Flammkuchen und dein Wein für das ganze Dorf'}};
// Erntemaschinen (Paket 4, Variante C): die kleine ab Winzermeister, der große Vollernter ab Gutsherr. Maschinen ohne Typ (alte Spielstände) sind klein und bleiben, auch vor Winzermeister.
// Seit 11.5 (Teil C2): Der Vollernter deckt einen großen Betrieb allein ab, VOLL_HELFER Hektar (bis 11.4: 10 Hektar, 10.000 Reben, 120.000 €, Wartung 300 € je Punkt).
const VOLL_PREIS=450000, VOLL_LEISTUNG=25000, VOLL_HELFER=25, VOLL_WARTUNG=1000;
// Seit 13.3.4: Erntemaschine und Vollernter haben eigene Ränge, damit sie nicht mit Landesprämierung und Bundeswettbewerb wandern. Die Maschinen kommen in 13.5 neu.
const R_ERNTE=FREI.masch_klein.r, R_VOLL=FREI.masch_gross.r;
// Version 8.0 (Paket A, Maik 17.11.2026): Jede Maschine hat im Spielstand einen Typ (ma.typ, Schlüssel in MASCH) und braucht fahrer Leute aus leute (hier Erntehelfer).
// Fahrer-Regel: Eine Maschine ist nur im Einsatz, wenn ihr Zustand mindestens MASCH_ROT ist und genug Fahrer frei sind. Die größten Maschinen bekommen zuerst ihre Fahrer.
// Nur Maschinen im Einsatz zählen als Helfer und bei der Ernteleistung. Fahrer bleiben dabei Erntehelfer und zählen selbst mit (Annahme von Claude aus dem Auftrag).
// Punkte: Gelb unter MASCH_GELB, Rot unter MASCH_ROT (fällt aus, bis sie gewartet ist). Abnutzung nur bei der Lese (maschAbnutzung).
// Paket B (Maik 17.11.2026): drei Bonus-Maschinen, je eine im Betrieb, eine Maschine je Rang (Düngerstreuer 2, Erntemaschine 3, Laubschneider 4, Vollernter 5, Abfüllanlage 6).
// Sie zählen nicht als Helfer und lesen nicht. Bei Rot oder ohne Fahrer gibt es keinen Halt, nur der Bonus fällt weg. Preise sind Vorschlag von Claude.
// Düngerstreuer: Düngen kostet STREU_RABATT weniger und bringt STREU_PLUS statt DUENG_PLUS Punkte Boden, Abnutzung STREU_ABN je Düngung.
// Laubschneider: Laubschnitt im Juni, jede Lese des Jahres bekommt LAUB_QP Punkte Qualität mehr, dazu LAUB_ANS Ansehen. Abnutzung LAUB_ABN je Sommer.
// Abfüllanlage: ABF_PLUS mehr Flaschen aus jedem Fass, ein Lagerarbeiter betreut ABF_FLASCHEN statt FLASCHEN_JE_LAGERARB leere Flaschen.
// Abnutzung ABF_ABN je ABF_NORM abgefüllte Flaschen (rund ein Jahr auf 10 Hektar). Bedient wird sie von einem Lagerarbeiter.
const STREU_PREIS=8000, STREU_WARTUNG=30, STREU_ABN=5, DUENG_PLUS=30, STREU_PLUS=40, STREU_RABATT=.3, R_STREU=FREI.masch_duenger.r;
// Seit 13.5.5: Der Laubschneider bringt LAUB_QP Punkte und LAUB_MENGE mehr Menge bei allen Sorten (bis 13.4: 1 Punkt), kein Öchsle. Die LAUB_ANS Ansehen bleiben.
// Seit 14.2.6 (Entscheidung 28): LAUB_QP 5 (bis 14.2.5: 4). Seit 14.5.2 (Entscheidung 45): LAUB_QP 2 für den Wein des Jahres, auch von Hand.
const LAUB_PREIS=20000, LAUB_WARTUNG=60, LAUB_ABN=15, LAUB_QP=2, LAUB_MENGE=.05, LAUB_ANS=4, R_LAUB=FREI.masch_laub.r;
const ABF_PREIS=60000, ABF_WARTUNG=200, ABF_ABN=15, ABF_NORM=40000, ABF_PLUS=.05, ABF_FLASCHEN=75000, R_ABF=FREI.masch_abfuell.r;
// Seit 13.5.5 (Maik 21.11.2026): Stufe 2 der Abfüllanlage ist ein Ausbau der vorhandenen (ma.stufe 2, frei über masch_abfuell2): ABF_PLUS2 mehr Flaschen,
// ein Lagerarbeiter betreut ABF_FLASCHEN2 leere Flaschen. Der Preis ist noch einmal der der Stufe 1, ein Startwert für 14.2.
const ABF_PLUS2=.1, ABF_FLASCHEN2=90000, ABF_PREIS2=ABF_PREIS;
// Reihenfolge wie die Ränge, so stehen sie auch im Feld Maschinen. f:1 heißt "die" (Dein/Deine, er/sie), ernte:1 liest bei der Lese mit.
const MASCH={duenger:{name:'Düngerstreuer',preis:STREU_PREIS,leist:0,helfer:0,wart:STREU_WARTUNG,rang:R_STREU,fahrer:1,leute:'helfer',bonus:1,text:'streut den Dünger gleichmäßig'},
  klein:{name:'Erntemaschine',preis:MASCH_PREIS,leist:MASCH_LEISTUNG,helfer:MASCH_HELFER,wart:WARTUNG,rang:R_ERNTE,fahrer:1,leute:'helfer',ernte:1,f:1,eins:MASCH_EINE,text:'die Maschine für die Menge'},
  laub:{name:'Laubschneider',preis:LAUB_PREIS,leist:0,helfer:0,wart:LAUB_WARTUNG,rang:R_LAUB,fahrer:1,leute:'helfer',bonus:1,text:'macht im Juni den Laubschnitt'},
  gross:{name:'Vollernter',preis:VOLL_PREIS,leist:VOLL_LEISTUNG,helfer:VOLL_HELFER,wart:VOLL_WARTUNG,rang:R_VOLL,fahrer:2,leute:'helfer',ernte:1,text:'die große Maschine für weite Lagen'},
  abfuell:{name:'Abfüllanlage',preis:ABF_PREIS,leist:0,helfer:0,wart:ABF_WARTUNG,rang:R_ABF,fahrer:1,leute:'lagerarb',bonus:1,f:1,text:'füllt ab, ohne dass etwas danebengeht'}};
// Seit 14.6.8 (Maik 25.11.2026, Antwort zu D3): Erntemaschine ohne Weinberg mit passender Form. still: Einsatz im Feld Maschinen, in allen Spielstufen.
// Seit 15.1.1 (Maik 25.11.2026, Bauplan 15.1 Annahme 1) gilt das auch für den Laubschneider (still, formen.laub, kaufLaub).
// kauf: Satz im Kauf-Fenster der Erntemaschinen nur in den Spielstufen MASCH_FORM_STUFEN ({n} deine Reben, die sie lesen darf, {g} alle, {formen} die passenden Formen),
// in der Meisterprüfung steht die Regel nur im Weinkompendium (Entscheidung 42).
const MASCH_FORM_STUFEN=['einfach','mittel'];
const MASCH_FORM_TEXT={still:'steht still, keiner deiner Weinberge hat die passende Form',
  kauf:'Lesen darf {er} nur am {formen}, sonst liest die Hand. Von deinen {g} Reben wären das heute {n}.',
  formen:{klein:'Flachbogen',gross:'Flachbogen und am Kordon',laub:'Flachbogen und am Kordon, wenn der Vollernter fährt'},
  // Seit 15.1.1 (Bauplan 15.1 Annahme 1): derselbe Satz im Kauf-Fenster des Laubschneiders, gleiche Spielstufen.
  kaufLaub:'Schneiden darf er nur am {formen}. Von deinen {g} Reben wären das heute {n}.'};
// Bonus der drei neuen Maschinen, für Fenster und Infotafeln.
const MASCH_BONUS={duenger:()=>`Düngen kostet ${Math.round(STREU_RABATT*100)} % weniger und bringt ${STREU_PLUS} statt ${DUENG_PLUS} Punkte Boden`,
  laub:()=>`Laubschnitt im Juni: Jede Lese des Jahres bekommt ${LAUB_QP} Punkte Qualität und ${Math.round(LAUB_MENGE*100)} % mehr Menge, dazu ${LAUB_ANS} Ansehen`,
  abfuell:()=>{const z=S&&S.maschinen.some(x=>x.typ==='abfuell'&&x.stufe>=2); return `${Math.round((z?ABF_PLUS2:ABF_PLUS)*100)} % mehr Flaschen aus jedem Fass, ein Kellermensch betreut ${num(z?ABF_FLASCHEN2:ABF_FLASCHEN)} statt ${num(FLASCHEN_JE_LAGERARB)} leere Flaschen`}};
// Abnutzung je Lese: ABNUTZ_VOLL Prozentpunkte bei voller Auslastung im Jahr, anteilig darunter, mal Pflege-Faktor aus PFLEGE nach dem Zustand vor der ersten Lese des Jahres.
// Nie unter MASCH_MIN. Gewartet wird nach der Lese jede Maschine unter MGR_WART_AB auf 100 % (bis 14.7.1 vom Weingut-Manager, ab 14.7.3 von den Kellerhelfern).
const MASCH_GELB=60, MASCH_ROT=30, MASCH_MIN=10, ABNUTZ_VOLL=35, PFLEGE=[[80,.8],[60,1],[0,1.4]], MGR_WART_AB=80;
// Was beim Maschinenschaden passiert ist, je Maschine.
const MASCH_SCHADEN={klein:'hat einen Felsbrocken erwischt',gross:'hat einen Felsbrocken erwischt',duenger:'ist an einem Weinbergspfahl hängen geblieben',laub:'hat sich im Drahtrahmen verheddert',abfuell:'hat sich an einer zersprungenen Flasche verschluckt'};
const AUK_ZU_GROSS='Das Los ist zu groß für deinen Rang.';
// Menü (seit 4.0): drei Hauptreiter unten (Weingut, Kellerei, Stadt), direkt darüber die Leiste mit ihren Orten. Wischen über das Bild wechselt auch den Ort.
// Die Reihenfolge der Orte folgt den Motiven im Panoramabild von links nach rechts. Je Ort: Kennung und Symbol für den Titel im Bild.
const FASS='<img class="fass" src="bilder/fass.png" alt="">';
const SUBS={
  // Seit 16.3.1 (Bauplan 16.3): Aktuelles ist keine Zunge mehr. Der Ort 'aktuell' bleibt als Klemmbrett (imKlemm), erreichbar nur über den Reiter Klemmbrett.
  // Seit 17.3.1 (Bauplan 17.3.1, Leiste B, Maik 30.11.2026): Der Reiter Betrieb heißt intern weiter gut und hat die Orte Weinberg, Kellerei (keller, bis 16.9 Keller
  // und Lager im eigenen Reiter keller), Leute und Maschinen. Der Ort Betrieb entfällt, das Büro ist ein eigener Reiter mit den vier Bereichen als Zungen.
  gut:[['berg','🍇'],['keller',FASS],['leute','👥'],['masch','🚜']],
  // Seit 10.6 (Maik 20.11.2026): Großhandel mit Waage statt Laden, Arbeitsamt mit Winzer statt Bauarbeiter.
  stadt:[['amt','🏛️'],['handel','⚖️'],['laeden','🍷'],['bank','🏦'],['arbeit','🧑‍🌾']],
  // Seit 17.3.1: Zungen wie BUERO_B, eine Zunge nur, wenn der Bereich da ist (bueroBer). Startbild sind die vier Kacheln (SUB 'kacheln', amKacheln, keine Zunge).
  buero:[['erfolge','🏆'],['wissen','📖'],['familie','👪'],['einst','⚙️']]
};
// Seit 17.3.1 (Fenster-Plan "Startorte"): Betrieb öffnet den Weinberg, ein Sprung in die Stadt ohne Ort das Rathaus, das Büro die Kacheln.
// Seit 17.9.7.3 (Maik 03.12.2026, "Das Büro braucht keine Hauptansicht"): Das Büro öffnet direkt den ersten Bereich (geh nimmt den ersten aus bueroBer, wenn Erfolge noch fehlen).
const START_SUB={gut:'berg',stadt:'amt',buero:'erfolge'};
// Seit 16.6.1 (Bauplan 16.6, Entscheidungen 1 und 2, Timos Bild 08): Der Reiter Stadt landet auf dem Stadtplatz (SUB 'platz', keine Zunge, amPlatz), direkte Sprünge
// gehen weiter über START_SUB ins Gebäude. Je Gebäude die Tippfläche in Prozent des Bilds (links, oben, Breite, Höhe) in der Reihenfolge der Zungen und die Stelle
// rechts oben am Schild, wo der Punkt aus badges() sitzt. Die Schilder malt das Bild, das Spiel malt keine eigenen darüber.
const STADT_PLATZ=[['amt',41,3.9,27.4,43.6],['handel',0,18.9,41,32.5],['laeden',68.4,19.5,31.6,39.1],['bank',0,51.4,50.8,28],['arbeit',51.8,59.2,48.2,33.3]];
const STADT_SCHILD={amt:[68,25.2],handel:[37.4,29.8],laeden:[96.5,39.2],bank:[35.6,56.8],arbeit:[89,67.2]};
// Kurze Namen für die Unterreiter-Leiste unten.
const SUB_NAME={berg:'Weinberg',keller:'Kellerei',leute:'Leute',masch:'Maschinen',aktuell:'Klemmbrett',erfolge:'Erfolge',wissen:'Wissen',familie:'Familie',einst:'Einstellungen',amt:'Rathaus',handel:'Großhandel',laeden:'Weinhandel',bank:'Bank',arbeit:'Arbeitsamt'};
// Seit 13.1 (Maik 21.11.2026): Spielstände von vor dem großen Umbau (bis 12.9.5, Marke v7) laufen nicht weiter. Neue tragen v13, lies gibt nur diese zurück.
// liesAlt findet alle älteren. Sie bleiben liegen, bis ein neues Spiel den Platz überschreibt oder der Spieler sie löscht. Album und Bestenliste liegen getrennt und bleiben.
// Davor (seit 7.0, Maik 16.11.2026) galt dasselbe mit der Marke v7 für Stände aus 5.1 und älter.
// Seit 17.3.7.3 (Bauplan 17.3.7, Annahme 2): Satz beim Überblenden vom Sommerbild in den Startmonat, {jz} ist die Jahreszeit.
const START_NOTAR='Bis beim Notar alles fertig war, ist es {jz} geworden. Jetzt gehört das Weingut dir.';   // {jz} aus JZ_NAME
const ALT_SATZ='Dieser Spielstand stammt aus der Zeit vor dem großen Umbau und läuft hier nicht weiter. Album und Bestenliste bleiben, hier fängt eine neue Familie an.';
// Seit 12.2 (Maik 20.11.2026, Frage 4): Beim ersten Kauf jeder Maschinenart und beim Sektkeller schreibt der Winzerbote im nächsten Monat einmal einen Artikel mit Bild.
// Die Käufe merkt sich S.boteKauf bis zur nächsten Ausgabe, S.maschBote welche Maschinenarten schon einen Artikel hatten.
const MASCH_KAUF={duenger:'Der Düngerstreuer hängt am Schlepper und verteilt den Dünger ab jetzt gleichmäßig zwischen den Zeilen.',
  klein:'Die Erntemaschine steht in der Scheune. Bei der nächsten Lese rüttelt sie die Beeren vom Stock.',
  laub:'Der Laubschneider steht bereit. Im Juni stutzt er die Triebe, damit Licht und Luft an die Trauben kommen.',
  gross:'Der Vollernter steht wie ein Tor in der Scheune und wartet auf die nächste Lese.',
  abfuell:'Die Abfüllanlage steht im Keller. Spülen, füllen, verkorken, alles an einem Band.'};
const MASCH_BOTE={duenger:'Im Dorf hat man es gleich gesehen: Hinter dem Schlepper hängt jetzt ein Düngerstreuer. Die Alten schwören noch auf den Eimer, die Jungen schauen neidisch.',
  klein:'Ab der nächsten Lese rollt eine Erntemaschine durch die Zeilen. Die Erntehelferinnen sehen es mit gemischten Gefühlen, doch wo die Maschine nicht hinein darf, lesen weiter sie.',
  laub:'Wo früher im Juni Leute mit der Heckenschere durch die Zeilen liefen, fährt jetzt ein Laubschneider. Oben und an den Seiten, sauber wie beim Gärtner.',
  gross:'Ein Vollernter ist im Dorf noch selten. Er fährt aus eigener Kraft über die Rebzeile, die Kinder laufen hinterher, wenn er zum ersten Mal aus der Scheune kommt.',
  abfuell:'Im Keller läuft jetzt ein Band: spülen, füllen, verkorken, etikettieren. Kein Schluck geht mehr daneben, sagen die Kellerleute, und sie klingen dabei erleichtert.'};
/* ================= Musik und Geräusche ================= */
// Sechs Musikstücke und sieben Geräusche liegen als Dateien im Ordner ton (gebaut von _medien_bauen.py). Musik und Geräusche sind getrennt abschaltbar (TON).
// Musik: Beim Ortswechsel blendet das alte Stück aus und das neue ein. Jedes Stück merkt sich seine Stelle und spielt dort später weiter.
// Kurz vor dem Ende blendet ein zweiter Abspieler vom Anfang her ein, so läuft das Stück im Kreis ohne Bruch.
// Version 7.8: Musik hat drei Stellungen: 'an' (Dauermusik wie bisher), 'kurz' (Grundstellung) und 'aus'. Alte Einstellungen: an wird kurz, aus bleibt aus.
// laut und fxLaut: Lautstärke von Musik und Geräuschen in Prozent, je ein Regler (Version 7.8, vorher fest 50 und 100).
const TON={musik:'kurz',fx:true,laut:50,fxLaut:100};
const MUSIK={gut:'weingut',keller:'kellerei',stadt:'stadt',wett:'wettbewerb',auf:'befoerderung',pfand:'pfaendung'};
// Die Lautstärke der Musik steht seit 7.8 in TON.laut (Regler). BLENDE: Sekunden fürs Überblenden beim Ortswechsel, KREIS: am Ende eines Stücks. TAKT: Schritt des Mischers in ms.
const BLENDE=1.5, KREIS=3, TAKT=50;
// Version 7.8, Stellung kurz: Beim Ortswechsel spielt das Stück KURZ Sekunden ab einer zufälligen Stelle, mit KURZ_BLENDE Sekunden Ein- und Ausblenden (Maik 17.11.2026).
// Spielstart, Feier, Beförderung, Wettbewerb und Pfändung laufen auch bei kurz in voller Länge.
const KURZ=8, KURZ_BLENDE=1;
const TOENE=['klick','menue','kasse','korken','stempel','hammer','schere','fanfare'];
const MSP={}, FXB={};
// Als Datei geöffnet (file:) laufen die Töne ohne Web Audio, weil der Browser Nachbardateien dort nicht lesen lässt.
const NETZ=location.protocol!=='file:';
// Liegt das Spiel im Hintergrund, schweigt die Musik sofort. Beim Zurückkommen blendet sie wieder ein.
// Version 8.3: Spielzeit-Uhr (Maik 18.11.2026). Sie zählt nur zum Messen und ändert am Spiel nichts.
// Läuft, solange ein Spielstand offen ist und vorne angezeigt wird. Nach ZEIT_LEER Sekunden ohne Tippen hält sie an und zieht die Leerlauf-Zeit
// seit dem letzten Tipp wieder ab, der nächste Tipp lässt sie weiterlaufen. S.zeit = Sekunden, S.zeitRang = [{r,j,s}] je Aufstieg,
// S.zeitAb = Spielmonat, ab dem gezählt wird (alte Spielstände: ab dem Laden in 8.3, dazu S.zeitAlt).
const ZEIT_LEER=60;
// Seit 17.3.1 zeigt kein Ort ein Panorama. Seit 17.9.1.4 kennt PANO_TEILE nur noch Teil 3 des Weingut-Panoramas für die Namenstafel in der Familie (ntafelZeig),
// die Teile ohne Ort (Weingut 1, 4, 5, Kellerei 2 bis 4, Stadt 1 und 5) sind aus dem Spiel. Stadt 2 bis 4, Kellerei 1 und Weingut 2 zeigen weiter Fenster (FENSTER_BILD, index.html).
const PANO_TEILE={gut:{aktuell:'panorama-weingut-sommer-teil-3'}};
const PANO_BILD=[1536,1024];
// Seit 16.3.1 zeigt kein Ort mehr Teil 3 mit der Tafel (Aktuelles entfällt), seit 16.7.5 steht die Namenstafel in der Familie im Büro (unten).
// PANO_TAFEL: die leere Fläche der Anschlagtafel in Bildpixeln (links, oben, rechts, unten). Darauf steht der Schild-Text, dorthin zoomt das Bild nach der Ankunft.
// Seit 16.7.5 (Bauplan 16.7, Entscheidung 7.1): Die Tafel steht oben in der Familie im Büro (ntafelZeig), der Eintrag heißt deshalb familie statt aktuell.
// Kein Panorama-Ort heißt familie, Gleiten und Zoomen greifen also nicht. Das Bild bleibt Teil 3 (PANO_TEILE.gut.aktuell).
const PANO_TAFEL={buero:{familie:[418,312,848,574]}};   // seit 17.3.1 unter dem Reiter Büro
// Zeiten in Millisekunden (Maik 18.11.2026, Testseite _stationen.html): Gleiten, Ruhe vor dem Zoom, Zoom auf die Tafel, Zoom zurück vor dem Weggehen.
const GLEIT_MS=700, TAFEL_RUHE=300, TAFEL_REIN=900, TAFEL_RAUS=350, TAFEL_ZOOM=1.75, PANO_KURVE='cubic-bezier(.45,.05,.3,1)';
// Bild oben in einem Fenster (Weinkontrolle, Auktion, Prämierung, Rathaus, Kellerbuch, Pleite).
// Seit 10.0: Bei den neuen Bildern im Breitformat sitzt das Motiv unten (Flasche auf dem Tisch, Wahlurne). SBILD_POS schiebt den Ausschnitt dorthin.
const SBILD_POS={'flasche-kueche':'center 80%','flasche-festsaal':'center 85%',wahl:'center 85%'};
// Bild hinter der Zeitung: die Frostnacht beim Kälteeinbruch im November, sonst die Jahreszeit. Was es zu feiern gibt, zeigt das Foto in der Zeitung.
// Version 9.0: Bildergalerie "Weingut wächst". Jede Stufe (Rang 0 bis 9 = Stufe 1 bis 10) hat ein Bild je Jahreszeit, das Spiel nimmt immer das der aktuellen Stufe (Rang-Regel).
// Stufe 1 bis 4 zeigen den Torblick (3 zu 2), ab Stufe 5 den Schrägblick aufs ganze Gut (16 zu 9, "gross", langer Schwenk).
const JZ=['winter','winter','fruehling','fruehling','fruehling','sommer','sommer','sommer','herbst','herbst','herbst','winter'];
const JZ_NAME={fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'}, JZ_FOLGE=['fruehling','sommer','herbst','winter'];
// Seit 12.4.3: Nahansichten vom großen Weingut. Ab ihrer Stufe zeigt "Dein Weingut" im Winzerboten im Juni und August statt des Weinguts eine davon, reihum, Juli und der Rest des Jahres zeigen das Weingut (Maik 20.11.2026, nie im Winter).
// Stufen nach den Baupaketen: Kelterhaus ab 6, Festwiese und Gästehaus ab 8, Turm und Steillage ab 9. Im Monat eines Aufstiegs bleibt das Weingut.
const NAH=[['nah-kelterhaus',6,'Im Kelterhaus'],['nah-festwiese',8,'Auf der Festwiese'],['nah-gaestezimmer',8,'Im Gästezimmer'],['nah-turmstube',9,'Oben in der Turmstube'],['nah-steillage',9,'In der Steillage']];
// Nur die Bilder der eigenen Stufe laden (alle vier Jahreszeiten) und das Sommerbild der nächsten für die Aufstiegs-Szene. sw.js legt sie beim Laden ab.
const WG_DA=new Set();
// Anschlagtafel im Weingut-Bild (Unterreiter Aktuelles), reine Deko: Weingut, Spieler, ausgedachte Adresse und Weinbaugebiet (Maik 17.11.2026). Den Monatsrat gibt es nur noch als Sprechblase.
// Seit den Stationen (18.11.2026) steht der Text direkt auf der Tafel, ohne Blatt und Rahmen, Tinte dunkelbraun. Die Urkunde auf der Korkwand aus 8.1 ist damit weg.
// Ausgedachte Adresse je Gebiet (Annahme Claude). Die Hausnummer hängt fest am Namen des Weinguts.
const WAND_STR={mosel:'Moselweinstraße',rheingau:'Am Rheinufer',rheinhessen:'Rebenweg',pfalz:'Weinstraße',franken:'Am Steinberg',wuerttemberg:'Neckarhalde'};
// Seit 12.3 (Maik 20.11.2026): fester Satz "Weinhof und Weinberg der Familie" über dem Namen, Name in Alegreya SC fett, Winzer in Alegreya kursiv statt Fraktur und Schreibschrift, damit alles lesbar ist.
// Seit 12.3.5 "Tinte": Name dunkel mit leichtem Glanz, Winzer weinrot, Ornament statt Trennstrich, Gebiet in Kapitälchen.
// Schreibt den Schild-Text auf die Tafel. Er hängt in der Ebene des Bilds und gleitet und zoomt deshalb mit. Lange Namen schrumpfen, bis sie passen (gemerkt je Text und Breite).
const TAFEL_FIT={};
// Eine Ebene mit dem Bild eines Unterreiters, unter der Titelzeile. Hat das Bild eine Tafel, kommt der Schild-Text dazu.
const TEILE_DA=new Set();
// Seit 11.5 (Teil C1): Ruf des Hauses, vorerst nur die Rechnung (Anzeige, Ehrungen und Texte baut Teil D). Sieben Stufen bei RUF_STUFEN Siegeln im Weinkompendium,
// jede hebt den Erlös bei jedem Weinverkauf um RUF_BONUS: Großhandel, Exporthandel, Weinhandlungen, eigene Weinhandlung, Sekt und Federweißer (Maik 20.11.2026).
// erloes(b) ist die Zeile im Erlös. Das Budget des Großhandels (S.absatz) rechnet weiter mit dem Listenpreis. RUF_BONUS=0 schaltet für Messläufe ab.
const RUF_STUFEN=[3,6,10,15,20,25,30], RUF_BONUS=.01;
// Seit 11.5 (Teil D): Jede Stufe bringt eine Ehrung (RUF_NAMEN, Vorschlag von Claude, Maik sieht sie vor dem Hochladen). S.meilen merkt die erreichten Stufen,
// S.rufJ je Stufe Monat und Jahr. rufPruef läuft nach jedem neuen Siegel. Eine neue Stufe meldet sich nach dem Siegel mit Korkenknall (rufMeldung)
// und mit einer Zeile im Winzerboten (rufBote). Alte Spielstände ohne S.meilen bekommen erreichte Stufen beim ersten Laden in einer einzigen Meldung (altRuf).
// Die Ehrungen stehen nicht in S.ehrungen, dort zählen nur Medaillen und Aufstiege. Am Geld ändert das nichts, der Erlös rechnet weiter live mit rufStufe.
const RUF_NAMEN=['Kellerlehrling','Kellergeselle','Kenner der Lage','Meister des Gewölbekellers','Meister der Prädikate','Großmeister des Weins','Legende des Weinarchivs'];
// Frau Öchsle ist eine Dynastie: S.ratte zählt die Generation im Korkenlager, hoch geht es bei jeder Übergabe nach der Taufe (Rang Winzer).
const RATTE_ORD=['','','die Zweite','die Dritte','die Vierte','die Fünfte','die Sechste','die Siebte','die Achte','die Neunte','die Zehnte'];
// Version 8.2: Spenden im Rathaus (Entwurf mit Maik am 17.11.2026). Index ist der Rang, vom Jungwinzer (1) bis zum Vizepräsidenten (8). Neuling und Präsident spenden nicht.
// Seit 17.7.8 (Maik 02.12.2026, "die Euro-Werte würde ich so lassen"): Wanderweg 150 statt 300, Ehrenbürger 250 statt 400 Ansehen, damit ein Ansehenspunkt
// oben nicht billiger ist als beim Weinbaumuseum: je Punkt Dorffest 500 €, Feuerwehr 1.250, Weinbauschule 3.333, Kirchenfenster 8.750, Gemeindehaus 18.750, ab dem Weinbaumuseum 20.000 €.
// b Betrag, z Zweck, ans Ansehen (über ruhm), ehre: Schild (holz, kupfer, bronze, silber), Urkunde oder Ehrenbürgerbrief, lohn die Belohnung als Text, bild das Archivfoto im Winzerboten.
// Gezahlt wird in Raten (S.sp = {r, bez}), die Belohnung kommt erst beim vollen Betrag. Beim Aufstieg verfällt der Rest. S.spJahr sammelt die Raten des Jahres für die Steuer.
// S.spenden: erledigte Stufen mit Monat, Jahr, Name und Anrede beim Stempeln und Generation g. S.spBote: Artikel für den nächsten Winzerboten.
const SPENDEN=[null,
  {b:5000,   z:'Wein fürs Dorffest',             kurz:'Dorffest',      ans:10,  ehre:'holz',   bild:'stadt',   lohn:'Eine Erntehelferin arbeitet im nächsten Oktober umsonst'},
  {b:25000,  z:'die Freiwillige Feuerwehr',      kurz:'Feuerwehr',     ans:20, ehre:'kupfer', bild:'frost',   lohn:'Frostfeuer retten in Frostnächten die Hälfte der Reben, die sonst erfrieren'},
  {b:100000, z:'die Weinbauschule',              kurz:'Weinbauschule', ans:30, ehre:'bronze', bild:'arbeit',  lohn:'Neue Leute im Arbeitsamt kosten 5 % weniger Lohn'},
  {b:350000, z:'das Kirchenfenster',             kurz:'Kirchenfenster',ans:40, ehre:'silber', bild:'herbst',  lohn:'Im nächsten September etwas mehr Öchsle (Erntedank-Segen)'},
  {b:750000, z:'das Gemeindehaus',               kurz:'Gemeindehaus',  ans:40, ehre:'urkunde',bild:'amt',     lohn:'5 % mehr Budget im Großhandel'},
  {b:2000000,z:'das Weinbaumuseum',              kurz:'Weinbaumuseum', ans:100, ehre:'urkunde',bild:'fassgang',lohn:'Deine Weinhandlung verkauft ein Viertel mehr'},
  {b:3000000,z:'den Wanderweg mit Aussichtspunkt',kurz:'Wanderweg',    ans:150,ehre:'urkunde',bild:'bank',    lohn:'Eine Bank an der Spitzenlage und mehr Gäste beim Hoffest'},
  {b:5000000,z:'das Dorf',                       kurz:'Ehrenbürger',   ans:250,ehre:'buerger',bild:'bogen',   lohn:'Der Holzbogen auf dem Dorfplatz, bei der nächsten Übergabe bleiben 85 statt 80 % Ansehen, und im Verband startet die Stimmung für dich bei 65 statt 60'}
];
// Raten in Zwanzigsteln des Betrags. Belohnungen: Frostfeuer mal SP_FROSTFEUER auf den Frost-Anteil beim Reben-Sterben (seit 13.4.8, Startwert für 14.2), Lohn mal SP_LOHN, Segen +SP_SEGEN Öchsle, Großhandel mal SP_MARKT, Weinhandlung mal SP_LADEN, Hoffest-Ansehen mal SP_HOFFEST.
// Seit 13.5.6 (Bauplan 13.5): worum es gegen die Gegner geht, je Akt (Generation 1 bis 3, aktNr). Wortlaut seit 13.8.
// Seit 14.6.8 (Maik 25.11.2026, Antwort zu E3): ohne Akt-Nummer, nur was die Rivalen wollen. Die Gegner zählen intern weiter nach der Generation, dein Akt
// (Auftakt, Hintertür, Wagnis) nach dem Rang. Bis 14.6.7 stand hier "1. Akt" bis "3. Akt" nach der Generation.
const GEGNER_AKT=['⚔️ Deine Rivalen wohnen nebenan. Es geht um Land, um Fässer und darum, wer am Stammtisch zuletzt lacht.','🏅 Deinen Rivalen geht es jetzt um Medaillen und Ränge. Wer zuerst oben ankommt, sitzt im Festsaal vorn.','🗳️ Im Verband wird alle fünf Jahre gewählt. Deine Rivalen treten als Gegenkandidaten um den Stuhl im Festsaal an.'];
const SP_TEIL=20, SP_DECKEL=.2, SP_FROSTFEUER=.5, SP_LOHN=.95, SP_SEGEN=4, SP_MARKT=1.05, SP_LADEN=1.25, SP_HOFFEST=1.25, SP_ERBE=.85, SP_STIMM=5;
// Maiks Bilder seit 17.11.2026: Holzbogen (Spruch steht im Bild) und die Bank als eigene Nahansicht am Wanderweg (sitzbank, nicht bank.jpg, das ist die Bank in der Stadt).
// Das Spitzenlage-Bild bei den Auktionen bleibt, wie es ist.
const SP_BILD={bank:'sitzbank',bogen:'holzbogen'};
const SP_SPRUCH='Was die Eltern pflanzten, ernten die Kinder';
const SP_DANK=[null,
  ['„Ohne deinen Wein wäre das Dorffest ein Kaffeekränzchen geblieben“, sagt der Bürgermeister.','„Die Dorfjugend will sich bei der nächsten Lese revanchieren.“'],
  ['„Die Feuerwehr hat neue Schläuche und Holz für die Frostfeuer“, sagt der Bürgermeister.','„Kommt die Frostnacht, stehen die Jungs in deinem Weinberg.“'],
  ['„In der Weinbauschule hängt jetzt dein Name über der Tafel“, sagt der Bürgermeister.','„Die Lehrlinge packen bei dir mit an, das drückt die Löhne.“'],
  ['„Das neue Kirchenfenster leuchtet in Traubenfarben“, sagt der Bürgermeister.','„Der Pfarrer verspricht dir zum Erntedank einen ganz besonderen Segen.“'],
  ['„Im Gemeindehaus wird wieder gefeiert, und alle wissen, wem wir das verdanken“, sagt der Bürgermeister.','„Sogar die Großhändler haben sich deinen Namen gemerkt.“'],
  ['„Das Weinbaumuseum ist eröffnet, und am Ende des Rundgangs gibt es deinen Wein“, sagt der Bürgermeister.','„Die Gäste kaufen danach gleich in deiner Weinhandlung ein.“'],
  ['„Am Wanderweg über der Spitzenlage steht jetzt deine Bank“, sagt der Bürgermeister.','„Wer dort rastet, will danach zu deinem Hoffest.“'],
  null];
// Version 12.5: Die Plaketten im Büro trennen nur an der Wortfuge (weiches Trennzeichen), nie mitten im Wort (Maik 20.11.2026).
const SP_FUGE={Dorffest:'Dorf­fest',Feuerwehr:'Feuer­wehr',Weinbauschule:'Weinbau­schule',Kirchenfenster:'Kirchen­fenster',Gemeindehaus:'Gemeinde­haus',Weinbaumuseum:'Weinbau­museum',Wanderweg:'Wander­weg',Ehrenbürger:'Ehren­bürger',Ehrenbürgerin:'Ehren­bürgerin'};
// Stufe 1: In den Monaten SP_DORF_VON bis SP_DORF_BIS des Jahres S.spDorf zahlt der teuerste Erntehelfer keinen Lohn.
// Seit 11.5 (Teil C2) nur noch im Oktober (9 bis 9). Bis 11.4 waren es August bis November (7 bis 10), mit den neuen Löhnen wären das rund 8.400 € für eine Spende von 5.000 €.
const SP_DORF_VON=9, SP_DORF_BIS=9;
// Artikel im Winzerboten im Monat nach der vollen Spende, mit dem Bild als Archivfoto.
const SP_BOTE=[null,
  ['Freibier war gestern: {W} spendiert den Wein fürs Dorffest','Beim Dorffest floss diesmal Wein aus dem Keller von {W}. Der Bürgermeister hob das Glas: „So {EIN} wünscht man sich.“ Die Dorfjugend will sich bei der Lese revanchieren.'],
  ['Neue Schläuche für die Feuerwehr','{W} spendet der Freiwilligen Feuerwehr 25.000 €. Der Wehrführer verspricht: „Kommt die Frostnacht, stehen wir mit Frostfeuern im Weinberg.“'],
  ['Lehrlinge dürfen sich freuen','Die Weinbauschule bekommt 100.000 € von {W}. Zum Dank packen die Lehrlinge künftig im Weingut mit an.'],
  ['Neues Kirchenfenster leuchtet in Traubenfarben','Das Fenster, gestiftet von {W}, zeigt eine Weinlese. Der Pfarrer kündigt zum Erntedank einen ganz besonderen Segen an.'],
  ['Gemeindehaus in neuem Glanz','{N} hat die Sanierung mit 750.000 € möglich gemacht. Bei der Einweihung waren auch die Großhändler da: „Einen Namen wie diesen merkt man sich.“'],
  ['Das Weinbaumuseum öffnet seine Türen','Dank 2 Mio. € von {W} zeigt das Dorf jetzt seine Weingeschichte. Im Ausschank am Ende des Rundgangs: natürlich Wein von {W}.'],
  ['Ein Platz mit Aussicht','Am neuen Wanderweg über der Spitzenlage steht eine Bank: „Ein Platz zum Verweilen, gestiftet vom Weingut {W}.“ Schon am ersten Wochenende fragten Wanderer nach dem Hoffest.'],
  ['{N} wird {EB}','Der Gemeinderat hat einstimmig entschieden. Am Dorfplatz erinnert jetzt ein Holzbogen an die Familie: „Was die Eltern pflanzten, ernten die Kinder.“ Darunter stehen die Namen aller Generationen.']];
// Ansehen gutschreiben. Die Schwierigkeit verschiebt nur Zuwächse, Abzüge bleiben gleich.
// Seit 10.0: Wer ein Amt hat (S.amt), dessen Stimmung im Verband geht mit. Gewinne zählen mit STIMM_PLUS, Abzüge mit STIMM_MINUS.
// Seit 10.1: still=1 lässt die Stimmung aus, für das Ansehen aus der Stiftung fürs Dorf (Maik 19.11.2026).
// Seit 11.5 (Teil C1): Ein drittes Argument nennt die Quelle (Weine, Wettbewerbe, Spenden, Feste, Stiftung), ohne zählt es als Sonstiges.
// Das Spiel selbst braucht es nicht, nur der Messbericht liest es mit (_pruefung.js, Zeile "Ansehen nach Quelle").
// Seit 11.5 (Teil C2, Zielbild von Maik 20.11.2026): Bis zum Präsidenten sollen Weine und Wettbewerbe zusammen mindestens die Hälfte des Ansehens bringen, Feste rund ein Viertel.
// ANS_F war der Faktor je Quelle (drittes Argument q von ruhm, bis 17.7.9), er galt nur für dich, die Gegner rechnen wie bisher. Die Feste sind dafür bei WEINFEST_ANS und HOFFEST_ANS gekürzt.
// Seit 13.6.8 (Maik 22.11.2026, Entscheidung 7 im Bauplan 13.6): Die Ansehen-Werte der Weine (Anmeldung je Stufe, Sekt, ANS_PFLEGE, ANS_TERROIR, JH_ANS) und KRONE_ANS sind Endwerte ohne Faktor.
// Weine fällt deshalb aus ANS_F, die Kronen rufen ruhm mit dem vierten Argument end. Medaillen sowie Platz 2 und 3 der Weltweinschau laufen weiter über Wettbewerbe.
// Seit 17.7.9 (Maik 02.12.2026: "Wenn ich 30 Ansehen bekomme, möchte ich auch 30 Ansehen bekommen") ist ANS_F gestrichen, bis dahin Wettbewerbe mal 1,4 nur für dich.
// Medaillen sowie Platz 2 und 3 der Weltweinschau bringen seitdem genau ihren Tabellenwert (PREISE, ANSEHEN17.bund), nur an der Mosel ANSEHEN17.mosel mehr. Die Nachbarn bleiben unverändert.
// Seit 7.0 wünschen sie nur, was schon geht: eine Farbe erst mit einer freien Sorte dieser Farbe, Sekt erst ab R_SEKT.
// Seit 11.4 vier klare Felder: eine der freigeschalteten eigenen Sorten oder Sekt. Der Wunsch ist dann die Kennung der Sorte oder 'sekt'.
// Die alten Wünsche (weiss, rot, edel) versteht ladenPasst weiter, bis der nächste Monat neu würfelt. LADEN_SORTEN=0 stellt für die Messung auf die alten Wünsche zurück.
const LADEN_SORTEN=1;
// Version 8.2: Ein geteilter Wein findet beim Rausnehmen aus dem Regal seine andere Hälfte wieder. Gleich ist er, wenn alle Werte stimmen
// (Jahrgang, Sorte, Stufe, Sekt, Öchsle, Qualitätspunkte, Lagerzeit, Panschen und alles andere) außer id, Menge, Regal und Medaillen. Die Medaillen werden vereint.
const WEIN_FREI=['id','liter','regal','med'];
/* ================= Auktionen ================= */
// Neue Auktionen gibt es nur in diesen Monaten (0 = Januar), mit dieser Wahrscheinlichkeit, frühestens nach 6 Monaten.
const AUK_MONATE=[2,3,6,10], AUK_CHANCE=.22;
// Seit 13.3.7 (Nachtrag 3): Vor dem Winzer (auktion_oft) kommt selten Land, im Schnitt AUK_FRUEH_HA Hektar alle AUK_FRUEH_JAHRE Jahre, danach so oft wie bisher.
// Ab dem Jungwinzer kommt das erste Angebot per Zufall, spätestens AUK_ERST_JAHRE Jahre nach dem Aufstieg (S.aukErst merkt den Monat, in dem es kam).
const AUK_FRUEH_HA=1, AUK_FRUEH_JAHRE=3, AUK_ERST_JAHRE=4;
// Seit 13.4.9 (Nachtrag 3, Maik 22.11.2026): Land mit Lage. Jedes Stück Land ist einfacher Hang, kühle Höhenlage oder steiler Südhang (S.hang, S.ha bleibt die Summe).
// Nachtrag zu 14.5 (Maik 25.11.2026): Jede Lage trägt genau eine Sorte (SORTE_LAGE): einfacher Hang nur die Menge-Sorte, Höhenlage nur die Sekt-Sorte, Südhang nur
// die Spitzen-Sorte, die Spitzenlage nur die Spitzen-Sorte. Kein Ausweichen in fremde Lagen, kein Mischen, kein Mitteln von Klima und Boden. Damit ist auch der
// Abzug für Sekt vom einfachen Hang ganz weg (seit 13.4.9 auf die Punkte, in 14.5.7 als Punkte am Sekt), das Hefelager HEFE_LANG_P bleibt.
// SUED_MAX: höchstens so viele Hektar Südhang besitzt du in der ganzen Partie, die Spitzenlage eingerechnet. Bis sie unter den Hammer kam, bleiben ihre SPITZE_HA dafür frei.
// satz steht bei der Auktion.
// Seit dem Nachtrag zu 14.5 nennen die Sätze die eine Sorte der Lage.
const LAGEN={einfach:{name:'einfacher Hang',kurz:'Einfacher Hang',sym:'🌄',satz:'Auf dem einfachen Hang wächst die Menge-Sorte, jede Lage hat ihre Sorte.'},
  hoehe:{name:'kühle Höhenlage',kurz:'Kühle Höhenlage',sym:'🏔️',satz:'Oben in der kühlen Höhenlage wächst die Sekt-Sorte, jede Lage hat ihre Sorte.'},
  sued:{name:'steiler Südhang',kurz:'Steiler Südhang',sym:'☀️',satz:'Nur auf dem steilen Südhang wächst die Spitzen-Sorte, und mehr als 8 Hektar davon bekommt kein Weingut.'}};
const LAGE_REIHE=['einfach','hoehe','sued'], SUED_MAX=8;
// Nachtrag zu 14.5 (Maik 25.11.2026): die eine Lage je Rolle. Die Spitzenlage ist ein eigener Weinberg und steht nicht hier.
const SORTE_LAGE={menge:'einfach',sekt:'hoehe',spitze:'sued'};
// Lagen der Lose bei der Auktion je Rang, als Anteile: im ersten Akt nur einfacher Hang, ab dem Weingutsbesitzer vor allem kühle Höhenlage,
// seit 14.4.2 ab dem Weinbaurat auch Südhang (bis 14.2 ab dem Gutsherrn). Es gilt die letzte Zeile, deren Rang erreicht ist.
const AUK_LAGE=[{r:0,w:{einfach:1}},{r:4,w:{einfach:.3,hoehe:.7}},{r:6,w:{einfach:.2,hoehe:.5,sued:.3}}];
// Nachtrag zu 14.5 (Maik 25.11.2026, Annahmen 39 und 41): Sichere Auktion, damit niemand ohne Land für seine Sorte dasteht. Nach dem Aufstieg in den Rang r kommt
// nach AUK_SICHER_JAHRE Jahren (eins davon gewürfelt) im nächsten Auktionsmonat sicher ein Los dieser Lage, unangekündigt. Höhenlage vor Südhang, wie die Reihe hier.
// Startwerte für Meilenstein 15.
// Seit 14.6.8 (Maik 25.11.2026, Antwort zu C2): Wird die Lage bei ihrem sicheren Los nicht gekauft, kommt sie danach nur bei jeder AUK_SICHER_WIEDER-ten Auktion wieder.
const AUK_SICHER=[{lage:'hoehe',r:4},{lage:'sued',r:6}], AUK_SICHER_JAHRE=[1,2], AUK_SICHER_WIEDER=2;
// Landpreis je Akt (RANG_AKT) und je Lage als Faktoren auf Startgebot und Gebote. Neutral auf dem heutigen Preis, die Werte setzt 14.2.
// Seit 14.4.5 (Entscheidung 5): Preisniveau je Lage einfacher Hang 1, Höhenlage 2, Südhang 4, auf Startgebot und alle Gebote (bis 14.4.4 überall 1).
const AUK_PREIS_AKT={1:1,2:1,3:1}, AUK_PREIS_LAGE={einfach:1,hoehe:2,sued:4};
// Seit 13.7.5 (Entscheidung 9): Wert des Loses = Hektar × AUK_WERT_HA × Gebiet × Lage × Akt × Landpreis (S.landF). Auf Stufen mit DIFF.klug
// gehen die Gegner bis AUK_KLUG[0] bis [1] davon, statt wie sonst 14.000 bis 26.000 € je Hektar nach Laune. AUK_WERT_HA ist die alte Obergrenze der Laune.
const AUK_WERT_HA=26000, AUK_KLUG=[.9,1];
// Sätze zur Lage im Weinberg und beim Pflanzen. Seit dem Nachtrag zu 14.5 (Maik 25.11.2026) für alle drei Lagen gleich gebaut, statt der alten Sätze nur für den Südhang
// und den Sekt.
const LAGE_SATZ={
  auf:{einfach:'dem einfachen Hang',hoehe:'der kühlen Höhenlage',sued:'dem steilen Südhang'},
  nur:'Sie wächst nur auf {lage}, jede Lage hat ihre Sorte.',
  kein:'{sorte} wächst nur auf {lage}, und dort ist kein Platz frei. Jede Lage hat ihre Sorte. {woher}',
  woher:{einfach:'Einfachen Hang gibt es bei den Auktionen und beim Makler.',
    hoehe:`Höhenlage gibt es bei den Auktionen ab dem Rang ${RAENGE[AUK_SICHER[0].r].name}.`,
    sued:`Südhang gibt es bei den Auktionen ab dem Rang ${RAENGE[AUK_SICHER[1].r].name} und einmal mit der Spitzenlage.`},
  voll:'Auf {lage} ist kein Platz frei.',
  roden:'Die Fläche bleibt {lage}, nachgepflanzt wird dort wieder nur die Sorte dieser Lage.',
  komp:'Jede Lage hat ihre Sorte: Auf dem einfachen Hang wächst die Menge-Sorte, auf der kühlen Höhenlage die Sekt-Sorte, auf dem steilen Südhang und in der Spitzenlage die Spitzen-Sorte. Gepflanzt wird nur, so weit die eigene Lage freies Land hat. Damit niemand ohne Land dasteht, kommt nach dem Rang {hoehe} und nach dem Rang {sued} je einmal sicher ein Los der neuen Lage unter den Hammer.'};
// Version 7.0 (Schritt I): In der langen Partie kommt der Weinskandal rund alle anderthalb Jahre, die Erbschaft alle drei.
// Damit nicht immer derselbe Text steht, wechseln die Varianten der Reihe nach durch (S.vz), ohne Zufall.
// Version 7.0 (Schritt J, Maik 16.11.2026): Nach einem Weinskandal ist SKANDAL_PAUSE Monate Ruhe (S.skAb), sonst füllt er spät die Lücke der schlechten Ereignisse.
const SKANDAL_PAUSE=48;
const VARIANTEN={
  skandal:[['Weinskandal erschüttert das Land','Ein Großhändler hat Frostschutzmittel in seinen Wein gemischt, jetzt trauen die Leute keinem Winzer mehr.'],
    ['Gefälschte Etiketten aufgeflogen','Ein Abfüller hat billigen Tafelwein tausendfach als Spätlese verkauft. Jetzt schauen die Kunden jeder Flasche misstrauisch aufs Etikett.'],
    ['Fernsehbericht schockt Weinfreunde','Ein Fernsehmagazin zeigt verschimmelte Fässer in einer Großkellerei. Seitdem lassen viele Kunden den Wein im Regal stehen.'],
    ['Zucker im Most','Mehrere Kellereien haben heimlich Zucker in den Most gekippt. Die Zeitungen sind voll davon, die Kunden halten sich zurück.'],
    ['Wasser im Wein','Ein Händler hat seinen Wein mit Leitungswasser gestreckt. Der Spott ist groß, die Kauflust klein.']],
  erbschaft:['Eine entfernte Großtante hat dir {b} hinterlassen. Sie hat deinen Wein wohl heimlich gemocht.',
    'Ein alter Stammgast hat dich in seinem Testament bedacht: {b}. „Für den besten Schoppen im Ort“, steht darin.',
    'Ein Onkel aus Übersee, von dem keiner etwas wusste, hat dir {b} vermacht.',
    'Die Witwe eines Weinhändlers hinterlässt dir {b}. Ihr Mann habe immer von deinem Keller geschwärmt.',
    'Ein Schulfreund aus der Familie hat dir {b} hinterlassen, mit einem Zettel: „Mach was Gutes draus.“']
};
const EREIGNIS={
  gut:{
    mode:{ok:()=>!S.lage,los(){const fr=S.rollen?R().sorten.filter(sorteFrei):null, id=fr?fr[rint(0,fr.length-1)]:R().sorten.slice().sort((a,b)=>eignung(b)-eignung(a))[0], f=1+rnd(.2,.4), n=rint(4,6); S.lage={typ:'mode',f,rest:n,sorte:id}; schlag(80,`${SORTEN[id].name} ist plötzlich in Mode`,`Ein Fernsehkoch schwärmt ${fr?`von der Rebsorte ${SORTEN[id].name} ${WO[S.region]}, und plötzlich wollen alle diesen Wein`:`vom ${SORTEN[id].name} ${WO[S.region]}, und plötzlich wollen ihn alle`}. ${n} Monate lang bringt er ${Math.round((f-1)*100)}\u00a0% mehr.`,'rieslingmode',{du:1})}},
    erbschaft:{ok:()=>true,los(){const b=Math.round(rint(8,20)*1000*(1+S.rang/2)/100)*100; S.geld+=b; fx('kasse'); schlag(80,'Unverhoffte Erbschaft',`${variante('erbschaft').replace('{b}',eur(b))} Das Geld ist steuerfrei.`,'erbschaft',{du:1})}},
    kritiker:{ok:()=>S.lots.some(kritikerWein),los(){const l=S.lots.filter(kritikerWein).sort((a,b)=>b.qp-a.qp)[0], q=rint(3,5); l.medP=(l.medP||0)+q; /* seit 14.5.7 eigen am Wein (Annahme 25), bis 14.5.6 l.qp */ const a=ruhm(12); schlag(80,`Kritiker lobt deinen ${lotName(l)}`,`Ein bekannter Weinkritiker hat deinen ${lotName(l)} probiert und schwärmt in seiner Kolumne. Der Wein bekommt ${q} Punkte mehr, dazu +${a} Ansehen.`,'weinkritiker',{du:1})}}
  },
  schlecht:{
    // Seit 17.4.1.5 ist der Hagel kein Ereignis mehr, er kommt fest aus dem Jahrgang (hagelMonat in kern.js, HAGEL im Abschnitt Konzept 17).
    maschine:{ok:()=>S.maschinen.length,los(){const ma=S.maschinen[rint(0,S.maschinen.length-1)], n=rint(20,40); ma.zustand=Math.max(10,ma.zustand-n); schlag(80,'Maschinenschaden',`Dein${mTyp(ma).f?'e':''} ${mTyp(ma).name} ${MASCH_SCHADEN[ma.typ]||MASCH_SCHADEN.klein}. Der Zustand sinkt um ${n} auf ${ma.zustand}\u00a0%. ${ma.zustand<MASCH_ROT?`Unter ${MASCH_ROT}\u00a0% f\u00e4llt ${maschEr(ma)} aus, bis ${maschEr(ma)} gewartet ist.`:`Eine Wartung bringt ${maschEr(ma)==='er'?'ihn':'sie'} wieder in Schuss.`}`,'maschine',{du:1})}},
    skandal:{ok:()=>!S.lage&&monatNr()>=(S.skAb||0),los(){const f=1-rnd(.2,.35), n=rint(3,5), [t,x]=variante('skandal'); S.lage={typ:'skandal',f,rest:n}; S.skAb=monatNr()+SKANDAL_PAUSE; schlag(80,t,`${x} ${n} Monate lang bringen alle Weine ${Math.round((1-f)*100)}\u00a0% weniger.`,'weinskandal',{du:1})}},
    helferweg:{ok:()=>S.helfer>0&&S.loehne.helfer[0]<=lohnF(LOHN_BILLIG)&&S.geld>4000,los(){const b=clamp(Math.round(S.geld*rnd(.05,.1)/100)*100,2000,30000); S.loehne.helfer.shift(); S.helfer--; S.geld-=b; schlag(80,'Erntehelferin über alle Berge',`Deine am schlechtesten bezahlte Erntehelferin ist über Nacht verschwunden, und mit ihr ${eur(b)} aus der Kasse. Ersatz findest du beim Arbeitsamt.`,'helferweg',{du:1})}}
  }
};
// Löhne: Das Arbeitsamt bietet jeden Monat einen neuen Monatslohn zwischen LOHN_MIN und LOHN_MAX, getrennt für Erntehelfer und Lagerarbeiter.
// Wer eingestellt ist, behält seinen Lohn. S.loehne merkt ihn je Kopf, aufsteigend sortiert. Entlassen wird immer der teuerste.
const LOHN_ARTEN=['helfer','lagerarb'];
// Von 13.3.3 bis 17.6.4.1 gab es SEKT_ANS (8) Ansehen einmal im Jahr, in dem mindestens ein Sekt angemeldet wird (S.sektJahr). Seitdem zählt der Sekt
// wie jeder Wein je Weinberg und Jahrgang nach ANSEHEN17.wein.sekt (Bauplan 17.6.4 Annahme 2).
// Seit 13.3.5: fester Zuschlag aufs Ansehen bei der Anmeldung nach der Pflegestufe des Weins (l.pfl: Setzling, Rebstock, Premier Cru, Grand Cru),
// vom Terroir (l.bst ab NAME_BODEN_AB) noch einmal ANS_TERROIR. Gilt für jeden Wein und den Sekt, nicht für gepanschten (Annahme von Claude: auch beim Sekt).
// Seit 14.2.6 (Annahme 15): ANS_PFLEGE und ANS_TERROIR sind weg, das Ansehen bei der Anmeldung folgt den Qualitätspunkten (ANS_JE_QP).
// Seit 13.3.3: Die Sekt-Sorte macht nur Sekt, direkt bei der Lese und ohne Grundwein, die Lagerarbeiter stellen ihn her. Sekt aus Qualitätswein oder Kabinett (SEKT_STUFEN) ist weg.
// Reife und Punkte rechnet der Sekt auf SEKT_GRUND (Annahme von Claude, damit Reife und Qualitätspunkte wie bisher laufen). SEKT_QP ist seit 14.5.2 weg, der Sekt trägt die Qualität seines Weinbergs.
// Seit 17.6.3.1 hat der Sekt seinen eigenen Flaschenpreis (PREIS17.flasche.sekt, 9,25 €), bis dahin Grundwein mal SEKT_F (1,6). Die Sekt-Sorte (sektStar) bringt dazu SEKT_STAR.
const SEKT_STAR=1.1, SEKT_GRUND='qba';
// Version 12.1 (Maik 20.11.2026): Sekt nur mit eigenem Sektkeller, einmal zu kaufen ab R_SEKT für SEKTKELLER_PREIS. Sein Ausbau ist die Degorgier- und Abfüllanlage
// ab FREI.sekt_anlage (seit 14.4.2 mit dem ersten eigenen Sekt, 13.7.8 bis 14.2 mit dem Rebstock der Sekt-Sorte), sie halbiert die Kosten je Flasche (SEKT_ANLAGE_F), ohne Leute und ohne Wartung, deshalb nicht in der Maschinenliste.
// SEKT_KOSTEN ist Sektflasche, Korken und Agraffe. Einzige Wahl des Spielers bei der Lese: SEKT_REIFE Monate reifen oder HEFE_LANG Monate auf der Hefe (Feld hefe am Wein).
// Seit 13.3.3 bringt das lange Hefelager Punkte (bis 12.9.5 der Faktor 1,25). Seit 14.5.7 (Maik 25.11.2026, Frage 2) als HEFE_LANG_P Punkte am Sekt (l.sektP):
// im Preis 1 Punkt gleich 1 Prozent, bei der Jury die Punkte direkt, die Qualität des Weinbergs bleibt unberührt (bis 14.5.6 HEFE_LANG_QP auf die Punkte).
// Preise und Faktor sind Annahmen von Claude bis zum Messlauf 12.1.7. Die Gegner rechnen ihren Sekt weiter über regionF.
const SEKTKELLER_PREIS=40000, SEKT_ANLAGE_PREIS=30000, SEKT_ANLAGE_F=.5, SEKT_ANLAGE_NAME='Degorgier- und Abfüllanlage', SEKT_REIFE=9, HEFE_LANG=24, HEFE_LANG_P=6;
// Schritt 3: Faktor des Gebiets auf das Jahreseinkommen der Gegner. ertragF voll (seit 17.4.1.6 ohne preisF), Sterne mit ★★★ (ihre beste Sorte),
// sektPreisF nur auf den Anteil GEGNER_SEKT, weil Sekt beim Test-Spieler rund 6 bis 14 % der Einnahmen bringt (Messung Schritt 2).
const GEGNER_SEKT=.1;
// Temperatur: Gradzahl passend zu Monat und Wetter, nur zur Anzeige. Frost liegt immer unter null, alles andere bei mindestens 1 °C.
// S.temp merkt die gewürfelte Zahl des Monats. Fehlt sie (alte Spielstände, Spielstart), gilt der Wert ohne Streuung.
const TEMP_MONAT=[2,3,7,11,15,18,20,20,16,11,6,3], TEMP_WETTER={sonnig:4,mild:0,regen:-2,kalt:-5};
/* ================= Wachstum ================= */
// Seit 17.4.2 reifen die Trauben Woche für Woche nach den Wetterkarten (Abschnitt Konzept 17, HANG_START, HANG_SCHRITT). OE_START und OE_PLUS sind weg.
// Seit 13.4.6: die Chance in Worten (seit 17.4.2 nur noch beim Anregen der Gegner, anregText), am Lese-Knopf, ab 0,6 gut, ab 0,35 mittel, sonst gering (Annahme von Claude im Bauplan 13.4).
const CHANCE_WORT=[[.6,'gut'],[.35,'mittel'],[0,'gering']];
// Seit 13.4.6 (Maik 21.11.2026): Der Weingut-Manager warnt, sobald er eingestellt ist, wenn alle wartenden Felder zusammen mehr als MGR_WARN
// vom erwarteten Erlös der Ernte des Jahres ausmachen. Erwartet heißt: sichere Lese jetzt, als Wein der höchsten erlaubten Stufe. 13.7 setzt für die Lehrjahre 0,3.
const MGR_WARN=.4;
// Weinpreise (S.markt): Schritt je Monat, unten, oben, wie bis 13.6. In der Meisterprüfung gilt DIFF.markt (seit 13.7.5).
const MARKT_SCHWANK=[.06,.85,1.15];
// Seit 13.7.5: Satz zum Markt im Winzerboten (DIFF.marktSatz), wenn sich die Lage ändert: gut ab MARKT_SATZ[0][0], schwach unter MARKT_SATZ[1][0]. Wortlaut seit 13.8.
// MARKT_SATZ_PUFFER: Zurück auf normal erst, wenn die Weinpreise so weit wieder drin sind, sonst springt der Satz an der Grenze jeden Monat (seit 13.7.6).
const MARKT_SATZ_PUFFER=.05;
const MARKT_SATZ=[[1.1,'gut','Die Händler zahlen gerade gut','Im Weinhandel ist Bewegung, die Händler zahlen so gut wie lange nicht.'],
  [.9,'normal','Die Weinpreise sind wieder normal','Der Weinhandel hat sich beruhigt, die Preise sind wieder, wie man sie kennt.'],
  [0,'schwach','Die Händler halten sich zurück','Die Händler zahlen gerade schlecht, und wer warten kann, verkauft lieber später.']];
// Seit 13.7.3 (Bauplan 13.7, Maik 21.11.2026): Was am Lese-Knopf steht, je Spielstufe (CHANCE_ZEIGE): Lehrjahre die Zahl, Gesellenjahre das Wort, Meisterprüfung nichts.
// In den Lehrjahren sagt der alte Winzer dazu, was er tun würde: warten ab RAT_WARTEN, sonst lesen. Seine Warnung kommt dort schon ab MGR_WARN_STUFE.einfach.
const MGR_WARN_STUFE={einfach:.3}; // seit 17.4.2 ohne CHANCE_ZEIGE und RAT_WARTEN (altes Wagnis)
// Seit 13.6.1 (Bauplan 13.6, Maik 21.11.2026): vier Jahrhundertjahre ab dem Terroir. Wer nie Terroir erreicht, bekommt keins.
// Seit 13.6.9 (Nachtrag 3, Maik 22.11.2026): fest JH_ABSTAND Jahre nach dem Aufstieg zum Terroir, danach JH_ANZAHL-1 weitere alle JH_ABSTAND Jahre
// (Wunschjahre 90, 95, 100, 105). Die ersten JH_VOR sind nur ein Vorgeschmack: Ankündigung und Wetter, aber in keinem Gebiet ein Jahrhundertwein,
// das Wagnis läuft wie in einem normalen Jahr.
// Warm (weg edel) bekommt Jahrhundertsommer, kühl (weg frost) Jahrhundertwinter, die Mitte wechselt ab: Sommer, Winter, Sommer, Winter.
// JH_ART: Name, Weg und die Tendenz, die der Winzerbote in der Mitte im Jahrhundertjahr klar meldet.
// Seit 17.4.1.4 überholt: Zahl, Abstand und Vorgeschmack (JH_ANZAHL 4, JH_ABSTAND 5, JH_VOR 1) sind weg. Die Jahrhundertjahre kommen aus dem Jahrgang (jgArt),
// nach Phasen und mit Abstand (Konzept 17 Teil 3), jedes ist ein echtes. Sommer oder Winter folgt bis 17.4.2 weiter dem Weg des Gebiets (jhArt, Annahme 9).
// Seit 13.6.2 (Maik 21.11.2026, Entscheidung 1): Im Jahrhundertjahr ist die Chance überall JH_CHANCE. Sommer: Edelfäulnis sicher, die Trockenbeerenauslese
// mit JH_CHANCE, sonst ist das Feld weg. Winter: Eiswein mit JH_CHANCE. Gelingt das, wird der Wein der Jahrhundertwein (Trockenbeerenauslese oder Eiswein).
// JH_QP: feste Punkte jedes Jahrhundertweins bei Wettbewerben, Lagerjahre und Medaillen geben nichts dazu. Startwert aus 13.6.3: damit liegt die
// Raritäten-Krone gegen ihren Favoriten bei etwa 70 Prozent (gemessen wird in 14.1).
// JH_ANS: Ansehen einmal bei der Anmeldung eines Jahrhundertweins, zusätzlich zum Ansehen der Stufe (Annahme von Claude).
// Seit 14.2.6 (Entscheidung 28): Statt JH_QP (bis 14.2.5: 163 feste Punkte) bekam der Jahrhundertwein JH_ZUSCHLAG. Seit 14.5.2 trägt er die Qualität seines Weinbergs.
// Seit 17.6.4.1 ist JH_ANS (100) weg, es wirkte nur bei der Anmeldung und geht im Jahrhundertwein-Siegel auf (ANSEHEN17.jh verdoppelt, Bauplan 17.6.4 Annahme 3).
// JH_CHANCE (.75) ist seit 17.4.2 weg.
// Seit 17.4.1.4 ohne sommerVor und winterVor (Vorgeschmack, bis 17.4.1.3), der Wortlaut steht in _geschichte entwurf.md unter "Aus 17.4 für 17.8".
// Seit 17.4.2 ein Text für jeden Jahrhundertjahrgang, bis 17.4.2.3 je nach Weg Sommer oder Winter.
// Seit 13.4.8 (Maik 21.11.2026): Ein misslungenes Wagnis kostet immer das ganze Feld, auch mit der Spende an die Feuerwehr. Ihre Frostfeuer
// halbieren stattdessen den Frost-Anteil beim Reben-Sterben zum Jahreswechsel (SP_FROSTFEUER). Satz dazu, Wortlaut seit 13.8.
const FROST_FEUER='Die Frostfeuer der Feuerwehr haben die Hälfte davon abgewendet';
const REIHE=['tafel','kab','spat','aus','ba','tba','eis']; // seit 17.4.3 ohne Qualitätswein (Annahme 8)
// Seit 8.0 Handlese: Felder mit Edelfäulnis brauchen je HAND_REBEN Reben einen echten Erntehelfer (Köpfe, Fahrer zählen mit).
// Seit 11.5 (Teil C1) liest jeder dreimal so viel (HAND_REBEN 3000 statt 1000), und die Familie liest ihre ALLEIN_HA Hektar auch von Hand selbst.
// Seit 10.3 (B3) zählen gefrorene Trauben ohne Edelfäulnis nicht mehr, Eiswein gibt es ohne sie ohnehin nicht.
// Fehlen sie und ist eine Maschine im Einsatz, liest die Maschine (masch), daraus wird höchstens Tafelwein (seit 17.4.3, bis dahin Qualitätswein). Ohne Maschine lesen die Helfer, die da sind.
const HAND_REBEN=3000;
/* ================= Weinkompendium (seit 11.1, Wissens-Seiten und Geschichten seit 11.3, Siegel nach Rollen seit 11.4) ================= */
// Sammelbuch und Nachschlagewerk. Seit 11.4 (Maik 19.11.2026) gibt es Siegel nach Rollen: zehn Einträge und 30 Siegel je Partie.
// Die neun Stufen und der Sekt hängen an genau einer Sorte der Partie und nennen sie im Titel ("Kabinett vom Müller-Thurgau").
// Federweißer bis Spätlese gehören zur Menge-Sorte, alle drei Siegel über verkaufte Flaschen. Auslese bis Eiswein gehören zur Spitzen-Sorte,
// Bronze und Silber über verkaufte Flaschen, Gold nur mit einer Goldmedaille. Der Sekt gehört zur Sekt-Sorte, Bronze und Silber über die Menge, Gold mit einer Goldmedaille.
// Flaschen derselben Stufe aus einer anderen Sorte zählen nicht, gepanschter Wein zählt nie. Die drei Rebsorten sind Wissens-Seiten ohne Siegel.
// Gebiet und Lagen, Keller und Technik, Gefahren und die Edelfäulnis sind Wissens-Seiten ohne Siegel (wissen:1), lesbar von Anfang an.
// Der Rang schaltet frei, was der Spieler darf, das Kompendium belohnt, was er nutzt. Es sperrt nichts, was man zum Spielen braucht: Die Zeile "Im Spiel" steht immer da.
// Im Spielstand: S.komp[id]={st,...}. st: 0 gesperrt, 1 Bronze, 2 Silber, 3 Gold. Seit 11.4 zählt f die verkauften Flaschen, gm merkt die Goldmedaille
// (Gold zählt erst ab Silber), r ist der beste Stand nach den Regeln von 11.4 (nur der geht ins Album). l sind die gelesenen Liter einer Sorte.
// Felder aus 11.1 bis 11.3 (n, g, gd, jg) und die alten Sorten-Einträge bleiben im Spielstand liegen, zählen und erscheinen aber nicht mehr.
// S.kompV ist der Stand der Regeln (2 seit 11.3, 3 seit 11.4). S.kompNeu sammelt neue Siegel für den nächsten Winzerboten. Ohne Wirkung aufs Geld: Boni und Meilensteine kommen in 11.5.
// Kennungen nie umbenennen, sie stehen in Spielständen und im Album (KOMP_ALBUM_KEY: bester Stand je Eintrag über alle Partien, nur zum Ansehen).
// KOMP_W: alle Schwellen an einer Stelle, je Eintrag Flaschen für Bronze, Silber und Gold. Ohne dritte Zahl gibt es Gold nur mit einer Goldmedaille.
// Alle Zahlen hat Maik am 20.11.2026 abgenommen, nach sechs Probepartien mit den neuen Sorten: Kabinett und Spätlese angehoben (vorher 12.000 und 40.000, 15.000 und 50.000),
// Trockenbeerenauslese und Eiswein gleich schwer mit 250 und 1.000 (vorher 100 und 1.000), Beerenauslese Bronze ab 250 (vorher 200). Federweißer, Tafelwein, Trockenbeerenauslese und Eiswein macht der Test-Spieler nicht, sie sind geschätzt. Gemessen wird in 11.5.
// Seit 17.4.5 (Maik 01.12.2026, Antwort A, [[Weinbau-Spiel Entscheidungen#Das Siegel Qualitätswein wird Siegel Volltreffer]]): Das Feld qba ist das Siegel Volltreffer
// (SIEGEL_VOLL, Name). Es zählt verkaufte Flaschen aller eigenen Stillweine mit mindestens SIEGEL_VOLL.sterne Sternen beim Reife-Treffer, jede Sorte,
// ohne Sekt und gepanschten Wein. Die Schwellen KOMP_W.rolle.qba (1.000, 6.000, 20.000) bleiben, Kennung stufe_qba auch (Spielstände, Album). Annahme 17.4.5, Stellschraube.
const SIEGEL_VOLL={name:'Volltreffer',sterne:5};
const KOMP_W={rolle:{feder:[1000,10000,30000],tafel:[500,3000,10000],qba:[1000,6000,20000],kab:[1000,20000,60000],spat:[1000,20000,75000],
  aus:[500,5000],ba:[250,2000],tba:[250,1000],eis:[250,1000],sekt:[500,5000]}};
const KOMP_ALBUM_KEY='oechsle-album';
const KOMP_ST=['','Bronze','Silber','Gold'], KOMP_ST_WORT=['','entdeckt','gemeistert','Legende'];
// Goldmedaille heißt im Spiel Platz 1: Gold bei der Landesprämierung, Platz 1 beim Bundeswettbewerb oder bei der Weltweinschau. Sekt tritt erst ab dem Bundeswettbewerb an.
const KOMP_GOLDMED='eine Goldmedaille (Platz 1 bei einem Wettbewerb)', KOMP_GOLDMED_SEKT='eine Goldmedaille (Platz 1 beim Bundeswettbewerb oder bei der Weltweinschau)';
// Kapitel: Kennung, Zeichen, kurzer Name für den Knopf, voller Name.
const KOMP_KAP=[['sorte','🍇','Sorten','Rebsorten'],['stufe','🍷','Stufen','Stufen'],['gebiet','⛰️','Gebiet','Gebiet und Lagen'],['gefahr','⛈️','Gefahren','Gefahren']];
// Seit 17.4.5: Kopf für Seiten aus dem Kapitel "technik", das seit 17.3.5.6 nicht mehr in KOMP_KAP steht (nur im Weinlexikon).
const KOMP_KAP_TECHNIK=['technik','🔧','Technik','Technik'];
// Die Geschichten (seit 11.3): Weinwissen in höchstens vier Sätzen, ohne Zahlen des Spiels. Die Zahlen stehen je Eintrag in der Zeile "Im Spiel" und kommen aus dem Code.
// Quelle und Faktencheck: Vault-Notiz "Weinbau-Spiel Weinkompendium Texte". Seit 11.4 dazu die zehn neuen Sorten und je Gebiet der Regional-Sekt (sekt_<Sorte>).
const KOMP_TEXT={
  wickler:'Ein kleiner Falter, dessen Raupen zweimal im Jahr zuschlagen. Die erste Generation heißt Heuwurm und frisst im Frühsommer an den Blüten, die zweite heißt Sauerwurm und bohrt sich im Sommer in die Beeren. Wo sie fressen, zieht Fäulnis ein. Viele Winzer hängen Duftstoffe in den Weinberg, die die Männchen verwirren.',
  mehltau:'Ein Pilz, der mit Reben aus Amerika nach Europa kam und auch Peronospora heißt. Er braucht Wärme und Nässe: Nach Regen zeigen die Blätter helle Ölflecken, auf der Unterseite wächst ein weißer Rasen. Die Beeren schrumpfen dann zu Lederbeeren. Gegen ihn wurde die Bordeauxbrühe aus Kupfer und Kalk erfunden.',
  kirsch:'Eine kleine Fruchtfliege aus Ostasien. Anders als die heimischen Essigfliegen sägt das Weibchen gesunde, reifende Beeren an und legt seine Eier hinein. Die Beeren laufen aus, und es riecht nach Essig. Dunkle Sorten mit dünner Schale trifft es am härtesten.',
  sorte_riesling:'Der König der deutschen Weißweine und der Spezialist für kühle Steillagen. Er reift spät und braucht Geduld im Keller. Dafür belohnt er dich mit feiner Säure und Weinen, die Jahrzehnte halten. Als Sekt ist er eine Klasse für sich.',
  sorte_mueller:'1882 von Hermann Müller aus dem Thurgau gezüchtet, eine Kreuzung aus Riesling und Madeleine Royale. Die Rebe ist genügsam, reift früh und trägt viel. Ihre Weine sind mild, fruchtig und schnell trinkreif. Große Kunst wird selten daraus, ein verlässliches Einkommen schon.',
  sorte_silvaner:'Seit 1659 in Franken zu Hause, zuerst gepflanzt in Castell. Auf Muschelkalk und Lehm wird er erdig und würzig, mit milder Säure. Er drängt sich nicht vor und passt deshalb zu fast jedem Essen, am liebsten zu Spargel.',
  sorte_spaetb:'Die Diva unter den Rotweinen, anderswo heißt sie Pinot Noir. Sie will die besten Lagen, wenig Ertrag und einen Kellermeister mit ruhiger Hand. Gelingt alles, wird der Wein samtig und vielschichtig. Als Grundwein für Sekt ist sie ebenfalls erste Wahl.',
  sorte_portug:'Eine alte Rotweinsorte, die früh reift und reichlich trägt. Mit Portugal hat sie trotz des Namens wohl nichts zu tun, sie kam über Österreich nach Deutschland. Ihr Wein ist hell, mild und unkompliziert, oft wird Weißherbst daraus. Getrunken wird er jung.',
  sorte_troll:'Der Hauswein der Württemberger, eingewandert aus Südtirol, wo er Vernatsch heißt. Aus „Tirolinger“ wurde mit der Zeit Trollinger. Er ist hellrot, leicht und duftet nach Kirsche. Am besten schmeckt er jung, aus dem Viertele-Glas.',
  sekt:'Beim Sekt gärt der fertige Wein ein zweites Mal, diesmal in der Flasche. Dabei entsteht die Kohlensäure, und die Hefe gibt ihm über Monate seine cremige Art. Danach wird jede Flasche Tag für Tag gerüttelt, bis die Hefe im Hals sitzt und herausgeschossen wird. Ein Winzersekt liegt mindestens neun Monate auf der Hefe.',
  stufe_feder:'Traubenmost, der gerade erst zu gären begonnen hat, trüb, süß und prickelnd. Er gärt in der Flasche weiter, deshalb darf sie nie fest verschlossen sein. Nach wenigen Wochen ist der Zauber vorbei. Dazu gehört Zwiebelkuchen.',
  stufe_tafel:'Die einfachste Stufe, heute steht dafür „Deutscher Wein“ auf dem Etikett. Die Trauben dürfen aus dem ganzen Land kommen, die Anforderungen sind niedrig. Kein Wein zum Angeben, aber einer, der auch in schwachen Jahren gelingt.',
  // stufe_qba ist seit 17.4.5 das Siegel Volltreffer (SIEGEL_VOLL)
  stufe_qba:'Den richtigen Lesetag zu finden, ist die halbe Kunst des Winzers. Liest er zu früh, schmeckt der Wein grün und sauer, liest er zu spät, wird er breit und müde. Manchmal stimmt alles: Zucker und Säure liegen genau dort, wo der Wein sie braucht. Solche Jahrgänge vergisst ein Winzer sein Leben lang nicht.',
  stufe_kab:'Die erste Stufe der Prädikatsweine, leicht, fein und mit wenig Alkohol. Der Name kommt vom „Cabinet“, dem Keller, in dem Kloster Eberbach seine besten Fässer verwahrte. Zucker zusetzen ist ab hier verboten, der Wein muss aus eigener Kraft gelingen.',
  stufe_spat:'1775 kam der Bote mit der Leseerlaubnis zu spät nach Schloss Johannisberg, die Trauben waren schon überreif. Der Wein daraus wurde der beste, den man dort je getrunken hatte. Seitdem lässt man Trauben mit Absicht länger hängen. Was am Ende zählt, ist das Mostgewicht, nicht der Kalender.',
  stufe_aus:'Hier wird von Hand sortiert. Nur vollreife Trauben kommen in die Bütte, alles Unreife und Kranke bleibt draußen. Das kostet Menge und Zeit. Dafür wird der Wein dicht, lange haltbar und bei Sammlern begehrt.',
  stufe_ba:'Für sie werden überreife, edelfaule Beeren einzeln aus den Trauben gepickt. Die Edelfäule hat ihnen Wasser entzogen, übrig bleiben Zucker und Aroma. Heraus kommt wenig, aber ein honigsüßer Wein, der Jahrzehnte reifen kann.',
  stufe_tba:'Die Spitze der Leiter. Die Beeren sind am Stock fast zu Rosinen geschrumpft, ein Leser schafft an einem Tag oft nur ein paar Handvoll. Der Most ist so dick, dass die Hefe kaum dagegen ankommt. 150 Grad Öchsle braucht es dafür, die Zahl kennst du vom Titelbild.',
  stufe_eis:'Die Trauben bleiben bis in den Winter hängen und werden bei mindestens sieben Grad unter null gefroren gelesen und sofort gepresst. Das Wasser bleibt als Eis in der Presse, heraus läuft nur süßer, dichter Saft. Echter Eiswein entsteht aus gesunden, gefrorenen Trauben. Ein Pokerspiel bleibt es trotzdem, oft kommt der Frost zu spät oder gar nicht.',
  gebiet_mosel:'Deutschlands ältestes Weinbaugebiet, schon die Römer pflanzten hier Reben. An Mosel, Saar und Ruwer stehen die steilsten Weinberge Europas, gearbeitet wird fast nur von Hand. Der dunkle Schiefer speichert tagsüber Wärme und gibt sie nachts an die Reben ab. So entstehen leichte, mineralische Rieslinge, die man in der ganzen Welt kennt.',
  gebiet_rheingau:'Bei Wiesbaden fließt der Rhein ein Stück nach Westen, und die Hänge schauen genau nach Süden. Im Norden hält der Taunus den kalten Wind ab. Hier stehen Kloster Eberbach und Schloss Johannisberg, wo die Spätlese erfunden wurde. Riesling und Spätburgunder aus dem Rheingau gelten seit Jahrhunderten als fein und teuer.',
  gebiet_rheinhessen:'Das größte deutsche Anbaugebiet, das „Land der tausend Hügel“ zwischen Bingen, Mainz und Worms. Löss und Kalk, wenig Regen und milde Winter bringen verlässliche Ernten. Die sanften Hügel lassen sich gut mit Maschinen bearbeiten. Lange stand Rheinhessen für Masse, heute kommen von hier einige der spannendsten Weine im Land.',
  gebiet_pfalz:'Im Schutz des Pfälzerwaldes ist es so warm, dass Feigen, Mandeln und Zitronen im Freien reifen. Rund 1.800 Sonnenstunden im Jahr machen die Weine voll und kräftig. Mitten hindurch führt die Deutsche Weinstraße, an der sich ein Weindorf ans andere reiht.',
  gebiet_franken:'Entlang der Mainschleifen wächst der Wein auf Muschelkalk und Keuper. Das Klima ist rauer als am Rhein, mit heißen Sommern und kalten Wintern. Typisch sind trockene, erdige Weißweine, allen voran der Silvaner. Abgefüllt wird in den Bocksbeutel, die bauchige Flasche und das Markenzeichen der Franken.',
  gebiet_wuerttemberg:'Am Neckar und seinen Nebenflüssen wächst mehr Rotwein als Weißwein, oft auf alten Terrassen mit Trockenmauern. Die Württemberger trinken ihren Wein am liebsten selbst, kaum etwas verlässt das Land. Ausgeschenkt wird in der Besenwirtschaft. Hängt ein Besen an der Tür, hat der Winzer geöffnet.',
  spitze:'Jedes Gebiet hat diesen einen Hang, über den alle reden: steil, steinig und von morgens bis abends in der Sonne. Die Trauben werden dort reifer als irgendwo sonst. Solche Lagen bleiben über Generationen in einer Familie. Kommt eine unter den Hammer, bietet das halbe Tal mit.',
  keller1:'Der erste Schritt in die Moderne sind Tanks aus Edelstahl mit Kühlung. Darin gärt der Most langsam und sauber bei der Temperatur, die du willst. Die frischen Fruchtaromen bleiben im Wein, statt mit der Wärme zu verfliegen.',
  keller2:'Ein kühles Gewölbe hinter einer schweren Tür. Hier ruht von jedem Jahrgang ein ausgesuchter Wein, ganz ohne Eile, und mit jedem Jahr steigt sein Wert. Viele alte Weingüter hüten so eine Kammer, manche Flasche darin ist älter als der Winzer selbst.',   // seit 17.6.5.1 Schatzkammer, der Text zum Großen Holzfass steht in _fuehrer entwurf.md
  keller3:'Ein Gewölbe voller kleiner Eichenfässer mit je 225 Litern, innen über dem Feuer geröstet. Sie geben dem Wein Noten von Vanille, Rauch und Schokolade mit. Nach drei Füllungen ist ein Barrique ausgelaugt und muss ersetzt werden. Teurer geht Ausbau kaum, feiner auch nicht.',
  sektkeller:'Für Sekt bekommt der fertige Grundwein in der Flasche Zucker und Hefe, das heißt Tirage. Die Hefe gärt ein zweites Mal, und weil die Flasche zu ist, bleibt die Kohlensäure im Wein. Danach liegt er auf der Hefe, in Deutschland mindestens neun Monate, gute Sekte oft zwei Jahre und länger. Auf Rüttelpulten wird jede Flasche gedreht, bis die Hefe im Hals sitzt. Beim Degorgieren friert man den Hals ein und lässt den Pfropfen herausschießen, ein Schuss Dosage macht den Sekt trocken oder milder. Zum Schluss kommen Korken und Agraffe drauf, das Drahtkörbchen, das den Druck hält.',
  reife:'Mit dem Abfüllen ist ein Wein nicht fertig. In der Flasche runden sich Säure und Frucht, aus jungen, lauten Aromen werden reife. Am besten liegt er dunkel, kühl und ruhig. Einfache Sorten trinkt man trotzdem jung, ein großer Riesling hält Jahrzehnte.',
  zuckern:'Zucker im Most macht den Wein nicht süßer, die Hefe vergärt ihn zu mehr Alkohol. Bei einfachen Weinen ist das in Grenzen erlaubt, bei Prädikatswein streng verboten. Wasser im Wein war und ist immer Betrug. Wer es trotzdem tut, sollte die Weinkontrolle nicht vergessen.',
  masch_duenger:'Reben holen jedes Jahr Nährstoffe aus dem Boden, die irgendwann fehlen. Der Streuer hängt hinten am Schlepper und verteilt den Dünger gleichmäßig zwischen den Zeilen. Von Hand mit dem Eimer landet immer zu viel auf einem Fleck und zu wenig auf dem nächsten.',
  masch_klein:'Die kleine Maschine für den Anfang, gezogen vom Schlepper. Sie fährt über die Rebzeile und rüttelt die Beeren mit Schlagstäben vom Stock. Aussuchen kann sie nicht, sie nimmt mit, was hängt. Edelfaule Trauben bleiben deshalb Handarbeit.',
  masch_laub:'Im Juni wachsen die Triebe über den Drahtrahmen hinaus. Der Laubschneider stutzt sie wie eine Hecke, oben und an den Seiten. Danach kommen Licht und Luft an die Trauben, sie reifen besser und faulen seltener.',
  masch_gross:'Die große Maschine fährt aus eigener Kraft und steht wie ein Tor über der Rebzeile. Sie schüttelt die Beeren ab, trennt Blätter und Stiele und sammelt alles im eigenen Tank. Ein echter Vollernter schafft viel mehr als der im Spiel, hier bleibt er klein, damit deine Leute wichtig bleiben. In Steillagen kommt er ohnehin nicht weit.',
  masch_abfuell:'Spülen, füllen, verkorken, etikettieren, alles an einem Band. Von Hand geht bei jeder Flasche ein Schluck daneben, die Anlage füllt auf den Millimeter genau. Und sie arbeitet sauber, kein Keim kommt mit in die Flasche.',
  hagel:'Ein Sommergewitter reicht. In wenigen Minuten zerfetzt Hagel die Blätter und schlägt die Trauben vom Stock. Meist trifft es nur einen schmalen Streifen, der Nachbar bleibt verschont. Angeschlagene Beeren faulen schnell, was noch hängt, will gut beobachtet werden.',
  spaetfrost:'Im Frühjahr treiben die Reben aus, und die jungen Triebe vertragen keinen Frost. Gefürchtet sind die Eisheiligen Mitte Mai. Eine einzige klare Nacht kann einen großen Teil der Ernte kosten, lange bevor eine Traube da ist. Manche Winzer stellen dann Frostkerzen zwischen die Zeilen.',
  edel:'Der Pilz Botrytis ist Fluch und Segen. Auf unreifen Trauben ist er schlicht Fäule und verdirbt die Ernte. Auf reifen Beeren macht er bei Morgennebel und Nachmittagssonne die Schale durchlässig, das Wasser verdunstet, Zucker und Aroma bleiben. Ohne ihn gäbe es keine Beerenauslese.',
  skandal:'1985 flog auf, dass Weine mit Glykol gesüßt worden waren, einem Stoff, der sonst in Frostschutzmitteln steckt. Über Nacht kaufte kaum noch jemand Wein, auch nicht von den ehrlichen Winzern. Bis das Vertrauen zurück war, vergingen Jahre. Seitdem sind die Weingesetze deutlich strenger.',
  kontrolle:'Weinkontrolleure haben eine feine Nase und das Recht, jeden Keller zu betreten. Sie kommen ohne Anmeldung, ziehen Proben und lesen das Kellerbuch. Wer sauber arbeitet, hat nach einer Stunde wieder seine Ruhe.',
  maschine:'Im Weinberg liegen Steine, stehen Pfähle und spannen sich Drähte, irgendwann erwischt es jede Maschine. Ärgerlich wird es mitten in der Lese, wenn jeder Tag zählt. Wer regelmäßig wartet, steckt einen Schlag besser weg.',
  helferweg:'Lese ist Knochenarbeit, und gute Leute sind im Herbst überall gefragt. Wer seine Helferinnen knapp hält, steht eines Morgens mit einer weniger da. Dass dann auch Geld aus der Kasse fehlt, macht es nicht besser. Ein fairer Lohn ist die billigste Versicherung.',
  sorte_se_elbling:'Eine der ältesten Rebsorten Europas, schon die Römer bauten sie an der Mosel an. Heute wächst sie fast nur noch an der Obermosel auf Muschelkalk. Ihr Wein ist leicht, trocken und sehr säurebetont. Genau so wünscht man sich einen Grundwein für Sekt.',
  sorte_me_weissb:'Ein Burgunder mit feiner Säure und zartem Duft nach Apfel und Birne. Er ist unkompliziert im Weinberg und verlässlich im Ertrag. Zum Essen passt er fast immer, deshalb verkauft er sich Jahr für Jahr gut.',
  sorte_se_graub:'Eine Spielart des Spätburgunders mit rötlich-grauen Beeren. Früher hieß er Ruländer und wurde süß ausgebaut, heute ist er trocken ein Liebling der Kundschaft. Seine Weine sind kräftig und rund, mit Noten von Birne und Nuss.',
  sorte_sp_scheu:'1916 von Georg Scheu in Alzey gezüchtet, mitten in Rheinhessen. Sie duftet unverwechselbar nach schwarzer Johannisbeere und Grapefruit. Die Rebe reift spät, will gute Lagen und verträgt strengen Winterfrost schlecht. In guten Jahren wird aus ihr ein edelsüßer Wein von Weltklasse.',
  sorte_me_dornf:'1955 in Weinsberg gezüchtet und in der Pfalz groß geworden. Die Rebe ist robust, wächst kräftig und trägt verlässlich. Ihr Wein ist tiefdunkel, fast schwarz, mit viel Frucht von Kirsche und Brombeere.',
  sorte_se_chard:'Die bekannteste Weißweinsorte der Welt, zu Hause im Burgund und in der Champagne. In Deutschland ist sie erst seit 1991 zugelassen und fühlt sich in der warmen Pfalz besonders wohl. In der Champagne ist sie eine der drei klassischen Sorten für Schaumwein.',
  sorte_sp_gewuerz:'Eine uralte, eigenwillige Sorte mit rötlichen Beeren. Ihr Duft nach Rosen, Litschi und Marzipan ist unverwechselbar. Sie trägt wenig und launisch, bringt aber viel Zucker mit. Für edelsüße Auslesen ist sie wie gemacht.',
  sorte_se_bacchus:'Eine Kreuzung aus den 1930er-Jahren, benannt nach dem römischen Weingott. Er reift früh und wird auch dort reif, wo es dem Riesling zu kühl ist. Seine Weine duften blumig nach Muskat und Holunderblüte und haben wenig Säure. Nirgends ist er so beliebt wie in Franken.',
  sorte_se_schwarzr:'Mit dem Riesling ist er nicht verwandt, er gehört zur Familie der Burgunder. Seine Blätter sind unten weiß behaart, als wären sie mit Mehl bestäubt, daher der zweite Name Müllerrebe. In der Champagne heißt er Pinot Meunier und ist eine der drei klassischen Sorten für Schaumwein. Als Rotwein ist er rund, mild und fruchtig.',
  sorte_sp_lemb:'Eine spät reifende Rotweinsorte, die in Österreich Blaufränkisch heißt. In Deutschland wächst sie fast nur in Württemberg, in den wärmsten Lagen am Neckar. Ihr Wein ist dunkel, würzig und kräftig, mit Noten von Brombeere und Pfeffer. Im Barrique wird er zu einem der besten Rotweine des Landes.',
  sekt_se_elbling:'An der Obermosel ist Sekt vom Elbling eine alte Spezialität, gleich gegenüber in Luxemburg wird aus derselben Rebe Crémant. Die kräftige Säure des Grundweins hält ihn frisch und schlank. Er perlt fein und duftet nach grünem Apfel und Zitrone. Getrunken wird er jung, am liebsten an einem Sommerabend.',
  sekt_se_riesling:'Rund um Wiesbaden und Eltville sitzen seit dem 19. Jahrhundert einige der ältesten Sektkellereien Deutschlands. Ihr liebster Grundwein ist der Riesling von den Hängen am Rhein. Seine Säure trägt den Sekt, dazu kommen Noten von Pfirsich und Zitrus. Lange auf der Hefe wird er cremig, ohne seine Frische zu verlieren.',
  sekt_se_graub:'Als Sekt zeigt der Grauburgunder seine runde, weiche Seite. Er bringt weniger Säure mit als der Riesling, dafür Schmelz und einen Hauch von Birne und Nuss. In Mainz, am Rand von Rheinhessen, reift Sekt seit dem 19. Jahrhundert in tiefen Gewölbekellern. Viele Winzer im Hügelland machen ihren Sekt heute selbst, Flasche für Flasche.',
  sekt_se_chard:'Sekt nur aus weißen Trauben heißt Blanc de Blancs, und die klassische Sorte dafür ist der Chardonnay. In der warmen Pfalz reift er voll aus und gibt dem Sekt Fülle und einen Duft nach gelbem Apfel. Lange auf der Hefe kommen Noten von Brioche und Nuss dazu. So kommt ein Stück Champagne an die Weinstraße.',
  sekt_se_bacchus:'Aus Bacchus wird ein duftiger Sekt, der nach Holunderblüte und Muskat riecht. Weil die Sorte wenig Säure mitbringt, lesen die Winzer die Trauben dafür früh, solange sie noch frisch schmecken. Er ist kein Sekt zum Lagern, sondern einer für den Sommer. Am besten schmeckt er jung und gut gekühlt.',
  sekt_se_schwarzr:'Nirgends in Deutschland wächst so viel Schwarzriesling wie in Württemberg. Presst man die dunklen Trauben sofort, bleibt der Saft fast hell, und es wird ein Blanc de Noirs daraus, ein weißer Sekt aus roten Trauben. Darf der Most kurz auf der Schale liegen, wird er zum Rosé. Wie in der Champagne gibt der Schwarzriesling dem Sekt Frucht und eine runde, weiche Art.'
};
// Seit 11.4: Sorten, die es in zwei Rollen oder schon vor 11.4 gab, teilen sich die Geschichte.
for(const [a,b] of Object.entries({me_mueller:'mueller',me_silvaner:'silvaner',sp_silvaner:'silvaner',se_riesling:'riesling',sp_riesling:'riesling',sp_spaetb:'spaetb',me_troll:'troll'})) KOMP_TEXT['sorte_'+a]=KOMP_TEXT['sorte_'+b];
// Welche Stufe zu welcher Rolle gehört (Maik 19.11.2026). Der Sekt gehört zur Sekt-Sorte.
const KOMP_STUFE_ROLLE={feder:'menge',tafel:'menge',qba:'menge',kab:'menge',spat:'menge',aus:'spitze',ba:'spitze',tba:'spitze',eis:'spitze'};
// Spielstände ohne Rollen (vor 11.4) bekommen die Rollen über diese feste Liste (Maik 20.11.2026): Menge, Sekt, Spitze je Gebiet mit den alten Sorten.
// Beim Sekt zählt dort jeder Sekt, egal aus welcher Sorte.
const KOMP_ALT_ROLLEN={mosel:['mueller','spaetb','riesling'],rheingau:['silvaner','spaetb','riesling'],rheinhessen:['portug','mueller','silvaner'],
  pfalz:['portug','mueller','riesling'],franken:['mueller','spaetb','silvaner'],wuerttemberg:['troll','spaetb','riesling']};
// Ins Album schreibt ein alter Spielstand nur, wo es dieselbe Sorte in derselben Rolle auch neu gibt, sonst zählt das Siegel nur in der Partie.
const KOMP_ALT_ALBUM={'mueller|menge':'me_mueller','riesling|spitze':'sp_riesling','silvaner|spitze':'sp_silvaner','troll|menge':'me_troll','silvaner|menge':'me_silvaner'};
// Je Eintrag: kap, titel, text (die Zeile "Im Spiel", gebaut aus den Zahlen des Codes), immer (die Zeile steht schon in der Liste), wissen (Wissens-Seite ohne Siegel).
// Einträge mit Siegeln: name (Stufe oder Sekt), stufe, rl (Rolle der Sorte), w (Schwellen aus KOMP_W). Der Titel kommt aus kompTitel.
const KOMP={};
const KOMP_ROLLE_SIEGEL={menge:'Die Siegel für Federweißer bis Spätlese hängen an dieser Sorte.',sekt:'Die Siegel für den Sekt hängen an dieser Sorte.',spitze:'Die Siegel für Auslese bis Eiswein hängen an dieser Sorte.'};
// Seit 11.8: Die beiden Kästen aus dem alten Kapitel Stufen sind die Seite "Reifezeit und Regeln" im Lexikon.
KOMP_TEXT.regeln='Ein Wein braucht Zeit, erst im Fass und dann in der Flasche. Wann du was anmelden darfst, schreibt das Weinrecht genau vor.';
// Album über alle Partien (Maik 19.11.2026): bester Stand je Eintrag, eigener Speicher-Schlüssel wie bei der Bestenliste. Der Test-Spieler schreibt nichts hinein.
// Es liegt getrennt von den drei Spielständen, Löschen oder Überschreiben eines Spielstands rührt es nicht an. Das Spiel schreibt nur hinein und liest nie daraus zurück.
// Seit 11.4 (Maik 20.11.2026): je Sorte ein Eintrag für jede ihrer Stufen, 55 Weine und 165 Siegel. Kennung wein_<Sorte>_<Stufe>, beim Sekt wein_<Sorte>_sekt.
// Die 16 Einträge aus 11.1 bis 11.3 (sechs alte Sorten, Sekt, neun Stufen) bleiben unverändert als eigener Block, neu geschrieben wird dort nichts mehr.
const KOMP_ALBUM=[];
// Seit 11.8 (Maik 20.11.2026): Das Fenster von unten mit fünf Kapiteln ist weg. Siegel stehen auf dem Siegelbrett, Wissen im Lexikon, beides im Weinarchiv.
// Siegelbrett, Variante B: oben Zähler und Ruf des Hauses mit sieben Marken (R1), darunter je Sorte ein Fenster mit einer Zeile je Wein, unten das Album.
// Wer alle drei Siegel hat, bekommt das Gold-Etikett, beim Silvaner in Franken ist es der Bocksbeutel (Maik 20.11.2026). Nur zum Ansehen, ohne Wirkung aufs Geld.
const KOMP_BRETT=[['menge','Menge-Sorte'],['spitze','Spitzen-Sorte'],['sekt','Sekt-Sorte']];
// Ohne Thema: Titel und Satz je Monat, ohne Foto.
const FLAUTE=['Stille Wochen in den Weinbergen','Rebschnitt im ganzen Land','Der Saft steigt in die Reben','Die Knospen brechen auf','Die Reben blühen','Kleine Beeren am Stock','Die Trauben werden weich','Die Öchsle steigen','Lese-Zeit im ganzen Land','Goldenes Laub, späte Trauben','Ruhe in den Kellern','Kurze Tage, ruhige Fässer'];
const FLAUTE_TEXT=['Die Reben ruhen, die Winzer planen das neue Jahr und schärfen die Scheren.','Überall wird geschnitten und gebunden. Wer jetzt sauber arbeitet, erntet im Herbst besser.','Wenn die Rebe weint, ist der Winter vorbei. Bald zeigen sich die ersten Knospen.','Zartes Grün an den Stöcken. Jede kalte Nacht lässt die Winzer jetzt bangen.','Ein feiner Duft liegt über den Hängen. Jetzt entscheidet sich, wie viele Trauben es gibt.','Aus den Blüten sind kleine, harte Beeren geworden. Der Sommer kann kommen.','Die Beeren färben sich und werden weich. Ab jetzt zählt jede Sonnenstunde.','Mit jeder warmen Woche steigt der Zucker in den Trauben. Die Winzer messen fleißig.','In den Weinbergen wird geschnitten und geschleppt, in den Kellern gärt der junge Most.','Das Laub färbt sich, die späten Trauben hängen noch. Mutige warten auf mehr Öchsle.','Die meisten haben gelesen, in den Fässern gärt der neue Jahrgang. Nur an den besten Hängen hängen noch Trauben.','Die Tage sind kurz, im Keller ist es still. Wer noch Trauben am Stock hat, schaut jeden Morgen in den Himmel.'];
// Version 4.5 (Paket 6): je Monat zwei weitere ruhige Schlagzeilen. flauteKopf nimmt zufällig eine der drei, nie dieselbe wie beim letzten Mal (S.flauteZ).
const FLAUTE_MEHR=[
  [['Frostklare Tage im Weinberg','Die Hänge liegen still, nur die Krähen ziehen ihre Runden. In den Stuben wird über Rebsorten und Preise gestritten.'],['Winzer am Ofen','Wer jetzt Zeit hat, rechnet. Die meisten kommen zu dem Schluss, dass das letzte Jahr besser hätte sein können.']],
  [['Scheren klappern im ganzen Land','Ein Auge Rebe zu viel, und im Herbst hängen die Trauben dünn. Die Alten schneiden streng, die Jungen mutig.'],['Das Holz kommt aus dem Weinberg','Überall brennen kleine Feuer mit altem Rebholz. Es riecht nach Rauch und ein bisschen nach Frühling.']],
  [['Die Rebe weint','Aus den frischen Schnitten tropft der Saft. Für die Winzer ist das das schönste Zeichen, dass der Winter vorbei ist.'],['Pflanzzeit geht zu Ende','Wer jetzt noch Reben in die Erde bringt, muss sich beeilen. In den Rebschulen wird es leer.']],
  [['Bange Nächte','Ein klarer Himmel freut die Spaziergänger und ärgert die Winzer. Eine Frostnacht reicht, um die jungen Triebe zu verbrennen.'],['Erstes Grün an den Hängen','Die Knospen sind aufgebrochen, die Hänge bekommen einen grünen Schimmer. Jetzt bloß kein Frost mehr.']],
  [['Blütenduft über den Hängen','Ganz zart und nur ein paar Tage lang riecht es in den Weinbergen nach Blüte. Wer es kennt, bleibt kurz stehen.'],['Bloß kein Regen jetzt','Während die Reben blühen, schauen alle Winzer gleichzeitig in den Himmel. Nasse Blüten bringen lockere Trauben.']],
  [['Grüne Kugeln am Stock','Die Beeren sind noch hart und sauer, aber schon gut zu zählen. Erste Winzer wagen eine Schätzung für den Herbst.'],['Laubarbeit in vollem Gang','Blätter zupfen, Triebe kürzen, Gassen mähen. Im Juni hat kein Winzer Zeit für etwas anderes.']],
  [['Farbe kommt in die Trauben','Die roten Sorten färben sich, die weißen werden goldgelb und weich. Ab jetzt zählt jede Sonnenstunde.'],['Hitze in den Steillagen','Wer mittags im Weinberg steht, versteht, warum die Alten um fünf Uhr anfangen.']],
  [['Die Wespen sind da','Sie riechen den Zucker früher als jedes Messgerät. Für die Winzer heißt das: Es geht bald los.'],['Messgerät im Dauereinsatz','Überall stehen Winzer zwischen den Reben und halten Beeren gegen das Licht. Das Öchsle-Fieber ist ausgebrochen.']],
  [['Traktoren auf allen Wegen','Auf den Straßen geht es nur noch im Schritttempo voran. Wer es eilig hat, muss eben warten.'],['Volle Kisten, krumme Rücken','In den Weinbergen wird geschnitten und geschleppt. Abends riecht das ganze Dorf nach frischem Most.']],
  [['Nebel am Morgen, Sonne am Mittag','Das beste Wetter für späte Trauben. Mancher Winzer lässt seine besten Trauben jetzt noch hängen.'],['Die Weinfeste sind vorbei','In den Dörfern werden die Bänke weggeräumt, in den Kellern wird es ernst.']],
  [['Der junge Wein schmeckt','Überall wird probiert, gelobt und geschimpft. Jeder Winzer findet seinen Jahrgang besser als den des Nachbarn.'],['Kahle Stöcke, volle Fässer','Das Laub ist gefallen, die Arbeit wandert in den Keller.']],
  [['Die letzten Trauben am Stock','Ein paar Mutige haben noch Trauben hängen. Ob daraus ein Wunder wird oder ein Ärgernis, weiß noch keiner.'],['Stille Nacht im Keller','Die Fässer ruhen, der Wein arbeitet langsam vor sich hin. Für die Winzer die ruhigste Zeit im Jahr.']]
];
// Version 4.5: Die Geschichte aus dem Vorspann geht weiter. Je Partie einmal, gemerkt in S.gesch. Als Artikel mit Wichtigkeit 45, Aufstieg und Wetter bleiben vorn.
const DORF={
  most:['Im alten Keller gärt es wieder','Zum ersten Mal seit Jahren blubbert es im Gewölbekeller. Die Ratte hat sich das Ganze von der obersten Fassreihe aus angesehen und wirkte fast ein bisschen beeindruckt.'],
  winter1:['Ein Winter ist geschafft','Am Stammtisch wird mitgezählt. Einen Winter hast du hinter dir, zwei fehlen noch, dann ist die Wette verloren. Der Wirt hat die Wettkasse schon mal hinter den Tresen gestellt.'],
  wette:['Die Wette ist verloren','Drei Winter, und {gut} gibt es immer noch. Der Wirt hat die Wettkasse geleert und davon eine Runde auf dich ausgegeben. Bezahlt haben ausgerechnet die, die am lautesten gelacht haben.'],
  // Version 7.7: Nachlese aus dem Dorf in der Ausgabe nach jeder Feier (n0 nach dem Kaufvertrag, n1 bis n9 nach dem Aufstieg zu RAENGE[i]). Sie wiederholt das Kapitel nicht.
  // Die alten Rang-Artikel r1, r3, r5 und r8 sind darin aufgegangen.
  n0:['Neue Gesichter am Hang','Die drei Hektar mit dem alten Gewölbekeller sind verkauft, an {gut}. Am Stammtisch wird schon gewettet: keine drei Winter, sagen die meisten. Nur der alte Winzer von nebenan hat nicht mitgewettet. Er schaut lieber über den Zaun.'],
  n1:['Der alte Winzer hat es ja gleich gesagt','Seit deiner Feier erzählt der alte Winzer von nebenan jedem, er habe dein Talent als Erster erkannt. Beim Bäcker, beim Friseur und zweimal nach der Messe. {nachbar} grüßt neuerdings über den Zaun zurück. Im Dorf gilt das als Ritterschlag.'],
  n2:['Ein Korken im Pfarrgarten','Der Korken von deiner Feier im Gewölbekeller ist angeblich bis in den Pfarrgarten geflogen. Der Pfarrer hat ihn aufgehoben und will ihn zum Erntedank ausstellen. Im Käseladen wundern sie sich derweil, warum {gut} neuerdings jede Woche ein Stück Bergkäse bestellt.'],
  n3:['Eine Kiste für das Rathaus','Nach seinem Besuch bei dir hat der Bürgermeister gleich eine Kiste Spätlese bestellt. Für das Rathaus, sagt er. Im Rathaus hat sie bisher keiner gesehen. Am Schulhof wird schon gewettet, wann die erste Erntemaschine durchs Dorf fährt. Winken wollen die Kinder auf jeden Fall.'],
  n4:['Die Blaskapelle übt wieder','Nach dem Fest in deinem Hof hat die Blaskapelle beschlossen, wieder regelmäßig zu üben. Dienstags, bei offenem Fenster. Im Rathaus hängt dein Name jetzt groß auf einem Zettel neben dem Rednerpult. Für das nächste Mal.'],
  n5:['Sonntagsausflug zum Gut','Seit das Wappen über deiner Tür hängt, kommen sonntags Ausflügler aus der Stadt zu {gut}. Sie fotografieren die Freitreppe und fragen, wo der große Vollernter steht, von dem alle reden. Im Keller soll es eine Ratte mit eigenem Käsefach geben, erzählt man sich. Bestätigt hat das niemand.'],
  n6:['Die Nadel im Schaufenster','Der Juwelier in der Kreisstadt hat die goldene Traubennadel nachgemacht und ins Schaufenster gelegt. Verkauft hat er noch keine. Aber drei Leute haben gefragt, ob man sie auch ohne Rang tragen darf. Der Weinbauverband prüft das.'],
  n7:['Wer steht auf der Gästeliste?','Im Dorf wird seit Tagen gerätselt, wer zu deinem ersten Hoffest eingeladen wird. {gegner} behauptet, {er} hätte ohnehin keine Zeit. Die Kinder haben schon mal Lampions gebastelt, für alle Fälle.'],
  n8:['Ein neues Kissen für den Präsidenten','Aus dem Verband ist zu hören, dass der Präsident ein neues Kissen für seinen Stuhl bestellt hat. Dicker als das alte. Im Dorf sagt man, er wolle es sich noch ein paar Jahre gemütlich machen. Der Wirt hat trotzdem schon ein Fass für die nächste Wahlfeier zurückgelegt.'],
  n9:['Die Wettkasse hängt jetzt an der Wand','Der Wirt hat die alte Wettkasse von damals wieder hervorgeholt, die mit den drei Wintern. Sie hängt jetzt eingerahmt über dem Tresen, daneben dein Bild aus dem Festsaal. Darunter klebt die kleine Anzeige, mit der alles anfing. Wer sie ausgeschnitten hat, verrät keiner.']
};
// Seit 13.8.6 (Bauplan 13.8, Maik 21.11.2026): der dritte Absatz am Küchentisch, n ist die Generation, die übergibt. Ab der dritten nur, solange Kronen fehlen.
const genSatz=n=>{if(n===1) return 'Dann zeigst du aus dem Fenster auf die Hänge. „Ich habe gepflanzt. Jetzt lass es reifen.“'; if(n===2) return 'Draußen hängen die Trauben schwer an den alten Stöcken. „Es ist gereift. Jetzt hol die Krone.“';
  const f=KRONEN.length-kronen().length; return f<=0?'':f===1?'„Eine Krone fehlt noch. Die ist für dich.“':'„Die Kronen fehlen noch. Die sind für dich.“'};
const GEN_TEXT={
  anfang:{t:'Eine Flasche für später',p:()=>['Der erste eigene Wein ist in der Flasche. Eine davon kommt nicht ins Lager, sondern bekommt einen eigenen Platz im Regal im Gewölbekeller. Aufs Etikett schreibst du: „Für den Tag, an dem einer von uns Präsident wird.“','Am Stammtisch lachen sie, als du davon erzählst. „Ob ich das selbst erlebe, weiß ich nicht“, sagst du. „Aber einer von uns macht sie auf.“','Die Ratte im Keller hat den Platz sofort begutachtet. Korken mag sie zum Glück nicht.'],
    mut:()=>`Eine Partie kann über mehrere Generationen gehen. Alle ${GEN_JAHRE} Jahre übernimmt dein Kind das Weingut mit allem, was du aufgebaut hast. Das Ziel ist der Stuhl des Präsidenten, egal in welcher Generation. Zu Ende ist die Partie erst danach, mit der letzten Übergabe und der Chronik.`},
  g2:{t:'Der Schlüssel und die Flasche',p:()=>[`${GEN_JAHRE} Jahre nach dem ersten Spatenstich liegen zwei Dinge auf dem Küchentisch: der alte Kellerschlüssel und die Flasche vom ersten Jahrgang. Das Etikett ist schon ein wenig vergilbt.`,'„Den Schlüssel kannst du benutzen“, sagst du zu deinem Kind. „Die Flasche noch nicht.“',genSatz(1)]},
  g3:{t:'Ein Satz, den jeder kennt',p:()=>[`${2*GEN_JAHRE} Jahre liegt die Flasche jetzt im Regal. Das Etikett ist vergilbt, die Schrift kaum noch zu lesen. Aber dein Kind kennt den Satz auswendig: „Für den Tag, an dem einer von uns Präsident wird.“`,'Am Stammtisch sitzen längst die Enkel derer, die damals gewettet haben. Gelacht wird nicht mehr. Der Schlüssel wechselt die Hand, die Flasche bleibt im Regal.',genSatz(2)]},
  weiter:{t:'Wieder wechselt der Schlüssel',p:()=>['Noch eine Generation, noch ein Kellerschlüssel auf dem Küchentisch. Die Flasche liegt immer noch im Regal, und der Staub darauf ist älter als jeder im Haus.','„Irgendwann“, sagt man in der Familie, wenn jemand nach ihr fragt.'+(S.sieger?'':' Der Stuhl im Festsaal wartet auch noch.'),genSatz(genNr()-1)].filter(Boolean)},
  offen:{t:'Der Schlüssel wechselt die Hand',p:()=>['Wieder liegt der alte Kellerschlüssel auf dem Küchentisch. Die Flasche vom ersten Jahrgang ist längst getrunken, aber sie steht noch an ihrem Platz: leer, im Regal im Gewölbekeller.','„Präsident waren wir schon“, sagst du zu deinem Kind. „Jetzt zeig, dass es kein Glück war.“',genSatz(genNr()-1)].filter(Boolean)}
};
// Das Ende der Partie. wie: 'gen' beim letzten Generationswechsel (im Monatswechsel, als Sonderausgabe), 'frei' bei der freiwilligen Übergabe im Rathaus.
// art: 'best' nach dem Sieg bei der Weltweinschau (Ehrenpräsident), sonst 'gut'. Abgewählt ist kein drittes Ende, nur ein anderer Satz.
// Danach ist der Spielstand abgeschlossen (S.ende): Er zeigt nur noch die Chronik (Reiter ende), weiterspielen geht nicht mehr.
// Seit 13.6.4 gibt es nur noch das beste Ende (ENDE_NAME und ENDE_WERT kennen gut weiter, für alte Einträge in der Bestenliste).
const ENDE_BILD={best:'flasche-kueche-zwei'};
// Sprüche der Gegner: vorbei = er überholt dich, du = du überholst ihn, erfolg = nach deinem Sieg in einem Wettbewerb.
const GEGNER_SPRUCH={
  vorsicht:{vorbei:n=>`„Langsam ist auch eine Geschwindigkeit“, sagt ${n}, als sie an dir vorbeizieht.`,du:n=>`${n} gratuliert dir mit einem Korb Äpfel. „Nicht übermütig werden“, steht auf dem Zettel.`,erfolg:n=>`${n} hat deine Medaille in der Zeitung ausgeschnitten. Wofür, sagt sie nicht.`},
  qualitaet:{vorbei:n=>`„Das war zu erwarten“, sagt ${n} über seinen Vorsprung. Er sagt das öfter.`,du:n=>`${n} lässt ausrichten, Glück sei keine Leistung. Gratuliert hat er trotzdem.`,erfolg:n=>`${n} will deinen Siegerwein jetzt selbst nachprüfen lassen. Die Jury hat abgelehnt.`},
  zocker:{vorbei:n=>`„Tschüss, ${anr('Nachbar','Nachbarin')}!“, ruft ${n} und hupt beim Vorbeifahren am Weingut.`,du:n=>`${n} hat bei deinem Aufstieg so getan, als würde er telefonieren.`,erfolg:n=>`${n} behauptet, er hätte dieses Jahr gar nicht mitgemacht, sonst wäre es anders gelaufen.`}
};
// Version 4.5: Ab dem dritten Jahr steht statt "Rat vom alten Winzer" eine Rubrik in der Ecke. S.rubSack ist ein gemischter Stapel aller Texte, erst wenn er leer ist, kommt alles wieder.
const RUBRIK={
  k:{h:'☕ Dorfklatsch',t:['{nachbar} hat beim Weinfest das Tanzbein geschwungen. Das Bein soll sich inzwischen erholt haben.','Im Dorf wird erzählt, {gegner} rede mit den Reben. Angeblich antworten sie.','Der Hund von {nachbar} hat schon wieder Trauben gefressen. Diesmal nur die Spätlese.','Beim Bäcker gibt es jetzt Rieslingbrot. Niemand weiß genau, was darin ist.','{nachbar} hat einen neuen Traktor. Er ist rot, laut und viel zu groß für die Gasse.','Am Stammtisch wird gestritten, ob Rotwein zu Fisch passt. Die Antwort steht seit drei Wochen aus.','Der Pfarrer segnet dieses Jahr auch die Erntemaschinen. Die von {gegner} gleich zweimal.','{nachbar} schwört, im Weinberg einen Fuchs mit Sonnenbrille gesehen zu haben. Der Wirt schwört, dass es nach dem dritten Schoppen war.','Die Ortsdurchfahrt wird gesperrt, weil die Winzer ein Fass über die Straße rollen. Es ist leer, sie üben nur.','{gegner} soll sich einen Hut gekauft haben, „für den Festsaal“. Im Dorf wird schon gewettet, wann {er} ihn das erste Mal trägt.','Die Kinder der Grundschule haben Trauben gelesen und den Saft selbst gepresst. Er war besser als manche Spätlese im Ort.','{nachbar} hat den Zaun zu {gut} neu gestrichen. Nur auf der eigenen Seite.',
    '{nachbar} hat beim Kellerfest den Korkenzieher verloren. Gefunden wurde er im Hut des Bürgermeisters.','Die Feuerwehr übt dieses Jahr mit Traubensaft. Wasser sei zu langweilig, sagt der Kommandant.',
    'Im Dorf wird erzählt, {gegner} lasse die Fässer nachts von einer Katze bewachen.','Der Gesangverein probt jetzt im Gewölbekeller. Die Akustik ist gut, der Heimweg weniger.',
    '{nachbar} hat sich eine Wetterstation gekauft. Seitdem weiß das ganze Dorf als Erstes, wann es regnet.','Am Stammtisch wird gestritten, wer die älteste Rebe im Ort hat. Die Rebe selbst schweigt.',
    'Die Kirchturmuhr geht seit der Lese zehn Minuten vor. Keiner hat Zeit, sie zu stellen.','{gegner} wurde beim Bäcker gesehen, wie {er} heimlich die Öchsle eines Rosinenbrötchens gemessen hat.',
    'Der Bürgermeister hat eine Rede über den Weinbau gehalten und dabei dreimal Riesling und Silvaner verwechselt.','Im Weinberg von {nachbar} steht eine neue Vogelscheuche. Die Stare sitzen am liebsten auf ihrem Hut.',
    'Auf dem Wochenmarkt gibt es jetzt Traubenkernöl. Der Verkäufer verspricht, es helfe gegen alles außer Hagel.','Der Dorfpolizist hat einen Traktor geblitzt. Ein neuer Rekord, sagt der Fahrer stolz.']},
  l:{h:'✉️ Leserbrief',t:['„Früher hatte der Wein noch Öchsle! Heute schmeckt alles nach Marketing.“|Ein Rentner {wo}','„Warum hält der Federweiße nur drei Monate? Ich trinke ihn das ganze Jahr.“|Ein Leser, der das ganze Jahr trinkt','„Mein Mann sitzt seit drei Wochen im Keller und misst. Kann mir jemand sagen, wann er wiederkommt?“|Eine besorgte Ehefrau','„Der Winzerbote schreibt zu wenig übers Wetter.“|Ein Leser, der das Wetter mag','„Sehr geehrte Redaktion, auch Müller-Thurgau hat Gefühle.“|Freundeskreis Müller-Thurgau','„Ich habe meine Lese um einen Tag verschoben und alles richtig gemacht. Das wollte ich nur mal sagen.“|Ein zufriedener Winzer','„Wer hat in der Nacht meine Erntekisten umgestapelt? Sie stehen jetzt schöner da, aber trotzdem.“|Ein Winzer {wo}','„Bitte mehr Kreuzworträtsel.“|Eine Leserin','„Eiswein ist doch einfach nur kalter Wein. Ich verstehe die Aufregung nicht.“|Ein Gast aus der Stadt','„Mein Opa sagt, früher war der Winter kälter. Mein Opa sagt das über alles.“|Ein Enkel',
    '„Warum heißt er Federweißer, wenn er doch trüb ist?“|Ein Leser, der es genau wissen will','„Mein Nachbar sagt, Sekt ist nur Wein mit Schluckauf. Stimmt das?“|Eine Leserin {wo}',
    '„Seit vierzig Jahren lese ich den Winzerboten. Früher war er dicker.“|Ein treuer Abonnent','„Könnte der Wetterdienst bitte einmal recht haben, wenn es darauf ankommt?“|Ein Winzer mit nassen Füßen',
    '„Ich habe eine Trockenbeerenauslese probiert. Jetzt schmeckt mir kein Tafelwein mehr. Wer zahlt mir das?“|Ein verwöhnter Gaumen','„Meine Katze schläft nur noch im Weinkeller. Ist das normal?“|Eine Leserin {wo}',
    '„Warum steht im Wetterkasten nie, wann meine Schwiegermutter kommt?“|Ein Leser mit Sorgen','„Die Rätselecke ist zu leicht. Das Lösungswort war schon wieder Riesling.“|Ein Rätselfreund',
    '„Wer seine Reben nicht düngt, braucht sich über nichts zu wundern. Das musste mal gesagt werden.“|Ein alter Winzer {wo}','„Mein Enkel will Winzer werden. Den Kellerschlüssel kriegt er trotzdem noch nicht.“|Ein Großvater {wo}',
    '„Ich möchte mich beim Hagel entschuldigen. Ich habe ihn im Sommer herbeigewünscht, als es so heiß war.“|Ein reuiger Leser','„Muss der Winzerbote jeden Monat erscheinen? Ich komme mit dem Lesen nicht hinterher.“|Ein gemütlicher Leser']},
  s:{h:'💬 Spruch des Monats',t:['„Im Wein liegt die Wahrheit, im Keller die Arbeit.“','„Gute Trauben warten nicht, gute Winzer schon.“','„Ein Jahr ohne Frost ist wie ein Fass ohne Boden: zu schön, um wahr zu sein.“','„Wer im Herbst jammert, hat im Frühling geschlafen.“','„Erst messen, dann lesen, dann prahlen.“','„Der beste Dünger ist der Schatten des Winzers.“','„Geduld ist das teuerste Gewürz im Keller.“','„Ein guter Jahrgang hat viele Väter, ein schlechter nur das Wetter.“','„Wer jeden Monat verkauft, muss nie alles auf einmal verkaufen.“','„Die Rebe kennt keinen Feierabend, der Winzer auch nicht.“','„Lieber eine Spätlese in der Hand als eine Beerenauslese am Stock.“','„Öchsle zählt man im Herbst, Freunde im Winter.“',
    '„Der Keller vergisst nichts, der Winzer manchmal.“','„Wer den Boden pflegt, erntet mehr als Trauben.“','„Ein Fass ist nie zu groß, nur der Jahrgang zu klein.“',
    '„Im Juni zählt man Blüten, im Oktober Sorgen.“','„Ein Winzer sät Sorgen und erntet Geschichten.“','„Der Weinberg gehört dem Großvater, die Arbeit dem Enkel.“',
    '„Wer alles auf einmal liest, hat hinterher nichts zu erzählen.“','„Guter Wein braucht Sonne, Geduld und einen trockenen Keller.“','„Ein Korken hält den Wein, ein Versprechen die Familie.“',
    '„Das Wetter macht den Jahrgang, der Winzer den Wein.“','„Reich wird man im Keller, nicht am Marktstand.“','„Die Rebe wächst langsam, der gute Ruf noch langsamer.“']}
};
// Baut die Ausgabe aus TOP, FUSS und den Zeilen für "Kurz gemeldet".
// Version 9.0.1: Eiswein in der Zeitung, nur im Dezember (Maik 18.11.2026). Seit 17.4.5 kommt die Meldung zum eigenen Eiswein (eigen, Bild eiswein) im Januar, wenn im
// Dezember davor Eiswein gelesen wurde (eisEigen), denn ob die Frost-Woche kommt, zeigt erst die Lese. Bis 17.4.4: gefrorene Trauben am Stock, immer mit der Meldung,
// der Steuer-Tipp steht dann ohne Foto daneben. Sonst würfelt eisGeschichte(): In einem Jahr nach einer Geschichte nie (S.eisZ), sonst mit EIS_Z.
// Das ergibt rund jedes dritte Jahr. Davon ist mit EIS_PLEITE der geplatzte Poker eines Gegners (Bild frost, rund alle 6 bis 7 Jahre), sonst Eiswein bei einem Gegner,
// zuerst bei einem, dessen Poker in gegnerMonat aufging (g.eisJ), dann bei einem in einem kühlen Gebiet, sonst ohne Namen aus einem kühlen Gebiet.
// Seit 13.4.7 ist EIS_KUEHL weg, die Gebiete mit Frost kommen aus dem Wagnis des Jahres (wegChance).
const EIS_Z=.5, EIS_PLEITE=.45;
const EIS_TEXT={
  // Je Fall drei Fassungen im Wechsel (Maik 18.11.2026: "Alle als Abwechslung").
  // eigen seit 17.4.5 im Januar nach der Lese (alter Wortlaut in _geschichte entwurf.md, Aus 17.4 für 17.8).
  eigen:[['Dein Eiswein liegt im Fass','In einer Frostnacht im Dezember hast du gefrorene Trauben gelesen. Jetzt reift im Keller dein Eiswein, der König der Weine.'],['Klamme Finger, goldener Most','Mitten in der Nacht hast du im Dezember die gefrorenen Trauben geholt. Der Most ist dick wie Honig, jetzt hat er alle Zeit der Welt.'],['Der Frost hat sich gelohnt','Du hast gewartet, bis der Nachtfrost kam, und gelesen, bevor es taute. Im Fass liegt jetzt dein Eiswein.']],
  gegner:[['Eiswein-Glück für {n}','Bei klirrender Kälte hat {n} {wo} in der Nacht gefrorene Trauben gelesen. Der Eiswein dürfte ein kleines Vermögen bringen.'],
    ['Nachtlese bei {n}','Mit Stirnlampen und klammen Fingern wurden bei {n} {wo} gefrorene Trauben gelesen. Wer den Mut hat, hängen zu lassen, wird belohnt.'],
    ['{n} lacht über die Kälte','Während andere längst gelesen hatten, hingen bei {n} {wo} noch Trauben. Jetzt sind sie gefroren, und aus ihnen wird Eiswein.']],
  gebiet:[['Eiswein-Nacht {wo}','Bei klirrender Kälte waren die Winzer {wo} nachts im Weinberg. Wer seine Trauben hängen ließ, keltert jetzt Eiswein.'],
    ['Frost bringt Gold {wo}','Einige mutige Winzer {wo} haben auf Frost gesetzt und gewonnen. Ihr Eiswein ist schon vor der Lese verkauft.'],
    ['Gefrorene Trauben {wo}','Über Nacht ist es {wo} bitterkalt geworden. Für ein paar Winzer wird daraus der Wein ihres Lebens.']],
  pleite:[['Eiswein-Poker geplatzt','{n} {wo} hat die Trauben für Eiswein hängen lassen, doch der Frost kam nicht. Jetzt faulen sie am Stock.'],
    ['Kein Frost für {n}','Wochenlang hat {n} {wo} auf eine klirrende Nacht gewartet. Statt Eiswein gibt es matschige Trauben und lange Gesichter.'],
    ['Pech im Weinberg von {n}','Der Winter blieb {wo} zu mild. Was {n} für Eiswein hängen ließ, ist verdorben.']]
};
// Version 7.7: Je Partie ein Eintrag (S.bestenD), der bei jedem Aufstieg erneuert wird, höchstens 10. Sortiert nach Rang, dann Zeit vom Spielstart bis zum Aufstieg
// (schneller vorn), dann Spielstufe (schwerer vorn), bei völligem Gleichstand der ältere Eintrag vorn. Kein Ansehen mehr. Alte Einträge ohne Monate zählen mit ihren Jahren.
// Gibt deinen Platz zurück, 0 wenn du nicht unter den zehn bist.
const STUFE_WERT={einfach:0,mittel:1,schwer:2}, ENDE_WERT={gut:1,best:2,pleite:-1}, ENDE_NAME={gut:'🏁 gutes Ende',best:'🌍 bestes Ende',pleite:'💸 pleite'};
const BESTEN_I='Jede Partie kommt hier hinein, sobald du das erste Mal aufsteigst, und rückt bei jedem Aufstieg nach. Erst zählt der Rang, dann das Ende (das beste vor dem guten), dann die Zeit bis zum Rang, dann die Spielstufe.';
// Seit 10.3: Der Amtsantritt ist nicht mehr der Sieg. Der Ausblick nennt Wahl, Weltweinschau und die zwei Enden (A17).
const AMT_AUSBLICK='Zu Ende ist die Partie damit nicht, jetzt beginnt das Amt: In fünf Jahren wird gewählt, mit zwei Schlüsseln holst du die Weltweinschau ins Dorf, und am Schluss steht die letzte Übergabe mit der Chronik. Dort entscheidet sich, ob es das gute oder das beste Ende wird. Alles dazu steht im Rathaus im Fenster „Weinbauverband“.';
const SIEG_SPRUCH={vorsicht:'„Immer schön langsam, dann wird das schon“, sagt sie beim Anstoßen.',qualitaet:'„Qualität setzt sich eben durch“, sagt er und meint vor allem sich selbst.',zocker:'„Alles auf eine Karte, und die Karte hat gestochen“, grinst er in die Kameras.'};
/* ================= Aufgaben-Liste ================= */
// Grenzwerte seit 7.9: Düngen ist Rot ab 50 % Boden. "Konto gefährlich niedrig" heißt: weniger als die festen Kosten von zwei Monaten.
const DUENG_ROT=50;
/* ================= Ansichten ================= */
// Seit 7.9 im Fenster-Format: Jedes Fenster hat Überschrift und i. Im Fenster steht nur die Auswahl, alles zum Nachlesen steht im i.
// Seit 12.3.5 (Maik 20.11.2026): Der Name des Weinguts ist zugleich der Familienname auf Tafel und Holzbogen, höchstens NAME_MAX Zeichen, damit er groß bleibt. Alte Spielstände behalten längere Namen, die schrumpfen auf der Tafel.
const NAME_MAX=14;
// Version 8.0.1 "Dein Stand": Rangleiter mit Kurztexten (Maik 17.11.2026, ohne Manager-Stufen, die stehen im Arbeitsamt).
// Steht im Fenster "Dein Stand" (Tipp aufs Geld) und im Rang-Fenster unter Aktuelles. Erreichte Ränge mit Haken, der aktuelle mit Pfeil,
// die kommenden ausgegraut mit Schloss und rechts dem, was sie freischalten.
// Seit 17.8.8.8 nach FREI: Spitzen-Sorte und Südhang beim Weinbaurat, der Bundeswettbewerb beim Verbandsvorstand (bis dahin je einen Rang zu früh genannt).
const LEITER=['','Erntehelferinnen, Auktionen','Kabinett, Düngerstreuer','Spätlese, Landesprämierung, Erntemaschine','Sekt, Sektkeller, Weinfest','Vollernter, Rebmeisterinnen, Ausdünnen, Schatzkammer','Spitzen-Sorte, Südhang, Weinhandlung','Auslese, Beerenauslese, Eiswein, Bundeswettbewerb, Hoffest','Trockenbeerenauslese, Kontrollen','der Stuhl im Festsaal'];
const RANGL_I='Vorn steht der höchste Rang, bei gleichem Rang entscheidet das Ansehen. Was die anderen treiben, steht im Winzerboten.';
const SPRUNG_MAX=12;
/* ---- Infoseite: erscheint nach jedem Monatswechsel als Vollbild, die Zeitung "Der Winzerbote" vor dem Bild der Jahreszeit. Kopfleiste und Reiter fehlen, "Weiter" blendet aus und führt zu Aktuelles ---- */
const PHASE=['Winterruhe','Winterruhe','Austrieb','Austrieb','Blüte','Fruchtansatz'];
// Version 7.7: Zehn Szenen, 0 der Spielstart, 1 bis 8 der Aufstieg zu RAENGE[i], 9 der Sieg. bild ist das Standbild, video der Name für 8.1 (bilder/<video>.mp4).
// Bewegung: p0 und p1 schieben den Bildausschnitt (am Handy im Hochformat gut zu sehen), o ist der Brennpunkt, auf den bis s gezoomt wird.
const SZENEN=[
  // Seit 10.2.1: Die Anzeige zeigt den verwitterten Hof 1 im Sommer, so wie man ihn kauft (Maik 19.11.2026).
  {bild:'weingut-01-sommer',ort:'📰 Wie alles anfing',                   p0:'45% 50%',p1:'55% 50%',o:'50% 45%',s:1.18},
  {bild:'szene-1',    ort:'🎉 Feier vor der Scheune',              p0:'40% 50%',p1:'52% 50%',o:'50% 65%',s:1.18},
  {bild:'szene-2',    ort:'🎉 Feier im Gewölbekeller',             p0:'60% 50%',p1:'48% 50%',o:'52% 62%',s:1.2},
  {bild:'szene-3',    ort:'🎉 Feier im Weinberg',                  p0:'45% 50%',p1:'55% 50%',o:'50% 60%',s:1.2},
  {bild:'ehrung-hof', ort:'🎉 Feier im eigenen Hof',               p0:'58% 50%',p1:'42% 50%',o:'45% 62%',s:1.18},
  {bild:'szene-5',    ort:'🎉 Feier vor dem Gutshaus',             p0:'42% 50%',p1:'52% 50%',o:'50% 75%',s:1.2},
  {bild:'ehrung-saal',ort:'🎉 Ehrung im Festsaal des Verbands',    p0:'50% 70%',p1:'50% 40%',o:'50% 55%',s:1.24},
  {bild:'szene-7',    ort:'🎉 Hoffest im Garten',                  p0:'40% 50%',p1:'58% 50%',o:'50% 70%',s:1.18},
  {bild:'sieg',       ort:'🎉 Im Festsaal, neben dem großen Stuhl',p0:'50% 40%',p1:'50% 60%',o:'50% 72%',s:1.26},
  {bild:'szene-sieg', ort:'👑 Auf der besten Lage',                p0:'28% 50%',p1:'72% 50%',o:'62% 72%',s:1.16}
].map((x,k)=>({...x,video:k===0?'szene-start':k===9?'szene-sieg':'szene-'+k}));
// Für 8.1: Hier stehen die Videos, die es schon gibt (wie VIDEOS in sw.js). Solange leer, zeigt die Bühne das bewegte Standbild.
const SZENE_VIDEO=[];
// Kapitel der Geschichte je Szene (von Maik abgenommen am 17.11.2026). 0 ist die Geschichte vom Anfang (GESCHICHTE).
const KAPITEL=[null,
  ['Der neue Jahrgang liegt im Fass, und auf der Bank vor der Scheune stehen zwei Gläser.','Eins für dich, eins für den alten Winzer von nebenan, der seit dem ersten Tag über den Zaun schaut.','Er probiert, schweigt lange und sagt dann nur: „Hab ich doch gleich gesagt, aus dir wird was.“'],
  ['Im Gewölbekeller wird das erste Fass Wein angestochen, und die ersten Erntehelferinnen stoßen mit an.','Die Ratte sitzt oben auf dem Fass, als hätte sie es selbst gefüllt, und bekommt heute ihren Namen: Frau Öchsle.','Ab jetzt gibt es jeden Abend ein Stück Käse, dafür bewacht sie das Korkenlager.'],
  ['Eine Urkunde mit Goldrand, und ab jetzt darfst du bei der Landesprämierung antreten.','Am Stammtisch nimmt keiner mehr Wetten gegen dich an.','Der Bürgermeister kommt persönlich vorbei und trinkt das letzte Glas vom ersten Kabinett aus.'],
  ['Das halbe Dorf feiert in deinem Hof, die Blaskapelle spielt schief, aber laut.','Um Mitternacht knallt der erste Sektkorken, und Frau Öchsle flüchtet empört hinters Rüttelpult.','Der Sekt ist noch vom Bürgermeister, der nächste kommt aus deinem eigenen Keller.'],
  ['Aus dem kleinen Hof ist ein Gut geworden, mit Freitreppe, Wappen und einem Vollernter, so groß wie die alte Scheune.','Jetzt fehlt nur noch ein Stück steiler Südhang, denn nur dort wächst die Spitzen-Sorte.','Abends bringst du Frau Öchsle trotzdem selbst ihren Käse.'],
  ['Zum ersten Mal sitzt du im Festsaal des Weinbauverbands, der Präsident steckt dir die goldene Traubennadel an.','Ganz vorn steht der große Stuhl, an den du seit der Anzeige denkst.','Noch sitzt ein anderer darauf.'],
  ['Dein erstes Hoffest, Lampions in den Bäumen, der ganze Verband an deiner Tafel.','Die Winzer von nebenan, die auf deinen ersten Fehler gewartet haben, warten jetzt auf eine Einladung.','Du hast allen eine geschickt.','Fast allen.'],
  ['Im Festsaal sitzt du jetzt direkt neben dem großen Stuhl, das rote Kissen darauf ist frisch aufgeschüttelt.','Der Präsident flüstert dir zu: „Mein Stuhl ist bequem. Lass dir ruhig noch etwas Zeit.“'],
  null];
// 7.8: Wer die Anzeige gelesen hat, je Generation. Neutral, weil das Spiel das Geschlecht der ersten Generation nicht kennt.
const VORFAHREN=['Deine Eltern','Deine Großeltern','Deine Urgroßeltern','Deine Vorfahren'];
// Seit 10.6 nennt die Feier alles, was mit dem Rang auftaucht (gesperrte Fenster sind unsichtbar), dazu Makler, Spenden und Weinfest.
const FREI_SYM=[[/Erntehelfer|Kellerleute|Kellerhelfer|Kellermeister|Kellergeselle|Winzergesell|Rebmeister/,'🧑‍🌾'],[/Makler/,'🤝'],[/Spenden/,'💝'],[/Manager|Stufe/,'👔'],[/Rebsorte/,'🍇'],[/Auktion/,'🔨'],[/Sekt/,'🍾'],[/Export/,'🚢'],[/Keller/i,'🛢️'],[/prämierung|wettbewerb/i,'🏅'],[/ernte|vollernter/i,'🚜'],
  [/Weinhandlung/,'🏪'],[/botschafter/i,'🎗️'],[/Hoffest|Weinfest/,'🎉'],[/Kontrolle/,'🔍'],[/Spitzenlage/,'⛰️'],[/Sieg/,'👑']];
// Version 9.0: Aufstiegs-Szene (FSTUFE -1) vor der Bild-Bühne. Erst das Sommerbild der alten Stufe mit dem alten Rang, dann wechselt der Titel
// und das Sommerbild der neuen Stufe blendet über, egal welcher Monat ist (Sommer-Regel, Maik 18.11.2026). Ein Tipp zeigt gleich das Ende.
const WACHS_WECHSEL=2600, WACHS_WENDE=3900;   const WF_POS={
  einladung:'--p0:44% 50%;--p1:56% 50%;--o:50% 62%;--s:1.16', weltweinschau:'--p0:20% 50%;--p1:75% 50%;--o:50% 22%;--s:1.06',
  'weltweinschau-sieg':'--p0:50% 35%;--p1:50% 60%;--o:50% 62%;--s:1.2', ehrenplatz:'--p0:44% 50%;--p1:50% 50%;--o:50% 25%;--s:1.03',
  'flasche-regal-zwei':'--p0:50% 40%;--p1:49% 55%;--o:49% 55%;--s:1.08', 'flasche-kueche-zwei':'--p0:46% 50%;--p1:51% 50%;--o:51% 65%;--s:1.06',
  'flasche-kueche-leer':'--p0:46% 50%;--p1:51% 50%;--o:51% 65%;--s:1.06',
  // seit 17.8.9.3: der Holzbogen mit den Fahnen bei jeder Krone (wfBogen), Schwenk wie beim Dank des Dorfs (vSpFeier)
  'holzbogen-1':'--p0:20% 50%;--p1:75% 50%;--o:50% 22%;--s:1.06','holzbogen-2':'--p0:20% 50%;--p1:75% 50%;--o:50% 22%;--s:1.06','holzbogen-3':'--p0:20% 50%;--p1:75% 50%;--o:50% 22%;--s:1.06'};
// Version 4.1: Steckbrief eines Gebiets. Alle Zahlen kommen aus REGIONEN, EIGNUNG und den Hürden, damit die Karte nach dem Abstimmen von selbst stimmt.
// Spätfrost zur Blüte: April 10 %, Mai 3 % (wuerfelWetter), also in rund jedem achten Jahr, überall gleich.
const SPAET_JAHR=8;
// Seit 17.3.1 auf die neuen Orte: Kellerei zum Kapitel Keller, Leute zum Kapitel Betrieb, Maschinen zu Maschinen, alle Bereiche des Büros zum Büro. Die Kapitel selbst schreibt 17.8 neu.
const BUCH_ORT={berg:'berg',keller:'keller',leute:'betrieb',masch:'maschinen',aktuell:'aktuell',kacheln:'buero',erfolge:'buero',wissen:'buero',familie:'buero',einst:'buero',buch:'buch',amt:'rathaus',handel:'handel',laeden:'weinhandel',bank:'bank',arbeit:'arbeit'};
// Daueraufträge für den Verkauf (seit 4.4, seit 7.0 beim Handels-Manager: Weinhandlungen ab Stufe 1, Großhandel ab Stufe 2).
// Sie laufen beim Weiterblättern vor dem Monatswechsel: erst die Weinhandlungen (sie zahlen mehr), dann der Großhandel. Seit 14.7.6 (Annahme 24) in jedem Kanal nie unter
// MGR_PREIS_MIN vom Listenpreis (listenPreis), der Großhandel auch über das Budget hinaus, bis die letzte Flasche auf diese Grenze fällt (bis 14.7.5 nie unter dem vollen Preis,
// in 14.7.6 der Schnitt je Flasche, seit dem Nachtrag vor 14.7.8 jede einzelne Flasche, Maik 25.11.2026).
// Was am ehesten verdirbt, geht zuerst. Je Wein bleiben S.dauer.reserve Flaschen liegen, außer er hält nur noch zwei Monate. Bericht über S.dauerLog im Winzerboten.
const DAUER_RESERVE=[0,100,500,1000];
// Seit 7.5: Logbuch je Manager in S.manager[b].log=[{z,t}], ein Eintrag je Monat (z=Jahr*12+Monat), die letzten MGR_LOG Monate mit Arbeit.
// Alte Spielstände starten mit leerem Logbuch. Es steht im i des Manager-Fensters im Betrieb.
const MGR_LOG=6;
// Schritt E: Handels-Manager Stufe 3. Regal füllen (MGR_REGAL Monate Vorrat, nur Wein mit mindestens MGR_REGAL_HALT Monaten Haltbarkeit,
// je Wein bleibt die Reserve der Daueraufträge, was kurz vorm Verderben im Regal steht, nimmt er für den Dauerauftrag heraus),
// den besten zugelassenen Wein zum Wettbewerb einreichen (wie die Liste in AKT.wettbewerb sortiert), das Fest bei Sonne oder spätestens im August ausrichten.
const MGR_REGAL=2, MGR_REGAL_HALT=6;
/* ================= Fenster-Baustein (Version 7.4 "Übersicht") ================= */
// Jedes Fenster an jedem Ort ist gleich gebaut: oben die Überschrift in Schrift und Farbe des Hauptreiters, rechts daneben das kleine graue i,
// darunter Hinweise der Manager, Zustand und Zeilen, die Knöpfe immer unten rechts.
// id: Kennung fürs i. titel: Überschrift. inhalt: fertiges HTML oder eine Liste von Zeilen aus fz(), die Liste bekommt Trennlinien.
// o.i: Erklärtext hinter dem i. Er ist immer zugeklappt, egal bei welchem Rang, offen bleibt er nur bis zum Ortswechsel (FI_AUF).
//      Warnungen und rote Zeilen gehören nie ins i, sie stehen im Fenster.
// o.buch: Kapitel für "Mehr im Buch" (ohne Angabe das Kapitel des Ortes, false = kein Link).
// o.hin: Hinweise an der Aufgabe, immer sichtbar ("Dein Kellermeister keltert beim Weiterblättern"). o.stand: graue Zeile zum Zustand.
// o.leer: graue Zeile, wenn die Liste leer ist. o.kn: Knopf oder Knöpfe unten rechts, o.links: kurzer grauer Text links daneben.
// o.zu: Das Fenster ist gesperrt, der Text nennt den Rang. Seit 10.6 (Maik 20.11.2026) ist es dann ganz weg und taucht erst mit dem Rang auf,
//      bis 10.5 stand es zugeklappt mit Schloss ganz unten am Ort. Was schon freigespielt ist, aber gerade nicht geht, bleibt sichtbar und sagt warum.
// o.kl: zusätzliche Klasse am Fenster (golden im Monat des Aufstiegs).
// o.iWort und o.iAkt: ein graues Wort statt des i mit eigener Aktion (Kellerbuch: "Weinkompendium").
const FI_AUF=new Set();
// Büro als Pokalraum (seit 7.4 auf dem Fenster-Baustein), seit 11.2 in vier Bereichen (siehe vBuero).
const MED_NAME={'🌍':'Weltweinschau','🏆':'Bundessieg','🥇':'Gold','🥈':'Silber','🥉':'Bronze'};
// Seit 11.2 (Maik 19.11.2026): vier Bereiche statt einer langen Liste. Oben im Büro stehen vier Kacheln, darunter nur die Fenster des gewählten Bereichs.
// BUERO hält die Wahl, bis das Spiel neu geladen wird. BUERO_WO sagt je Fenster, in welchem Bereich es steht (für "Zeig mir, wo" im Spielführer).
// Reihenfolge je Bereich: Erfolge (Rang mit Platz, Ehrungen mit Siegeln, Weinbotschafter, Urkunden mit Spenden), Wissen (Anleitung, Kompendium, Spielführer),
// Familie (Mein Weingut, Chronik, Bestenliste), Einstellungen (Ton, Dein Spiel, Deine Idee). Das Fenster "Deine Namen" steht in jedem Bereich oben, bis es erledigt ist.
// Seit 16.7.1 (Bauplan 16.7, Entscheidung 1): Das Büro öffnet mit den vier Kacheln groß (BUERO ''), das Symbol hier bleibt für Bildschirmleser und Buch, die Kacheln zeigen Bild 09.
const BUERO_B=[['erfolge','🏆','Erfolge'],['wissen','📖','Wissen'],['familie','👪','Familie'],['einst','⚙️','Einstellungen']];
// Seit 16.7.3 und 16.7.4: Siegelbrett bei den Erfolgen, Weinlexikon unter Wissen, der Spielführer in den Einstellungen, die Karte "Weinarchiv" (komp) entfällt.
const BUERO_WO={rangliste:'erfolge',ehrungen:'erfolge',ruf:'erfolge',botschafter:'erfolge',urkunden:'erfolge',brett:'erfolge',anleitung:'wissen',lexikon:'wissen',meingut:'familie',chronik:'familie',besten:'familie',ton:'einst',fuehrer:'einst',spiel:'einst',idee:'einst'};
const BSORT_F={dringend:(a,b)=>lotRest(a)-lotRest(b)||a.jahrgang-b.jahrgang};
// Seit 11.8 (Maik 20.11.2026): Der Unterreiter heißt Weinarchiv und hat drei Kacheln wie das Büro (W1): Deine Weine, Siegelbrett, Lexikon.
// Seit 16.7.6 (Bauplan 16.7, Entscheidung 9, Briefing Konflikt 1) gibt es das Weinarchiv nicht mehr, ARCHIV_B ist gelöscht. Das Siegelbrett steht in den Erfolgen,
// das Weinlexikon unter Wissen im Büro. BUCH_ORT.buch bleibt als Kapitel der Spielanleitung.
// Version 9.0: Beim Jahreszeiten-Wechsel rollt der Winzerbote nur einen schmalen Streifen herunter (Z_TEIL, Maik 18.11.2026), damit das neue Bild zu sehen bleibt.
// Den Rest holt ein Tipp oder Wischen irgendwo auf der Seite (Maik 18.11.2026). Der Knopf "Weiter" geht trotzdem sofort.
const Z_TEIL=.12;
/* ================= Spielführer (Version 8.1, Paket A und B) ================= */
// Sprechblase mit Gesicht nach Entwurf D (Maik 17.11.2026). Die Texte stehen in fuehrer.js, gebaut aus "_fuehrer entwurf.md".
// Merker im Spielstand S.fu: an = Spielführer ein, nur = nur Neuheiten und Warnungen, ges = schon gezeigte Blasen (jede genau einmal je Spiel),
// q = Warteschlange, mon = Monat der letzten gebremsten Blase, geld = "Dein Stand" schon angetippt,
// rm = Spielmonat je erreichtem Rang (für die Neuheiten), km = Monat des letzten Kniffs, w3 = Monat, in dem der Markt satt wurde.
// Ablauf: fuehrerPruef() legt jede Blase in die Warteschlange, sobald ihr Auslöser (FU_WANN) zutrifft, fuehrerZeig() zeigt die erste,
// sobald ein Ort zu sehen ist (nie über Winzerbote, Feier, Dialog oder Buch). "Verstanden" und "Zeig mir, wo" haken sie ab.
// Paket A: Einstieg, erstes und zweites Jahr, k01. Paket B: Rang-Neuheiten, Warnungen, Kniffe, Schalter im Büro und beim Start.
const FU_SPRECHER={winzer:{name:'Der alte Winzer',rolle:'Dein Nachbar',bild:'fuehrer-winzer'},handel:{name:'Die Handels-Managerin',rolle:'Verkauf und Zahlen',bild:'manager-handel'},
  // Seit 14.7.7 (Bauplan 14.7, Annahme 26): keller ist die Figur der Kellerleute mit dem Bild des früheren Kellermeisters, aussen die Figur draußen (Erntehelfer)
  // ohne Bild bis Meilenstein 17, dafür das Symbol sym. Der Name ist der Titel ihrer Stufe (titel, fuTitel), ein Bild je Figur.
  // Seit 16.2.6 (Timos Bilder 37 bis 41): neue Gesichter unter den alten Namen, aussen bekommt Timos Erntehelferin (leute-erntehelferin), sym bleibt als Ersatz.
  keller:{get name(){return fuTitel(this,'lagerarb')},titel:['Der Kellerhelfer','Der Kellergeselle','Der Kellermeister'],get rolle(){return LEUTE_GRUPPE.lagerarb},bild:'manager-keller'},
  aussen:{get name(){return fuTitel(this,'helfer')},titel:['Die Erntehelferin','Die Winzergesellin','Die Rebmeisterin'],get rolle(){return LEUTE_GRUPPE.helfer},bild:'leute-erntehelferin',sym:'🧑‍🌾'},
  weingut:{name:'Der Weingut-Manager',rolle:'Plan und Einkauf',bild:'manager-weingut'},
  // Seit 17.8.3 (Bauplan 17.8.3, Annahme 6): Vater oder Mutter aus S.eltern mit Timos Gesicht (elternGesicht), für die Blasen beim Übergang.
  eltern:{get name(){return elternGesicht().name},rolle:'Hat dir das Gut übergeben',get bild(){return elternGesicht().bild}},
  // Seit 10.3: Tipp ohne Gesicht, falls nach der ersten Übergabe noch kein Manager da ist.
  gut:{name:'Dein Weingut',rolle:'Notiz aus dem Büro',bild:''}};
// Vorstellung je Manager. Vorher spricht der alte Winzer mit dem Ersatz-Text.
// Seit 10.3 (Maik 19.11.2026): Nach der ersten Übergabe spricht der alte Winzer nicht mehr (fuSprecher), er verabschiedet sich mit g2-1.
// Seit 14.7.7: keller mit dem ersten Kellerhelfer (r5-1), aussen mit der ersten Erntehelferin (l1).
const FU_VOR={handel:'r4-1',keller:'r5-1',weingut:'r6-1',aussen:'l1'};
// Reihenfolge, wenn mehrere warten: Warnung, dann Einstieg und Erstes Mal, dann Rang, dann Kniff.
const FU_ART={warnung:0,einstieg:1,erstes:1,rang:2,kniff:3};
// Ab so vielen Zeichen gilt ein Tipp als lang, dann wird das Spiel dahinter abgedunkelt.
const FU_LANG=380;
// Monats-Blasen: Spielmonat (0 = erster Januar) je Blase.
// Seit 12.6 (Prüfliste Einstieg): Wetter (e1-08) und Düngen (e1-09) im zweiten Jahr, Fassraum (e1-10) im Juli gleich nach e1-11.
// Alte Spielstände ohne S.ein behalten die alten Monate (FU_MON_ALT).
// Seit 17.8.4: e1-17, e1-18 und z2-07 hängen an Rang und Südhang (FU_WANN, FU_EIGEN), dazu z2-00 Rebschnitt im ersten Januar mit Reben.
// Seit 17.8.4.7 (Monatsbremse, Maik 02.12.2026): e1-10 im Juni statt neben e1-11 im Juli, z2-04 im Juni und z2-06 im August des zweiten Jahres,
// damit kein Monat zwei feste Blasen hat (April e1-08, Juli k12).
const FU_MON={'e1-07':2,'e1-11':6,'e1-10':5,'e1-08':15,'e1-09':16,'e1-12':7,
  'z2-00':12,'z2-01':12,'z2-02':13,'z2-03':14,'z2-04':17,'z2-06':19,'z2-08':23};
const FU_MON_ALT={'e1-08':3,'e1-09':4,'e1-10':5};
const FU_WANN={
  // Seit 10.2.1: Erst stellt sich der alte Winzer vor (e1-0a), dann erklärt er den Kopf (e1-0b), dann geht es los (Maik 19.11.2026).
  'e1-0a':()=>monatNr()===0,
  // Seit 10.3 (Frage 11): e1-0b steckt in e1-0a.
  // Seit 17.8.4 (Bauplan 17.8.4, Annahme 3): e1-0b erzählt den Hang aus der ersten Ausgabe des Winzerboten, danach geht es mit e1-01 los.
  // Seit 17.8.4.7 (Monatsbremse): In den Lehrjahren erst e1-01 und der Weg in den Weinberg, die Geschichte e1-0b im Februar, weil der Start-Januar
  // dort mit e1-0a, e1-01 und e1-03 voll ist. Gesellen und Meister haben im Januar nur e1-0a (eine Blase je Monat, e1-01 nur in den Lehrjahren),
  // e1-0b ist Kern-Blase und rückt in den Februar nach.
  'e1-0b':()=>fuSt()==='einfach'?fuGes('e1-01')&&monatNr()>=1:fuGes('e1-0a'),
  'e1-01':()=>monatNr()===0&&fuGes('e1-0a'),
  // Seit 12.6: Bei neuen Partien erst, wenn im Arbeitsamt Erntehelfer oder Lagerarbeiter zu sehen sind.
  // Seit 12.8 (Maik 21.11.2026): erst bei echtem Bedarf (fuLeuteBedarf), das Fenster geht weiter mit dem Jungwinzer auf.
  'e1-02':()=>TAB==='stadt'&&SUB==='arbeit'&&(!S.ein||(einFrei('helfer')||einFrei('lagerarb'))&&fuLeuteBedarf()),
  // Seit 17.8.4: bei neuen Partien erst nach e1-01, weil das Spiel im Weinberg startet und e1-03 sonst vor der Geschichte käme.
  'e1-03':()=>TAB==='gut'&&SUB==='berg'&&(!S.ein||fuGes('e1-01')),
  // Seit 17.8.4.7 (Monatsbremse): e1-04 kommt nicht mehr, der Satz zu "Nächster Monat" steht in e1-03. Seit 18.1.2 ist e1-04 ganz entfernt.
  // Seit 10.2.1: e1-05 erst, wenn wirklich ein roter oder gelber Punkt an einem Reiter leuchtet (Maik 19.11.2026), e1-06 hängt nicht mehr an e1-05.
  // Seit 12.6: e1-05 fest im Februar, e1-06 beim ersten Tipp aufs Geld oder sobald zum ersten Mal Geld reinkommt (S.fu.ein1). Alte Spielstände wie vorher.
  'e1-05':()=>monatNr()>=1&&(!!S.ein||Object.keys(badges()).length>0),
  'e1-06':()=>S.ein?!!S.fu.geld||!!S.fu.ein1:monatNr()<12&&(!!S.fu.geld||monatNr()>=1),
  'e1-13':()=>S.lots.some(l=>l.status==='trauben'),
  'e1-14':()=>S.lots.some(l=>l.status==='fass'&&!l.stufe&&l.fassMonate>=1),
  'e1-15':()=>S.lots.some(l=>l.status==='fass'&&l.stufe),
  'e1-16':()=>S.lots.some(l=>l.status==='flasche'&&preis(l)>0),
  // Seit 12.6: Ruhe bis zur Lese im April des ersten Jahres (e1-19), gleich danach k01. Alte Spielstände: k01 im zweiten Jahr nach z2-01.
  'e1-19':()=>!!S.ein&&monatNr()===3,
  // Seit 17.8.4.8: e1-19 nur noch in den Lehrjahren, die Gesellen bekommen k01 ab April ohne sie.
  'k01':()=>S.ein?monatNr()>=3&&monatNr()<24&&(fuGes('e1-19')||!fuStufeOk('e1-19')):monatNr()>=12&&monatNr()<24&&fuGes('z2-01')
};
for(const id in FU_MON) FU_WANN[id]=()=>monatNr()===fuMon(id);
FU_WANN['e1-10']=()=>monatNr()===fuMon('e1-10')&&(!S.ein||fuMenge()>S.fassraum-fassBelegt());
// Seit 17.8.4 (Bauplan 17.8.4, Annahme 5): e1-17 im ersten Oktober mit Auslese und Trauben am Südhang (Edelfäule nur dort ab Oktober), e1-18 im ersten Dezember
// mit Eiswein und Trauben der Spitzen-Sorte. 13.4.6 bis 17.8.3 aus. z2-00 nur mit Reben, k12 der Siebenschläfer im Juli des zweiten Jahres (bis 17.8.3 ein Kniff).
FU_WANN['e1-17']=()=>S.monat===9&&stufeFrei('aus')&&feldHaengt().some(id=>hangVon(id)==='sued');
FU_WANN['e1-18']=()=>S.monat===11&&stufeFrei('eis')&&feldHaengt().some(id=>rolleK(id)==='spitze');
// Seit 17.9.8 (Bauplan 17.9.8, Annahme 1 und 7, Maik 03.12.2026: "dass die Information zur rechten Zeit da ist"): z2-00 auch beim ersten Tipp auf
// "Schneiden" (im Fenster, fuFen), spätestens im Januar des zweiten Jahres wie bisher.
FU_WANN['z2-00']=()=>rebenGesamt()>0&&(monatNr()===12||fuFen()==='schnitt');
// Seit 17.9.8: weitere Blasen am Ereignis, der feste Monat bleibt als spätester Termin. Kellerbuch nach dem ersten Abfüllen (ohne Monat), Düngen sobald Düngen
// zum ersten Mal ansteht (Boden auf 70 % oder weniger, wie die Aufgabe), Kredit beim ersten Besuch der Bank, Aufstieg, sobald zum nächsten Rang nur noch ein Balken fehlt
// und die Pflanzzeit des ersten Jahres vorbei ist (vorher fehlt bei neuen Partien fast immer nur die bepflanzte Fläche, das ist noch keine Nachricht).
FU_WANN['z2-03']=()=>S.lots.some(l=>l.status==='flasche');
// Düngen am Ereignis erst ab dem zweiten Jahr, im ersten warnt w5 im Mai wie bisher (sonst nimmt e1-09 im April k01 den Platz).
FU_WANN['e1-09']=()=>monatNr()===fuMon('e1-09')||!!S.ein&&monatNr()>=12&&weinberge().some(id=>duengOffen(id)&&S.felder[id].boden<=DUENG_GELB);
FU_WANN['z2-04']=()=>monatNr()===fuMon('z2-04')||!!S.ein&&TAB==='stadt'&&SUB==='bank';
FU_WANN['z2-06']=()=>S.rang===0&&(monatNr()===fuMon('z2-06')||monatNr()>=3&&fuRangNah());
FU_WANN['k12']=()=>S.monat===6&&monatNr()>=18;
// Seit 10.3 (C15, C16): Pflanz-Blasen nur, wenn noch Boden frei ist. z2-05 kommt, sobald zum ersten Mal ein Wein zu einer Weinhandlung passt.
FU_WANN['e1-07']=()=>monatNr()===2&&rebenGesamt()<S.ha*HA_REBEN;
FU_WANN['z2-02']=()=>monatNr()===13&&rebenGesamt()<S.ha*HA_REBEN;
FU_WANN['z2-05']=()=>monatNr()>=12&&Object.keys(S.laeden||{}).some(r=>S.laeden[r].rest>0&&S.lots.some(l=>ladenPasst(l,r)));
// Seit 10.3 (C31): Die Maschinen-Blase rückt auf den zweiten Platz, damit sie ins Kauf-Fenster (Januar bis März) fällt.
// Seit 12.8 (Maik 21.11.2026): nur noch, wenn sie dadurch in Januar bis März fällt und auf ihrem normalen Platz nicht (Feier im Januar: Februar statt April).
// Seit 10.3 (C32): Blasen zum Befördern warten, bis der Manager eingestellt ist.
const FU_MASCH_VOR={'r4-4':1,'r5-4':1,'r6-3':1}, FU_BEFOERD={'r6-4':1};
// Seit 14.7.7 (Bauplan 14.7, Annahme 27): Blasen der Leute und der Köpfe mit eigenem Auslöser statt des Rangs aus ihrer Kennung, weil Köpfe und Leute seit 14.7.2
// zu anderen Rängen oder mit einer Tat kommen. Die Leute nach ihrer Stufe (leuteSt), die Köpfe nach ihrer Stufe (mgrSt), immer nach der Blase davor.
const FU_EIGEN={
  'r5-1':()=>leuteSt('lagerarb')>=1&&S.lagerarb>0, 'r7-3':()=>leuteSt('lagerarb')>=2&&fuGes('r5-1'), 'r10-3':()=>leuteSt('lagerarb')>=3&&fuGes('r7-3'),
  'l1':()=>leuteSt('helfer')>=1&&S.helfer>0, 'l2':()=>leuteSt('helfer')>=2&&fuGes('l1'), 'l3':()=>leuteSt('helfer')>=3&&fuGes('l2'),
  'r6-1':()=>mgrSt('weingut')>=1, 'r8-3':()=>mgrSt('weingut')>=2&&fuGes('r6-1'), 'r10-2':()=>mgrSt('weingut')>=3&&fuGes('r8-3'),
  'r9-2':()=>mgrSt('handel')>=3&&fuGes('r6-4'),
  'l4':()=>aufgabeAktiv('plan')&&fuGes('r6-1'), 'l5':()=>mgrSt('weingut')>=1&&fuGes('l4'),
  // Seit 14.6.7 (Prüfregel F4, jede Blase erst, wenn ihr Thema da ist): Blasen, deren Thema seit 14.4 an einem anderen Rang, einer Tat oder einem Ereignis hängt,
  // kommen mit ihrer Freischaltung (FREI) statt mit dem Rang aus ihrer Kennung. Kauf-Tipp Laubschneider nur von Januar bis März. Inhalt bleibt
  // Seit 17.9.9.3 (Maik 03.12.2026, Punkt 18, Annahme 3): r3-0 kommt mit dem geschenkten Hang (S.geschenkM, nur wenn der Spielführer beim Aufstieg an war).
  'r3-0':()=>S.geschenkM!=null,
  'r3-2':()=>frei('sorte_sekt'), 'r3-3':()=>kellerFrei(0), 'r3-4':()=>frei('spende'), 'r4-2':()=>frei('export'), 'r4-3':()=>sektRang(), 'r5-3':()=>frei('weinfest'),
  'r6-2':()=>frei('sorte_spitze'), 'r6-3':()=>frei('masch_laub')&&fuKauf(monatNr()), 'r7-1':()=>frei('bund'), 'r8-1':()=>frei('laden'), 'r9-3':()=>frei('kontrolle'),
  'r10-1':()=>frei('spitzenlage'),
  // Seit 17.8.5 (Bauplan 17.8.5, Annahme 1): Schatzkammer und Barrique-Keller mit ihrer Stufe im Kellerausbau, das Gästehaus (r8-5) kommt mit dem Rang.
  // Seit 17.8.8.8 (Stichprobe): die Schatzkammer erst, wenn sie gebaut werden kann, also auch der Edelstahltank frei ist (ausgebaut wird Stufe für Stufe).
  'r7-4':()=>kellerFrei(1)&&kellerFrei(0), 'r9-4':()=>kellerFrei(2),
  // Monats-Blasen der ersten zwei Jahre mit Themen, die erst später kommen: Anmelden ab dem Kabinett (im Januar), Edelfäulnis mit offenem Weg (im Oktober).
  'z2-01':()=>S.monat===0&&stufeFrei('kab'), 'z2-07':()=>S.monat===10&&stufeFrei('ba')&&fuGes('e1-17')&&feldHaengt().some(id=>hangVon(id)==='sued')} /* seit 17.4.2 Edelfäule am Südhang ab Oktober, seit 17.8.4 im November nach e1-17 */;
Object.assign(FU_WANN,FU_EIGEN);
// Warnungen (Paket B): jede nur beim ersten Mal, danach reichen die Punkte. Gesperrte Manager lässt fuSprecher den alten Winzer vertreten.
// w1: ein Fass, das ab Januar Kabinett wird, und du stehst im Rathaus. w2: Auktion läuft, und nach dem nächsten Gebot reicht das Geld nicht für die Reben.
// Seit 10.3 (C35): nicht nur Kabinett, auch jede höhere Stufe, der nur noch der Januar fehlt.
const FU_PRAED=['kab','spat','aus','ba','tba'];
// Seit 12.8: Blasen, die nicht mehr kommen, weil ihr Inhalt schon erledigt ist, stehen nur im Verlauf.
const FU_STILL={
  'r6-5':()=>fuR65Zeit()&&!!S.sektAnlage,
  'm5':()=>S.fu.h0>0
};
// Kniffe (Paket B): ab dem dritten Jahr frühestens fünf Monate nach dem letzten, der erste freie in der Reihenfolge des Entwurfs.
// Kniffe eines Managers, der sich noch nicht vorgestellt hat, sagt der alte Winzer mit dem Ersatz-Text (Maik 17.11.2026, Plan B). Ohne Ersatz-Text warten sie weiter. k01 steht oben im zweiten Jahr.
const FU_KNIFF_ABSTAND=5, FU_KNIFF_AB=24;
// Seit 10.3 (C29): k12 steht vorn, k02 nur im ersten Dezember mit Steuer, k11 nur mit der Ankündigung. k07 braucht eine laufende Aufgabe, sonst fehlt die Reserve im Fenster (C26).
const FU_KNIFF={
  'k02':()=>S.monat===11&&steuerSchau().steuer>0,
  'k03':()=>true,
  // Seit 14.6.7 (Prüfregel F4): k04 erst mit der Auslese, k08 erst mit offener Hintertür (Weingutsbesitzer).
  'k04':()=>S.monat>=7&&S.monat<=9&&R().sorten.filter(id=>S.felder[id].reben>0).length>=2&&stufeFrei('aus'),
  'k05':()=>true,
  'k06':()=>(S.monat===5||S.monat===6)&&S.maschinen.some(m=>MASCH[m.typ]&&MASCH[m.typ].ernte),
  'k07':()=>mgrSt('handel')>=1&&(aufgabeAktiv('laeden')||aufgabeAktiv('handel')||aufgabeAktiv('regal')),
  'k08':()=>frei('hintertuer'),
  'k09':()=>true,
  'k10':()=>S.rang>=1,
  'k11':()=>fuGenAnk()
};
// Fahrplan der ersten zwei Jahre (Paket A), nur diese Blasen fallen bei alten Spielständen nach der Zeit weg.
const FU_PLAN=['e1-0a','e1-0b','e1-01','e1-02','e1-03','e1-05','e1-06','e1-13','e1-14','e1-15','e1-16','e1-19','k01',...Object.keys(FU_MON)];
// Seit 17.8.4.7 (Maik 02.12.2026): Monatsbremse für alle Blasen. "Höchstens einen pro Monat, außer am Anfang", in den ersten vier Spielmonaten
// der Lehrjahre FU_PRO_MON_START (Januar 3, Februar bis April 2), sonst und in Gesellenjahren und Meisterprüfung immer FU_PRO_MON. Wer nicht mehr passt, rückt in den nächsten Monat nach (S.fu.nr), außer FU_NUR_MON.
const FU_PRO_MON=1, FU_PRO_MON_START=[3,2,2,2];
// Ausnahme Herbst: Lese, Minispiel und der Weg bis zur ersten verkauften Flasche kommen von August bis Dezember ohne Bremse und zählen nicht mit.
const FU_HERBST=['e1-12','h1','e1-13','e1-14','e1-15','e1-16','e1-17','z2-07','e1-18'];
// Warnungen, die sofort nötig sind (Annahme Claude 17.8.4.7): w1, w2 und w4 stehen vor einer Entscheidung im Rathaus, w3 gilt nur diesen Monat,
// w7 kostet jeden Monat Zinsen, w9 kostet Trauben. Sie kommen auch in einem vollen Monat und zählen mit. w5, w6 und w8 haben einen Monat Luft.
const FU_SOFORT=['w1','w2','w3','w4','w7','w9'];
// Seit 17.9.8 (Bauplan 17.9.8, Annahme 1): Blasen, die eine Handlung beim ersten Mal erklären, kommen sofort, ohne Monatsbremse und vor allen anderen wie FU_SOFORT:
// die Wochenkarten beim ersten Öffnen der Lese, der Rebschnitt beim ersten Tipp auf "Schneiden", das Kellerbuch nach dem ersten Abfüllen, das erste Siegel.
const FU_EREIGNIS=['h1','z2-00','z2-03','m5','r3-0'];   // r3-0 seit 17.9.9.3: der alte Winzer schenkt den Hang im Monat des Aufstiegs zum Jungwinzer
// Seit 17.9.8: Blasen, die über ihrem offenen Fenster kommen dürfen (sonst wartet jede Blase, bis das Fenster zu ist), mit der Art des Fensters (fuFen).
const FU_IM_FEN={'h1':'lese','z2-00':'schnitt'};
// Blasen, deren Text an ihren Monat gebunden ist (Pflanzzeit, vor der Lese, Austrieb, Januar, Siebenschläfer, Jahresende), gehen nach den Kern-Blasen vor.
// Die übrigen Monats-Blasen (Kellerbuch, Düngen, Kredit, Aufstieg) stellen sich mit den anderen an, sonst schieben sie Blasen zu einem Ereignis monatelang
// vor sich her (Probe 17.8.4.7: "Dein Rang" im Lehrjahr erst im Oktober des zweiten Jahres). FU_NUR_MON rücken nicht nach, ihr Text passt nur in ihren Monat.
const FU_FEST=['e1-0a','e1-01','e1-07','e1-10','e1-11','e1-12','e1-19','e1-08','z2-00','z2-01','z2-02','z2-08','k12'];
const FU_NUR_MON=['e1-07','k12','k02','k04','k06'];
// Schalter "nur Neuheiten und Warnungen": Einstieg, Erstes Mal und Kniffe bleiben aus.
// Seit 10.3 (C33): Amtsantritt, Weltweinschau, Spielende und der Abschied des alten Winzers kommen auch in der mittleren Stellung.
// Seit 17.8.5: dazu die Übergabe-Sätze der Eltern (g2-0, g3-0).
const FU_IMMER=['a1','p1','p2','g2-0','g2-1','g3-0'];
const FU_HUERDE={'Kabinett':'kab','Spätlese':'spat','Auslese':'aus','Beerenauslese':'ba','Trockenbeerenauslese':'tba','Eiswein':'eis'};
// Seit 17.8.4 (Bauplan 17.8.4, Annahme 7, Maik 02.12.2026): das Gebiet als Bild in Worten für e1-0b, nie mit Zahlen. Warm alle Prädikatsweine leichter und Eiswein
// deutlich schwieriger, kühl andersherum, mittel beides mittelgut mit dem Ausgleich des Gebiets. zahl ist der Ausgleich mit Zahl für den Zahlen-Satz.
const FU_GEBIET={
  rheingau:{bild:'Im warmen Rheingau gelingen dir Prädikatsweine bis hinauf zur Trockenbeerenauslese leichter, dafür ist Eiswein hier deutlich schwieriger.'},
  pfalz:{bild:'In der warmen Pfalz gelingen dir Prädikatsweine bis hinauf zur Trockenbeerenauslese leichter, dafür ist Eiswein hier deutlich schwieriger.'},
  franken:{bild:'Im kühlen Franken sind Prädikatsweine schwieriger, dafür gelingt Eiswein hier deutlich leichter.'},
  wuerttemberg:{bild:'Im kühlen Württemberg sind Prädikatsweine schwieriger, dafür gelingt Eiswein hier deutlich leichter.'},
  mosel:{bild:'An der Mosel liegt das Klima in der Mitte, Prädikatsweine und Eiswein gelingen hier beide mittelgut. Dafür zählt dein Ansehen hier etwas mehr.',zahl:' An der Mosel zählt alles Ansehen 10 % mehr.'},
  rheinhessen:{bild:'In Rheinhessen liegt das Klima in der Mitte, Prädikatsweine und Eiswein gelingen hier beide mittelgut. Dafür tragen deine Reben hier etwas mehr.',zahl:' In Rheinhessen tragen die Reben 10 % mehr.'}};
// Erledigt, sobald der Spieler getan hat, was in der Blase steht. Dann verschwindet auch der Kopf. Blasen ohne Eintrag gehen nur mit "Verstanden".
const FU_ERL={
  'e1-0a':()=>TAB==='buero',   // seit 17.3.1 eigener Reiter
  'e1-01':()=>S.ein?TAB==='gut'&&SUB==='berg':TAB==='stadt'&&SUB==='arbeit',
  'e1-02':()=>!S.ein&&helferReben()>=S.ha*HA_REBEN,
  'e1-03':()=>rebenGesamt()>0,
  'e1-06':()=>!!S.fu.geld,
  'e1-07':()=>rebenGesamt()>=S.ha*HA_REBEN,
  'e1-09':()=>S.duengungen>0,
  'e1-13':()=>!S.lots.some(l=>l.status==='trauben'),
  'e1-14':()=>S.lots.some(l=>l.stufe),
  'e1-15':()=>S.lots.some(l=>l.status==='flasche'),
  // Seit 12.8: Wer die Anlage kauft, ist mit r6-5 fertig.
  'r6-5':()=>!!S.sektAnlage
};
/* ================= Titelbild und Geschichte ================= */
// Das Titelbild steht bei jedem Start vorn. Der erste Tipp darauf schaltet auch den Ton frei.
// Die Geschichte vom Anfang läuft seit 7.7 auf der Bild-Bühne der Start-Feier (vFeier), nach dem Formular, damit der Kaufvertrag den Namen kennt.
const GESCHICHTE=['Neun Jahre lang hast du für andere geschuftet.','Dann stand in der Zeitung eine kleine Anzeige: drei Hektar Weinberg, ein alter Gewölbekeller, günstig abzugeben.','Du hast dein Erspartes zusammengekratzt und unterschrieben, bevor dir jemand die Sache ausreden konnte.','Jetzt stehst du vor kahlen Hängen, leeren Fässern und einer Ratte, die sich im Keller wie die Hausherrin benimmt.','Im Dorf wetten sie schon, dass du keine drei Winter durchhältst, und die Winzer von nebenan warten nur auf deinen ersten Fehler.','Zeig es ihnen: Oben im Festsaal des Weinbauverbands steht ein Stuhl, und der ist noch frei.','Erst wird gepflanzt. Ob du selbst einmal darauf sitzt oder erst deine Enkel, wird sich zeigen.'];
const SATZ_TAKT=3.2;
// Seit 10.2.1 "Was ist neu" (Maik 19.11.2026): Die Versionsnummer auf dem Titelbild lässt sich immer antippen und zeigt je Version eine Zeile.
// Bei einer neuen Version leuchtet sie einmal kurz auf, das "Neu" verschwindet nach ein paar Sekunden, die Nummer bleibt.
// Wer noch keinen Spielstand hat, bekommt kein Leuchten. Neue Versionen in WAS_NEU beim laufenden Meilenstein eintragen, die ausführliche Chronik steht im Vault.
const NEU_KEY='oechsle-neu';
// Seit 11.0 "Was geplant ist" (Idee A, Maik 19.11.2026): der Ausblick steht über "Was ist neu" und im Büro bei "Deine Idee".
// Je Zeile Titel und ein Satz, ohne Versionsnummer und Datum. Was gebaut ist, wandert von hier nach WAS_NEU.
const AUSBLICK=[
  ['🎬 Kurze Filme','Die großen Momente bekommen bewegte Bilder.'],
  ['👥 Online mit Freunden','Eine gemeinsame Bestenliste, jeder spielt auf seinem Handy für sich.']];
// Ideen-Knopf: Der Text bekommt eine Kopfzeile mit der Version, damit Maik weiß, auf welchen Stand sich die Idee bezieht.
const IDEE_KEY='oechsle-idee', IDEE_MAX=1000;
// Seit 11.7.1 (Maik 20.11.2026): aufgebaut wie "Mein Stand", je Meilenstein ein Block, das Neueste oben.
// Der laufende Meilenstein hat oben seine X.0 mit Punkten, darunter das Kommende (▶️ als Nächstes, ⏳ danach) nur mit Titel,
// dann die fertigen Etappen ohne Zeichen (✅ nur in der Kopfzeile, Maik 21.11.2026), mit Datum und den bis zu fünf wichtigsten Punkten, sortiert nach Bezug zur Überschrift.
// Seit 12.9 (Maik 21.11.2026): Die Punkte bleiben auch nach dem Abschluss stehen. Jede Etappe startet zugeklappt, ein Tipp auf die Zeile klappt
// ihre Punkte mit ▸/▾ auf und zu, immer nur eine ist offen. Die Kopfzeile tut nichts, die Punkte zum Ganzen (p am Block) sind immer zu sehen.
// Für 1.0 bis 10.5 gab es nie Punkte, dort steht der alte Satz aus der Liste vor 11.7.1 als ein Punkt. Unteretappen (dritte Stelle) kommen nicht hierher.
// Je Version: [Zeichen, Nummer, Titel, Datum, Punkte]. Kommendes ohne Datum und Punkte.
// Seit 14.2: Block 14.0. Die Punkte von 14.2 sind 14.1 und 14.3 haben keine eigene Version (Messlauf, Klären ohne Code),
// deshalb stand als Nächstes 14.4. Seit 14.4.9: Version 14.4 mit Punkten, als Nächstes 14.5. Seit 14.5.9: Version 14.5 mit
// Punkten, als Nächstes 14.7, danach 14.6 wie im Fahrplan der 14.0. Seit 14.7.9: Version 14.7 mit Punkten
//, als Nächstes 14.6. Seit 14.6.9 (Maiks Antwort 3 im Bauplan 14.6): Version 14.7.1 ohne eigenen Eintrag, die sichtbar geänderten
// Regeln aus 14.6 stehen als vier Punkte unter 14.7, die Zeile "als Nächstes 14.6" ist weg. Seit 15.1.5 (Bauplan 15.1 Annahme 6): Version 14.7.2 ohne eigenen Eintrag,
// die zwei sichtbaren Reparaturen aus 15.1 (Laubschneider steht still, Chef-Weinberg bleibt) als zwei weitere Punkte unter 14.7. Meilenstein 13 ist seit 22.11.2026 fertig, seine Kopfzeile trägt deshalb das ✅ (die Abschlussprobe 13.9 bekam keine Version).
// Seit 16.1.6 (Bauplan 16.1, Zweig design-16): Block 16.0 Design mit Version 16.1, Punkte sind Das Kommende bekommt
// erst eine Zeile, wenn 16.2 bis 16.9 aufgeteilt sind. Beim Zusammenführen nach 15.8 die Blöcke 14.0 und 15.0 von Meilenstein 15 übernehmen.
// Seit 16.2.6 (Bauplan 16.2): Version 16.2 mit Punkten, darüber das Kommende 16.3 bis 16.9 nach dem Fahrplan der 16.0.
// Seit 16.3.6 (Bauplan 16.3): Version 16.3 Klemmbrett mit Punkten, als Nächstes 16.4.
// Seit 16.4.7 (Bauplan 16.4): Version 16.4 Betrieb mit Punkten, als Nächstes 16.5.
// Seit 16.6.7 (Bauplan 16.6): Version 16.6 Stadt mit Punkten, als Nächstes 16.7.
// Seit 16.7.7 (Bauplan 16.7): Version 16.7 Büro mit Punkten, als Nächstes 16.8.
// Seit 16.8.8 (Bauplan 16.8): Version 16.8 Fenster von unten mit Punkten, als Nächstes 16.9.
// Seit 16.9.7 (Bauplan 16.9, Entscheidung 11): Version 16.9 ohne eigenen Eintrag wie bei 14.6.9, die Zeile "als Nächstes 16.9" entfällt. Die weiblichen Namen draußen
// (16.9.6) stehen als Punkt bei 16.6 Stadt.
// Seit dem Zusammenführen 15 und 16 (26.11.2026, Z.4): Version 16.9.1 ohne eigenen Eintrag, weil 15 bis 15.8 keine eigene Version hatte (14.7.2). Die Blöcke der Reihe nach:
// 16.0 Design oben, darunter 14.0 mit den zwei Punkten aus 15.1 unter 14.7, dann 13.0 und älter. Verschneiden fällt im Punkt 16.5 weg (15.6.9).
// Danach (Lenk-Sitzung 15, 26.11.2026): 16.0 und 14.0 fertig, Meilenstein 15 auf Maiks Wort ohne Probe abgeschlossen, eigener Block 15.0 zwischen 16.0 und 14.0 mit
// 15.6 und 15.1, die zwei Punkte aus 15.1 ziehen von 14.7 dorthin.
// Seit 17.3.1 (Bauplan 17.3.1, Annahme 9, Versionsregel): Block Update 17 oben mit der Kopfzeile "in Arbeit", darunter die kommenden Meilensteine nur mit Titel
// und die Zeile 17.3, die je Etappe höchstens einen Punkt bekam, in 17.3.8 auf fünf gekürzt.
// Seit 17.4.1.9: Zeile 17.4 mit dem Punkt aus 17.4.1, als Nächstes 17.5 (wie 17.3.1).
// Seit 17.4.2.6: der Punkt aus 17.4.2 (Reife Woche für Woche).
// Seit 17.5.4.5: Zeile 17.5 mit dem Punkt aus 17.5.4 (Lesetrupps und Gästehaus, Regel 14 der Meilenstein-Notiz 17.5).
// Seit 17.6.1: Zeile 17.6 mit dem Punkt aus 17.6.1 (Anschnitt, Regel 12 der Meilenstein-Notiz 17.6), 17.5 rückt unter die kommenden.
// Seit 17.6.6.6: der Punkt aus 17.6.6 (Anschnitt je Spielstufe, Regel 12 der Meilenstein-Notiz 17.6).
// Seit 17.6.7: Zeile 17.6 auf fünf Punkte gekürzt (Anschnitt je Spielstufe im ersten Punkt), Weinprüfer "schlägt vor", Managerin "lässt liegen" (Funde der Stichprobe).
// Seit 17.8.2.7: Zeile 17.8 mit dem Punkt zu Timos Bildern (Regel 13 der Meilenstein-Notiz 17.8), den Wortlaut aller Zeilen schreibt 17.8.7.
// Seit 17.7.7.9: Zeile 17.7 mit vier Punkten (Tempo und Preise, Schwellen je Stufe, Wettervorhersage, Grand Cru), Zeichen bleiben bis zu Maiks Ja zum Meilenstein.
// Seit 17.8.7: Wortlaut aller Zeilen, je Meilenstein höchstens fünf Punkte (Versionsregel 5), Kopf mit dem Titel des Konzepts, 17.3 bis 17.8 ohne Zeichen, 17.9 als Nächstes. "fertig" und die Daten setzt 17.9.
// Seit 17.8.9.3 (Maiks Entscheidung 6 vom 02.12.2026, Bauplan 17.8.9): Kopfzeilen einheitlich "Update N: Titel" (Zeichen und Datum bleiben), Etappen-Titel ohne
// Werkstatt-Wörter (17.7 Neu abgestimmt, 17.9 Fertig fürs Handy, 15.1 Kleine Reparaturen, 15.6 Mehr Hinweise, 13.1 Neustart), die Blöcke 12 und älter bleiben, wie sie sind.
// Seit 17.9.6.1: Update 17 fertig 03.12.2026 (Tag des Hochladens), Zeile 17.9 mit Datum und ohne ▶️.
// Seit 18.1.6.3 (Bauplan 18.1.6, Annahme 1, Regel 8 der Meilenstein-Notiz 18.1): Block Update 18 oben mit Arbeitstitel "Feinschliff" (Wortlaut in 18.5), "in Arbeit",
// darunter das Kommende nur mit Titel, ohne 18.2 (nur Test-Spieler), 18.6 und 18.7 (Luft) und 18.9 (Korrekturen aus Maiks Probe), weil Spieler davon nichts merken,
// dann die Zeile 18.1 mit fünf Punkten, nur was ein Spieler merkt. Das Datum der Zeile 18.1 setzt das Rüberspielen 18.1.7 am Tag des Hochladens.
// Seit 18.1.7.1: Zeile 18.1 mit Datum 03.12.2026 (18.1 geht vorab online, Maik 03.12.2026), Kopfzeile bleibt "in Arbeit".
const WAS_NEU=[
  {k:'🏁 Update 18: Feinschliff',d:'in Arbeit',p:['Erst kleine Fehler und klarere Texte, danach eine neue Zeitleiste für die Ränge und frische Bilder'],v:[
    ['▶️','18.3','Neue Zeitleiste','',[]],
    ['⏳','18.4','Neu abgestimmt','',[]],
    ['⏳','18.5','Bilder und Texte','',[]],
    ['⏳','18.8','Fertig fürs Handy','',[]],
    ['','18.1','Kleine Fehler','03.12.2026',['Füllen deine Kellerleute beim Weiterblättern selbst ab, steht das ruhig auf dem Klemmbrett und bei den Fässern, Aufgaben aus der Kellerei tragen dort das Fass','Alle Knöpfe zur Anmeldung heißen gleich: „Zur Anmeldung ›“ im Rathaus, bei den Fässern und im Kellerbuch',`In den Lehr- und Gesellenjahren zeigt die Weinbergkarte gelb „Düngen hilft“, solange der Boden im Jahresschnitt unter ${BODEN_GUT} % liegt`,'Der Weinprüfer nennt alles, was deinem Wein für die höhere Stufe fehlt, nicht nur das Erste','Der Tipp zum Keltern kommt auch in den Gesellenjahren, und beim Federweißen steht, dass er kein Ansehen bringt']]]},
  {k:'✅ Update 17: Herbst-Minispiel und neue Weinbewertung',d:'fertig 03.12.2026',p:['Neue Fenster und eine neue Leiste, dazu Timos Bilder für Weinberge, Keller, Feiern und Etiketten','Ein Herbst mit Wetterkarten: Woche für Woche entscheidest du, ob du liest oder noch wartest'],v:[
    ['','17.9','Fertig fürs Handy','03.12.2026',['Das Klemmbrett steht in Timos Holzrahmen, Bank und Arbeitsamt zeigen Timos Bilder, und der Reiter Betrieb hat wieder sein Haus','Der alte Winzer meldet sich, wenn etwas passiert: beim ersten Öffnen der Lese, beim ersten Rebschnitt und nach dem ersten Abfüllen, und „Weiter, bis was passiert“ hält am Siebenschläfer','Neue Weine stehen nach dem Abfüllen auf Verkaufen, die Wahl Behalten, Verkaufen oder Reifen kommt mit deiner Handels-Managerin','Die Weinbergkarte zeigt den Dünger zuerst und ganz unten, wie viele Reben noch fehlen, mit dem Knopf Pflanzen','Das Spiel läuft ganz ohne Netz, das Büro öffnet gleich deine Erfolge, und Knöpfe, die woandershin führen, heißen „Zur …“']],
    ['','17.8','Bilder und Buch','',['Timos neue Bilder: Jeder Weinberg zeigt seine Jahreszeit, der Keller wächst mit, und Premier Cru, Grand Cru und Terroir haben ihr eigenes Etikett','Feiern und Urkunden: Jeder Grand Cru feiert mit eigenem Bild, neu ist die Feier zur ersten Flasche Grand Cru, am Holzbogen wehen Fahnen für deine Kronen, und die Familie hat Gesichter','Der alte Winzer ist zurück: Jede neue Partie startet mit Spielführer, er erzählt, wie du zu deinem Hang gekommen bist, und begleitet dich durch die ersten Jahre und jeden neuen Rang, je Spielstufe anders','Die Spielanleitung ist neu geschrieben, mit dem Herbst, dem Weinprüfer, einer Übersicht, woher das Ansehen kommt, und den Rang-Schwellen je Spielstufe','Winzerbote, Hilfen und Weinlexikon erklären den neuen Stand, und schon bei der Gebietswahl siehst du, was dein Klima im Herbst bringt']],
    ['','17.7','Neu abgestimmt','',['Weinpreise und Tempo sind neu abgestimmt','Jede Spielstufe hat eigene Schwellen für die Ränge: Ab dem Weingutsbesitzer brauchst du in den Lehrjahren am wenigsten Ansehen, in der Meisterprüfung am meisten','Wetterfrosch und Wetterwarte sind viel günstiger und kosten mit jedem Rang etwas mehr','Ein Grand Cru trägt so viel wie ein Premier Cru','Medaillen bringen genau das Ansehen, das bei ihnen steht']],
    ['','17.6','Pflege und Preise','',['Beim Rebschnitt wählst du je Weinberg den Anschnitt: viel bringt mehr Liter, wenig mehr Öchsle und Qualität, wie stark, hängt davon ab, wer schneidet, und jede Spielstufe zeigt es dir anders','Der Weinprüfer bestätigt nur noch: Er schlägt die beste Stufe vor und zeigt dir Reife und Qualität als zwei Balken, Wagnis und Presse sind weg','Der Preis eines Weins hängt an Weinstil, Reife-Treffer und Qualität, die Lese zeigt dir den Erlös, und deine Managerin lässt liegen, was du behalten willst','Ansehen bringen nur noch gute Weine von gepflegten Weinbergen, je besser Weinstil und Pflegestufe, desto mehr, und die ersten drei Ränge brauchen dafür kein Ansehen mehr','Dein Keller wächst in drei Stufen: Der Edelstahltank gibt Sekt und Menge-Sorte doppelt Gärraum, in der Schatzkammer gewinnt ein Wein je Jahrgang bis zu fünf Jahre an Wert, und der Barrique-Keller macht deinen besten Spitzenwein teurer und berühmter']],
    ['','17.5','Noch warten?','',['Am Siebenschläfer sagt eine Bauernregel im Winzerboten den Jahrgang voraus, im Juli kannst du Wetterfrosch und Wetterwarte fragen, doch alle drei können sich irren','Bei der Lese deckst du die Wochen des Monats einzeln als Wetterkarten auf und entscheidest nach jeder Karte: jetzt lesen oder noch eine Woche warten','Je Spielstufe siehst du dabei mehr oder weniger: in den Lehrjahren nur Karten, Sterne und einen Rat des alten Winzers, als Geselle dazu die übrigen Karten und wohin die Öchsle gehen können, in der Meisterprüfung alle Zahlen ohne Rat','Jede Lese braucht einen von zwei Lesetrupps im Monat, der Knopf Lesen zeigt, wie viele frei sind, ab dem Weinbaurat bringt ein Gästehaus bei deinen Leuten einen dritten','Jede Lese gärt im Lesemonat und im Monat danach im Fass, passt sie nicht mehr in deinen freien Fassraum, kaufst du vorher Fässer dazu']],
    ['','17.4','Herbst mit Wetterkarten','',['Jedes Jahr hat einen geheimen Jahrgang: Ob der Herbst warm, kühl, nass oder ein Jahrhundertjahr wird, zeigen erst die Wochen ab August, und jedes Gebiet ist warm, mittel oder kühl','Ab August reift jeder Weinberg Woche für Woche nach dem Wetter, mit Öchsle, Säure und reifen Trauben, Regen und Graufäule kosten Trauben','Beim Lesen deckst du die Wochen des Monats auf und wählst den Wein: Kabinett, Spätlese oder mehr nur aus reifen Trauben, Tafelwein aus allen, Qualitätswein gibt es nicht mehr','Auf jeder Weinbergkarte stehen ab August Öchsle mit Zielzone, Weinstil und Sterne, darunter die Menge mit unreifen, reifen und überreifen Trauben, ein Tipp zeigt Öchsle und Säure','Neues Siegel Volltreffer für Weine mit fünf Sternen']],
    ['','17.3','Fenster','',['Unten stehen Betrieb, Stadt, Büro und Klemmbrett, Leute und Maschinen haben eigene Orte und kommen nach und nach dazu','Alle Fenster sehen gleich aus und haben ein Bild, ein Tipp darauf zeigt es groß','Jeder Weinberg zeigt Öchsle und Dünger auf einen Blick, das Klemmbrett die Aufgaben zuerst und oben rechts deinen Rang','Die Kellerei zeigt Trauben, Fässer und Flaschen, im Kellerbuch ordnest du deine Weine zum Verkaufen, Behalten oder Reifen','Ein neues Spiel beginnt mit dem Kaufvertrag auf der Urkunde, der erste Winzerbote ist kurz']]]},
  {k:'✅ Update 16: Neues Aussehen',d:'fertig 26.11.2026',p:['Das Spiel bekommt das neue Aussehen nach Timos Entwürfen'],v:[
    ['','16.8','Fenster von unten','25.11.2026',['Alle Fenster kommen von unten im Papyrus-Stil, nach unten wischen schließt sie','Kurze Meldungen erscheinen als kleines Schild unten und verschwinden von selbst','Das Wachssiegel steht nur noch auf Knöpfen, die etwas Verbindliches tun','Beim Kredit wählst du erst die Laufzeit und nimmst ihn dann mit Siegel auf','Auktion, Wettbewerbe und Weinhandlung schließt du mit „Später“, sie bleiben im Klemmbrett']],
    ['','16.7','Büro','25.11.2026',['Das Büro öffnet mit vier großen Kacheln: Erfolge, Wissen, Familie und Einstellungen','Dein Rang zeigt alles zum nächsten Aufstieg mit Balken, dazu Ehrungen, Ruf des Hauses und Urkunden als Karten','Das Siegelbrett hängt jetzt bei den Erfolgen, jedes Siegel ein rundes Feld','Das Weinlexikon steht unter Wissen, das Weinarchiv in der Kellerei gibt es nicht mehr','Oben in der Familie hängt die Namenstafel deines Weinguts']],
    ['','16.6','Stadt','25.11.2026',['Der Reiter Stadt öffnet den Stadtplatz, ein Tipp auf ein Gebäude führt hinein','Rathaus, Großhandel, Weinhandel, Bank und Arbeitsamt liegen auf dem Holzbrett, je Aufgabe eine Karte','Die Weltweinschau hat ihre eigene Karte, über dem Anmelde-Knopf steht, welche Sorte für die Krone noch fehlt','Im Großhandel Deine Weine wie im Lager, je Wein ein Knopf zum Verkaufen','Im Arbeitsamt Draußen und Drinnen mit Bild, draußen arbeiten jetzt Erntehelferin, Winzergesellin und Rebmeisterin']],
    ['','16.5','Kellerei','25.11.2026',['Der Keller liegt auf dem Holzbrett, je Arbeit eine Karte: Wein keltern, Fässer, Sektkeller, Wein abfüllen und Vorrat','Die Abfüllanlage steht jetzt in der Karte Wein abfüllen, gekauft wird sie weiter im Betrieb','Die Hintertür ist kein eigener Ort mehr, Zuckern und der Weinprüfer stehen unten im Keller','Im Lager oben Deine Weine, je Sorte eine Karte mit Flaschen, Siegel und allen Weinen','Fassraum, Flaschen und Kellerausbau als Karten darunter, im Weinarchiv bleiben Siegelbrett und Lexikon']],
    ['','16.4','Betrieb','25.11.2026',['Der Betrieb liegt auf dem Holzbrett, oben die Karte deines Weinguts mit Fassraum, Flaschen, Löhnen und deinem Gebiet','Deine Leute zeigen deine zwei Köpfe mit Bild und darunter deine Leute draußen und drinnen','Ein Tipp auf einen Kopf öffnet sein Fenster, beim Weingut-Manager stehen Einsatzplan und Chefsache direkt darin','Jede Maschine als Karte mit Timos Bild, Zustand und Hinweis, gekauft wird über „Maschine kaufen“','Der Unterreiter Maschinen entfällt, beim Weingut bleiben Weinberg, Betrieb und Büro']],
    ['','16.3','Klemmbrett','25.11.2026',['Das Klemmbrett ist ein eigener Ort mit deinen Aufgaben, Aktuelles entfällt','Jede Aufgabe mit Timos Bild für Weinberg, Betrieb, Keller oder Stadt','Darunter Neuigkeiten mit Wetter, Vorhersage und den wichtigsten Schlagzeilen','„Nächster Monat“ sitzt unten im Klemmbrett, daneben „Weiter, bis was passiert“','Deinen Rang findest du im Büro']],
    ['','16.2','Navigation und Kopfzeile','25.11.2026',['Die Leiste unten aus Holz mit Timos Bildern für Weingut, Kellerei und Stadt','Neu das Klemmbrett mit der Zahl deiner Aufgaben, es öffnet vorerst Aktuelles','Die Unterreiter sind Registerzungen über der Leiste','Oben Datum, Wetter und Geld auf Pergament, in der Mitte groß das Gesicht, das gerade spricht','Timo hat den alten Winzer, beide Köpfe, den Kellermann und die Erntehelferin neu gezeichnet']],
    ['','16.1','Weinberg','25.11.2026',['Der Weinberg liegt auf dem Holzbrett, je Sorte ein Zettel zum Auf- und Zuklappen','Ein Hinweis je Weinberg zeigt, was gerade am wichtigsten ist','Öchsle, Rebstufe, Boden und Dünger als Balken mit Siegel und Symbol','Das kleine i öffnet Zustand, Kosten und Tipps, nach unten wischen schließt','Ganz oben die Karte Boden und Düngung mit dem Bild der Jahreszeit']]]},
  {k:'✅ Update 15: Feinschliff',d:'fertig 26.11.2026',p:['Das Spiel ist nachgemessen, Tempo und Hürden passen zu jeder Spielstufe'],v:[
    ['','15.6','Mehr Hinweise','26.11.2026',['Bei der Gebietswahl steht, dass die kühlen Gebiete sich schwerer spielen','Beim Pflanzen und beim Makler warnt das Spiel, wenn ein Weinberg zurückfallen würde','Vor einem Landkauf, nach dem weniger als ein Jahr Kosten bleiben, kommt ein Hinweis','Deine Kellerleute keltern, was in den freien Fassraum passt, nur der Rest verdirbt','Fässer verschneiden gibt es nicht mehr']],
    ['','15.1','Kleine Reparaturen','25.11.2026',['Ein Laubschneider ohne passende Erziehungsform steht still','Dein Chef-Weinberg bleibt, bis du ihn umsetzt, er Grand Cru wird oder wegfällt']]]},
  {k:'✅ Update 14: Pflege und Boden',d:'fertig 25.11.2026',p:['Wie du deine Reben und deinen Boden pflegst, entscheidet über deinen Wein'],v:[
    ['','14.7','Köpfe und Helfer','25.11.2026',['Zwei Köpfe statt drei: Die Handels-Managerin verkauft, nie unter 85 % vom Listenpreis, der Weingut-Manager plant und kauft ein','Erntehelfer und Kellerleute lernen je Stufe eine neue Arbeit, die Kellerhelfer warten die Maschinen','Jede Arbeit ist Chefsache oder Automatik, im Einsatzplan wählst du deinen Chef-Weinberg, nur die Lese bleibt immer bei dir','Laubschnitt und Ausdünnen je Weinberg, den Laubschnitt im Juni auch von Hand','Die Raritäten-Krone braucht je einen verkauften Jahrgang von Menge, Sekt und Spitze']],
    ['','14.5','Qualität und Weinprüfer','25.11.2026',['Jeder Weinberg hat seine Qualität von 0 bis 100: Pflege, Boden, Form, Laubschnitt und Ausdünnen','Jeder Wein braucht drei Schlüssel: Rang, Lesereife und Qualität','Ab dem 2. Akt darfst du beim Weinprüfer wagen, als Präsident lädst du die Presse ein','Der Preis folgt der Qualität, die Jury wertet Qualität, Weinstufe, Flaschenreife und Öchsle','Jede Lage hat ihre Sorte, Höhenlage und Südhang kommen sicher unter den Hammer']],
    ['','14.4','Zeitleiste','25.11.2026',['Jede Neuheit kommt mit einem Rang, als Gelegenheit oder durch deine eigene Arbeit','Die Spitzenlage wird dein vierter Weinberg mit eigenem Boden und eigener Lese','Land wird teurer, je mehr du in einer Lage schon hast, und die Bank stundet einmal je Generation','Hintertür und Weinkontrolle kommen erst im zweiten Akt','Jeder Aufstieg sagt dir, was neu ist und was du jetzt kaufen oder einstellen darfst']],
    ['','14.2','Pflege und Boden','23.11.2026',['Jeder Weinberg sammelt Entwicklungspunkte, von der Jungrebe bis zum Grand Cru','Rebschnitt und Düngen machst du selbst oder gibst sie an die Erntehelfer ab','Drei Erziehungsformen: Flachbogen, Kordon und Einzelpfahl, jede mit eigener Menge und Güte','Jede Lage hat ihren eigenen Boden bis zum Terroir','Qualitätspunkte bis 100 sind das Maß für jeden Wein']]]},
  {k:'✅ Update 13: Drei Generationen',d:'fertig 22.11.2026',p:['Drei Generationen, drei Akte: Das Spiel wird von Grund auf neu gebaut'],v:[
    ['','13.8','Geschichte','22.11.2026',['Drei Akte mit eigenem Satz bei jeder Übergabe: pflanzen, reifen lassen, krönen','Neue Momente vom geschenkten Hang bis zum ersten Etikett mit Premier Cru','Eine eigene Feier für den ersten Grand Cru jeder Sorte und für den vollendeten Weinberg','Die drei Favoriten der Weltweinschau haben Namen und Geschichten','Winzerbote, Zeichen und Feiern mit neuen Texten']],
    ['','13.7','Spielstufen','22.11.2026',['Lehrjahre, Gesellenjahre und Meisterprüfung unterscheiden sich beim Wagnis im Herbst, die Chance steht als Zahl, als Wort oder gar nicht da','Jedes Jahr ist gut oder schlecht fürs Warten: Sommer, Schädlingsjahr und die Alten im Winzerboten verraten es','Spritzen und Schädlingsschaden sind weg, die Menge-Sorte bleibt sicher','Die Meisterprüfung öffnet sich nach deiner ersten Übergabe in den Gesellenjahren: Preise schwanken stärker, die Nachbarn bieten klüger, Herausforderer und Favoriten sind stärker','Die Sektanlage kommt mit dem Rebstock der Sekt-Sorte, Zucker hebt den Most nur bis zum Deckel']],
    ['','13.6','Finale','22.11.2026',['Ab dem Terroir kommen vier Jahrhundertjahre, groß im Winzerboten angekündigt','Wer im Jahrhundertjahr sein Wagnis gewinnt, bekommt den Jahrhundertwein','Die Weltweinschau im Juni hat drei Kronen: Sekt, Prädikat und Rarität','Nach der dritten Krone wirst du Ehrenpräsident, erst dann endet die Partie','Ohne alle Kronen übernimmt alle 40 Jahre die nächste Generation und spielt weiter']],
    ['','13.5','Leute, Manager, Maschinen','21.11.2026',['Erntehelfer und Lagerarbeiter steigen in drei Stufen auf und nehmen dir Arbeit ab','Die Manager machen nur noch Büro, Wettbewerb, Hoffest und Anmelden bleiben bei dir','Maschinen lesen nur Menge- und Sekt-Sorte, die Spitzen-Sorte wird immer von Hand gelesen','An der Mosel fahren keine Erntemaschinen, dafür kostet die Handlese dort nicht mehr','Abfüllanlage mit Ausbau, Laubschneider mit mehr Punkten und Menge']],
    ['','13.4','Gebiete und Herbst','21.11.2026',['Jedes Gebiet hat eine Stärke und ein Problem, die Pfalz ist für die erste Partie','Bis Oktober ist dein Spitzenwein sicher, danach wagst du den Weg deines Gebiets','Edelfäulnis im November, Frost im Dezember, an Mosel und Rheingau mit Tendenz','Seltene Jahre öffnen den fremden Weg, die Beerenauslese kann zur Trockenbeerenauslese werden','Am Lese-Knopf steht die Chance, der Weingut-Manager warnt']],
    ['','13.3','Weine und Zeitleiste','21.11.2026',['Eine Öchsle-Tabelle für alle sechs Gebiete','Jeder Wein braucht den passenden Rang, und der Deckel muss reichen','Die Sekt-Sorte macht Sekt direkt bei der Lese, 9 oder 24 Monate auf der Hefe','Jeder Rang bringt Neues, Export und Sabotage 4 Jahre nach dem Winzermeister','Der Spielführer ist im Umbau aus, einschalten geht im Büro']],
    ['','13.2','Grundwerte','21.11.2026',['Dein Boden steigt mit guten Jahren vom Rohboden bis zum Terroir','Jede Sorte wächst mit dem Rebschnitt vom Setzling bis zum Grand Cru','Neu im Weinberg: Rebschnitt von Januar bis April','Ein Deckel je Weinberg begrenzt das Öchsle','Premier Cru, Grand Cru und vom Terroir stehen auf der Flasche']],
    ['','13.1','Neustart','21.11.2026',['Alte Spielstände starten neu, Album und Bestenliste bleiben']]]},
  {k:'✅ 12.0 Neue Bilder und Ideen',d:'fertig 21.11.2026',p:['Ideen von Timo und neue Bilder kommen ins Spiel','Seit 12.6 ein ruhigerer Start für neue Partien','Seit 12.7 geht kein Tipp mehr verloren','Seit 12.8 kommt jeder Tipp zur rechten Zeit','Seit 12.9 klappt hier jede Etappe auf'],v:[
    ['','12.9','Klapp-Chronik','21.11.2026',['Ein Tipp auf eine Etappe zeigt ihre Punkte, nochmal Tippen klappt sie zu','Alle Etappen starten zugeklappt, offen ist immer nur eine','Auch die fertigen Meilensteine zeigen wieder ihre Punkte, von 1.0 bis 11.8']],
    ['','12.8','Logikprüfung','21.11.2026',['Jeder Tipp kommt zur rechten Zeit und verspricht nichts, was nicht kommt','Neu: Der Kellermeister meldet die Degorgier- und Abfüllanlage für deinen Sektkeller','Neu: Beim ersten Siegel zeigt dir der alte Winzer das Siegelbrett, beim ersten Gold das Album','Maschinen-Tipps kommen pünktlich zur Kaufzeit von Januar bis März','Das Arbeitsamt erklärt der alte Winzer erst, wenn du wirklich Leute brauchst']],
    ['','12.7','Spielführer-Update','21.11.2026',['Das Gesicht des Spielführers sitzt fest oben in der Mitte, ein Tipp darauf holt die Blase jederzeit zurück','Mit ‹ und › blätterst du durch alle Tipps, die schon dran waren, auch durch weggedrückte','Ab zwei Sprechern zeigen die Gesichter oben in der Blase nur die Tipps von einem','Aufgeräumte Statusleiste: Das Gebiet steht im Wetter-Fenster, das Ansehen in „Dein Stand“']],
    ['','12.6','Fehlerbehebung','21.11.2026',['Ruhiger Start: Jeder Ort zeigt nur, was du gerade brauchst, der Rest kommt, wenn es so weit ist','Jede neue Partie startet mit Spielführer, ausschalten geht im Büro','Der alte Winzer führt erst in den Weinberg, das Arbeitsamt kommt, wenn du Leute brauchst','Erstes Jahr in klarer Reihenfolge: pflanzen, ab April Ruhe mit „Weiter bis etwas ansteht“, im Juli die Erinnerung vor der Lese','Jeder Tipp nennt den Weg, ein grüner Punkt zeigt ihn, ein Tipp aufs Gesicht klappt die Blase zu']],
    ['','12.4','Bilder-Kür','20.11.2026',['15 neue Bilder von Timo, damit ist das ganze Spiel im neuen Look','Zehn alte Bilder neu gemalt, vom Amt über die Auktion bis zum Sieg bei der Weltweinschau','Fünf Nahansichten vom Weingut: Kelterhaus, Festwiese, Gästezimmer, Turmstube und Steillage','Im Winzerboten zeigt „Dein Weingut“ jeden zweiten Monat eine Nahansicht, sobald du das Gebäude hast','Beim Aufstieg zeigt die Zeitung gleich dein Weingut der neuen Stufe']],
    ['','12.3','Lesbare Tafeln','20.11.2026',['Die Tafel an der Pinnwand ist jetzt gut lesbar, mit Tinte und Ornament','Neu auf der Tafel: „Weinhof und Weinberg der Familie“ über deinem Namen','Der Familienname am Holzbogen wie ins Holz geschnitzt','Am Holzbogen steht vor jedem Namen, wer er war: Gründer, Sohn, Enkel …','Der Name des Weinguts hat höchstens 14 Zeichen, damit er groß bleibt']],
    ['','12.5','Kleine Verbesserungen','20.11.2026',['Maschinen tragen nur noch eine Nummer, wenn du zwei gleiche hast','Die Plaketten im Büro trennen lange Namen an der richtigen Stelle','Das Spendenfenster zeigt, wie viel in diesem Jahr noch Steuer spart']],
    ['','12.2','Neue Bilder','20.11.2026',['Neun neue Bilder von Timo','Jede Maschine zeigt beim Kauf ihr Bild, das erste Gerät jeder Art kommt in den Winzerboten','Traubenwickler, Mehltau und Kirschessigfliege mit Bild beim ersten Befall','Der Sektkeller mit eigenem Bild beim Kauf und im Winzerboten','Neun Lexikon-Seiten zeigen oben ihr Bild']],
    ['','12.1','Sektkeller','20.11.2026',['Sekt nur mit eigenem Sektkeller, zu kaufen ab Winzer','Sektflasche, Korken und Agraffe als Kosten je Flasche','Degorgier- und Abfüllanlage halbiert die Kosten','24 Monate Hefelager bringen mehr Geld','Der Kellermeister macht Sekt schon auf Stufe 1']]]},
  {k:'✅ 11 Weinkompendium',p:['Das Weinkompendium ersetzt das Weinlexikon','Siegel in Bronze, Silber und Gold'],v:[
    ['','11.8','Weinarchiv','20.11.2026',['Das Kellerbuch heißt jetzt Weinarchiv, mit drei Kacheln','Siegelbrett mit einer Zeile je Wein und dem Ruf des Hauses','Gold-Etikett für alle drei Siegel, in Franken der Bocksbeutel','Deine Weine zeigen ihre drei Siegel','Lexikon zum Nachlesen, neue Seiten mit „Neu“']],
    ['','11.7','Buch und Abschluss','20.11.2026',['Kapitel im Buch neu geordnet, wie die Orte im Spiel','Ein Aufstieg über zwei Ränge zeigt beide Kapitel','Die letzte Übergabe bekommt einen Nachfolger mit Namen','Die Pleite zeigt deine Generationen und steht in der Bestenliste','Neues Spiel nach der Pleite erst nach Nachfrage']],
    ['','10.6','Aufgeräumte Fenster','20.11.2026',['Gesperrtes bleibt unsichtbar bis zum passenden Rang','Die Aufstiegsfeier nennt alles Neue','Fenster von unten auf Pergament, Überschriften dunkelbraun','Leiste für die Flaschen im Lager','Sabotage erst ab Winzer']],
    ['','11.6','Schummelsperre','20.11.2026',['Festes Wetter je Partie, neu laden ändert nichts','Stufen heißen Lehrjahre, Gesellenjahre und Meisterprüfung','Schädlinge in der Meisterprüfung, Spritzen halbiert den Schaden','Kellerausbau mit Namen','Mehr Startgeld in den Lehrjahren']],
    ['','11.5','Echtes Weingut','20.11.2026',['Ab 4 Hektar arbeiten Leute für echte Löhne','Manager kommen mit dem Rang von selbst','Jeder Rang verlangt mehr Land, bis 40 Hektar','Ruf des Hauses: mehr Siegel, bessere Preise','Präsident in drei Generationen']],
    ['','11.4','Neue Rebsorten','20.11.2026',['Je Gebiet drei Sorten: für Menge, Sekt und Spitzenwein','Siegel hängen an den Sorten','Album mit 55 Weinen','Sortenwahl beim neuen Spiel']],
    ['','11.3','Geschichten','19.11.2026',['Zu jedem Eintrag eine kurze Geschichte','Siegel nur noch für Rebsorten, Sekt und Stufen']],
    ['','11.2','Aufgeräumtes Büro','19.11.2026',['Vier Bereiche statt einer langen Liste','Rangliste als Zeile bei deinem Rang']],
    ['','11.1','Ideenknopf','19.11.2026',['Ideen per WhatsApp aus dem Büro schicken','„Was geplant ist“ zeigt, was kommt']]]},
  {k:'✅ 10 Spielende',v:[
    ['','10.5','Optik 2.0','19.11.2026',['Neue Optik: Holz, Rahmen, Pergament und Knöpfe neu gezeichnet. Helle Knöpfe sind dein Weg, rote heißen „Überleg noch mal“, dunkle führen zurück.']],
    ['','10.4','Titelbild','19.11.2026',['Neues Titelbild im Hochformat und elf Zeitungsbilder im Stil der Weingut-Reihe.']],
    ['','10.3','Spielprüfung','19.11.2026',['Das ganze Spiel geprüft: Nach dem alten Winzer sprechen deine Manager, gewonnen ist erst mit der Chronik, dazu viele Regeln und Texte im Buch.']],
    ['','10.2','Große Bilder','19.11.2026',['Weltweinschau, Sieg und Übergabe am Küchentisch als große Bilder, dazu neue Texte und Tipps.']],
    ['','10.1','Weltweinschau','19.11.2026',['Als Präsident holst du die Weltweinschau ins Dorf, mit Stiftung und zwei Enden.']],
    ['','10.0','Präsidentenwahl','18.11.2026',['Als Präsident verteidigst du dein Amt alle fünf Jahre in einer Wahl.']]]},
  {k:'✅ 9 Bilder',v:[
    ['','9.2','Ortsbilder','19.11.2026',['Kellerei und Stadt zeigen für jeden Ort ein eigenes Bild.']],
    ['','9.1','Torbogen','18.11.2026',['Das Weingut zeigt fünf eigene Bilder, der Startbildschirm den Torbogen.']],
    ['','9.0','Bildergalerie','18.11.2026',['Dein Weingut wächst mit jedem Rang, in 40 Bildern über alle Jahreszeiten.']]]},
  {k:'✅ 8 Spielinhalte',v:[
    ['','8.6','Kellerausbau','18.11.2026',['Den Keller baust du Stufe für Stufe aus.']],
    ['','8.5','Kellermeister','18.11.2026',['Der Kellermeister keltert schon auf Stufe 1.']],
    ['','8.4','Titelseite','18.11.2026',['Neue Titelseite mit Timo als Chef-Tester.']],
    ['','8.3','Spielzeit-Uhr','18.11.2026',['Eine Spielzeit-Uhr zählt mit, wie lange du bis zu jedem Rang brauchst.']],
    ['','8.2','Spenden','17.11.2026',['Spenden im Rathaus mit acht Stufen und eigenen Ehrungen.']],
    ['','8.1','Spielführer','17.11.2026',['Der alte Winzer begleitet dich als Spielführer durch die ersten Jahre.']],
    ['','8.0','Erntehelfer','17.11.2026',['Erntehelfer und neue Maschinen: Düngerstreuer, Laubschneider, Abfüllanlage.']]]},
  {k:'✅ 1 bis 7 Aufbau',v:[
    ['','7.9','Rathaus','17.11.2026',['Zwei Namen und Anrede beim Start, das Rathaus mit Wettbewerben und Auktionen.']],
    ['','7.8','Musik','17.11.2026',['Kurze Musik, Musik und Geräusche getrennt einstellbar.']],
    ['','7.7','Kaufvertrag','17.11.2026',['Feiern mit Geschichte, das Spiel beginnt mit dem Kaufvertrag.']],
    ['','7.6','Pinnwand','17.11.2026',['Aktuelles aufgeräumt, der alte Winzer hängt an der Pinnwand.']],
    ['','7.5','Manager','17.11.2026',['Manager und Leute im Betrieb.']],
    ['','7.4','Einheitliche Fenster','17.11.2026',['Alle Orte in einheitlichen Fenstern mit dem i oben rechts.']],
    ['','7.3','Wachssiegel','17.11.2026',['Fanfare, neuer Winzerbote und Urkunde mit Wachssiegel.']],
    ['','7.2','Aufstiegsfeier','16.11.2026',['Aufstiegsfeier mit Bild und Urkunde.']],
    ['','7.1','Holztisch','16.11.2026',['Neue Optik: Papier auf dem Holztisch.']],
    ['','7.0','Generationswechsel','16.11.2026',['Generationswechsel, Freischaltungen je Rang und die Flasche als App-Symbol.']],
    ['','5.0','Feinschliff','15.11.2026',['Feinschliff mit Makler, Weinfest, Weinlexikon, Daueraufträgen und Edelfäulnis je Gebiet.']],
    ['','4.1','Spielanleitung','15.11.2026',['Das Buch mit der Spielanleitung und das Büro mit Spielständen und Ton.']],
    ['','4.0','Navigation','15.11.2026',['Neue Navigation mit den Leisten unten.']],
    ['','3.3','Edelfäulnis','15.11.2026',['Edelfäulnis, Spätherbst und ausgeglichene Gebiete.']],
    ['','3.0','Großer Umbau','15.11.2026',['Großer Umbau: der Winzerbote, zehn Ränge, eigene Weinhandlung, Hoffest und Bestenliste.']],
    ['','1.0','Erste Fassung','14.11.2026',['Die erste Fassung als App fürs Handy.']]]}];
// Seit 14.4.1 (Bauplan 14.4 Zeitleiste, Maik 24.11.2026): die neuen Zahlen der Etappe an einer Stelle, alles Startwerte, gemessen und gedreht wird in Meilenstein 15.
// Bis zu ihrer Unteretappe sind sie ungenutzt. Nur LEUTE_LOHN_F ist schon verdrahtet (lohnSumme) und steht neutral auf 1.
// Bestehende Zahlen mit neuem Wert (zum Beispiel JH_ERST, EP_PREMIER, AUK_PREIS_LAGE, ANREG_ANS, DIFF.mittel.land) stellt erst ihre Unteretappe um, damit die Gegenprobe gleich bleibt.
// Die Zahlen für die Ereignisse (LADEN_AB, LADEN_BIS, EXPORT_SPAET, AUK_ERST_AB) stehen seit 14.4.2 vor der Tabelle FREI, weil sie dort gebraucht werden.
// Löhne je Stufe (Maik 24.11.2026): Faktor auf den Lohn je Gruppe, Index 0 bis 2 für Stufe 1 bis 3 (ohne Stufe gilt der erste). Startwert überall 1.
const LEUTE_LOHN_F={helfer:[1,1,1],lagerarb:[1,1,1]};
// Chef-Grenze (14.4.3): 'jung' heißt, in den Lehrjahren schneidet der Chef still den Weinberg mit der niedrigsten Pflegestufe unter Grand Cru
// (bei Gleichstand den mit weniger Punkten), in den Gesellenjahren rät der alte Winzer dasselbe, in der Meisterprüfung gibt es keinen Rat.
const CHEF_RAT='jung';
// Spitzenlage als vierter Weinberg (14.4.4): Start beim Kauf mit SL_EP_START Entwicklungspunkten, SL_BODEN_START Bodenpunkten, Erziehungsform SL_FORM,
// Ansehen beim Grand Cru SL_ANS_GC und beim Terroir SL_ANS_TERROIR (beim Kauf weiter SPITZE_ANS).
const SL_EP_START=45, SL_BODEN_START=40, SL_FORM='pfahl', SL_ANS_GC=60, SL_ANS_TERROIR=90;
// Kennung der Spitzenlage: SL_PRE plus Kennung der Spitzen-Sorte (zum Beispiel sl_sp_riesling), Name der Lage hinter der Sorte (SL_NAME).
// Meldungen beim Grand Cru und beim Terroir mit dem Besuch von Weinkennern und Weinjournalisten (bis 17.6.6.5 "Presse", Wort frei seit die Presse beim Weinprüfer weg ist).
const SL_PRE='sl_', SL_NAME='Spitzenlage';
const SL_BOTE={gc:'🏆 Deine {lage} ist Grand Cru: Weinkenner und Weinjournalisten kommen zu Besuch, +{ans} Ansehen.',
  terroir:'🌋 Der Boden deiner {lage} ist Terroir: Weinkenner und Weinjournalisten kommen zu Besuch, +{ans} Ansehen.'};
// Land mit weichem Deckel je Lage (14.4.5): bis LAND_SCHWELLE Hektar Besitz in der Lage normaler Preis, darüber steigt der Aufschlag im Quadrat bis zum Deckel
// LAND_DECKEL auf das (1+LAND_AUFSCHLAG)-fache, bis zum Rang LAND_FRUEH_BIS (Winzer) auf das (1+LAND_AUFSCHLAG_FRUEH)-fache. Je Rang (Index in RAENGE) eine Zahl.
// Der Südhang zählt ohne die 2 Hektar der Spitzenlage, SUED_MAX bleibt die Obergrenze.
const LAND_SCHWELLE={einfach:[4,7,14,26,26,26,26,26,26,26],hoehe:[8,8,8,8,8,8,8,8,8,8],sued:[4,4,4,4,4,4,4,4,4,4]};
const LAND_DECKEL={einfach:[5,9,17,32,32,32,32,32,32,32],hoehe:[16,16,16,16,16,16,16,16,16,16],sued:[6,6,6,6,6,6,6,6,6,6]};
const LAND_AUFSCHLAG=7, LAND_AUFSCHLAG_FRUEH=3, LAND_FRUEH_BIS=2;
// Preislage beim Land (14.4.5): günstig unter LAND_SATZ[0], teuer ab LAND_SATZ[1], zurück auf normal erst mit LAND_SATZ_PUFFER Abstand (wie beim Markt).
// Der Satz kommt in den Spielstufen LAND_SATZ_STUFEN in den Winzerboten. Zeichen am Los je Spielstufe (LAND_ZEIGE): Rat des alten Winzers, Aufschlag als Zahl, nichts.
// Der alte Winzer warnt ab einem Aufschlag von LAND_RAT_AB (1 heißt 100 Prozent).
const LAND_SATZ=[.92,1.08], LAND_SATZ_PUFFER=.03, LAND_SATZ_STUFEN=['mittel','schwer'], LAND_ZEIGE={einfach:'rat',mittel:'zahl',schwer:'nichts'}, LAND_RAT_AB=1;
// Seit 14.4.5: Sätze zur Preislage im Winzerboten, zum Los und zum weichen Deckel.
const LAND_SATZ_TEXT={guenstig:['Land ist gerade günstig','Im Rathaus heißt es, Land geht gerade unter Wert weg. Wer kaufen will, sollte jetzt bieten.'],
  normal:['Die Landpreise sind wieder normal','Bei den Auktionen wird wieder gezahlt, was man kennt.'],
  teuer:['Land ist gerade teuer','Bei den Auktionen wird gerade viel geboten. Wer warten kann, kauft lieber später.']};
const LAND_RAT={teuer:'Der alte Winzer meint: Das ist teuer, weil du in dieser Lage schon viel Land hast. Ich würde das Geld behalten.',geht:'Der alte Winzer meint: Das Land wird teurer, aber es geht noch.'};
const LAND_TEXT={satz:'Je mehr Land du in einer Lage schon hast, desto teurer wird jeder weitere Hektar dort: über der Schwelle steigt der Preis bis aufs {f}-fache am Deckel, darüber geht nichts mehr. Als {rang}: {liste}.',
  lage:'{lage} bis {s} Hektar normal, höchstens {d}',
  auf:'Aufschlag +{p} %', preis:'Dein Preis beim Zuschlag: {preis}', ende:'Mehr Land in dieser Lage gibt es auch mit einem höheren Rang nicht.', spaeter:'Mehr gibt es dort erst als {rang}.'};
// Seit 14.4.5: Stundung im Winzerboten.
const STUNDUNG_TEXT=['Die Bank stundet','Statt den Gerichtsvollzieher zu schicken, gibt dir die Bank {n} Monate Aufschub. Die Zinsen laufen weiter, danach zählt sie die Mahnungen von vorn. Das gibt es nur einmal je Generation.'];
// Stundung (14.4.5): Bei der dritten Mahnung in Folge STUNDUNG_MONATE Monate ohne Mahnung statt der Pfändung, ab der Generation STUNDUNG_AB_GEN, einmal je Generation.
const STUNDUNG_MONATE=12, STUNDUNG_AB_GEN=2;
// Hintertür und Kontrollen je Akt (14.4.6): Kontrollen ab dem Akt KONTR_AB_AKT, Abstand in Monaten je Spielstufe, Anzeige je Spielstufe,
// Verwarnung beim ersten Fund je Spielstufe, Anzeige bei "Kontrolle anregen" je Spielstufe.
// Seit 17.6.4.3 (Annahme 7): Ansehen je Fund ANSEHEN17.verfaelscht in jedem Akt ab KONTR_AB_AKT, dazu BESTECH_NEIN_ANS nur im 3. Akt. Bis dahin STRAFE_ANS_AKT
// (2. Akt 0, 3. Akt 150) plus STRAFE_ANS_WEITER (10) je weiterem gepanschten Wein im 3. Akt.
const KONTR_AB_AKT=2, KONTR_ABSTAND={einfach:[24,48],mittel:[24,48],schwer:[12,48]}, KONTR_ZEIGE={einfach:'warnung',mittel:'strafe',schwer:'nichts'};
const VERWARNUNG={einfach:1,mittel:0,schwer:0}, ANREG_ZEIGE={einfach:'chance',mittel:'wort',schwer:'geruecht'};
// Seit 14.4.6: Chance bei "Kontrolle anregen" für die Anzeige: ohne Gerücht PANSCH des Gegners, mit Gerücht ANREG_CHANCE_GERUECHT.
// Der alte Winzer rät zum Hinweis ab einer Chance, bei der er sich lohnt (ANREG_FEHL durch ANREG_ANS plus ANREG_FEHL). Sätze sind
const ANREG_CHANCE_GERUECHT=.9;
const KONTR_TEXT={zu:'Hinter dieser Tür geht es nicht ganz sauber zu. Sie geht erst ab dem Rang {rang} auf, bis dahin gibt es auch keine Weinkontrolle.',
  warn:'Der alte Winzer warnt: Findet der Prüfer gepanschten Wein, kostet das das Doppelte seines Werts, mindestens {min}{ans}, und fünf Jahre lang kommt er jedes Jahr.',
  verwarnErst:'Der erste Fund bleibt eine Verwarnung: Der Wein ist weg, sonst passiert nichts.',
  verwarnung:'Diesmal bleibt es bei einer Verwarnung: {wein}. Beim nächsten Mal gibt es Strafe.',
  strafe:'das Doppelte des Werts, mindestens {min}',
  ratJa:'Der alte Winzer rät: Schick den Prüfer hin.', ratNein:'Der alte Winzer rät: Lass es lieber, das lohnt sich nicht.', chance:'Chance auf einen Fund {p} %'};
// Gegner mit Wunschjahren (14.4.7): je Rolle die Jahre für Rebstock, Premier Cru und Grand Cru, je Lage die Jahre für Fruchtboden, Gutsboden und Terroir (Annahme 12).
// Deckel der Gegner: GEGNER_DECKEL_AN 1 mit dem Besitz-Deckel je Rang (GEGNER_DECKEL), 0 nur mit der Obergrenze GEGNER_HA_OBEN.
const GEGNER_WB={menge:[4,35,62],sekt:[46,64,89],spitze:[71,79,93]}, GEGNER_BODEN={einfach:[9,36,82],hoehe:[47,64,92],sued:[70,79,94]};
const GEGNER_DECKEL_AN=1, GEGNER_DECKEL=[5,9,17,32,42,47,50,50,50,50], GEGNER_HA_OBEN=56;
// Seit 14.4.7: Lage je Rolle für die Bodenstufen der Gegner (Annahme 12): Menge am einfachen Hang, Sekt in der Höhenlage, Spitze am Südhang.
const GEGNER_LAGE={menge:'einfach',sekt:'hoehe',spitze:'sued'};
// Auftakt der Akte (14.4.8): eigene Schlagzeile im Monat des Aufstiegs in den 2. und 3. Akt.
// Seit 14.4.3: Winzerbote zum Jahreswechsel für einen Weinberg, den nur Erntehelfer (Stufe 1) geschnitten haben, nicht in den Lehrjahren.
// Rat des alten Winzers zur Chef-Grenze in den Gesellenjahren.
const HELFER_NUR_BOTE='✂️ Den Weinberg mit {sorte} haben nur Erntehelferinnen geschnitten. Sie halten seine Punkte, besser wird er so nicht. Neue Reben verdünnen die Punkte, dann kann er zurückfallen.';   // Satz seit 15.6.5
const CHEF_RAT_SATZ='Der alte Winzer rät: Schneide den Weinberg mit {sorte} selbst, er hinkt am weitesten hinterher und braucht dich am meisten.';
// Seit 14.4.8: Rangmeldung in zwei Teilen (Maik 24.11.2026), RAENGE[i].neu und RAENGE[i].kauf, beim Verbandsvorstand und Vizepräsidenten bis 17.4.4 je Weg des Gebiets, seit 17.4.5 nur noch die Fassung beide.
// Die Überschriften sind Ohne Kauf-Stücke fällt der zweite Teil weg.
const RANG_KOPF={neu:'Neu für dich',kauf:'Das darfst du jetzt kaufen oder einstellen'};
// Seit 14.6.7 (Prüfregel F1, der Rangtext nennt Ereignisse nicht vorab): Stücke, die ein Ereignis nennen (ev), stehen erst, wenn es da ist.
// Wer schneller aufsteigt, als das Ereignis kommt, liest ohne.
const RANG_EV_STUECK=[
  {t:'deine Handels-Managerin verkauft an Großhandel und Export, dein Weingut-Manager kauft Fassraum und Flaschen',ev:'export',ohne:'deine Handels-Managerin verkauft an den Großhandel, dein Weingut-Manager kauft Fassraum und Flaschen'},
  {t:'deine Handels-Managerin verkauft im eigenen Laden',ev:'laden',ohne:'Stufe 3 für die Handels-Managerin'}];
// Seit 17.6.2.3 (Bauplan 17.6.2, Annahme 8) ohne das Wagnis beim Weinprüfer und ohne den Einsatz je Akt, bis dahin 2. Akt "Beim Weinprüfer darfst du jetzt auch über deiner
// Qualität anmelden, jeder fehlende Punkt kostet Chance." und 3. Akt "Ab jetzt setzt du deinen Ruf ein, wenn du etwas wagst." Der 3. Akt nennt jetzt den Ansehens-Abzug
// der Weinkontrolle (bis 17.6.4.3 STRAFE_ANS_AKT). Seit 17.6.4.3 kostet ein Fund schon im 2. Akt Ansehen (Annahme 7), der Satz steht deshalb beim 2. Akt,
// der 3. Akt sagt, dass jetzt das Ansehen führt (Teil 2 Abschnitt 6).
const AKT_AUFTAKT={2:{t:'Der zweite Akt beginnt',text:'Die Hintertür steht dir jetzt offen, aber ab jetzt kommt auch die Weinkontrolle. Findet sie Gepanschtes, kann dich das auch Ansehen kosten.'},
  3:{t:'Der dritte Akt beginnt',text:'Ab jetzt geht es um deinen Ruf: Für die nächsten Ränge zählt vor allem dein Ansehen.'}};
const TITEL_NAMEN=[[['Spielidee &amp;','Entwicklung'],'Maik','Dienst'],[['Chef-Tester &amp;','Visuelle Effekte'],'Timo','Dienst']];

// ===== Seit 14.5.1 (Bauplan 14.5 Qualität, Lesereife und Weinprüfer, 25.11.2026). Alle Zahlen sind Startwerte, gemessen wird in Meilenstein 15.
// In 14.5.1 noch ungenutzt. Bestehende Konstanten, die in 14.5 neue Werte bekommen oder entfallen, ändern sich in ihrer Unteretappe:
// LAUB_QP (2) und die alten Punkte (QP_MIN, QP_MAX, STUFE_QPF, BODEN_ST_QP, SONNE_QP_MAX, PFLEGE_QP) in 14.5.2, FORM_WIRKUNG und ROLLEN.ertrag in 14.5.3,
// STUFEN.preis, PFLEGE_PREIS, EIS_WERT und DECKEL_BASIS in 14.5.4, ANSPRUCH (ohne ANSPRUCH_PREIS und ANSPRUCH_ANS) in 14.5.5, ANS_JE_QP (10) in 14.5.6, KRONEN.p und GEGNER_TYP.ws in 14.5.7.
// Qualität je Weinberg (Entscheidungen 18, 21 und 35): Pflege QUAL_PFLEGE_AB ab dem Rebstock plus QUAL_PFLEGE_EP der Entwicklungspunkte, höchstens QUAL_PFLEGE_MAX.
// Boden gleitend zwischen QUAL_BODEN an den Schwellen BODEN_SCHWELLE, darüber der letzte Wert. Form aus FORMEN.qual.
// Sonstiges: Laubschnitt LAUB_QP und Ausdünnen AUSD_QP. Bis zum Nachtrag zu 14.5.2 standen hier 3 Punkte Reserve (QUAL_RESERVE), Höchstwert 97.
const QUAL_PFLEGE_AB=10, QUAL_PFLEGE_EP=1/3, QUAL_PFLEGE_MAX=40, QUAL_BODEN=[0,10,20,40];
// Seit dem Nachtrag zu 14.5.2 (Maik 25.11.2026, Annahmen 5 und 31 bis 34): Ausdünnen als Handgriff des Chefs je Weinberg, frei am Gutsherrn (FREI.ausduennen).
// Es bringt AUSD_QP Punkte für den Wein des laufenden Jahres, kostet AUSD_MENGE der Menge und AUSD_HAND_HA Euro je Hektar, im Monat AUSD_MONAT (August).
const AUSD_QP=3, AUSD_MENGE=.05, AUSD_HAND_HA=500, AUSD_MONAT=7;
// Nachfrage beim Weiterblättern im Monat des Laubschnitts von Hand und im Monat des Ausdünnens, nur wenn die Arbeit einem Weinberg die nächste Weinstufe bringt,
// die der Rang schon erlaubt (Öchsle zählen nicht). Je Spielstufe nach dem Muster CHANCE_ZEIGE: Lehrjahre Rat in Zahlen, Gesellenjahre kurzer Hinweis,
// Meisterprüfung keine Nachfrage. Seit 14.7.4 ist die Nachfrage die Stellung Chefsache im Einsatzplan (Annahme 18), auf Automatik fragt niemand.
// Texte sind
const SOMMER_FRAGE={einfach:'hinweis',mittel:'rat',schwer:''};   // seit 17.9.5 nach den Leitsätzen: Lehrjahre ohne Zahlen, Gesellenjahre Rat mit Zahlen und Warum (bis 17.9.4 umgekehrt)
const SOMMER_ARBEIT={laub:{titel:'✂️ Laubschnitt',name:'Laubschnitt',menge:'bringt {m} mehr Menge'},
  ausd:{titel:'🍇 Ausdünnen',name:'Ausdünnen',menge:'{m} Menge'}};
const SOMMER_RAT='{sorte}: Mit dem {arbeit} kommst du auf {q} Punkte Qualität statt {vor}, das reicht für {stufe} (ab {ans} Punkten). Es kostet {kosten} und {menge}.';
const SOMMER_HINWEIS='{sorte}: Mit dem {arbeit} reicht die Qualität für {stufe}.';
const SOMMER_FUSS='Ob die Öchsle auch reichen, zeigt erst die Lese.';
const AUSD_LINKS='🍇 Ausdünnen: {kosten}, {m} weniger Menge, {qp} Punkte Qualität';
const AUSD_MELDUNG='Der {sorte} ist für {kosten} ausgedünnt: Die Lese {jahr} bekommt {qp} Punkte Qualität und {m} weniger Menge.';
// Preis (Entscheidungen 24, 38 und 44): Grundpreis je Sorte, Jahrhundertwein JH_PREIS mehr, seit 14.5.4 (sortePreisF in kern.js), JH_PREIS seit 14.5.7 (jhPreisF).
// Der Qualitätsfaktor QUAL_PREIS_AB (0,5) plus QUAL_PREIS_JE (0,01) je Punkt galt von 14.5.4 bis 17.6.3.1, seitdem PREIS17.qual (Abschnitt Konzept 17).
const SORTE_PREIS={menge:1,sekt:1,spitze:1.05}, JH_PREIS=.1;
// Öchsle-Nachtrag (Maik 25.11.2026, Annahmen 35 bis 38 im Bauplan 14.5): Von 14.5.4 bis 17.6.3.1 brachte jeder Grad über der Schwelle der Weinstufe OE_PREIS_JE (0,01)
// mehr Preis, höchstens OE_PREIS_MAX (0,1). Weg seit 17.6.3 (Maiks Entscheidung zu Frage 1 vom 27.11.2026), es zählt der Reife-Treffer (PREIS17.reifeAb).
// Jury: von 14.5.7 bis 17.6.2.3 derselbe Überschuss, höchstens OE_JURY_MAX (10) Punkte, jetzt RT_JURY_MAX (Konzept 17).
const OE_MAX=175; // EDEL_OE, ROSIN_OE, EDEL_MENGE, ROSIN_MENGE seit 17.4.2 weg
// Klima je Weinberg: Seit 17.4.2 rechnen Hang, Klimagruppe und Klimafaktor nach Konzept 17 (Abschnitt Konzept 17). Die festen Grad je Lage, Sorte und Gebiet
// (KLIMA_LAGE, KLIMA_SORTE, KLIMA_GEBIET) und DECKEL_BASIS sind weg, der Deckel steht in DECKEL17. Die Worte bleiben als
// Im Spiel nur in Worten, keine Zahlen. Ein Gebiet mit Wert 0 bekommt keinen Satz.
// Seit 18.1.5.3 nennt KLIMA_SORTE_WORT nur, was die Rechnung tut: Die Spitzen-Sorte steht am Südhang und sammelt im November und Dezember weiter Öchsle (SUED_NOV_DEZ),
// die Menge-Sorte rechnet wie der normale Hang, darum kein Satz mehr (bis 18.1.5.3 "die Sorte bildet weniger Zucker, weil sie viel trägt", Maik 25.11.2026: Worte passen zur Rechnung).
const KLIMA_WORT={einfach:'in Ordnung',hoehe:'etwas kühler',sued:'deutlich wärmer',spitzenlage:'deutlich wärmer'},
  KLIMA_SORTE_WORT={menge:'',sekt:'',spitze:'die Sorte sammelt Öchsle bis in den Dezember'},
  KLIMA_KOMP='Jeder Weinberg hat sein eigenes Klima, es hängt an seiner Lage. Der einfache Hang ist {einfach}, die kühle Höhenlage {hoehe}, der steile Südhang und die Spitzenlage {sued}. Am einfachen Hang und in der Höhenlage kommen ab November keine Öchsle mehr dazu, am Südhang und in der Spitzenlage sammeln die Trauben bis in den Dezember. Wie hoch die Öchsle steigen können, bestimmt die Lage, wie schnell, das Klima deines Gebiets und das Wetter.';
// Seit 17.6.2.1 (Bauplan 17.6.2, Annahme 4): Wagnis beim Weinprüfer, Urteil, Herabstufen und Presse sind weg, mit ihnen WAGNIS_AB_AKT (2), WAGNIS_JE_PUNKT (0,1),
// DURCH_PREIS (0,25), DURCH_ANS_AB_AKT (3), DURCH_ANS (0,5), PRUEFER_ZEIGE, PRESSE_RAT_AB (0,8), PRESSE_ERFOLG (2), PRESSE_DURCH (3), PRESSE_JE_JAHR (1),
// URTEIL_THEMA (15), WAGNIS_MAX_FEHLT (9) und alle Texte (wörtlich in _fuehrer entwurf.md unter "Aus 17.6 für 17.8").
// Seit 17.6.2.2 (Bauplan 17.6.2, Annahmen 2, 3 und 10): Sätze des Weinprüfers im Anmelde-Fenster, bis dahin PRUEFER_NAECHSTE
// ('🔍 Weinprüfer, zur nächsten Stufe ({stufe}): {fehlt}.'). Die Sätze mit M am Ende gelten in der Meisterprüfung, ohne Zahlen.
// Seit 17.9.7.5 (Maik 03.12.2026: "die Reife kommt vom Weinberg", "die Qualität, da fehlt so ein bisschen, dass die vom Weinberg kommt"): Reife und Qualität nennen den Weinberg.
const PRUEFER_TEXT={kopf:'🔍 Der Weinprüfer sagt',reife:'Reife aus dem Weinberg',qual:'Qualität aus dem Weinberg',vorschlag:'Vorschlag',tiefer:'Niedriger anmelden:',andere:'Andere Stufen',
  reifeZeile:'{oe}°, gelesen als {stil}',reifeOhne:'{oe}° Öchsle',qualZeile:'{qp} Punkte, von Reben und Boden',naechst:' · {stufe} ab {wert}',
  gaert:'Der Wein gärt noch bis {mon}, danach prüfe ich ihn.',gaertFeder:'Der Wein gärt noch bis {mon}. Als Federweißer kannst du ihn schon jetzt anmelden, alles andere prüfe ich danach.',
  rang:'{stufe} gibt es erst als {rang}.',
  // Seit 18.1.5.4 (Maik 03.12.2026, Antwort 3A): Nach dem Rang nennt der Weinprüfer auch die fehlende Reife (rangOe, rangStil, rangReifeM) und Qualität (qualAuch).
  rangOe:'Den Trauben aus deinem Weinberg fehlen außerdem {n}° Öchsle.',rangStil:'Außerdem hast du die Trauben nur als {stil} gelesen.',rangReifeM:'Außerdem reicht die Reife der Trauben aus deinem Weinberg nicht.',
  reifeOe:'Für {stufe} fehlen den Trauben aus deinem Weinberg {n}° Öchsle, nötig sind {min}°.',
  reifeStil:'Die Öchsle hätten die Trauben aus deinem Weinberg für {stufe}, gelesen hast du sie aber als {stil}.',
  reifeM:'Für {stufe} reicht die Reife der Trauben aus deinem Weinberg nicht.',
  qualN:'Die Reife hätte dein Wein, aber für {stufe} fehlen ihm {n} Punkte Qualität aus dem Weinberg.',qualN1:'Die Reife hätte dein Wein, aber für {stufe} fehlt ihm 1 Punkt Qualität aus dem Weinberg.',
  qualM:'Die Reife hätte dein Wein, aber für {stufe} fehlt ihm die Qualität aus dem Weinberg.',
  masch:'Mit der Maschine gelesen gibt es höchstens Tafelwein.', qualAuch:'Dazu fehlen deinem Wein {n} Punkte Qualität.', qualAuchM:'Dazu fehlt deinem Wein die Qualität.', qualAuch1:'Dazu fehlt deinem Wein 1 Punkt Qualität.',
  oben:'Mehr geht aus diesem Wein nicht.',best:'Ich bestätige {stufe}.',keine:'Bestätigen kann ich noch keine Stufe.'};
const PANSCH_OHNE_ANS=' Gezuckerter oder gewässerter Wein bringt kein Ansehen.';
// Jury (Entscheidung 36, Maik 25.11.2026): Jahrhundertwein JH_JURY mehr, Sekt mit dem Wert SEKT_JURY, die Felder WETT_FELD_PLUS höher.
const JH_JURY=15, SEKT_JURY=11, WETT_FELD_PLUS=40;
// Sekt (Maik 25.11.2026, Frage 2): langes Hefelager HEFE_LANG_P Punkte, seit 14.5.7 beim Sektkeller (HEFE_LANG), weil Texte dort beim Laden schon gebaut werden.
// Der Abzug für Sekt vom einfachen Hang ist mit dem Nachtrag zu 14.5 (jede Lage eine Sorte) ganz weggefallen.
// Seit 14.5.7: Punkte am Wein außerhalb der Qualität (Medaillen l.medP, Sekt l.sektP) zählen im Preis PUNKT_PREIS je Punkt (1 Punkt gleich 1 Prozent, Annahme 25).
const PUNKT_PREIS=.01;
// ===== 14.7 Köpfe und Helfer (Bauplan 14.7, Maik 24. und 25.11.2026), seit 14.7.1 als Startwerte, gedreht wird in Meilenstein 15 =====
// Verkauf von selbst (Annahme 24, gebaut in 14.7.6): Die Handels-Managerin verkauft in keinem Kanal eine Flasche unter MGR_PREIS_MIN vom Listenpreis
// (seit dem Nachtrag vor 14.7.8 jede einzelne Flasche, vorher im Schnitt, Maik 25.11.2026) (Listenpreis ist der Preis ohne Tagespreis). Das Regal im eigenen Laden hat keine Grenze (Annahme 25).
const MGR_PREIS_MIN=.85;
// Seit 14.7.6, seit dem Nachtrag vor 14.7.8 je Flasche: Sätze der Handels-Managerin zur Grenze, {p} ist MGR_PREIS_MIN in Prozent, {n} Flaschen.
const VERKAUF_TEXT={
  grenze:'💶 Verkauft wird von selbst nie unter {p} % vom Listenpreis, dem Preis deines Weins ohne den Tagespreis. Fürs Regal deiner Weinhandlung gilt die Grenze nicht.',
  handel:'Jeden Monat an den Großhandel verkaufen, auch über sein Budget hinaus, solange jede Flasche mindestens {p} % vom Listenpreis bringt',
  info:'verkauft bei jedem Weiterblättern an den Großhandel, auch über sein Budget hinaus, solange jede Flasche mindestens {p} % vom Listenpreis bringt',
  wartet:'{n} Flaschen warten im Keller, der Tagespreis liegt unter {p} % vom Listenpreis'};
const verkaufText=(k,n)=>VERKAUF_TEXT[k].replace('{p}',Math.round(MGR_PREIS_MIN*100)).replace('{n}',n);
MGR_AUFGABEN.handel.text=verkaufText('handel');   // seit 14.7.6, MGR_AUFGABEN steht weiter oben vor MGR_PREIS_MIN
// Einsatzplan (Annahmen 8 bis 13, gebaut in 14.7.4): Rat zum Chef-Weinberg je Spielstufe nach dem Muster CHANCE_ZEIGE.
// still: der Weingut-Manager wählt den Chef-Weinberg ohne Frage nach chefRegel (Lehrjahre), rat: der alte Winzer rät (Gesellenjahre), leer: kein Rat (Meisterprüfung).
const EINSATZ_RAT={einfach:'still',mittel:'rat',schwer:''};
// Chefsache (Annahmen 14 bis 16, gebaut in 14.7.5): je Arbeit 1 = der Chef macht es selbst, 0 = Automatik. Lesen hat keinen Schalter (Annahme 17).
// Von sich aus Automatik, nur das Einstellen ist Chefsache (Maik bei der Abnahme, 25.11.2026). Im Spielstand S.chefsache, dazu S.sektWahl für Verfahren und Hefezeit.
const CHEFSACHE_START={keltern:0,abfuellen:0,sekt:0,warten:0,fass:0,flaschen:0,leute:1};
// Info-Zeilen an der Arbeit, sobald der Schalter beim Weingut-Manager sitzt (Entscheidung "Delegierte Arbeit zeigt eine Info-Zeile statt Knopf").
// {wer} ist die Stufe der Leute, die es machen ("deine Kellerhelfer").
const CHEFSACHE_ZEILE={
  chef:'👤 Chefsache: Das machst du selbst. Umstellen beim Weingut-Manager.',
  keltern:'🍇 Keltern machen {wer}, eingeteilt vom Weingut-Manager.',
  abfuellen:'🍾 Abfüllen und Etiketten machen {wer}, eingeteilt vom Weingut-Manager.',
  sekt:'🥂 Den Sekt machen {wer}, nach deiner Vorwahl beim Weingut-Manager.',
  warten:'🔧 Die Wartung der Maschinen machen {wer}, eingeteilt vom Weingut-Manager.',
  fass:'🛢️ Fassraum kauft der Weingut-Manager.',
  flaschen:'🍾 Flaschen kauft der Weingut-Manager.',
  leute:'🧑‍🌾 Leute stellt der Weingut-Manager ein.'};
// Chefsache (gebaut in 14.7.5): Namen der Arbeiten und Sätze im Block "Chefsache" beim Weingut-Manager und an der Arbeit davor.
// {wer} ist die Stufe der Leute oder des Kopfs, {h} die Hefezeit.
const CHEFSACHE_TEXT={
  titel:'👤 Chefsache',
  kopf:'Je Arbeit: Chefsache machst du selbst, Automatik machen deine Leute oder der Weingut-Manager. Lesen ist immer Chefsache.',
  keltern:'Keltern', abfuellen:'Abfüllen und Etiketten', sekt:'Sekt', warten:'Maschinen warten', fass:'Fassraum kaufen', flaschen:'Flaschen kaufen', leute:'Leute einstellen',
  ab:'Automatik ab {wer}', abStufe:'Automatik ab seiner Stufe {n}',
  vorwahl:'Hefezeit für deinen Kellermeister:', reif:'{h} Monate reifen', hefe:'{h} Monate auf der Hefe',
  knopf:'{arbeit}: {stellung}', kurz:{abfuellen:'Abfüllen',warten:'Warten'}, selbst:'selbst machen', ist:'👤 {arbeit} ist Chefsache, das machst du selbst.',
  lese:'Die Hefezeit hast du vorgewählt, dein Kellermeister hält sich daran. Umstellen {wo}.', woMgr:'beim Weingut-Manager', woKeller:'im Sektkeller'};
// Namen der zwei Gruppen der Leute (Entscheidung Kellerleute, 24.11.2026).
const LEUTE_GRUPPE={helfer:'Außenbetrieb',lagerarb:'Kellerwirtschaft'};
// Einsatzplan (gebaut in 14.7.4): Namen der Stellungen und Arbeiten, Sätze im Fenster und im Weinberg. {wer} ist die Stufe der Leute, {sorte} der Weinberg.
const EINSATZ_TEXT={
  chef:'Chefsache', auto:'Automatik',
  schnitt:'Rebschnitt und Düngen', laub:'Laubschnitt', ausd:'Ausdünnen',
  kopf:'📋 Je Weinberg: Chefsache machst du selbst, Automatik machen deine Leute. Rebschnitt und Düngen hat nur ein Weinberg als Chefsache, dein Chef-Weinberg. Laubschnitt und Ausdünnen machen deine Leute nur, wo es die nächste Weinstufe bringt.',
  ohneLeute:'Ohne Erntehelferinnen machst du alles selbst.',
  still:'Den Chef-Weinberg wählt der Weingut-Manager.',
  abLaub:'Automatik ab den Winzergesellinnen',
  abAusd:'Automatik ab den Rebmeisterinnen',
  zeile:'📋 {arbeit}: {stellung}. Umstellen im Einsatzplan beim Weingut-Manager.',
  autoLaub:'✂️ Laubschnitt auf Automatik: Deine {wer} machen ihn, wenn er die nächste Weinstufe bringt.',
  autoAusd:'🍇 Ausdünnen auf Automatik: Deine {wer} dünnen aus, wenn es die nächste Weinstufe bringt.',
  neuChef:'Den {sorte} machst du ab jetzt selbst, Rebschnitt und Düngen.',
  weg:'{sorte} schneiden und düngen ab jetzt deine {wer}.'};
// Seit 16.1 (Bauplan 16.1 Weinberg): Texte der Sorten-Karten, der Karte "Boden und Düngung" und des Info-Panels. {st}, {next}, {n} sind Stufe, nächste Stufe und
// was fehlt. Bilder der Karten: je Lage ein Ersatzbild aus den vorhandenen Bildern.
const WB_TEXT={
  oe:'Öchsle', reb:'Rebstufe', bod:'Bodenstufe', dueng:'Dünger', stand:'Stand',
  // Seit 17.3.3.1 (Weinbergkarte A, Balkenliste in Maiks Reihenfolge).
  // Seit 17.9.9.1 (Maik 03.12.2026, Punkt 20): Unterzeile der Qualität und die Reihe "Bepflanzte Fläche" unten auf der Weinbergkarte.
  qualAus:'kommt aus Reben und Boden deines Weinbergs', fl:{titel:'Bepflanzte Fläche', wert:'{n} %', fehlt:'es fehlen {n} von {g} Reben', voll:'alle {n} Reben stehen'},
  formen:'Erziehungsform', formSatz:'Dein {form} bringt {m} % Menge und {q} Punkte Qualität.', pflege:'Pflege', qual:'Qualität', von100:'{n} von 100', hoechste:'höher geht es nicht', abAug:'Lese ab August', geschnitten:'✂️ geschnitten', auto:{schneiden:'Helferinnen schneiden', duengen:'Helferinnen düngen'},
  bis:'{st}, noch {n} bis {next}', top:'{st}, höher geht es nicht', unter:'noch {n} bis {next}', punkte:'{n} Punkte', grad:'{n}°',
  erwartet:'rund {l} l erwartet', gelesen:'Für dieses Jahr gelesen', teil:'Ein Teil ist gelesen, der Rest ist verloren', leer:'Keine Trauben mehr am Stock', nicht:'Nicht angebaut',
  // Seit 17.4.4 (Bauplan 17.4.4, Annahmen 1 bis 4 und 6): Reife- und Mengenbalken der Weinbergkarte.
  // Seit 17.4.4.8: zugeklappt passt nur eine kurze Zeile (168 px am Handy), dort nur der Weinstil wie im August, Monat und Liter stehen aufgeklappt.
  zu:{gelesen:'Gelesen: {st}', faul:'Graufäule, alles verloren', teil:'Teils gelesen, Rest verloren'},
  geleseIm:'Gelesen im {m}: {l} {e} {st}', faul:'Die Graufäule hat alle Trauben genommen, die noch hingen', zone:'Zielzone {a} bis {b}°', zoneAb:'Zielzone ab {a}°',
  keinSekt:'über {n}° wird es kein Sekt mehr', reifeL:'Reife {s}, {noch}', reife:'Reife {s} {rt} %, Säure {sa} g/l, {noch}',
  menge:'Menge', mengeL:'rund {l} {e}', anteile:'{u} % unreif, {r} % reif, {ue} % überreif', weg:', {w} % weg', reifeTipp:'Öchsle und Säure ansehen',
  rp:{titel:'Reife', oe:'{n}°, {zone}', sa:'Säure', saW:'{n} g/l, Zielzone {a} bis {b} g/l', treffer:'Reife-Treffer', trefferW:'{rt} % {s} für {st}, Öchsle zählen {g} %, Säure {gs} %',
    edel:'Edelfäule', edelW:'Am Südhang seit Oktober. Sie macht Beerenauslese und Trockenbeerenauslese möglich.'},
  gesperrt:'Ab dem Rang {rang}',
  fakt:{reben:'Reben', menge:'Menge am Stock', erwartet:'Erwartete Menge', form:'Erziehungsform', lage:'Lage', eignung:'Eignung', rolle:'Rolle', plan:'Einsatzplan', preis:'Preis je Rebe', ertrag:'Ertrag je Rebe'},
  lage:'{lage}, Platz für {n} Reben', slLage:'{name}, {ha} Hektar, Platz für {n} Reben',
  // Seit 16.6.2 (Bauplan 16.6, Entscheidungen 4 bis 9): Karten der fünf Gebäude in der Stadt.
  stadt:{anmelden:'Wein anmelden', wettb:'Wettbewerbe', auktionen:'Auktionen', makler:'Makler', anreg:'Kontrolle anregen', spenden:'Spenden', stiftung:'Stiftung fürs Dorf',
    verband:'Weinbauverband', weltschau:'Weltweinschau',
    hin:{fass1:'1 Fass wartet', fassN:'{n} Fässer warten', fassKein:'Kein Fass wartet', eingereicht:'Eingereicht: {name}', einreichen:'Einreichen nur diesen Monat',
      mgrReicht:'{wer} reicht beim Weiterblättern ein', keinWein:'Kein zugelassener Wein', naechst:'Als Nächstes im {m}',
      aukKeine:'Keine Auktion in Sicht', aukBald:'Geboten wird im {m}', aukJetzt:'Gebote nur diesen Monat', aukArm:'Zum Mitbieten reicht das Geld nicht', aukEnde:'Auktion beendet', aukZu:'Zu groß für dich',
      maklerJa:'Ein Hektar zu haben', maklerNein:'Verkauft dir gerade nichts', anregFrei:'Dein Hinweis ist frei', anregSchon:'Hinweis für dieses Jahr gegeben', geruecht:'Es gibt Gerüchte',
      spStufe:'Spende Stufe {s} offen', spFertig:'Alle Spenden erledigt', stFehlt1:'Eine Spende fehlt dem Dorf', stFehltN:'{n} Spenden fehlen dem Dorf',
      stimmGut:'Die Stimmung reicht', stimmSchlecht:'Die Stimmung reicht nicht', umfrage:'Umfrage im {m}', schauAn:'Angemeldet: {name}', schauJetzt:'Anmelden nur diesen Monat',
      schauKein:'Kein Wein angemeldet', schauIm:'Die Schau ist im {m}', schauNaechst:'Anmeldung im {m}', schauFertig:'Alle Kronen geholt', keineWahl:'Keine Wahl mehr'},
    fassweine:'Fassweine ohne Anmeldung', zugelassen:'Zugelassene Weine', mitgehen:'Mitgehen bis', flaeche:'Deine Fläche', naechsterRang:'Für den nächsten Rang', maklerJahr:'Dieses Jahr gekauft',
    preisHa:'Ein Hektar beim Makler', gespendet:'Gespendet', eingezahlt:'Eingezahlt', stufe:'Stufe {s}', fuer:'für {z}', erledigt:'Erledigt', stimmung:'Stimmung', kronen:'Kronen',
    gegner:'Gegner', hinweis:'Hinweis dieses Jahr', frei:'frei', gegeben:'gegeben', stimmKauf:'Stimmen kaufen',
    gh:{markt:'Markt diesen Monat', gut:'Marktlage gut', schwach:'Marktlage schwach', normal:'Marktlage normal', lage:'Marktlage', budget:'Budget übrig', weine:'Weine', reifL:'Flaschen verkaufsreif',
      best:'Bester Preis je Flasche', band:'{n} Weine, {r} Flaschen verkaufsreif', leer:'Kein Flaschenwein im Lager.', reif:'Flaschen verkaufsreif', bis:'bis {p} je Flasche',
      erst:'reif in {n} {mon}', verkaufen:'Zum Verkauf'},   // seit 17.9.7.4 (Maik 03.12.2026): erst "Zum Verkauf", im Fenster "Verkaufen"
    laeden:'Weinhandlungen', regalRein:'Ins Regal stellen', regal:'Dein Regal', konto:'Dein Konto', kredit:'Kredit',
    wh:{keinWein:'Noch kein passender Wein', nimmt1:'Eine Weinhandlung nimmt deinen Wein', nimmtN:'{n} Weinhandlungen nehmen deinen Wein', nichts:'Diesen Monat geht nichts mehr',
      passt1:'Ein Wein passt ins Regal', passtN:'{n} Weine passen ins Regal', keinReif:'Kein verkaufsreifer Wein', imRegal:'{n} Flaschen im Regal', leer:'Das Regal ist leer',
      passend:'Passende Weine', offen:'Weinhandlungen mit Platz', kann:'Weine fürs Regal', flaschen:'Flaschen im Regal', bis:'Verkauft im Monat bis'},
    bank:{plus:'Konto im Plus', minus:'Konto im Minus', mahnung:'{n}. Mahnung', stand:'auf dem Konto', spielraum:'Spielraum', frei:'{x} frei von {r}', ueber:'{x} über dem Rahmen',
      deinKredit:'Dein Kredit', rest:'Restschuld {x}', moeglich:'Möglich bis {x}',
      jahr:'Dieses Jahr bisher', ein:'Einnahmen', aus:'Ausgaben', erg:'Ergebnis', faellig:'Jeden Monat fällig', loehne:'Löhne', fest:'Feste Kosten', zins:'Zinsen', tilg:'Tilgung', zus:'Zusammen'},   // seit 17.3.6.1 aus "Dein Stand"
    amt:{loehne:'Ihre Löhne', angestellt:'angestellt', reicht:'Ernteleistung reicht', leistung:'Ernteleistung', genug:'Genug Kellerleute', gebraucht:'Gebraucht',
      koepfe:'Köpfe', imDienst:'{n} von {m} im Dienst', hoechste:'Höchste Stufe erreicht',
      // Seit 17.3.4.3 (Fenster-Plan, Arbeitsamt, Soll für Nr. 1 und 2): Titel ist die Stufe wie im Ort Leute (leuteTitel), darunter wofür.
      einH:'einstellen für den Weinberg', einL:'einstellen für den Keller'}},   // Soll "einstellen, für deine Weinberge" passt bei 375 nicht einzeilig
  hin:{fass:'Trauben müssen ins Fass', leute:'Leute fehlen', leistung:'Ernteleistung reicht nicht', duengen:'Düngen nötig', duengHilft:'Düngen hilft', schneiden:'Reben schneiden',
    laub:'Laubschnitt offen', ausd:'Ausdünnen offen', pflanzen:'Pflanzen möglich', eis:'Eiswein möglich', ueber:'Überreif',
    lesen:'Lesen möglich', fertig:'Alles erledigt', leer:'Nicht angebaut', gelesen:'Gelesen', gesperrt:'Noch gesperrt'},
  helferDuengen:'Deine {wer} düngen beim Weiterblättern, wenn der Boden mager wird.',
  // Seit 16.2.1: auf der Sorten-Karte nur, wenn sie beim nächsten Weiterblättern wirklich düngen (helferDuengBoden)
  helferDuengenJetzt:'Deine {wer} düngen diesen Weinberg beim Weiterblättern{geld}.', helferDuengenGeld:', sobald das Geld reicht',
  mehr:'Mehr', mehrKopf:'{sorte}: Mehr', chefMachen:'Zum Chef-Weinberg machen', chefAbgeben:'Rebschnitt und Düngen abgeben', einsatz:'📋 Einsatzplan',
  panel:'{titel}, Infos', zustand:'Zustand', kosten:'Kosten', tipps:'Tipps', wisch:'Nach unten wischen schließt das Panel.',
  boden:{schnitt:'Boden im Schnitt', chef:'Chef-Weinberg', chefKeiner:'Du machst alles selbst',
    noch:'Noch kein Weinberg mit Reben', geduengt:'gedüngt {n} von {max}', sterben:'Zum Jahreswechsel gehen voraussichtlich {von} bis {bis} % der Reben ein',
    flaeche:'Fläche', bepflanzt:'Bepflanzt', platz:'Platz frei', leute:'Deine Leute reichen für', leistung:'Ernteleistung',
    chefAuto:'keiner, alles auf Automatik', gutJahr:'+{n} Punkte im guten Bodenjahr', jahr:'Jahresschnitt bisher {n} %', lage:'Lagen'},
  // Seit 16.4.4 (Maiks Entscheidung 2, Annahmen 5 und 6): Karte "Deine Leute" mit den zwei Köpfen und den zwei Leitern.
  leute:{titel:'Deine Leute', klein:'Köpfe und Leute im Betrieb', hin:{fehlen:'Leute fehlen', leistung:'Ernteleistung reicht nicht', fertig:'Alle an Bord'},
    stufe:'Stufe {st} von {n}', lohn:'{lohn} im Monat', kommt:'kommt mit dem nächsten Monat', keiner:'Noch niemand angestellt', fehlt1:'Es fehlt noch jemand', fehltN:'Es fehlen {n}',
    // Seit 16.9.6 (Bauplan 16.9, Entscheidung 14): weibliche Stufennamen der Leiter draußen, nur für die Anzeige als Titel im Arbeitsamt und in "Deine Leute"
    // (leuteTitel). Die Zahl steht dann in der Zeile darunter (anzahl), damit keine falsche Mehrzahl entsteht. LEUTE_ST bleibt für Sätze und Spielführer.
    // Seit 17.3.4.1 (Bauplan 17.3.4, Maik 01.12.2026 in 17.2.9): Die Karten heißen nach der Stufe, draußen weiblich, drinnen männlich, je einzeln (stufeTitel),
    // ohne "Draußen" und "Drinnen", im Ort Leute und im Arbeitsamt gleich. Bis 17.3.3 hießen die Kellerleute ohne Stufe "Kellerleute" (LEUTE_ST).
    stufeTitel:{helfer:['Erntehelferin','Winzergesellin','Rebmeisterin'],lagerarb:['Kellerhelfer','Kellergeselle','Kellermeister']}, anzahl:'{n} angestellt',
    reichen:'Reichen für {n} Reben', leistung:'Ernteleistung {n} Reben', draussen:'Draußen', drinnen:'Drinnen', angestellt:'Angestellt', stufeL:'Stufe', lohnL:'Lohn im Monat',
    sperre:'vorher geht es nicht in den nächsten Monat', koepfe:'Köpfe', loehne:'Löhne der Leute', mgrLohn:'Löhne der Köpfe',
    // Seit 17.3.4.1 (leute-maschinen.html Variante A mit Korrektur 17.2.9): Ort Leute mit "Du machst alles selbst", zwei Kopf-Fenstern und einer Karte je Gruppe.
    hand:{titel:'Du machst alles selbst', klein:'Deine Leute', hin:'Noch packt die Familie an', familie:'Deine Familie schafft {ha} Hektar', selbst:'{l} l und {fl} Flaschen betreust du selbst',
      text:'Am Anfang packt deine Familie alles an. Die Leute kommen nach und nach, sobald dein Gut wächst.',
      helferAb:'wenn du mehr als {ha} Hektar hast', lagerAb:'wenn dein Fassraum über {l} l oder deine Flaschen über {fl} wachsen'},
    kopf:{klein:{handel:'Verkauf und Weinhandlungen', weingut:'Einsatzplan, Keller und Leute'}, dienst:'Im Dienst', kommt:'Kommt mit dem nächsten Monat', vonSelbst:'Kommt mit deinem Rang von selbst',
      tut:'Übernimmt beim Weiterblättern: {was}.', spaeter:' Mit späteren Rängen kommt dazu: {was}.', ab:' Was du lieber selbst machst, schaltest du in den Einstellungen ab.',
      wird:'Kommt mit dem Rang {rang} von selbst und übernimmt dann nach und nach: {was}.', einst:'Einstellungen ›'},
    gruppe:{helfer:'Im Weinberg', lagerarb:'Im Keller'}, zumAmt:'Zum Arbeitsamt', alle:'Alle Löhne im Monat', davonKoepfe:'Davon die Köpfe',
    maschDeckt:'Erntemaschinen decken ab'},
  // Seit 16.4.5 (Maiks Entscheidung 3): Abschnitte im Fenster der zwei Köpfe.
  mgr:{aufgaben:'Aufgaben', einsatz:'📋 Einsatzplan', verkauf:'Verkauf', reserve:'Je Wein bleiben im Keller, außer kurz vorm Verderben:'},
  // Seit 16.4.6 (Bild 22, Annahmen 1 bis 4): Maschinen-Karten und Fenster "Maschine kaufen".
  masch:{hin:{einsatz:'Im Einsatz', gelb:'Warten lohnt sich', rot:'Reparatur nötig', fahrer:'Keine Fahrerin', keller:'Kein Kellermensch', still:'Steht still'},
    zustand:'Zustand', einsatzL:'Einsatz', leistung:'Leistung bei der Lese', bonus:'Bonus', wirkt:'wirkt', weg:'fällt weg', wartung:'Wartung', jeP:'{p} je %', stufe:'Stufe',
    verkauf:'Verkaufen bringt', abJan:'Verkaufen geht wieder ab Januar.', kaufen:'Maschine kaufen', kaufKopf:'Kaufen geht von Januar bis März, warten das ganze Jahr.',
    deckt:'Deckt übers Jahr ab', hat:'Du hast schon {ein}.', ausbau:'Abfüllanlage ausbauen', schonStufe2:'Deine Abfüllanlage ist schon auf Stufe 2.',
    regeln:'So arbeiten Maschinen', noch:'Noch keine eigene Maschine.',
    // Seit 17.3.4.2 (leute-maschinen.html, Maik 26.11.2026): Karte ohne Maschine, der Düngerstreuer wird nicht genannt.
    hand:{titel:'Noch alles von Hand', klein:'Deine Maschinen', hin:'Du machst alles selbst', unter:'Maschinen kommen nach und nach',
      text:'Am Anfang machst du alles von Hand. Mit jedem Rang kannst du dir mehr Arbeit abnehmen lassen, gekauft wird von Januar bis März.'}},
  // Seit 16.5.2 (Bauplan 16.5, Entscheidung 1, Bild 23): Karten im Keller.
  // Seit 17.3.5.1 (Bauplan 17.3.5, Entscheidung 1, keller.html A): Trauben, Fässer und Flaschen als drei Karten im Ablauf, das Lager ist aufgelöst.
  keller:{keltern:'Trauben', kelternK:'keltern', faesser:'Fässer', faesserK:'Wein und Fassraum', flaschenT:'Flaschen', flaschenK:'voll und leer', sekt:'Sektkeller', abfuellen:'Wein abfüllen',
    trUnter:'{l} l Fassraum frei', mitAnlage:'Mit der Anlage', anlageAus:'Anlage gerade nicht im Einsatz', anlageNicht:'Anlage bei den Maschinen',
    abfSatz:'Abgefüllt wird immer das ganze Fass, ein Liter je Flasche.', sektRang:'Den Sektkeller gibt es ab dem Rang {rang}.', sektAnl:'Die {name} ({p}) gibt es {ab}, dann kostet jede Flasche die Hälfte.', kmAbf:'Deine Kellerleute füllen ihn beim Weiterblättern ab{geld}.', kmAbfGeld:', sobald das Geld reicht',   /* seit 18.1.4.3 je Fass in der Karte Fässer */ keinAbf:'Gerade wartet kein angemeldeter Wein.', nochAnmelden:'erst im Rathaus anmelden', flVL:'{v} voll, {l} leer', zumBuch:'Zum Kellerbuch ›', fassraumT:'Fassraum',
    hin:{most:'{l} l Most bereit', keineTr:'Keine Trauben im Kelterhaus', fassLeer:'Alle Fässer sind leer', bald:'Ein Fass verdirbt bald', baldN:'{n} Fässer verderben bald',
      bereit:'Fass bereit zum Abfüllen', bereitN:'{n} Fässer bereit zum Abfüllen', kmAbf:'Deine Kellerleute füllen beim Weiterblättern ab',   /* seit 18.1.4.3 */ anmelden:'Wartet auf die Anmeldung', reift:'Reift im Fass',
      sektKauf:'Noch kein Sektkeller', sektTr:'Sekt-Trauben warten', sektFertig:'Sekt fertig zum Abfüllen', sektReift:'Reift noch', sektLeer:'Kein Sekt auf der Hefe',
      vonHand:'Von Hand', fassFrei:'{l} l Fassraum frei', flFehlen:'Leere Flaschen fehlen',
      // Seit 16.5.4: Karten der Hintertür.
      zuckerMost:'{l} l Most im Kelterhaus', pansch1:'Ein gepanschter Wein im Keller',
      panschN:'{n} gepanschte Weine im Keller', kieker:'Die Weinkontrolle hat dich auf dem Kieker', sauber:'Noch alles sauber'},
    zuckern:'Most zuckern oder wässern', pruefer:'Weinkontrolle',   /* seit 17.6.2.3 (Annahme 6) Weinkontrolle statt Weinprüfer */ zuckerUnter:'Bis {erl} % erlaubt, höchstens {max} %',
    pansch:'Gepanschte Weine im Keller', kontrolle:'Kontrolle',
    strafe:'Strafe bei einem Fund', kiekerZ:'Die Weinkontrolle hat dich auf dem Kieker.', erlaubt:'Erlaubt als Tafelwein', hoechstens:'Höchstens',
    fassraum:'Fassraum', fassUnter:'{bel} von {ges} l belegt', hefe:'Hefezeit',   // imFass und aeltest ungenutzt seit 17.3.5, gestrichen in 17.3.8.6
    hefeUnter:'Am weitesten: noch {n} {mon}', hefeFertig:'Fertig, jetzt abfüllen', flaschen:'Leere Flaschen', zumKauf:'Zu den Maschinen',
    anlage:'Abfüllanlage', ohneAnlage:'Ohne Abfüllanlage füllst du von Hand ab, ein Liter je Flasche. Die Anlage kaufst du bei den Maschinen unter „Maschine kaufen“.',
    trauben:'Trauben im Kelterhaus', frei:'Fassraum frei', weine:'Weine im Fass', angemeldet:'davon angemeldet', sektHefe:'Sekt auf der Hefe', sektFlasche:'Sektflasche, Korken und Agraffe',
    fassPreis:'Fassraum je Liter', flPreis:'Leere Flasche', sektPreis:'Sektkeller, einmal', anlagePreis:'{name}, Ausbau', jeLiter:'{p} je Liter'},
  // Seit 16.5.6: Karten im Lager.
  lager:{fassraum:'Fassraum', flaschen:'Flaschen', ausbau:'Kellerausbau', belegt:'Fassraum belegt',
    fassUnter:'{bel} von {ges} l belegt', platz:'Flaschenplatz belegt', flUnter:'{n} von {ges} Flaschen', ausgebaut:'Ausgebaut', stufe:'Stufe {k} von {n}',
    betreut:'Betreut bis', stufeN:'Stufe {k}, {name}', gebaut:'gebaut', moeglich:'Möglich noch', zuletzt:'Zuletzt gebaut', naechste:'Nächste Stufe: {name}',
    hin:{leute:'Mehr Kellerleute nötig', fass:'Noch {l} l möglich', fl:'Noch {n} Flaschen möglich', fertig:'Fertig ausgebaut', zu:'Stufe {st} noch gesperrt', kann:'Stufe {st} möglich'}},
  // Seit 16.5.5 (Bild 07): Deine Weine oben im Lager.
  // Seit 17.3.5.4 (Bauplan 17.3.5, Entscheidung 2): Kellerbuch, Ordnung und Flaschenreife.
  wein:{titel:'Deine Weine', titelKb:'Kellerbuch', kleinKb:'alle deine Weine', band:'{n} Weine, geschätzter Wert {w}',
    nVerk:'{n} zum Verkaufen', anmFass:'Wein im Fass anmelden', ordV:'📌 Verkaufen', ordB:'Behalten', ordR:'⏳ Reifen', ordAria:'Ordnung weiterschalten: Behalten, Verkaufen, Reifen',
    zumAnm:'Zur Anmeldung ›', zumGh:'Zum Großhandel ›', soOrd:'So ordnest du', reifeT:'Flaschenreife',
    ordText:'📌 Verkaufen steht oben, auch im Großhandel. Behalten bleibt in der Mitte. ⏳ Reifen rutscht nach unten, bis der Wein nur noch ein Jahr hält. Was bald verdirbt, steht immer rot ganz oben. Die Ordnung ändert keinen Preis.',
    reifeText:'Je länger ein Wein in der Flasche lagert, desto mehr ist er wert. Grau: noch nicht verkaufsfertig. Grün: Jedes Jahr kommt Bonus dazu, wie viel, hängt an der Sorte und am Kellerausbau. Rot: Im letzten Jahr, bevor er verdirbt, solltest du ihn verkaufen.',
    iMgr:'Neue Weine stehen nach dem Abfüllen auf 📌 Verkaufen. Deine Handels-Managerin und die Daueraufträge verkaufen nur Weine auf 📌 Verkaufen und alles, was bald verdirbt. ⏳ Reifen kommt dazu, sobald der Wein nur noch ein Jahr hält. Behalten bleibt liegen, das verkaufst du selbst.',   // seit 17.6.3.4, seit 17.6.7.5 mit Reifen wie im Kellerbuch (Fund der Stichprobe)
    fassAn:'Im Fass, angemeldet, {h}', fassNicht:'Im Fass, noch nicht angemeldet, {h}', reiftIn:'Verkaufsfertig in {n} {mon}, dann +{r} % je Jahr',
    reifeB:'Flaschenreife +{b} %, je Jahr +{r} %, {h}', baldT:'Hält nur noch {n} {mon}, jetzt verkaufen', leer:'Noch keine Einträge. Hier stehen später alle deine Weine im Fass und in der Flasche.',
    bald:'Ein Wein verdirbt bald', baldN:'{n} Weine verderben bald', fassL:'dazu {l} l im Fass', sekt:'Sekt', wein:'Wein', nichtAn:'nicht angemeldet',
    reif:'reif in {n} {mon}', fass:'im Fass', weine:'Weine', flaschen:'Flaschen', imFassL:'Im Fass', wert:'Geschätzter Wert',
    i:'Alle deine Weine im Fass und in der Flasche, je Sorte eine Karte. Was zuerst verdirbt, steht oben. Rot heißt, bald ist es zu spät. Ein Tipp auf einen Wein zeigt alle Angaben und die Knöpfe. Die drei kleinen Siegel zeigen, wie weit der Eintrag auf dem Siegelbrett ist, für den dieser Wein zählt. Wein im Fass, gepanschter Wein und Stufen aus einer anderen Sorte zählen nicht.'}};
// Seit 17.3.3.3 (Klemmbrett A): Texte der Lage und der Zeile des Spielführers auf dem Klemmbrett.
// Seit 17.3.3.4 (Rang-Knopf auf dem Klemmbrett, rang-betrieb.html A).
const RANG_TEXT={knopfAria:'Dein Rang {rang}, {n} von {m} Zielen erfüllt, auf- oder zuklappen', knopfAriaTop:'Dein Rang {rang}, auf- oder zuklappen', bildAria:'Hof-Bild groß ansehen',
  platz:'Platz {p} von {n}', vor:'vor dir {name}', fuehrst:'du führst', top:'Höchster Rang erreicht', alles:'Alles erfüllt, {ziel} kommt mit dem nächsten Monat',
  fehlt:'Bis {ziel} fehlen: {was}', ans:'Ansehen', haBep:'Hektar bepflanzt', bAns:'⭐ Ansehen', bFl:'🌱 Fläche', bVerm:'💰 Vermögen', bStimm:'🗳️ Stimmung',
  flaeche:'Gekauft {ha} Hektar: {lagen}', frei:'Platz für {n} Reben frei', gebiet:'Anbaugebiet {name}, zum Steckbrief', rangliste:'Rangliste', leiter:'🪜 Rangleiter, Rang {r} von {n}'};   // seit 17.3.6.1 leiter statt stand (Dein Stand entfällt)
const KB_TEXT={lage:'Lage', aufstieg:'Aufstieg:', aufgestiegen:'Aufgestiegen zum Rang {rang}', gelesen:'gelesen', keine:'keine Trauben', markt:'Markt {lage}:',
  gut:'gut', normal:'normal', schwach:'schwach', preise:'Weinpreise {p}', budget:'Budget des Großhandels: noch {r} von {f} zum vollen Preis', bote:'Winzerbote lesen',
  fuehrer:'{name} hat einen Tipp für dich'};
// Seit 17.3.2.2 (Bauplan 17.3.2, Annahme 5, Maik 26.11.2026): Sichtbarkeit je Spielstufe aus dem Fenster-Plan 17, Spalten L (einfach), G (mittel), M (schwer).
// 'da' von Anfang an, 'aus' ausgeblendet bis frei, eine Zahl heißt grau mit Schloss ab diesem Rang (0 = grau von Anfang an), bis das Fenster frei ist.
// Was fehlt, ist 'aus' bis frei (die ganze Stadt und alles, was am ruhigen Einstieg hängt). Die Weinberge stehen nach ihrer Rolle (berg_<Rolle>), weil die Sorte je Gebiet anders heißt.
// Gelesen über sicht(id, frei) in oberflaeche.js. Eingeschaltet wird je Ort in seiner Etappe: Weinberg 17.3.3, Leute und Maschinen 17.3.4, Kellerei 17.3.5, Büro 17.3.6.
const SICHT={
  berg_menge:['da','da','da'], berg_sekt:['aus',3,3], berg_spitze:['aus',5,5], berg_sl:['aus','aus','aus'],
  ein_keller:['da','da','da'], k_sekt:['aus',3,3], schatz:['aus',4,4],
  leute:['aus',0,0], ein_maschinen:['aus',1,1],
  gaestehaus:[0,0,0],   // seit 17.5.4.3 (Bauplan 17.5.4 Annahme 3): in allen Spielstufen grau mit Schloss, bis es ab dem Weinbaurat frei ist
  botschafter:['aus',5,5], urkunden:['aus',0,0], brett:['da','da','da'],
  anleitung:['da','da','da'], lexikon:['da','da','da'],
  namen:['da','da','da'], meingut:['aus',0,0], chronik:['aus',0,0],
  ton:['da','da','da'], fuehrer:['da','da','da'], spiel:['da','da','da'], idee:['da','da','da']};
// Seit 17.3.2.3 (Bauplan 17.3.2, Annahme 3, Maik 26.11.2026 "Alle Bedienfenster bekommen ein Bild", 01.12.2026 "Bilder zuerst aus dem Vorhandenen"):
// Bild je Kennung der Karte aus der Spalte "Bild" im Fenster-Plan 17, die eine Stelle für alle Bilder der Bedienfenster. Wenn Timo liefert, tauscht 17.8 nur den Dateinamen.
// '*hof' ist das Hof-Bild der eigenen Stufe in der Jahreszeit. Was hier fehlt, bringt sein Bild selbst mit (Weinberge je Lage, Maschinen und Weine je Art, Leute je Stufe).
// '*keller' (seit 17.8.2.3, Maik 02.12.2026 "Der Keller wächst mit", Bauplan 17.8.2 Annahme 3): derselbe Raum je Stufe im Kellerausbau, KELLER_BILD[S.keller].
// Ohne Ausbau Holzfässer und Baustelle, nach dem Edelstahltank mit Stahltank, die Schatzkammer (Stufe 2) ist ein eigener Raum und ändert den Keller nicht,
// nach dem Barrique-Keller Timos Bild mit allem. So ist das Bild mit allem nie vor dem ersten Ausbau zu sehen.
const KELLER_BILD=['kellerkarte-ausbau-baustelle.jpg','kellerkarte-ausbau-stahltank.jpg','kellerkarte-ausbau-stahltank.jpg','kellerkarte-ausbau.jpg'];
const FENSTER_BILD={
  // Kellerei
  ein_keller:'panorama-keller-teil-1.jpg', k_keltern:'kellerkarte-keltern.webp', k_faesser:'kellerkarte-fass.webp', k_abfuellen:'maschkarte-abfuell.webp',
  k_flaschen:'lagerkarte-flaschen.webp', k_sekt:'kellerkarte-sekt.webp', k_zuckern:'kellerkarte-zuckern.webp', k_pruefer:'kontrolle.jpg', wl_alle:'kellerbuch.jpg',   // seit 17.3.5.1 ohne Lager (l_fassraum, l_flaschen, ein_lager, k_vorrat)
  k_schatz:'schatzkammer.jpg',   // seit 17.6.5.5 Schatzkammer (Regel 13 der Meilenstein-Notiz 17.6), seit 17.8.2.3 Timos eigenes Bild statt panorama-keller-teil-4
  k_ausbau:'*keller',   // seit 17.3.5.3 k_ausbau (bis dahin l_ausbau), seit 17.8.2.3 der Keller wächst mit (KELLER_BILD), bis dahin die Notlösung aus dem alten Lager
  // Leute und Maschinen
  leute:'leute-start.jpg',   // seit 17.8.2.4 Timos Innenhof mit vier Leuten (Annahme der Lenk-Sitzung 17.8, Maik entscheidet bei der Probe), bis dahin panorama-weingut-sommer-teil-2
  kopf_handel:'manager-handel.jpg', kopf_weingut:'manager-weingut.jpg', leute_helfer:'leute-erntehelferin.jpg', leute_lagerarb:'manager-keller.jpg',   // seit 17.3.4.1
  gaestehaus:'nah-gaestezimmer.jpg',   // seit 17.5.4.3, Ersatzbild nach dem Fenster-Plan 17 (Neue Fenster Nr. 8), bis Timo ein eigenes malt
  ein_maschinen:'maschinen-von-hand.webp',   // seit 17.3.4.2 Timos Feld mit Rebenbündeln (1000137385, Maik 01.12.2026), bis dahin maschine.jpg
  // Stadt: Rathaus
  verband:'wahl.jpg', weltschau:'weltweinschau.jpg', anmelden:'amt.jpg', wettb:'praemierung.jpg', auktionen:'auktion.jpg', anreg:'kontrolle.jpg', fest:'hoffest.jpg', ein_rathaus:'amt.jpg',
  makler:'makler.jpg',   // seit 17.8.2.4 Timos Bild, bis dahin panorama-stadt-teil-1
  spenden:'spenden.jpg',   // seit 17.8.2.4 Timos Bild, bis dahin panorama-stadt-teil-1
  stiftung:'stiftung.jpg',   // seit 17.8.2.4 Timos Bild, bis dahin panorama-stadt-teil-1
  // Stadt: Großhandel, Weinhandel, Bank, Arbeitsamt
  markt:'panorama-stadt-teil-2.jpg', ein_gross:'panorama-stadt-teil-2.jpg', gh_weine:'kellerbuch.jpg',
  laeden:'weinhandlung.jpg', regalRein:'laden.jpg', regal:'flasche-regal.jpg', ein_handel:'panorama-stadt-teil-3.jpg',
  konto:'bank.jpg', kredit:'bank.jpg', ein_amt:'arbeit.jpg',   // seit 17.9.7.2 (Maik 03.12.2026, "Da gibt es noch ein schöneres"): bank.jpg und arbeit.jpg sind Timos Fassungen (vorher panorama-stadt-teil-4 und -5), die Namen bleiben wegen der Meldungen im Spielstand
  // Büro
  rangliste:'*hof', ehrungen:'ehrung-saal.jpg', ruf:'ehrung-hof.jpg', botschafter:'weinbotschafter.jpg', urkunden:'vertrag-leer.webp', brett:'siegel-rot.webp',   // seit 17.9.7.2: Urkunden zeigen Timos Hochkant-Blatt, das Siegelbrett ein Wachssiegel (Maik 03.12.2026), bis dahin urkunde.webp und siegelbrett-rahmen.webp
  anleitung:'anleitung.jpg',   // seit 17.8.2.4 Timos Notizbuch des alten Winzers, bis dahin buero-wissen
  lexikon:'buero-wissen.webp', namen:'buero-familie.webp', meingut:'*hof', chronik:'erbschaft.jpg', besten:'buero-erfolge.webp',
  ton:'buero-einst.webp', fuehrer:'fuehrer-winzer.jpg', spiel:'titel.jpg', idee:'einladung.jpg',
  // Vor der Partie (seit 17.3.7.1): Namen, Gebiete, Mitspieler, Schwierigkeit und ein alter Stand. Die Speicherplätze nehmen ihr Weingut (vSlots, o.bild).
  neu_namen:'buero-familie.webp', neu_mit:'gegnerpraesident.jpg', neu_schwer:'aufstieg.jpg', neu_alt:'erbschaft.jpg',
  g_mosel:'gebiet-mosel.webp', g_rheingau:'gebiet-rheingau.webp', g_rheinhessen:'gebiet-rheinhessen.webp', g_pfalz:'gebiet-pfalz.webp', g_franken:'gebiet-franken.webp', g_wuerttemberg:'gebiet-wuerttemberg.webp'};
/* ================= Konzept 17 (seit 17.4.1, Bauplan 17.4.1 Jahrgang, Stapel und Hagel, 01.12.2026) ================= */
// Alle neuen Zahlen aus Konzept 17 an einer Stelle, nach Thema gebündelt (Regel 6 der Meilenstein-Notiz 17.4). Herkunft je Zeile im Kommentar.
// Monate: Das Konzept zählt August als 8 bis Dezember als 12, im Code ist S.monat 0 bis 11, August also 7 (Regel 7). Wo unten Monate stehen, ist das gesagt.
// Stellschraube heißt: ein Wert zum Drehen beim Abstimmen in 17.9, bis 17.6 wird nicht gedreht (Regel 4). Zwei Zahlen aus Konzept 17 stehen außerhalb, weil ältere
// Teile sie lesen: die Schwellen der Weinstufen in MIN_NORMAL (Teil 3 Abschnitt 3, seit 17.4.3) und die Obergrenze aller Öchsle OE_MAX 175 (seit 14.5.4, gleich DECKEL17.sued).
// Ersetzt durch diesen Abschnitt (seit 17.4.5 hier gesammelt, die alten Werte sind raus):
//   JH_ERST und JH_STREU bis 17.4.1.3, ersetzt durch JH_PHASEN und JH_PAUSE. Das Hagel-Ereignis bis 17.4.1.4, ersetzt durch HAGEL.
//   OE_START und OE_PLUS bis 17.4.1, ersetzt durch HANG_START und HANG_SCHRITT. REGEN_OKT_MENGE bis 17.4.1, ersetzt durch KARTE_WIRKUNG.regen.verlust.
//   DECKEL_BASIS, KLIMA_LAGE, KLIMA_SORTE und KLIMA_GEBIET bis 17.4.1, ersetzt durch DECKEL17, KLIMA_GRUPPE und KLIMA_JAHR.
//   EDEL_OE, ROSIN_OE, EDEL_MENGE, ROSIN_MENGE, JH_CHANCE, CHANCE_ZEIGE und RAT_WARTEN (altes Wagnis) bis 17.4.1, ersetzt durch KARTE_WIRKUNG, SUED_NOV_DEZ und EDEL_AB.
//   LITER_UEBER und LITER_MISCH bis 17.4.2, umbenannt in SCHRUMPF und MISCH_UEBER. EIS_OE_SCHWELLE 110 und der Qualitätswein bis 17.4.2, ersetzt durch MIN_NORMAL.
//   Aus 17.6 (die alten Werte stehen mit Datum beim Thema unten unter "Ersetzt", gesammelt in 17.6.6.6): Wagnis, Herabstufen, Durchfallen und Presse bis 17.6.2.1
//   (Abschnitt 14.5 Weinprüfer), OE_JURY_MAX bis 17.6.2.3 (Jury), STUFEN.preis, QUAL_PREIS_AB und _JE, PFLEGE_PREIS, OE_PREIS_JE und _MAX, SEKT_F bis 17.6.3.1 (Preis),
//   STUFEN.ans, ANS_JE_QP, SEKT_ANS und JH_ANS bis 17.6.4.1 (Ansehen), das Große Holzfass bis 17.6.5.1 (Kellerausbau), SETZ_MENGE und PFLEGE_MENGE bis 17.6.6.6 (Pflege, oben).
//   STUFEN[..].lese und .edel bis 17.4.4, ersetzt durch STIL_TRAUBEN. JAHRGANG_ARTEN (17.4.1, nie gelesen) ist seit 17.4.5 raus.
// --- Jahrgang (Teil 3 Abschnitt 1, init_jahr) ---
// Wurf 1 bis 100 je Jahr (fest, Thema 15): bis 40 normal, bis 60 warm, bis 80 kühl, darüber nass (JAHRGANG, Art und obere Grenze, Stellschraube). Ein Jahrhundertjahr nimmt sich vorher
// die untersten Würfe bis zu seiner Chance (roll <= jh_chance), deshalb liegt normal bei 40 Prozent abzüglich der Jahrhundertjahre.
const JAHRGANG=[['normal',40],['warm',60],['kuehl',80],['nass',100]];
// Jahrhundertjahr (Teil 3, get_jahrhundert_chance, Teil 1 Abschnitt 6 Phasen-Chance): Chance in Prozent bis einschließlich Spieljahr bis (Stellschraube).
// Spieljahr ist S.jahr-START_JAHR+1 (zeitSpieljahr, Annahme 2 im Bauplan 17.4.1). JH_PAUSE: so viele Jahre nach einem Jahrhundertjahr gibt es keins
// ((jahr - letztes) <= 2 heißt Chance 0, also mindestens 2 normale Jahre dazwischen).
const JH_PHASEN=[{bis:25,p:0},{bis:60,p:4},{bis:95,p:10},{bis:Infinity,p:18}], JH_PAUSE=2;
// --- Wetterkarten (Teil 1 Abschnitt 6, Kalibrierte Stapel-Mischungen) ---
// Kurznamen der Karten: sonne Sonne, gold Goldener Herbst, kuehl Kühle Nächte, regen Regen, faeule Graufäule, frost Nachtfrost.
const KARTEN={sonne:['☀️','Sonne'],gold:['🍂','Goldener Herbst'],kuehl:['🌙','Kühle Nächte'],regen:['🌧️','Regen'],faeule:['🍄','Graufäule'],frost:['❄️','Nachtfrost']};
// Monatsgrenzen (seit 18.1.3, Bauplan 18.1.3 Annahme 1): Monat im Code, 0 ist Januar. Nur Grenzen, die an mehr als einer Stelle stehen, einzelne
// Kalendermonate bleiben Ziffern mit Kommentar. LESE_AB bis LESE_BIS ist die Lese August bis Dezember (herbstMon in kern.js, Schlüssel von STAPEL),
// WINTER_AB bis WINTER_BIS Dezember bis Februar (Winterwetter und Winterfrost), ERNTEDANK_MON der September mit dem Erntedank-Segen (SP_SEGEN),
// FEST_AB bis FEST_BIS Juni bis August, die Zeit für Weinfest und Hoffest (FESTE).
const LESE_AB=7, LESE_BIS=11, WINTER_AB=11, WINTER_BIS=1, ERNTEDANK_MON=8, FEST_AB=5, FEST_BIS=7;
// Grundstapel je Monat mit 10 Karten (Stellschraube), davon STAPEL_ZUG gezogen (Teil 1 Abschnitt 6). Schlüssel sind Monate im Code (7 August bis 11 Dezember).
// August bis Oktober gleich in allen Gebieten, November und Dezember je Klimagruppe (Reihenfolge Grundstapel, Region, Jahrgang).
const STAPEL_ZUG=4;
const STAPEL={
  7:{sonne:6,gold:2,kuehl:1,regen:1},                    // August, alle Gebiete
  8:{sonne:4,gold:2,kuehl:2,regen:2},                    // September, alle Gebiete
  9:{sonne:4,gold:2,kuehl:2,regen:2},                    // Oktober, alle Gebiete
  // Seit 17.7.9.7 (Maiks Antwort B vom 02.12.2026, Abweichung vom Konzept): November und Dezember so, dass der Königswein am Südhang so oft möglich ist, wie Teil 1
  // Abschnitt 6 als Ziel nennt (warm Trockenbeerenauslese ~28 %, Eiswein ~6 %, mittel je ~15 %, kühl ~6 % und ~28 %). Die Karten des Konzepts ergaben warm 56 und 26 %,
  // mittel 40 und 25 %, kühl 39 und 31 % (Stapel-Prüfung _k1779.html, mit Vorwissen, Spieljahr 61 bis 120). Gesucht mit _k1779s.html, möglichst wenige Karten:
  // warm 2 Regen im November und der Nachtfrost im Dezember werden Graufäule (Eiswein nur im kühlen Jahrgang und im Jahrhundertjahr), mittel je eine Sonne und
  // Kühle Nacht im November werden Regen und Graufäule, im Dezember 2 Sonne werden Graufäule, kühl im November eine Sonne Regen, im Dezember 2 Sonne und 3 Kühle Nächte
  // werden 2 Regen, 2 Graufäule und ein zweiter Nachtfrost. Bis 17.7.9.7: November kühl 3/4/3/0, mittel 3/3/3/1, warm 4/3/2/1 (Sonne, Kühle Nächte, Regen, Graufäule),
  // Dezember kühl 2/3/3/1/1, mittel 2/3/3/1/1, warm 3/3/2/1/1 (dazu Nachtfrost).
  // Seit 17.7.9.9 (Maik 02.12.2026 über die Lenk-Sitzung 17.7, Weinbau-Spiel Entscheidungen "Königsweine je Klima nachgestellt"): Die Karten bleiben logisch,
  // in jedem Monat und Klima mindestens ein Regen, keine Wetterart fällt ganz weg (Ausnahmen: im kühlen November wie im Konzept keine Graufäule, im kühlen Dezember
  // keine Sonne, trüber kalter Winter, im warmen Dezember Nachtfrost nur über den kühlen Jahrgang und das Jahrhundertjahr). Der Jahrgang wirkt in jedem Klima:
  // ein warmes Jahr bringt die meiste Trockenbeerenauslese, ein kühles den meisten Eiswein, ein Jahrhundertjahr beides. Gesucht mit _k1779s.html, geprüft mit _k1779.html.
  // Bis 17.7.9.9 (17.7.9.7): November kühl 2/4/4/0, mittel 2/2/4/2, warm 4/3/0/3, Dezember kühl 0/0/5/3/2, mittel 0/3/3/3/1, warm 3/3/2/2/0.
  10:{kuehl:{sonne:0,kuehl:7,regen:3,faeule:0},          // November je Klimagruppe
      mittel:{sonne:1,kuehl:2,regen:5,faeule:2},
      warm:{sonne:4,kuehl:1,regen:3,faeule:2}},
  11:{kuehl:{sonne:0,kuehl:1,regen:7,faeule:1,frost:1},  // Dezember je Klimagruppe
      mittel:{sonne:1,kuehl:2,regen:3,faeule:3,frost:1},
      warm:{sonne:3,kuehl:2,regen:2,faeule:3,frost:0}}};
// Jahrgangs-Tausch (Teil 1 Abschnitt 6, Jahrgänge): je Regel aus der Karte aus höchstens n Stück, jede durch die Karte ein[i] (fehlt sie, fällt die Karte ersatzlos weg).
// mon begrenzt auf Monate im Code (11 Dezember). Liegt weniger von aus im Stapel als n, wird getauscht, was da ist, in der Reihenfolge von ein (Annahme 6).
// Im Jahrhundertjahr fällt die Graufäule ersatzlos weg, der Stapel hat dann 9 Karten.
const JAHRGANG_TAUSCH={
  normal:[],
  warm:[{aus:'regen',n:2,ein:['gold','sonne']}],
  kuehl:[{aus:'sonne',n:2,ein:['kuehl','kuehl']},{aus:'regen',n:1,ein:['frost'],mon:[11]}],
  nass:[{aus:'sonne',n:2,ein:['regen','regen']}],
  jh:[{aus:'faeule',n:10,ein:[]},{aus:'sonne',n:2,ein:['gold','gold']},{aus:'regen',n:1,ein:['frost'],mon:[11]}]};
// --- Klima (Teil 1 Abschnitt 6, Maik 01.12.2026, Frage 2 im Bauplan 17.4.1) ---
// Klimagruppe je Gebiet steht in REGIONEN[..].klima (Pfalz und Rheingau warm, Mosel und Rheinhessen mittel, Franken und Württemberg kühl).
// KLIMA_GRUPPE: Regionsfaktor auf den Wochenschritt, Klimafaktor je Spieljahr (KLIMA_JAHR) wirkt nur auf die Öchsle. Beide verdrahtet 17.4.2, beide Stellschraube.
const KLIMA_GRUPPE={kuehl:.85,mittel:1,warm:1.15};
// Stützwerte [Spieljahr, Faktor] aus Teil 1, dazwischen gerade Linie, nach Jahr 120 bleibt 1,05 (Annahme 3 im Bauplan 17.4.1).
const KLIMA_JAHR=[[1,.6],[20,.65],[40,.75],[60,.85],[80,.93],[100,1],[120,1.05]];
// --- Hagel (Teil 3 Abschnitt 1, HAGEL_WAHRSCHEINLICHKEIT) ---
// chance: Prozent je Jahr, Stellschraube (Teil 3 nennt nur den Namen, 10 nach Annahme 4 im Bauplan 17.4.1, so häufig wie das alte Ereignis).
// mon: Monate im Konzept 6 bis 9 (Juni bis September), im Code S.monat 5 bis 8. staerke: Verlust an Menge in Prozent.
const HAGEL={chance:10,mon:[6,9],staerke:[20,40]};
// --- Monatswetter aus den Wochenkarten (Annahme 8 im Bauplan 17.4.1) ---
// Damit Kopfzeile und Karten nicht widersprechen: Nachtfrost ergibt Frost, sonst ab 2 Regen Regen, sonst ab 3 Sonne oder Goldener Herbst sonnig,
// sonst ab 2 Kühlen Nächten kalt, sonst mild.
const KARTEN_WETTER={regen:2,sonnig:3,kalt:2};
// Texte zum Jahrgang: name steht bei Wetterfrosch, Wetterwarte und auf dem Klemmbrett. t, x und zeile sind seit 17.4.4.6 ungenutzt (Titel, was das Jahr bringt, Zeile).
// Seit 17.4.4.6 zeigt das Spiel sie nicht mehr: Der Jahrgang bleibt im Januar still (Maiks Entscheidung 5 vom 01.12.2026), die Texte bleiben für den Siebenschläfer in 17.5.
// Bis dahin standen sie im Info-Fenster am 1. Januar (zeigeJahrgang) und zeile auf dem Klemmbrett unter "Lage" (kbLage), sym war das Zeichen davor. bild ist seit 17.8.2.5 Timos jahrgang, ein Bild für alle fünf Jahrgänge (Maik 01.12.2026), bis dahin herbst und beim Jahrhundertjahrgang supersommer.
const JAHRGANG_TEXT={
  normal:{sym:'🍇',name:'normaler Jahrgang',t:'Ein normaler Jahrgang',x:'Die Alten erwarten ein Jahr wie viele andere, ohne große Ausreißer. Im Herbst entscheiden die Wochen selbst, wann du liest.',bild:'jahrgang'},
  warm:{sym:'☀️',name:'warmer Jahrgang',t:'Ein warmer Jahrgang',x:'Die Alten erwarten einen warmen Herbst mit weniger Regen. Die Trauben werden süß, warte nicht zu lange mit der Lese.',bild:'jahrgang',zeile:'Warmer Jahrgang: weniger Regen, mehr Sonne im Herbst.'},
  kuehl:{sym:'🌙',name:'kühler Jahrgang',t:'Ein kühler Jahrgang',x:'Die Alten erwarten einen kühlen Herbst mit vielen kalten Nächten. Die Säure bleibt hoch, und im Dezember friert es eher.',bild:'jahrgang',zeile:'Kühler Jahrgang: kalte Nächte, im Dezember öfter Frost.'},
  nass:{sym:'🌧',name:'nasser Jahrgang',t:'Ein nasser Jahrgang',x:'Die Alten erwarten einen nassen Herbst. Regen kostet Trauben, lies lieber etwas früher.',bild:'jahrgang',zeile:'Nasser Jahrgang: viel Regen im Herbst.'},
  jh:{sym:'🌟',name:'Jahrhundertjahrgang',t:'Ein Jahrhundertjahrgang',x:'So ein Jahr gab es seit hundert Jahren nicht: ein goldener Herbst ohne Graufäule. Wer jetzt Geduld hat, holt den Wein seines Lebens.',bild:'jahrgang',zeile:'Jahrhundertjahrgang: goldener Herbst ohne Graufäule.'}};
// Die Klimagruppen in Worten für "Dein Gebiet", die Gebietswahl und das Lexikon.
const KLIMA_NAME={kuehl:'kühl',mittel:'mittel',warm:'warm'};
// Lexikon-Kapitel Gebiet, Eintrag Klimagruppe (Fenster-Plan, Neue Fenster Nr. 5). {liste} sind die Gruppen mit ihren Gebieten, {du} dein Gebiet mit Gruppe.
const KLIMA_GRUPPE_KOMP='Jedes Gebiet gehört zu einer Klimagruppe: {liste}. {du} Warme Gebiete: Die Trauben sammeln schnell Öchsle, von der Spätlese bis zur Trockenbeerenauslese gelingen hier alle Prädikatsweine leichter. Dafür ist Eiswein schwer, weil der Winter selten richtig kalt wird. Mittlere Gebiete: Edelsüße Weine und Eiswein gelingen beide ordentlich, keins besonders. Dafür ist an der Mosel alles Ansehen 10 % mehr wert, und Rheinhessen trägt als großes Weinbaugebiet 10 % mehr. Kühle Gebiete: Die Trauben sammeln langsamer Öchsle, dafür gibt es im November keine Graufäule. Die Trauben bleiben bis in den Dezember gesund, und der Eiswein, der König der Weine, gelingt hier am besten.';
// --- Reife im Weinberg (seit 17.4.2, Bauplan 17.4.2 Reife im Weinberg) ---
// Hang je Rolle (Teil 1 Abschnitt 3, Annahme 1 im Bauplan 17.4.2): Sekt kühler Hang, Menge normaler Hang, Spitze Südhang, die Spitzenlage wie der Südhang (istSL).
// Sorten ohne Rolle rechnen wie der normale Hang (rolleK gibt dann menge).
const HANG_ROLLE={sekt:'kuehl',menge:'normal',spitze:'sued'};
// Startwerte am 1. August (Teil 1 Abschnitt 3): reif in Prozent aller Trauben (der Rest ist unreif, überreif 0), Öchsle in Grad, Säure in g/l.
// Gleich in allen Gebieten, Teil 1 nennt sie für die mittlere Region und hebt den kühlen Hang eigens auf 52 Grad, damit die kühlen Gebiete im ersten Jahr spielbar bleiben.
const HANG_START={kuehl:{reif:45,oe:52,sa:17},normal:{reif:35,oe:50,sa:16},sued:{reif:45,oe:55,sa:15.5}};
// Monatsschritte je Hang (Teil 1 Abschnitt 6, mittlere Region, Klima 1,0). Schlüssel sind Monate im Code (7 August bis 11 Dezember, im Konzept 8 bis 12).
// reif: Prozentpunkte von unreif nach reif, ueber: von reif nach überreif, oe: Öchsle-Anstieg, sa: Säure-Abbau in g/l. Je Woche ein Viertel (wende_woche_an, Teil 3 Abschnitt 2).
// Kühler und normaler Hang nach Oktober: keine Öchsle mehr, 20 Prozentpunkte von reif nach überreif je Monat (Teil 1), kein Säure-Abbau (Annahme 4.2 und 4.3).
// Südhang im November und Dezember: Öchsle aus SUED_NOV_DEZ je Karte, darum oe null.
const HANG_SCHRITT={
  kuehl:{7:{reif:55,ueber:0,oe:14,sa:5.5},8:{reif:0,ueber:30,oe:14,sa:2.5},9:{reif:0,ueber:30,oe:10,sa:1},10:{reif:0,ueber:20,oe:0,sa:0},11:{reif:0,ueber:20,oe:0,sa:0}},
  normal:{7:{reif:35,ueber:0,oe:17,sa:5.5},8:{reif:30,ueber:0,oe:18,sa:3},9:{reif:0,ueber:40,oe:10,sa:1},10:{reif:0,ueber:20,oe:0,sa:0},11:{reif:0,ueber:20,oe:0,sa:0}},
  sued:{7:{reif:55,ueber:10,oe:20,sa:3},8:{reif:0,ueber:30,oe:17,sa:2},9:{reif:0,ueber:30,oe:18,sa:1},10:{reif:0,ueber:20,oe:null,sa:.5},11:{reif:0,ueber:10,oe:null,sa:.5}}};
// Deckel der Öchsle je Hang (Teil 1 Abschnitt 3 und 6): kühl 90, normal 105, Süd 175. Boden-Stufe und Pflegestufe heben ihn nicht mehr (Konzept geht vor).
const DECKEL17={kuehl:90,normal:105,sued:175};
// Untergrenzen aus wende_woche_an (Teil 3 Abschnitt 2): Öchsle nie unter 40, Säure nie unter 4,0 g/l.
const OE_BODEN=40, SA_BODEN=4;
// Wirkung je Wetterkarte (Teil 3 Abschnitt 2, wende_woche_an): reife auf die Verschiebung der Trauben, oe auf den Öchsle-Anstieg, sa auf den Säure-Abbau, bonus Grad je Woche.
// regen.verlust (Stellschraube): Anteil reifer Trauben, den eine Regenwoche kostet, in Prozent je Monat im Code (7 August bis 11 Dezember); überreife verlieren doppelt.
// Der Kordon halbiert den Verlust über FORMEN.kordon.schutz (0,5, Maiks Entscheidung, Konzept Teil 2 und 3). Graufäule nimmt alle hängenden Trauben (keine Faktoren).
const KARTE_WIRKUNG={
  sonne:{reife:1,oe:1,sa:1,bonus:0},
  gold:{reife:1.5,oe:1.5,sa:1.5,bonus:0},
  kuehl:{reife:1,oe:1,sa:.3,bonus:0},
  regen:{reife:.5,oe:.5,sa:1,bonus:-3,verlust:{7:2,8:2,9:5,10:8,11:8}},
  frost:{reife:1,oe:1,sa:1,bonus:11},
  faeule:{reife:0,oe:0,sa:0,bonus:0}};
// Südhang und Spitzenlage im November und Dezember (Monat im Code 10 und 11): Öchsle je Woche nach Karte (Teil 1 Abschnitt 6, Teil 3 get_nov_dez_oechsle),
// mal Gebiets- und Klimafaktor. Goldener Herbst das Anderthalbfache der Sonne (Annahme 4.1 im Bauplan 17.4.2), Graufäule ohne Wert.
const SUED_NOV_DEZ={10:{sonne:10,kuehl:9,regen:1,frost:11,gold:15},11:{sonne:12,kuehl:11,regen:2,frost:11,gold:18}};
// Edelfäule: Der Südhang hat sie ab Oktober (Monat im Code 9) immer (Teil 1 Abschnitt 3), sie ändert die Rechnung nicht (Annahme 5 im Bauplan 17.4.2).
const EDEL_AB=9;
// --- Lese und Weinstil (seit 17.4.3, Bauplan 17.4.3 Lese und Weinstil) ---
// Weinstil bei der Lese (Teil 3 Abschnitt 3, berechne_lese_ergebnis, mit Maiks Leiter Federweißer, Tafelwein, Kabinett, Spätlese, Annahme 2 im Bauplan 17.4.3).
// Die Schwellen stehen in MIN_NORMAL (Annahme 10), hier nur, welche Rolle welche Leiter hat. sekt: Sekt nur von bis Grad, sonst Tafelwein.
// menge und spitze: der höchste Weinstil, dessen Schwelle erreicht ist, darunter Tafelwein (wo Teil 3 "MINDERWERTIG" sagt). Die Spitzen-Sorte hat unter der
// Auslese die Leiter der Menge-Sorte (Frage 1 im Bauplan 17.4.3, Antwort A). eis: Eiswein nur in der Frost-Woche, ab MIN_NORMAL.eis.
const LESE_STIL={sekt:{von:60,bis:72},menge:['kab','spat'],spitze:['kab','spat','aus','ba','tba']};
// Welche Trauben ein Weinstil nimmt (Teil 3 Abschnitt 3, Teil 1 Abschnitt 4, Annahme 4 und 6 im Bauplan 17.4.3), als Leseart am Fass:
// reif nur reife Trauben, ueber nur überreife mal SCHRUMPF, alles reif plus überreif mal MISCH_UEBER.
const STIL_TRAUBEN={sekt:'reif',tafel:'alles',kab:'reif',spat:'reif',aus:'reif',ba:'ueber',tba:'ueber',eis:'ueber'};
// Liter (Teil 1 Abschnitt 4, Teil 3 Abschnitt 3): SCHRUMPF für die eingetrockneten oder gefrorenen überreifen Trauben (Beerenauslese, Trockenbeerenauslese, Eiswein),
// MISCH_UEBER für die überreifen im Tafelwein aus allen Trauben. Bis 17.4.2 hießen sie LITER_UEBER und LITER_MISCH. Beide Stellschraube.
const SCHRUMPF=.35, MISCH_UEBER=.7;
// Deckel beim Anmelden (Annahme 7 im Bauplan 17.4.3) und beim Deckeln am Rang: Höhe je Weinstil. Ein Fass kann höchstens als sein Weinstil angemeldet werden,
// darunter jede Stufe mit kleinerer Höhe. Der Eiswein steht neben der Beerenauslese, gedeckelt wird er wie bisher zur Auslese (HERAB_REIHE).
const STIL_HOEHE={feder:0,tafel:1,sekt:1,kab:2,spat:3,aus:4,ba:5,eis:5,tba:6};
// Reife-Treffer (Teil 1 Abschnitt 5, Teil 3 Abschnitt 3): Zeile je Weinstil (STIL_ZONE), Skala der Öchsle, Zielzone Öchsle und Säure, Gewicht Öchsle und Säure.
// Innerhalb der Zielzone 100 Punkte, daneben linear bis 0 Punkte nach einem Viertel der Skalenbreite (Öchsle) oder SA_BREITE g/l (Säure).
// Die Zielzone "ab 105" der Spitzenweine reicht bis zum Ende der Skala (Annahme 5 im Bauplan 17.4.3). Ein Stern je volle STERN_JE Prozent.
const REIFE_ZONE={
  sekt:{skala:[40,80],oe:[60,72],sa:[10,12],g:[.4,.6]},
  menge:{skala:[55,105],oe:[65,95],sa:[6,9],g:[.7,.3]},
  spitze:{skala:[75,175],oe:[105,175],sa:[8,11],g:[.6,.4]}};
const STIL_ZONE={sekt:'sekt',tafel:'menge',kab:'menge',spat:'menge',aus:'spitze',ba:'spitze',tba:'spitze',eis:'spitze'};
const SA_BREITE=3, STERN_JE=20;
// Skala der Säure für den Balken im Info-Panel (Teil 1 Abschnitt 5, "Skala 4–16 g/l"), seit 17.4.4.4.
const SA_SKALA=[4,16];
// Wissens-Seiten und Sätze im Weinlexikon zu Konzept 17 (seit 17.4.4.5, Bauplan 17.4.4 Annahme 7).
// jahrgang sagt nur, dass es Jahrgänge gibt, nie den laufenden (Maiks Entscheidung 5 vom 01.12.2026, Hinweise erst ab dem Siebenschläfer in 17.5).
const KOMP17_TEXT={
  saeure:'Neben den Öchsle zählt die Säure der Trauben, in Gramm je Liter. Am 1. August ist sie hoch, mit jeder Woche baut sie sich ab, kühle Nächte bremsen das. Jeder Weinstil hat seine Zielzone: {zonen}. Öchsle und Säure stehen im Info-Panel jedes Weinbergs, ein Tipp auf die Reife genügt.',
  treffer:'Der Reife-Treffer sagt in Prozent, wie gut Öchsle und Säure die Zielzone des Weinstils treffen. In der Zone gibt es volle Punkte, daneben immer weniger. So zählen sie: {gewichte} Für je {je} % gibt es einen Stern, die Sterne stehen auf der Weinbergkarte und beim Lesen.',
  wochen:'Von August bis Dezember bringt jede Woche eine Wetterkarte: {karten}. Sie entscheidet, wie viele Öchsle dazukommen, wie schnell die Säure fällt und wie viele Trauben reif oder überreif werden. Regen kostet reife Trauben, die Graufäule nimmt alles, was noch hängt, Nachtfrost im Dezember macht Eiswein möglich. Welche Karten im Stapel liegen, hängt an Monat, Klimagruppe und Jahrgang. Aufgedeckt wird Woche für Woche, wenn du beim Lesen noch eine Woche wartest, der Rest, wenn der Monat zu Ende geht.',
  jahrgang:'Jedes Jahr ist ein eigener Jahrgang: meist ein normaler, mal ein warmer, kühler oder nasser, ganz selten ein Jahrhundertjahrgang. Er mischt die Wetterkarten des Herbstes. Welcher Jahrgang gerade läuft, weiß niemand sicher. Ab dem Siebenschläfer gibt es Hinweise, den Rest zeigt dir das Wetter im Herbst.',
  faeule:'Im Dezember, in warmen und mittleren Gebieten schon im November, kann die Graufäule kommen. Sie nimmt alle Trauben, die noch hängen.',
  frost:'Nachtfrost gibt es nur im Dezember. Liest du in einer Woche mit Nachtfrost, können die überreifen Trauben der Spitzen-Sorte zu Eiswein werden.',
  lese:'Beim Lesen wählst du den Weinstil. Welche Trauben er nimmt, reife oder überreife, folgt daraus.',
  kordon:'Der Kordon verliert bei Spätfrost und bei Regen im Herbst nur die Hälfte.'};
// --- Siebenschläfer und Wettervorhersage (seit 17.5.1, Bauplan 17.5.1, Maiks Entscheidung vom 01.12.2026 "Der Jahrgang bleibt geheim, Hinweise gibt es ab dem Siebenschläfer") ---
// Teil 3 kennt das nicht, die Zahlen sind Maiks (Regel 2 und Abweichung 5 der Meilenstein-Notiz 17.5). Alles steht am 1. Januar fest (jahrgang, vhJahr in kern.js,
// fest Themen 19 Zeichen, 20 Bauernregel, 21 Wetterfrosch, 22 Wetterwarte), Kaufen deckt nur auf (Annahme 1). Nie Math.random (Annahme 2).
// Monat: Der Siebenschläfer (27. Juni) steht im Winzerboten zu Beginn Juli, gekauft wird im Juli. SIEBEN_MONAT ist Monat im Code (0 bis 11, Juli also 6, Regel 9, Annahme 5).
const SIEBEN_MONAT=6;
// Zeichen des Jahres (Maik 01.12.2026, "Laune des Wetters"): in ZEICHEN_TREU Prozent der Jahre der echte Jahrgang, sonst ein anderer nach der echten Häufigkeit (vhFremd).
const ZEICHEN_TREU=80;
// Treffer gegen den echten Jahrgang in Prozent, über alle Phasen. Nur Ziel der Rechnung, das Spiel nennt sie nie. Maik 01.12.2026, "Einzeln schwächer, zusammen stark"
// (Antwort "Ja, A", ersetzt 4, 6 und 8 von 10): Bauernregel etwa 4, Wetterfrosch etwa 5, Wetterwarte etwa 6 bis 7 von 10, sagen Frosch und Warte dasselbe, stimmt es
// in etwa 8 von 10 Jahren, nie mehr als etwa 82 Prozent ("100 Prozent Sicherheit gibt es beim Wetter nicht").
const VH_ZIEL={bauer:40,frosch:50,warte:65};
// Lese-Quoten in Prozent: so oft liest die Quelle die Zeichen richtig, sonst nennt sie einen anderen Jahrgang als die Zeichen (vhFremd). Ausgerechnet in 17.5.1.2
// mit _vh1751.js aus VH_ZIEL und ZEICHEN_TREU (Annahme 3): Treffer = Treue*Lesen + (1-Treue)*(1-Lesen)*q, q ist die Chance, dass ein Fremdwurf zufällig den echten trifft.
// Umgestellt nach Maiks Entscheidung 8: Lesen = (Ziel - (1-Treue)*q) / (Treue - (1-Treue)*q) mit q etwa 0,308 (gemessen in vh1751_a), geprüft mit _vh1751.js
// (Bericht vh1751_b). Weil keine Quelle die Zeichen immer richtig liest, heißt "Frosch und Warte gleich" fast immer "beide lasen richtig", und das stimmt so oft
// wie die Zeichen (ZEICHEN_TREU). Stellschraube, Feinschliff in 17.7.
const VH_LESEN={bauer:46,frosch:59,warte:80};
// Preise je Rang (Index wie RAENGE, 0 Neuling bis 9 Präsident) und Quelle, in Euro. Gerechnet aus dem Wert der Vorhersage (Annahme 15): mittlerer Mehrwert je Kauf
// und Rang mal VH_AUFSCHLAG, auf runde Beträge, mit dem Rang steigend, der Wetterfrosch kostet die Hälfte der Wetterwarte.
// Neu gemessen in 17.5.1.7 nach Maiks Entscheidung 8 (alle 6 Gebiete, Gesellenjahre, je 120 Jahre, _p1751.js, _vhpreis.py, Bericht p1751_1757alle): Erst ab
// Oberweinbaurat (Rang 7) bringt die Wetterwarte dem Test-Spieler etwas, 84.194, 135.285 und 175.083 € je Kauf (Rang 7 bis 9), fast alles beim Jahrhundertjahr.
// Darunter steigt der Preis um den Faktor knapp 2 je Rang von 1.000 € bis Rang 7 (Annahme im Stand 17.5.1.7), der Kauf ist dort ein reiner Verlust.
// Prüfrahmen (Annahme 16) nach Lesewert in gepaarten Jahren: "kauft immer" (Wetterwarte) bekommt 0,49 (Pfalz) seines Preises zurück, klar im Minus. "gezielt"
// (beide kaufen bei Bauernregel warm oder Jahrhundertjahr, nur bei Übereinstimmung glauben) bekommt 0,40 bis 0,64 zurück (4 Gebiete), so viel wie blindes Kaufen: Weichenstellung an Maik
// im Stand 17.5.1.7. Gleich in allen drei Spielstufen (Maik 01.12.2026, Frage 3 A). Stellschraube, 17.6 ändert die Weinpreise, neu messen in 17.7.
// Seit 17.7.4 (Korrektur-Runde 1, Weichenstellung A der Lenk-Sitzung 17.7 nach Maiks Regel aus 17.5.1): neu gemessen in 17.7.3 (vh1773f, Gesellenjahre geschickt, 6 Gebiete je 4 Partien),
// Mehrwert je Kauf der Wetterwarte Rang 6 rund 2.000 €, Rang 7 rund 5.200 €, darunter um 0, mal VH_AUFSCHLAG und mit dem Rang steigend gerundet, Wetterfrosch die Hälfte.
// Einzel-Kurzlauf ae5 (Gg, je 6): blind Wetterwarte Geld J120 zusammen 184 statt 120 Mio (ohne Kauf 240), blindes Kaufen verliert weiter.
// Bis 17.7.3: frosch [500,1000,1500,3500,7000,14000,28000,55000,87500,115000], warte [1000,2000,3800,7500,14500,28500,56000,110000,175000,230000].
// Seit 17.7.8 (Maik 02.12.2026, Antwort 1A mit Ergänzung "ungefähr ausrechnen"): Preis je Rang = Geldgewinn je Kauf mal VH_AUFSCHLAG plus die Hälfte vom Wert des Ansehens
// je Kauf, ein Ansehenspunkt kostet so viel wie bei den Spenden des Rangs (Dorffest 500 €, Feuerwehr 1.250, Weinbauschule 3.333, Kirchenfenster 8.750, Gemeindehaus 18.750,
// ab Weinbaumuseum 20.000 €, Neuling wie Jungwinzer). Rechenweg: Ansehen je Kauf = Geldgewinn je Kauf mal Wein-Ansehen (Weine und Wettbewerbe, ohne Tempo-Faktor) je Euro
// Lesewert ab Winzermeister, gemessen an Gesellen geschickt (mb177_v1 rund 3.970 Ansehen, vh1773f rund 71 Mio. € Lesewert je Partie, also 0,056 je 1.000 €): Rang 6 0,11,
// Rang 7 0,29, Rang 8 0,45, Rang 9 0,58 Ansehen (Wert 2.200, 5.800, 9.000, 11.600 €), darunter brachte der Kauf kein Geld und damit kein Ansehen, die Preise bleiben dort.
// Bis 17.7.8: frosch [50,100,150,250,450,750,1250,3250,5250,6750], warte [100,200,300,500,900,1500,2500,6500,10500,13500].
const VH_PREIS={frosch:[50,100,150,250,450,750,1750,4750,7500,9750],warte:[100,200,300,500,900,1500,3500,9500,15000,19500]};
// Stellschraube (Annahme 15): Preis = Mehrwert mal Aufschlag, so lohnt blindes Kaufen nicht (Maik 01.12.2026, "Preise als Wagnis").
const VH_AUFSCHLAG=1.3;
// Texte (Annahme 7 bis 9 und 13, Regel 12): Keiner nennt, wie oft eine Vorhersage stimmt (Maiks Entscheidung 3).
// SIEBEN_TEXT: der Spruch der Bauernregel je angesagtem Jahrgang, das Jahrhundertjahr unverwechselbar. kurz: was auf dem Klemmbrett nach "Siebenschläfer:" steht.
const SIEBEN_TEXT={
  normal:{spruch:'Wie das Wetter am Siebenschläfer sich verhält, ist es sieben Wochen lang bestellt: ein Herbst wie jeder andere.',kurz:'ein Herbst wie jeder andere'},
  warm:{spruch:'Ist der Siebenschläfer heiß und klar, wird der Herbst ein süßes Jahr.',kurz:'ein warmer Herbst'},
  kuehl:{spruch:'Weht am Siebenschläfer kühler Wind, bleibt der Herbst ein frostig Kind.',kurz:'ein kühler Herbst'},
  nass:{spruch:'Regnet’s am Siebenschläfertag, regnet’s im Herbst noch manchen Tag.',kurz:'ein nasser Herbst'},
  jh:{spruch:'Glänzt der Siebenschläfer wie pures Gold, war dir der Herbst seit hundert Jahren nicht so hold!',kurz:'ein goldener Herbst wie seit hundert Jahren nicht'}};
// Die beiden Vorhersagen zum Kaufen: Zeichen, Name, Satz mit {name} (JAHRGANG_TEXT[..].name) und dem kurzen Namen für die Klemmbrett-Zeile.
const VH_QUELLEN={
  frosch:{sym:'🐸',name:'Wetterfrosch',kurz:'Frosch',satz:'Der Wetterfrosch quakt: Es wird ein {name}.',fragen:'Er quakt dir seine Ansage.'},
  warte:{sym:'🔭',name:'Wetterwarte',kurz:'Wetterwarte',satz:'Die Wetterwarte meldet: Es wird ein {name}.',fragen:'Sie schickt dir ihre Ansage.'}};
const SIEBEN_UI={bote:'☀️ Siebenschläfer: Die Bauernregel sagt „{spruch}“',zeile:'Siebenschläfer:',titel:'Siebenschläfer',bauer:'Die Bauernregel',
  kauf:'Bis Ende Juli kannst du jeden der beiden einmal fragen.',vorbei:'Gefragt wird nur im Juli.',nicht:'nicht gefragt',fragen:'Fragen',geld:'Zu wenig Geld',
  bild:'jahrgang',herbst:'Das haben sie im Sommer gesagt:'};   // bild seit 17.8.2.5 Timos jahrgang (Bauplan 17.8.2 Annahme 8, die Meldung am 1. Januar gibt es seit 17.4.4.6 nicht mehr), bis dahin herbst
// Weinlexikon, Kapitel Gebiet neben "Jahrgang" (Annahme 13), ohne Quoten.
const SIEBEN_WISSEN='Am Siebenschläfer, dem 27. Juni, sagt eine alte Bauernregel den Jahrgang voraus, sie steht im Winzerboten vom Juli. Im Juli kannst du zusätzlich den Wetterfrosch und die Wetterwarte fragen, das kostet Geld. Jeder von ihnen kann sich irren. Sagen Wetterfrosch und Wetterwarte dasselbe, bist du sicherer, aber nie ganz sicher. Was sie gesagt haben, steht bis Dezember auf dem Klemmbrett unter „Lage“.';
// --- Minispiel "Noch warten?" (seit 17.5.2, Bauplan 17.5.2, Teil 1 Abschnitte 2 und 7, Teil 3 Abschnitt 2) ---
// Wetterbild je Wochenkarte im Holzrahmen (Maiks Entscheidung 5, Annahme 7). Nach Inhalt geordnet (17.5.2.1, Bilder angesehen): Sonne supersommer,
// Goldener Herbst herbst, Regen hagel (Gewitter mit Pfützen), Graufäule mehltau (befallene Trauben). Abweichend vom Vorschlag im Bauplan nimmt der
// Nachtfrost frost (gefrorene Trauben am Stock, das Bild zum Eiswein) und Kühle Nächte spaetfrost (Feuerkörbe gegen die kalte Nacht), bis Timo eigene malt.
const WOCHE_BILD={sonne:'supersommer',gold:'herbst',kuehl:'spaetfrost',regen:'hagel',faeule:'mehltau',frost:'frost'};
// Verdeckte Wochen: seit 17.8.2.5 Timos woche-rueckseite im Holzrahmen des Spiels (Bauplan 17.8.2 Annahme 7), bis dahin der leere Rahmen mit Traube (WOCHE_RUECK_SYM, bleibt als Rückfall).
const WOCHE_RUECK='woche-rueckseite.jpg', WOCHE_RUECK_SYM='🍇';
// Texte (Annahmen 1, 4, 5, 9, 12, 13, Regel 12). haengen und haengenDez: der leise Knopf nach der vierten Woche (Annahme 4).
// klemm: die Zeile auf dem Klemmbrett (Annahme 9). wetterVor und progHerbst: was Kopfzeile, Wetter-Fenster und Winzerbote im Herbst statt des Kartenwetters
// sagen (Annahme 13). rueck: Vorsatz für die Rückblicke der Gegner im Winzerboten des Folgemonats (Annahme 12).
const LESE_SPIEL={warten:'Noch eine Woche warten',jetzt:'Jetzt lesen',zurueck:'Zurück',spaeter:'Später',schliessen:'Schließen',verdeckt:'verdeckt',aufdecken:'Aufdecken',woche:'Woche {w}',
  haengen:'Bis nächsten Monat hängen lassen',haengenDez:'Hängen lassen, im Januar verfault alles',
  faeule:'Die Graufäule hat alle Trauben genommen, die noch am Stock hingen. Dieses Jahr gibt es hier nichts mehr zu lesen.',
  stand:'Gelesen wird der Stand der aufgedeckten Wochen. Eine aufgedeckte Woche gilt für alle Weinberge.',
  klemm:'Lesewoche {w} von 4:',wetterVor:'Herbst, die Wochen entscheiden',progHerbst:'Im Herbst zählen die Wochenkarten',rueck:'Im {mon}: '};
// --- Anzeige je Spielstufe im Minispiel (seit 17.5.3, Bauplan 17.5.3, Konzept Teil 1 Abschnitt 7, Maiks Wahl vom 30.11.2026) ---
// Texte (Regel 12). rest: Überschrift des Rest-Stapels, nach Maiks Entscheidung 5 vom 01.12.2026 (Frage 4 A) der übliche Stapel
// des Monats ohne Jahrgang, deshalb "Üblich im …". hoechste: keine höhere Stufe, die der Rang erlaubt (Annahme 3). geist: Erklärung des Geisterbalkens (Annahme 4).
// oe, oeM, saeure, menge, mengeM, anteileM, weg: Zeilen im Fenster (Annahme 1). wirk: Wirkung einer Karte in der Meisterprüfung (Annahme 5).
const LESE_ANZ={rest:'Üblich im {mon}:',hoechste:'höchste Stufe erreicht',geist:'Schraffiert: wohin es nächste Woche gehen kann',
  oe:'Öchsle',oeM:'{oe}°, {noch}',saeure:'Säure',saeureW:'{sa} g/l, Ziel {a} bis {b}',menge:'Menge',mengeM:'rund {l} {e} {st}',
  anteileM:'{u} % unreif, {r} % reif, {ue} % überreif',weg:', {w} % verloren',legende:['unreif','reif','überreif','verloren'],
  wirk:{oe:'{n}° Öchsle',r:'{n} % reif',ue:'{n} % überreif',w:'{n} % Menge',nichts:'keine Wirkung'}};
// Tipp-Sätze des alten Winzers (seit 17.5.3, Bauplan 17.5.3 Annahme 6, offen aus 17.2.5): nur Lehr- und Gesellenjahre, die erste passende Regel gewinnt.
// Regel 1 Graufäule: kein Tipp (das Fenster sagt es selbst). Regel 2 Frost-Woche mit Eiswein zur Wahl. Regel 3 Reife-Treffer ab gut (vier Sterne, Teil 1 Abschnitt 7)
// und im Rest-Stapel eine Graufäule oder mindestens so viele Regen wie Sonne und Goldener Herbst zusammen. Regel 4 Geisterbalken reicht über die nächste Schwelle,
// keine Graufäule im Rest-Stapel. Regel 5 Reife-Treffer unter offen (Teil 1 Abschnitt 5, "Lesefenster offen ab 60 %"). Regel 6 sonst.
// gut und offen sind Stellschrauben (Annahme 6). Wortlaut seit 17.8.4 (Bauplan 17.8.4, Annahme 5), der alte in _fuehrer entwurf.md unter "Aus 17.5 für 17.8".
// Nach der vierten Woche heißt Warten "bis nächsten Monat" (lohntM, gutM), in der letzten Dezemberwoche gibt es kein Warten mehr (dez statt lohnt, sonne und gut).
const TIPP={gut:80,offen:60,
  satz:{frost:'<b>Nachtfrost!</b> Nur in dieser Woche wird aus deinen Trauben Eiswein. Lies jetzt, danach kann die Graufäule alles holen.',
    riskant:'Du hast {ein} {wein} am Stock. Ab jetzt wird es riskant, ich würde jetzt lesen.',ein:{Der:'einen tollen',Die:'eine tolle'},
    lohnt:'Mit etwas Sonne wird daraus noch {next}. Eine Woche warten kann sich lohnen.',
    lohntM:'Mit etwas Sonne wird daraus noch {next}. Bis nächsten Monat hängen lassen kann sich lohnen.',
    sonne:'Die Trauben brauchen noch etwas Sonne, lass sie ruhig hängen.',
    gut:'Ein guter Zeitpunkt. Lesen oder noch eine Woche warten, beides geht.',
    gutM:'Ein guter Zeitpunkt. Lesen oder bis nächsten Monat hängen lassen, beides geht.',
    dez:'Das war die letzte Woche des Jahres. Was jetzt noch hängt, verfault im Januar, also lies lieber.'}};
// --- Lesetrupps und Gästehaus (seit 17.5.4, Bauplan 17.5.4, Konzept Teil 1 Abschnitt 8, Teil 3 Abschnitt 4 "Trupp-Check") ---
// Jede Lese braucht einen Lesetrupp, ein Trupp liest einen Weinberg und ist bis zum Monatswechsel belegt (Annahme 1). LESETRUPPS je Monat (Teil 3: lesetrupps_max,
// Standard 2), GAESTEHAUS_TRUPPS mit dem Gästehaus (Teil 3: mit Ausbau 3). Den dritten Trupp gibt es nur dauerhaft über das Gästehaus bei den Leuten, Tagelöhner gibt es
// nicht (Maik 01.12.2026, Frage 1 C). GAESTEHAUS_PREIS 120.000 € ist Annahme 3 (Teil 1 und 3 nennen keinen Preis), so teuer wie die zweite Stufe des Kellerausbaus,
// Stellschraube, ob er passt, misst 17.7. Keine Folgekosten. Frei ab dem Weinbaurat (Rang 6), mit dem die Spitzen-Sorte und damit der dritte Weinberg kommt.
// Der Eintrag in FREI ist hier angehängt statt oben im Block, weil die Stelle eines Schlüssels in FREI den festen Wurf der Abstände bestimmt (freiAbstand, Thema 14).
const LESETRUPPS=2, GAESTEHAUS_TRUPPS=3, GAESTEHAUS_PREIS=120000;
FREI.gaestehaus={r:6};
// Texte (Annahmen 2 bis 4, Regel 12). knopf: kleine Zeile im Knopf Lesen, klemm und klemmZ: Zeile auf dem Klemmbrett,
// unterwegs und wieder: Hinweis auf der Weinbergkarte und Kurzmeldung, wenn kein Trupp frei ist, gast und gastSprung: ab dem Weinbaurat ohne Gästehaus.
// karte: die Karte im Ort Leute (Annahme 3). In keinem Text steht ein Wort von Tagelöhnern (Maiks Entscheidung 4).
const TRUPP_TEXT={knopf:'{f} von {n} Trupps frei', klemm:'Lesetrupps:', klemmZ:'{f} von {n} frei', unterwegs:'Lesetrupps unterwegs', wieder:'Im {mon} sind wieder alle frei.',
  gast:'Ein Gästehaus für Saisonkräfte bringt dir jeden Monat einen dritten Lesetrupp. Bauen kannst du es bei deinen Leuten.', gastSprung:'Zum Gästehaus',
  karte:{titel:'Gästehaus', klein:'Für Saisonkräfte', bauen:'Bauen', gebaut:'Drei Lesetrupps', offen:'Noch kein Gästehaus', preis:'Einmal {preis}', einmal:'einmal',
    zu:'Saisonkräfte wohnen hier während der Lese, so hast du jeden Monat einen dritten Lesetrupp.',
    wird:'Ab dem Rang {rang} kannst du hier ein Gästehaus für Saisonkräfte bauen. Dann hast du jeden Monat drei statt zwei Lesetrupps.',
    auf:'Danach hast du jeden Monat drei Lesetrupps statt zwei, ohne laufende Kosten. Jeder Trupp liest einen Weinberg im Monat.',
    frage:'Gästehaus bauen?', frageText:'Ein Haus mit Zimmern für Saisonkräfte, einmal {preis}.', frageKlein:'Danach hast du jeden Monat drei Lesetrupps statt zwei.',
    nein:'Lieber nicht', fertig:'Das Gästehaus ist fertig', fertigText:'Ab jetzt hast du jeden Monat drei Lesetrupps.',
    bote:'{name} baut ein Gästehaus', boteText:'Neben dem Weingut stehen jetzt Zimmer für Saisonkräfte. In der Lese ist damit ein dritter Lesetrupp unterwegs.',
    geld:'Das Gästehaus kostet {preis}.', iText:'Jede Lese braucht einen Lesetrupp, jeder Trupp liest einen Weinberg im Monat. Zwei Trupps hast du immer, mit dem Gästehaus drei. Mit dem neuen Monat sind alle wieder frei.'}};
// --- Keller-Takt (seit 17.5.5, Bauplan 17.5.5, Konzept Teil 1 Abschnitt 8, Teil 3 Abschnitt 4 "1-Monats-Gärtakt") ---
// Jede Lese gärt im Fassraum den Lesemonat und GAERZEIT Monate danach (Teil 3: "für den aktuellen und den nächsten Monat reserviert"). Am Los steht l.gaerBis,
// der letzte Gärmonat als jahr*12+monat (Monate im Code 0 bis 11, August 7: Lese im August 2030 heißt gaerBis 2030*12+8, also September). Bis dahin wird nichts
// angemeldet, abgefüllt oder verkauft, außer Federweißer, der gärender Most ist (Annahme 2). Danach bleibt der Wein wie bisher im Fass, bis er abgefüllt ist
// (Maiks Entscheidung 2, die Gärzeit ist die Mindestzeit im Fass). Auch die Sekt-Lese gärt erst im Fass, dann geht sie in den Sektkeller (Annahme 5).
// Für 17.6 (Regel 7 der Meilenstein-Notiz): Edelstahl verdoppelt die Gärkapazität für Sekt und Menge-Sorte, Barrique gibt dem Spitzenwein Vorrang. 17.5 baut davon nichts.
const GAERZEIT=1;
// Texte (Annahmen 4 und 7, Regel 12): fehlt, sprung, mgr, mgrGeld, mgrLeute in der Weinstil-Wahl, gaert am Fass und als Grund beim Anmelden,
// zeile am Fass-Balken der Kellerei je Lese in der Gärzeit, sekt und sektKm in der Sekt-Karte und nach der Sekt-Lese.
const TAKT_TEXT={fehlt:'Es fehlen {l} l Fassraum', sprung:'Zum Fassraum', mgr:'Dein {mgr} kauft {l} l Fassraum dazu',
  mgrGeld:'Es fehlen {l} l Fassraum, für mehr reicht das Geld nicht, das dein {mgr} ausgeben darf', mgrLeute:'Es fehlen {l} l Fassraum, deinem {mgr} fehlen Kellerleute dafür',
  gaert:'gärt bis {mon}', hinGaert:'Der Wein gärt', zeile:'{l} l {name} gären bis {mon}', hinweis:'Jede Lese gärt im Lesemonat und im Monat danach im Fass, erst dann kannst du sie anmelden.',
  sekt:'Gärt bis {mon} im Fass, danach kommt er in den Sektkeller.', sektKm:'Gärt bis {mon} im Fass, danach legen ihn deine Kellerleute in den Sektkeller.'};
// --- Rebschnitt (seit 17.6.1, Teil 2 Abschnitt 2 und 3, Teil 3 Abschnitt 4 verarbeite_winterschnitt, Bauplan 17.6.1 Annahme 1) ---
// Premier Cru ab EP_PREMIER Punkten (Teil 2 Abschnitt 2, bis 17.6.1 40, bis 14.2 45). Der Kordon bringt 3,0 Punkte je Jahr (FORMEN.kordon.ep oben, bis 17.6.1 2,5).
// Ohne Rebschnitt verliert ein Weinberg VERWILDERN Punkte mal die Jahre ohne Schnitt (f.wild), also 2, 4, 6 … (bis 17.6.1 die Liste 5, 10, 20).
// GC_HALTEN (1, mindestens ein Punkt je Rebschnitt ab Grand Cru) ist weg: Erntehelfer Stufe 1 bringen genau 0 Punkte, sie halten den Weinberg nur (Teil 3).
const EP_PREMIER=45, VERWILDERN=2;
// --- Jury (seit 17.6.2.3, Bauplan 17.6.2 Annahme 7, Annahme 6 der Projekt-Notiz): Der Öchsle-Anteil der Jury wird zum Reife-Anteil, gleich groß, damit die
// Jury-Zahlen in der Größe bleiben: Reife-Treffer (0 bis 100) mal RT_JURY_MAX durch 100, gerundet. Vorher OE_JURY_MAX 10 Punkte aus den Grad über der Schwelle.
const RT_JURY_MAX=10;
// --- Anschnitt (seit 17.6.1, Teil 2 Abschnitt 2 Hebel B, Teil 3 Abschnitt 4 wende_anschnitt_effekte_an, Bauplan 17.6.1 Annahmen 2 und 3) ---
// Je Weinberg viel, normal oder wenig (f.an, ohne Eintrag normal). liter Anteil mehr oder weniger Liter (auf die Menge im Juni), grad Öchsle auf den Startwert
// am 1. August, faktor Qualitätsfaktor am Wein (für den Preis in 17.6.3). Alles mal dem Können dessen, der schneidet (koennen: chef, helfer je Stufe 1 bis 3, Index 0 ungenutzt).
// Ohne Rebschnitt in diesem Jahr wirkt kein Anschnitt. Neue Werte, es gab vorher keinen Anschnitt.
const ANSCHNITT={
  wahl:{viel:{liter:.15,grad:-5,faktor:.9},normal:{liter:0,grad:0,faktor:1},wenig:{liter:-.15,grad:5,faktor:1.15}},
  reihe:['viel','normal','wenig'],
  koennen:{chef:1,helfer:[0,0,.5,1]}
};
// Fenster "Schneiden" und "Anschnitt festlegen" (Bauplan 17.6.1 Annahmen 4 bis 6, Entwurf konzept17.html Variante A). (Regel 10).
// rat: der Satz des alten Winzers in den Lehrjahren, ratWarum in den Gesellenjahren (seit 17.6.6.4), je Empfehlung (Menge-Sorte im 1. Akt bis RAT_AKT1 viel, Spitzen-Sorte wenig, sonst normal, wirkt der Anschnitt nicht: normal, in den Gesellenjahren mit schema).
const ANSCHNITT_TEXT={titelChef:'{sorte} schneiden', titelHelfer:'Anschnitt am {sorte}', frage:'Wie viele Augen bleiben am Rebstock?',
  zeile:{viel:['Viel Anschnitt','mehr Menge'],normal:['Normaler Anschnitt','wie das Schema'],wenig:['Wenig Anschnitt','mehr Qualität']},
  normalKlein:'keine Änderung', wirkung:'{l} % Liter, {g}° Öchsle, {q} % Qualität', keine:'wirkt bei deinen Erntehelferinnen nicht',
  werChef:'Du schneidest selbst', werHelfer:'Deine {stufe} schneiden', werSchema:'Deine Erntehelferinnen schneiden nach Schema',
  voll:'der Anschnitt wirkt voll', halb:'der Anschnitt wirkt nur halb', nicht:'der Anschnitt wirkt erst ab Winzergesellinnen',
  rat:{viel:'Der alte Winzer rät: „Hier lass ruhig viele Augen stehen, am Anfang zählt jeder Liter.“',normal:'Der alte Winzer rät: „Bleib hier beim Schema, das passt am besten.“',
    wenig:'Der alte Winzer rät: „Am Südhang lieber wenige Augen, das gibt weniger, aber bessere Trauben.“'},
  // Seit 17.6.6.4 (Maik 01.12.2026, Anschnitt je Spielstufe): In den Gesellenjahren rät der alte Winzer mit kurzem Warum, in den Lehrjahren gilt rat, in der Meisterprüfung keiner.
  ratWarum:{viel:'Der alte Winzer rät zu viel Anschnitt. Warum: Am Anfang zählt jeder Liter, die Qualität bringt hier noch wenig.',
    normal:'Der alte Winzer rät zum normalen Anschnitt. Warum: Mehr Menge kostet hier Qualität, und weniger Liter lohnen sich bei dieser Sorte nicht.',
    wenig:'Der alte Winzer rät zu wenig Anschnitt. Warum: Am Südhang macht die Qualität den Preis, nicht die Menge.',
    schema:'Der alte Winzer rät zum normalen Anschnitt. Warum: Deine Leute schneiden noch nach Schema, mehr oder weniger Augen wirken bei ihnen nicht.'},
  knopfChef:'Schneiden', knopfHelfer:'Festlegen', mehr:'Anschnitt festlegen: {an}', zeig:'Anschnitt {jahr}: {an}', info:'Anschnitt', geschnitten:' Anschnitt: {an}.',
  kurz:{viel:'viel',normal:'normal',wenig:'wenig'}, RAT_AKT1:40};
// --- Preis (seit 17.6.3.1, Teil 2 Abschnitt 4, Maiks Entscheidungen 1 bis 3 vom 27.11.2026, Bauplan 17.6.3 Annahmen 1 bis 5) ---
// Wert je Flasche eines frischen Weins = Flaschenpreis des Weinstils mal Reife-Faktor (reifeAb plus reifeAb mal Reife-Treffer durch 100, also 0,5 bis 1)
// mal Qualitätsfaktor (qual.ab plus qual.je je Qualitätspunkt, mal dem Anschnitt-Faktor vom Fass l.anQ, höchstens qual.max). Obendrauf bleibt, was das
// Konzept nicht kennt: Sorte (SORTE_PREIS), Sterne, Medaillen- und Sekt-Punkte, Jahrhundertwein, Flaschenreife, Markt, Mode und Skandal, Spielstufe.
// flasche: Teil 2 Spalte "Basis-Faktor" mal 5 € (Anker Tafelwein). Der Federweiße fehlt in Teil 2, 6 € im Verhältnis zum Tafelwein wie bis 17.6.3 (3,90 zu 3,25, Annahme 1).
// qba (Qualitätswein) gibt es seit 17.4.3 nicht mehr als Stillwein, er rechnet wie Kabinett (Annahme von Claude 17.6.3.1). Die Stufe qba trägt jeder Sekt (SEKT_GRUND),
// der Sekt nimmt flasche.sekt, flasche.qba greift, wo nur die Stufe zählt (schmier). Bis 18.1.2 stand hier "nur in Ständen davor", das stimmte nicht.
// Ersetzt: STUFEN.preis (Liste dort), QUAL_PREIS_AB 0,5 und QUAL_PREIS_JE 0,01, PFLEGE_PREIS (Grand Cru 0,15), OE_PREIS_JE 0,01 und OE_PREIS_MAX 0,1, SEKT_F 1,6.
// qual: 0,70 bei 0, 1,00 bei 25, 1,30 bei 50, 1,90 bei 100 Punkten (Maiks Vorschlag A vom 27.11.2026, Annahme 2), Stellschraube. max ist der "Spitzenwert" aus Teil 2.
const PREIS17={
  flasche:{feder:6,tafel:5,qba:7.25,kab:7.25,sekt:9.25,spat:10.5,aus:26,ba:67.5,tba:135,eis:160},
  qual:{ab:.7,je:.012,max:1.9},
  reifeAb:.5
};
// --- Ansehen (seit 17.6.4.1, Teil 2 Abschnitt 5, Maiks Entscheidungen 1 bis 5 im Bauplan 17.6.4, Annahmen 1 bis 13) ---
// wein: Grundwert je Weinstil für Rebstock, Premier Cru, Grand Cru (Teil 2 "Ansehenspunkte pro Jahrgang & Weinberg"), die Jungrebe zählt wie der Rebstock,
// es zählt die Pflegestufe am Wein (l.pfl). Der Federweiße fehlt in Teil 2 und bekommt 0 wie der Tafelwein, qba (die Stufe des Sekts, als Stillwein seit 17.4.3 weg) rechnet wie Kabinett.
// Ersetzt: STUFEN.ans (Federweißer 3, Tafelwein 3, Qualitätswein 5, Kabinett 6, Spätlese 8, Auslese 14, Beerenauslese 22, Trockenbeerenauslese 34, Eiswein 28),
// ANS_JE_QP (10), SEKT_ANS (8, einmal im Jahr) und JH_ANS (100). Alle Werte gehen wie jedes Ansehen durch ruhm (bis 17.7.8 mal DIFF.ans, Annahme 6, seitdem ohne Faktor der Spielstufe).
// reifeAb/reife: Reife-Treffer ab 90 bringt +2, barrique +3 (Barrique-Ausbau, gebaut in 17.6.5), jh: das Jahrhundertwein-Siegel verdoppelt (Teil 2).
// alteReben: +2 je Grand-Cru-Weinberg auf Terroir zum Jahreswechsel (Annahme 4). bund: Gold, Silber, Bronze beim Bundeswettbewerb (Annahme 5, bis 17.6.4.3: 50, 32, 20).
// verfaelscht: Abzug, wenn die Weinkontrolle Gepanschtes findet (Annahme 7, bis 17.6.4.3: STRAFE_ANS_AKT 0 im 2. und 150 im 3. Akt plus STRAFE_ANS_WEITER 10 je weiterem Wein).
// faul: Abzug je Weinberg, dessen Trauben nach Dezember verfaulen (Annahme 8). mosel: +10 % auf jede Gutschrift an der Mosel (Maiks Entscheidung 5, Annahme 13).
// Stellschraube für das Tempo sind seit 17.7.8 die Ansehens-Schwellen je Stufe (ANS_STUFE, bis 17.7.8 DIFF.ans), die Werte hier sind Konzept-Zahlen.
// Seit 18.1.3 (Bauplan 18.1.3 Annahme 4): So viele Jahrgänge zurück merkt sich das Spiel, welche Weine ihr Ansehen schon gutgeschrieben haben
// (S.ansGeb in ansGutschrift, Jahrgang ab S.jahr minus ANS_GEB_JAHRE). Fällt ein Jahrgang aus der Liste, könnte sein Wein wieder Ansehen bringen.
const ANS_GEB_JAHRE=2;
const ANSEHEN17={
  wein:{feder:[0,0,0],tafel:[0,0,0],qba:[0,1,2],kab:[0,1,2],sekt:[1,2,4],spat:[1,3,5],aus:[3,6,10],ba:[6,10,16],tba:[12,18,28],eis:[12,18,28]},
  reifeAb:90, reife:2, barrique:3, jh:2,
  alteReben:2,
  bund:[15,8,4],
  verfaelscht:25, faul:5,
  mosel:.1
};
PREISE.bund.forEach((p,i)=>p.ans=ANSEHEN17.bund[i]);   // Bundeswettbewerb Gold, Silber, Bronze (17.6.4.3), die Gegner behalten gAns
// Texte zum Ansehen (Bauplan 17.6.4 Annahmen 4, 8 und 10). (Regel 10).
const ANSEHEN17_TEXT={
  teile:{grund:'{wein}{pfl} {g}',pfl:['',' vom Premier Cru',' vom Grand Cru'],rt:'+{n} für den Reife-Treffer',ba:'+{n} für das Barrique',jh:'doppelt als Jahrhundertwein',mosel:'+{p} % an der Mosel'},
  meldung:' +{ans} Ansehen ({teile}).', schon:' Ansehen gab es für diesen Jahrgang und diese Stufe schon.',
  lehr:' Tafelwein und Kabinett vom jungen Weinberg bringen kein Ansehen. Das gibt es erst für bessere Weine und gepflegte Weinberge.',
  fenster:'⭐ +{ans} Ansehen', fensterKein:'kein Ansehen', fensterFeder:'bringt kein Ansehen',   // fensterFeder seit 17.9.7.5 (Maik 03.12.2026), seit 18.1.5.1 "bringt kein Ansehen" (bis dahin "dafür ist kein Ansehen nötig", gemeint war, dass er keins bringt)
  sekt:{allg:'Sekt bringt Ansehen, einmal je Weinberg und Jahrgang.',bringt:'Dieser Sekt bringt {ans} Ansehen, wenn er in den Sektkeller kommt.',
    schon:'Für diesen Sekt-Jahrgang hast du das Ansehen schon.'},
  alteReben:'Alte Reben: Deine Grand-Cru-Weinberge auf Terroir bringen ab jetzt jedes Jahr Ansehen, diesmal +{ans}.',
  faul:' {ans} Ansehen.'
};
// --- Kellerausbau (seit 17.6.5.1, Teil 1 Abschnitt 8, Teil 3 Abschnitt 4, Bauplan 17.6.5 Annahmen 1 bis 11) ---
// Die drei Stufen bleiben in KELLER_PREISE, KELLER_NAMEN, KELLER_WEIN und KELLER_RANG (oben), Stufe 2 heißt seit 17.6.5.1 Schatzkammer statt Großes Holzfass.
// EDELSTAHL_F: Ab Stufe 1 gibt es einen Tankraum so groß wie EDELSTAHL_F mal der Fassraum, nur für Lesen der Sekt- und Menge-Sorte (Teil 1 "verdoppelt die
//   normale Gärkapazität", Annahme 2). Er wächst mit jedem Fasskauf mit. Die Flaschenreife der Prädikatsweine kürzt weiter S.keller (lagerBasis, Annahme 3).
// SCHATZ_JE_JAHR, SCHATZ_JAHRE: je volles Lagerjahr in der Schatzkammer +15 % Preis, höchstens 5 Jahre, also +75 % (Teil 1, Annahmen 5 und 6).
// BARRIQUE_L: Barrique-Raum in Litern, so viel wie 2 Hektar (SPITZE_HA) der Spitzen-Sorte im Grand Cru tragen (Teil 1 "für ca. 1 Spitzenwein-Hang", Annahme 7):
//   2 ha mal 1.000 Reben (HA_REBEN) mal 0,9 (STUFE_MENGE Grand Cru bis 17.7.3, seit 17.7.4 1, der Raum bleibt) mal 4,44 l (Spitzen-Sorte) mal 1,1 (bestes Gebiet, ertragF) mal 1,15 (Terroir, BODEN_ST_MENGE)
//   gibt rund 10.100 l, gerundet 10.000 l, ohne Zufall des Jahres, Anschnitt und Laubschnitt. Stellschraube.
// BARRIQUE_PREIS: +15 % Preis für Wein aus dem Barrique (Teil 1, Teil 3 "Barrique-Priorität"), das Ansehen +3 steht in ANSEHEN17.barrique.
// Neue Werte, das Große Holzfass hatte keine eigene Wirkung außer KELLER_REIFE und der Mindestreife, die bleiben.
const KELLER17={
  EDELSTAHL_F:1,
  SCHATZ_JE_JAHR:.15, SCHATZ_JAHRE:5,
  BARRIQUE_L:10000, BARRIQUE_PREIS:.15
};
// Texte zum Kellerausbau (Bauplan 17.6.5 Annahmen 4, 6 und 10, Entwurf konzept17.html Schatzkammer Variante A). (Regel 10).
// stufe: Wirkung je Ausbaustufe in einer Zeile (Karte Kellerausbau). tank, barr: Zeilen am Fass-Balken der Kellerei. schatz: Karte, Mengen-Fenster und Meldungen.
const KELLER17_TEXT={
  stufe:['Doppelter Gärraum für Sekt und Menge-Sorte, Prädikatsweine 1 Monat früher reif','Ein Wein je Jahrgang lagert bis 5 Jahre, +15 % Wert je Jahr','Spitzenweine ab Auslese reifen im Barrique, +15 % Preis, +3 Ansehen'],
  tank:'Tank: {bel} von {ges} l', barr:'Barrique: {bel} von {ges} l', barrZ:' 🪵', schatzZ:' 💎',
  schatz:{titel:'Schatzkammer', klein:'1 Wein je Jahrgang', kleinZu:'Kellerausbau Stufe 2', zu:'Ab Rang {rang}', zuAusbau:'Mit Kellerausbau Stufe 2',
    hinFrei:'Platz für {jg} frei', hinLeer:'Noch kein Wein eingelagert', hinN:'{n} Weine lagern', hinEiner:'1 Wein lagert', hinFertig:'Ein Wein ist fertig gelagert',
    neu:'Neu: {name}', neuUnter:'{n} Flaschen, dein wertvollster Wein aus {jg}', ein:'Einlagern', knopf:'💎 Einlagern',
    zeit:'{n} Flaschen, {j} {jahr} gelagert, noch {rest} bis +{max} %', fertig:'{n} Flaschen, fertig gelagert, mehr geht nicht', holen:'Holen',
    regelT:'Regel', regel:'1 Wein ab Kabinett oder Sekt je Jahrgang, +{je} % Wert je Lagerjahr, höchstens {jahre} Jahre (+{max} %)',
    dazuT:'Dazu', dazu:'Weine, die im Keller reifen, gewinnen schneller an Wert',
    mengeTitel:'{name} in die Schatzkammer', mengeText:'Was du einlagerst, ruht dort bis zu {jahre} Jahre und gewinnt je volles Jahr {je} % an Wert, verderben kann es dort nicht. Den Rest verkaufst du wie immer. Danach ist der Jahrgang {jg} vergeben, auch für den Rest dieses Weins und auch, wenn du ihn später wieder holst.',
    mengeOk:'Einlagern', mengeInfo:'<b>{n} Flaschen</b>in die Schatzkammer, {rest} bleiben im Kellerbuch',
    geholt:'{name}: {n} Flaschen stehen wieder im Kellerbuch, unter Verkaufen, mit {p} % mehr Wert.', geholt0:'{name}: {n} Flaschen stehen wieder im Kellerbuch, unter Verkaufen. Für ein volles Lagerjahr hat es nicht gereicht, einen Aufschlag aus der Schatzkammer gibt es nicht.',
    lagernT:'Weine darin', flT:'Flaschen darin', wertT:'Wert heute', info:'In der Schatzkammer ruht je Jahrgang ein Wein ab Kabinett oder ein Sekt, so viele Flaschen du willst. Jedes volle Jahr bringt 15 % mehr Wert, höchstens fünf Jahre lang. Drinnen verdirbt nichts und nichts wird verkauft. Holen kannst du ihn jederzeit, nach fünf Jahren kommt er von selbst ins Kellerbuch.',
    vonSelbst:'{name}: Nach fünf Jahren in der Schatzkammer stehen {n} Flaschen wieder im Kellerbuch, unter Verkaufen, mit {p} % mehr Wert.'}
};
