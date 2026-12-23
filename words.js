/* Wörter, Texte und Zeichen-Übungen. Alle Texte sind selbst geschrieben oder alte Sprichwörter.
   CK.words.de/en            häufige Wörter (auch Wortregen, Fabrik)
   CK.wordLevels.de/en       {leicht (= CK.words), mittel, schwer}
   CK.quotes.de/en           kurze und mittlere Texte in einer Liste (auch Rennen)
   CK.texts.de/en            {kurz, mittel, lang}
   CK.code.lua/js            einzelne Code-Zeilen (alte Übung), CK.symbols {sonder, regex} */
{
  const w = s => s.trim().split(/\s+/);
  CK.words = {
    de: w(`
der die und in den von zu das mit sich des auf für ist im dem nicht ein eine als auch es an werden aus er hat dass sie nach wird bei einer um am sind noch wie einem über einen so zum war
haben nur oder aber vor zur bis mehr durch man sein wurde sei wenn hatte kann gegen vom schon habe seine ihre dann unter wir soll ich eines jahr zwei diese dieser wieder keine seiner worden
will zwischen immer was sagte gibt alle seit muss doch jetzt drei neue damit bereits da ab ohne sondern selbst ersten nun etwa heute weil ihm menschen anderen rund ihn ende jedoch zeit uns
stadt geht sehr hier ganz erst wollen spiel haus schule freund wasser licht feuer wind baum straße himmel stern planet reise musik farbe tisch stuhl fenster tür garten blume vogel hund katze
pferd maus tastatur bildschirm rechner programm fehler lösung frage antwort wort satz buch seite bild film serie folge held gegner punkt level runde rekord finger hand kopf herz auge ohr
mund morgen abend nacht woche monat sommer winter frühling herbst regen schnee sonne mond wolke berg fluss meer insel strand wald wiese feld weg brücke zug auto rad flugzeug schiff motor
kraft energie strom gerät telefon nachricht brief karte geld preis markt laden brot käse apfel kuchen kaffee tee milch zucker salz küche zimmer treppe dach wand boden lampe uhr minute stunde
tag laufen gehen stehen sitzen liegen schlafen essen trinken lesen schreiben sprechen hören sehen denken lernen wissen verstehen finden suchen spielen gewinnen verlieren bauen machen bringen
holen nehmen geben zeigen helfen warten bleiben kommen fahren fliegen schwimmen springen werfen fangen öffnen schließen beginnen enden ändern groß klein lang kurz hoch tief breit schmal
schnell langsam leicht schwer hell dunkel warm kalt neu alt jung gut schlecht richtig falsch wichtig einfach schwierig ruhig laut leise bunt rot blau grün gelb schwarz weiß stark schwach
klug mutig freundlich lustig traurig glücklich müde wach hungrig fertig bereit offen voll leer sauber frei sicher möglich natürlich wirklich vielleicht manchmal oft selten nie überall
nirgendwo gestern plötzlich zusammen allein gleich später früher bald links rechts oben unten vorne hinten draußen drinnen dort hin her los nochmal gern lieber besser heiß reich arm eckig
süß sauer salzig bitter frisch froh böse nett dumm wild braun grau vier fünf sechs sieben acht neun zehn hundert tausend halb viel wenig genug alles nichts etwas jemand niemand jeder keiner
mutter vater bruder schwester eltern kind oma opa onkel tante cousin familie baby junge mädchen mann frau lehrer schüler klasse pause ferien heft stift tafel aufgabe note prüfung rechnen
üben glauben hoffen fühlen riechen reden rufen fragen antworten sagen tragen legen stellen setzen rennen fallen tanzen singen lachen weinen träumen kochen backen waschen putzen kaufen zahlen
sparen drücken ziehen malen basteln reisen teilen danken butter ei birne banane kirsche beere traube nuss eis suppe nudel reis fleisch fisch salat tomate gurke kartoffel zwiebel pfeffer
honig saft glas teller tasse messer gabel löffel topf pfanne ofen bad keller bett schrank spiegel decke kissen schlüssel tasche jacke hose hemd schuh socke mütze schal brille ring kette bein
fuß knie bauch rücken hals nase zahn haar haut blut platz bank post bahnhof kirche park kino theater museum hafen turm schloss dorf land staat welt erde luft sand stein holz metall gold
silber eisen papier glück angst liebe wut spaß freude ruhe streit frieden krieg recht pflicht regel plan ziel anfang mitte grund teil stück paar reihe kreis linie ecke form zahl name sprache
stimme ton lied bühne löwe tiger bär wolf fuchs hase igel frosch schlange biene käfer ente huhn kuh schaf ziege esel affe elefant wal hai krabbe muschel palme lava vulkan asche sturm blitz
donner nebel welle küste boot segel anker schatz pirat ritter könig hexe drache zauber`),
    en: w(`
the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time
up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look
before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become
here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few
small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system
set order eye plan run keep face fact group play stand increase early course change help line city put close case force meet once water upon war build hear light unite live every country
bring center let side try provide continue name certain power pay result question study woman member until far night always service away report something company week church toward start
social room figure nature though young less enough almost read include president nothing yet better big boy cost business value second why clear expect family complete act sense mind
experience art next near direct car law industry important girl god several matter usual rather per often kind among white reason action return foot care simple within love human along
appear doctor believe speak active student month drive concern best door hope example inform body ever least probable understand reach effect different idea whole control condition field
pass fall note special talk particular today measure walk teach low hour type carry rate remain full street easy yesterday sometimes soon later left behind inside outside together alone bad
fast slow loud quiet warm cold hot bright dark heavy soft hard strong weak rich poor empty round sweet sour bitter fresh tired awake happy sad angry nice smart brave wild calm red blue green
yellow black brown grey pink orange two three four five six seven eight nine ten hundred thousand half everything someone nobody mother father brother sister parent uncle aunt cousin baby
kid teacher class break pencil paper desk test grade learn practice smell listen shout answer sit lie jump fly swim dance sing laugh cry sleep dream eat drink cook bake wash clean buy save
search lose win shut push pull throw catch paint draw travel wait stay share thank bread butter cheese milk egg apple pear banana cherry berry grape nut cake ice soup rice meat fish salad
tomato potato onion sugar salt pepper honey tea coffee juice glass plate cup knife fork spoon pot pan oven kitchen bath roof wall floor stairs bed shelf lamp mirror clock blanket pillow key
bag jacket shirt shoe sock hat scarf glasses ring chain arm leg knee neck nose tooth hair skin blood square market shop bank station park cinema museum harbor tower castle village earth air
sand stone wood metal gold silver iron luck fear anger fun joy peace rule goal beginning middle piece pair row circle corner shape language voice sound song stage lion tiger bear wolf fox
rabbit mouse frog snake bee duck chicken cow sheep goat donkey monkey elephant whale shark crab shell palm lava volcano ash island storm flash thunder fog wave coast boat sail anchor
treasure map pirate knight king queen witch dragon magic river lake mountain hill forest tree flower grass leaf root seed garden farm bridge road train plane ship bike wheel engine phone
letter card photo picture video movie score record finger thumb screen keyboard button window table chair spring summer autumn winter morning evening weather rain snow wind sun moon star
cloud sky planet rocket robot`)
  };
  CK.wordLevels = {
    de: { leicht: CK.words.de, mittel: w(`
Abenteuer Abteilung Angebot Anleitung Antwort Apotheke Aufgabe Aufzug Ausflug Ausgabe Auskunft Ausstellung Bahnhof Badewanne Bedeutung Begleiter Behauptung Beispiel Beobachtung Berechnung
Bescheid Beschreibung Besucher Bevölkerung Bewegung Bibliothek Briefkasten Buchstabe Bundesland Dachboden Darstellung Denkmal Eigenschaft Einladung Einstellung Eisenbahn Entdeckung
Entfernung Entscheidung Entwicklung Erfahrung Erfindung Ergebnis Erinnerung Erlaubnis Ernährung Ersatzteil Erwartung Erzählung Fahrkarte Fahrrad Feiertag Fernseher Feuerwehr Flughafen
Forschung Fortschritt Freundschaft Frühstück Fußgänger Gebäude Geburtstag Gedächtnis Gegenstand Geheimnis Gelegenheit Gemeinde Gemüse Gerechtigkeit Geschenk Geschichte Geschwindigkeit
Gesellschaft Gesundheit Gewitter Gewohnheit Gitarre Grundlage Handschuh Haustier Herausforderung Hersteller Hindernis Hoffnung Industrie Jahreszeit Jugendliche Kaninchen Kartoffel Kenntnis
Kleidung Klimaanlage Kopfhörer Krankenhaus Kreuzung Landschaft Lautsprecher Lebensmittel Leistung Lieblingsfach Luftballon Mannschaft Marmelade Mehrheit Meinung Mitglied Mittelpunkt
Möglichkeit Nachbar Nachmittag Nachricht Nahrung Oberfläche Öffnung Ordnung Parkplatz Pfannkuchen Programm Quelle Rakete Rathaus Regenschirm Reihenfolge Reparatur Richtung Rucksack Sammlung
Schatten Schauspieler Schildkröte Schlagzeug Schmetterling Schneemann Schokolade Schraube Schreibtisch Schublade Schwierigkeit Sehenswürdigkeit Sicherheit Sommerferien Sonnenaufgang
Spaziergang Speisekarte Sprichwort Staubsauger Steckdose Straßenbahn Tabelle Taschenlampe Tastatur Temperatur Umgebung Umwelt Unfall Unterricht Unterschied Untersuchung Verbindung Verein
Vergangenheit Verkehr Verletzung Versammlung Versuch Vertrauen Verwandte Vogelnest Vorschlag Vorstellung Wahrheit Wasserfall Werkzeug Wettbewerb Wirklichkeit Wissenschaft Wohnung Wörterbuch
Zahnbürste Zeichnung Zeitung Zentrum Zufall Zukunft Zuschauer Zustimmung abholen anfangen ankommen aufräumen ausprobieren beantworten bedeuten behalten beobachten berühmt beschreiben
besonders bestimmt bewegen bezahlen dankbar deutlich ehrlich eigentlich endlich entdecken entscheiden erinnern erklären erreichen erzählen fleißig freiwillig gefährlich gemeinsam gemütlich
gewöhnlich höflich interessant irgendwann jedenfalls künstlich lebendig menschlich nachdenken neugierig nützlich pünktlich regelmäßig schließlich selbstständig sorgfältig spannend
tatsächlich trotzdem überraschen ungefähr unterwegs verändern vergessen vergleichen verschieden versprechen vollständig vorbereiten vorsichtig wahrscheinlich wiederholen wunderbar zerbrechen
ziemlich zuverlässig zurückkehren`), schwer: w(`
Achterbahnfahrt Algorithmus Allgemeinwissen Anführungszeichen Anziehungskraft Arbeitsgemeinschaft Asphalt Asymmetrie Atmosphäre Aufmerksamkeit Ausrufezeichen Bekanntmachung Betriebssystem
Bewässerungsanlage Bezirksbürgermeister Blitzableiter Bruchrechnung Bundesjugendspiele Chamäleon Charakteristik Chirurgie Choreografie Christbaumschmuck Chrysantheme Dampfschifffahrt
Datenverarbeitung Dinosaurierskelett Durchschnittswert Einfühlungsvermögen Elektrizitätswerk Enzyklopädie Erdbebenforschung Erdgeschichte Ersatzschlüssel Eukalyptus Experimentierkasten
Fahrradschlauch Fernbedienung Feuerwehrschlauch Flüssigkeitsthermometer Fotosynthese Freizeitbeschäftigung Fremdsprachenunterricht Fußballweltmeisterschaft Gänseblümchen Gebirgsquelle
Gedankenexperiment Gemüsesuppentopf Geschwindigkeitsbegrenzung Gleichgewichtssinn Grundstückseigentümer Haustürschlüssel Hochgeschwindigkeitszug Hubschrauberlandeplatz Hypothese Hypotenuse
Identität Impfstoffentwicklung Industrialisierung Jahrhundertwende Jahrmarktsbude Kaffeemaschine Katastrophenschutz Kernspaltung Kettenreaktion Kirschblütenzweig Klarinettenspieler
Knallbonbon Kompassnadel Kontinentalplatte Kreiszylinder Kugelschreiber Labyrinth Landesgartenschau Lavendelblüte Lebensversicherung Leuchtturmwärter Lieblingsbeschäftigung Luftfeuchtigkeit
Mikroorganismus Mikroskop Mineralwasserflasche Mississippidampfer Mitternachtssonne Mundharmonika Muskelkater Nachthimmelfotografie Naturkatastrophe Naturwissenschaft Niederschlagsmenge
Nussknacker Oberflächenspannung Orchideenzüchter Orthografie Paradoxon Parallelogramm Pfefferkuchenhaus Pharaonengrab Physikunterricht Planetensystem Produktentwicklung Psychologie
Pyramidenspitze Quadratwurzel Quarzkristall Quecksilber Querflötenspielerin Quizmaster Rechtschreibprüfung Regenbogenforelle Reißverschluss Rettungsschwimmer Rhabarberkuchen Rhinozeros
Rhythmus Rückwärtsgang Satellitenschüssel Schachweltmeister Scheibenwischer Schifffahrtsmuseum Schlittschuhläufer Schneeflöckchen Schokoladenpudding Schornsteinfeger Schreibmaschine
Schwerelosigkeit Schwimmbadbesucher Seismograf Silbenrätsel Sprachwissenschaft Stoffwechsel Straßenverkehrsordnung Streichholzschächtelchen Synchronschwimmen Szenenwechsel Tausendfüßler
Teleskop Theaterstück Thermosflasche Treibhauseffekt Trapezkünstler Überschwemmung Umweltverschmutzung Unabhängigkeit Unterseeboot Unwahrscheinlichkeit Verantwortung Verkehrsknotenpunkt
Verschlüsselung Verständigung Vogelspinnenterrarium Waschmaschine Wahrscheinlichkeitsrechnung Wechselstrom Weltraumteleskop Wettervorhersage Widerspruch Windschutzscheibe Wissenschaftlerin
Xylophon Zahnradgetriebe Zeitverschiebung Zirkuszelt Zitronensäure Zwetschgenkuchen Zwillingsbrüder Zylinderkopf Zypresse abstrahieren asynchron authentisch beeinträchtigen berücksichtigen
charakteristisch chronologisch desinfizieren diskutieren dreidimensional effizient experimentieren funktionsfähig gegensätzlich gewissenhaft hypothetisch improvisieren jahrhundertelang
katastrophal komplementär kontinuierlich konzentrieren mathematisch mikroskopisch missverstehen nachvollziehbar nichtsdestotrotz philosophisch programmieren quadratisch quietschen
rekonstruieren rhythmisch schlussfolgern symmetrisch systematisch theoretisch transportieren überdurchschnittlich ununterbrochen unverzüglich veröffentlichen verschlüsseln verwechseln
vierundzwanzig vollautomatisch wissbegierig zeitgenössisch zusammenfassen zwischenmenschlich zylindrisch`) },
    en: { leicht: CK.words.en, mittel: w(`
adventure agreement airport ambulance ancient announce apartment appearance argument arrival artist assistant attention audience available balance bathroom beautiful behavior belief benefit
bicycle birthday borrow breakfast brilliant broken building butterfly calendar camera campfire carefully carpenter celebrate ceiling century challenge champion character chocolate citizen
climate collect comfortable community compare competition complain computer concert confident connect container conversation copper costume creative creature crowded culture curious customer
dangerous daughter decision decorate delicious deliver departure describe desert dictionary difficult dinosaur direction disappear discovery discuss disease distance document education
electric elevator emergency employee encourage entrance envelope environment equipment escape especially evidence examine excellent exchange exercise expensive experiment explain explore
express factory familiar famous fantastic favorite festival fiction firework flashlight foreign fortune forward freedom frequently friendship furniture generous gentle geography giraffe
government grandmother gravity guitar habit hallway handwriting harvest headphones healthy helicopter historical holiday homework hospital imagine immediately impossible improve incredible
independent injury insect instead instrument intelligent interesting interview invention invisible invitation jewelry journey jungle kangaroo kingdom knowledge ladder laughter lawyer
lightning literature location machine magazine manager material medicine memory message microphone midnight million mistake modern moment monster motorcycle movement musician mystery
national natural necessary neighbor nervous newspaper normal notebook obvious occasion octopus opinion opposite ordinary organize original package painting parachute passenger patient
pattern penguin perfect performance personal pineapple pleasure poisonous polite popular position postcard practical prepare prevent principal prisoner private probably professor promise
pronounce protect proud purpose puzzle quality quarter railway rainbow realize receive recipe recognize recycle remember repair replace represent request rescue restaurant reward sandwich
satellite scientist secretary separate serious shoulder signature silence similar skeleton society soldier solution southern spaceship spectacular squirrel statement stomach strange strength
structure successful suddenly suggest sunflower supermarket surface surprise survive swimming telephone telescope temperature terrible theater therefore thirsty thunderstorm tomorrow
tournament traffic translate transport trouble umbrella underground universe unusual upstairs useful vacation valuable vegetable vehicle victory violin visitor volunteer waterfall weekend
whisper wonderful workshop`), schwer: w(`
abbreviation accommodate accomplishment accuracy achievement acknowledge acquaintance acquisition adolescent aerodynamic algorithm ambiguous amphibian anniversary anonymous apocalypse
apparatus appreciation approximately archaeology architecture asthma asymmetrical asynchronous atmosphere authentic authorization autobiography awkward bankruptcy benevolent biodiversity
bureaucracy camouflage carbohydrate catastrophe chameleon characteristic chlorophyll choreography chrysanthemum circumference claustrophobia coincidence colleague commemorate commissioner
committee comprehensive conscientious consciousness consequence constellation contemporary controversial correspondence counterfeit cryptography curriculum cylindrical definitely dehydration
denominator deteriorate dilemma disappointment disastrous discipline distinguish earthquake eccentric ecosystem electromagnetic embarrassment encyclopedia enthusiastic entrepreneur
equilibrium exaggerate exhaustion exhilarating existence extraordinary extraterrestrial fluorescent fulfillment gymnasium handkerchief harassment heterogeneous hierarchy hippopotamus
hydraulic hygiene hypothesis hypothetical idiosyncrasy immeasurable imperceptible inconvenience independence indispensable infrastructure initialize insufficient intelligence intermediate
irresistible jeopardize juxtaposition kaleidoscope kindergarten labyrinth legitimate leisure liaison lieutenant lightweight liquefy maintenance maneuver manufacturer mathematician mechanism
mediterranean metamorphosis metropolitan microorganism millennium miniature miscellaneous mischievous mnemonic multiplication mysterious negotiation nevertheless notwithstanding nutritious
occasionally occurrence onomatopoeia orchestra ornithology parallelogram paraphernalia parliament perpendicular perseverance pharmaceutical phenomenon philosophical photosynthesis physicist
picturesque playwright pneumonia possession precipitation prejudice prestigious privilege probability procrastinate pronunciation psychology pterodactyl questionnaire quizzical
recommendation refrigerator rehearsal reminiscent renaissance representative responsibility resurrection rhinoceros rhubarb rhythm sabotage sarcophagus schedule seismograph semiconductor
simultaneously sophisticated soliloquy spontaneous stethoscope straightforward strengthen subconscious subterranean surveillance susceptible symmetrical synchronize synonymous temperamental
thermodynamics thoroughly threshold tranquility transformation triangulation tyrannosaurus ubiquitous unanimous unbelievable unconventional unforgettable unnecessary unprecedented
vaccination vacuum ventriloquist verification versatile veterinarian vicious vocabulary volcanologist vulnerable wavelength weightlessness whimsical withdrawal xylophone yacht zealous
zoology`) }
  };
  CK.quotes = {
    de: [
      "Übung macht den Meister, aber nur, wenn man auch aus seinen Fehlern lernt.",
      "Wer anderen eine Grube gräbt, fällt selbst hinein.",
      "Morgenstund hat Gold im Mund, sagt jeder, der gerade nicht müde ist.",
      "Der Apfel fällt nicht weit vom Stamm, außer der Baum steht am Hang.",
      "Was du heute kannst besorgen, das verschiebe nicht auf morgen.",
      "Viele Köche verderben den Brei, doch viele Tester retten das Spiel.",
      "Es ist noch kein Meister vom Himmel gefallen, aber viele sind drangeblieben.",
      "Langsam und fehlerfrei zu tippen bringt dich weiter als schnell und schlampig, denn jede Korrektur kostet mehr Zeit als ein ruhiger Anschlag.",
      "Ein gutes Spiel ist leicht zu lernen und schwer zu meistern. Der erste Erfolg kommt nach Sekunden, der nächste erst nach vielen Runden.",
      "Lass die Finger auf der Grundreihe liegen und schau auf den Bildschirm. Am Anfang fühlt sich das langsam an, nach ein paar Wochen willst du nie wieder zurück.",
      "Der Computer rechnet nur damit, dass der Strom aus der Steckdose kommt. Alles andere muss ihm jemand sagen.",
      "Reden ist Silber, Schweigen ist Gold, und Speichern vor dem Bosskampf ist unbezahlbar."
    ],
    en: [
      "Practice makes perfect, but only if you slow down and learn from your mistakes.",
      "The quick brown fox jumps over the lazy dog while the cat watches.",
      "Actions speak louder than words, and tests speak louder than comments.",
      "A journey of a thousand miles begins with a single step.",
      "You cannot judge a book by its cover, but you can judge a keyboard by its sound.",
      "Good games are easy to learn and hard to master. The first win takes seconds, the next one takes many rounds.",
      "Keep your fingers on the home row and your eyes on the screen. It feels slow at first, and then one day it does not.",
      "Where there is a will, there is a way, and sometimes there is even a shortcut."
    ]
  };
  CK.texts = {
    de: { kurz: [
      "Wer langsam übt, tippt am Ende schneller als alle anderen.",
      "Die Möwe klaut Pommes und schaut dabei völlig unschuldig.",
      "Im Keller brummt der Kühlschrank ein Lied, das niemand kennt.",
      "Heute regnet es so stark, dass sogar die Enten Pause machen.",
      "Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich.",
      "Mein Wecker und ich sind morgens selten einer Meinung.",
      "Der letzte Keks gehört immer dem, der zuerst fragt.",
      "Unter dem Asphalt bleibt es warm, auch wenn die Nacht längst kalt ist.",
      "Kein Wind, keine Wellen, nur ein kleines Boot und viel Zeit.",
      "Der Papagei kann drei Sprachen, sagt aber überall nur Hallo.",
      "Wer den Fehler findet, darf ihn auch reparieren.",
      "An der Kreuzung gibt es eine Ampel, und nachts blinkt sie nur gelb.",
      "Der Wasserkocher braucht drei Minuten, die letzte dauert am längsten.",
      "Der Bus kam zu früh, und genau deshalb kam ich zu spät."
    ], mittel: [
      "Der Prozessor lief jeden Abend auf Volllast. Der Lüfter wurde laut, die Temperatur stieg, und trotzdem ging nie auch nur ein einziges Bild verloren.",
      "Eine Wärmebildkamera sieht kein Licht, sondern Strahlung. Je wärmer eine Fläche ist, desto mehr davon gibt sie ab, auch in völliger Dunkelheit.",
      "Mein Opa repariert alte Radios. Er sagt, jedes Gerät erzählt eine Geschichte, man muss nur lange genug am richtigen Knopf drehen.",
      "In der großen Pause tauschten wir Brote, Karten und Gerüchte. Am Ende hatte ich ein Käsebrot, zwei Drachen und keine Ahnung, was davon stimmte.",
      "Ein gutes Passwort ist lang, einmalig und langweilig zu erraten. Der Name deines Hundes ist nichts davon, auch wenn er ein sehr guter Hund ist.",
      "Der Bauplan passte auf eine Serviette. Trotzdem brauchten wir drei Wochenenden, vier Rollen Klebeband und die Geduld meiner Schwester, bis das Floß schwamm.",
      "Nachts klingt das Haus anders. Die Treppe knackt, die Heizung gluckert, und irgendwo tippt jemand ganz leise noch eine letzte Nachricht.",
      "Auf dem Markt roch es nach Zimt, Fisch und nassem Pflaster. Eine Frau verkaufte Orangen und verschenkte zu jeder Tüte einen schlechten Witz.",
      "Wer programmiert, sucht oft eine Stunde nach einem fehlenden Zeichen. Wer es findet, lacht kurz, flucht leise und schreibt dann weiter.",
      "Schildkröten können sehr alt werden. Vielleicht liegt es daran, dass sie nie rennen, selten streiten und ihr Zuhause immer dabeihaben.",
      "Der Zug hielt mitten im Feld. Zehn Minuten lang sahen alle aus dem Fenster, und plötzlich unterhielten sich Leute, die sich gar nicht kannten.",
      "Beim ersten Versuch fiel der Kuchen zusammen, beim zweiten brannte er an. Den dritten haben wir gegessen, bevor jemand ein Foto machen konnte."
    ], lang: [
      "Vor vielen Jahren gab es im Tal nur einen einzigen Weg, und der führte rund um den Berg. Wer jemanden besuchen wollte, musste sich entscheiden: links herum am Fluss entlang oder rechts herum durch den Wald. Die einen schworen auf das Wasser, die anderen auf den Schatten. Irgendwann baute ein Mädchen eine Bank genau an die Stelle, an der sich beide Wege trafen. Seitdem kommen alle ein wenig später an, aber niemand beschwert sich mehr.",
      "Schnell tippen lernt man nicht mit den Fingern, sondern mit dem Kopf. Am Anfang denkst du an jeden einzelnen Buchstaben und suchst ihn mit den Augen. Nach einer Weile merkst du dir kleine Gruppen, zum Beispiel die Endungen, die ständig vorkommen. Später denkst du nur noch an ganze Wörter, und die Hände erledigen den Rest. Deshalb hilft es, jeden Tag zehn Minuten zu üben und dabei sauber zu bleiben, statt einmal in der Woche zu hetzen.",
      "Das alte Kino am Hafen hatte nur sechzig Plätze und einen Projektor, der bei jedem Film mindestens einmal stehen blieb. Dann ging das Licht an, der Besitzer kam mit einer Leiter, und alle warteten geduldig. In diesen Pausen wurde geredet, geraten und gewettet, wie die Geschichte wohl ausgeht. Als später ein neues Gerät kam, lief alles ohne Störung. Viele sagten, der Ton sei jetzt besser. Aber die Pausen haben sie trotzdem vermisst.",
      "Im Jahr 1800 lenkte der Astronom Wilhelm Herschel Sonnenlicht durch ein Prisma und hielt Thermometer in die einzelnen Farben. Vom blauen zum roten Ende stieg die Temperatur an. Dann legte er ein Thermometer neben das Rot, dorthin, wo gar kein Licht mehr zu sehen war. Ausgerechnet dort wurde es am wärmsten. So fand er eine Strahlung, die niemand sehen kann. Heute heißt sie Infrarot, und jede Wärmebildkamera arbeitet damit.",
      "Unser erstes eigenes Spiel bestand aus einem roten Quadrat, das vor einem blauen Quadrat weglief. Es gab keine Musik, keine Punkte und nach zwei Minuten einen Absturz. Trotzdem spielten wir es den ganzen Nachmittag. Danach bauten wir eine Mauer ein, dann einen Schlüssel, dann ein zweites Level. Jede Änderung machte etwas anderes kaputt, und jede Reparatur brachte uns etwas Neues bei. Das rote Quadrat gibt es heute noch. Es heißt inzwischen Bernd und trägt einen Hut.",
      "Wer früh am Strand ist, sieht Dinge, die mittags längst verschwunden sind. Die Spuren der Vögel laufen kreuz und quer durch den feuchten Sand, dazwischen liegen Muscheln, Holzstücke und manchmal eine Flasche ohne Nachricht. Das Wasser zieht sich zurück und lässt kleine Seen übrig, in denen Garnelen warten. Man hört nur Wellen und den eigenen Atem. Dann kommt der erste Hund angerannt, springt mitten hinein, und der Tag beginnt für alle.",
      "Eine Tastatur wirkt einfach, aber in ihr steckt viel Technik. Unter jeder Taste schließt sich beim Drücken ein Kontakt. Ein kleiner Chip fragt viele Male in der Sekunde ab, welche Kontakte gerade geschlossen sind, und schickt eine Nummer an den Computer. Erst dort wird entschieden, welcher Buchstabe daraus entsteht. Darum kann dieselbe Taste in einem Land ein Z und in einem anderen ein Y sein, obwohl der Finger immer dieselbe Stelle trifft."
    ] },
    en: { kurz: [
      "Slow practice today makes fast fingers tomorrow.",
      "The seagull stole my chips and looked completely innocent.",
      "My alarm clock and I rarely agree in the morning.",
      "The last cookie belongs to whoever asks first.",
      "Pack my box with five dozen jugs of warm orange juice.",
      "The road stays warm long after the night has turned cold.",
      "The parrot speaks three languages and says hello in all of them.",
      "No wind, no waves, just a small boat and plenty of time.",
      "Whoever finds the bug is also allowed to fix it.",
      "The crossing has one traffic light, and at night it only blinks.",
      "The kettle takes three minutes, the last one the longest.",
      "The bus came too early, which is exactly why I was late.",
      "Even the ducks took a break from the rain today.",
      "Somebody left the window open, and now the cat has a plan."
    ], mittel: [
      "The processor ran at full load every evening. The fan got loud, the temperature climbed, and still not a single frame was ever lost.",
      "A thermal camera does not see light, it sees radiation. The warmer a surface is, the more of it the surface gives off, even in complete darkness.",
      "My grandfather repairs old radios. He says every one of them has a story to tell if you keep turning the right knob for long enough.",
      "At lunch we traded sandwiches, cards and rumors. In the end I had some cheese, two dragons and no idea which of the stories were true.",
      "A good password is long, unique and boring to guess. The name of your dog is none of those things, even if he is a very good dog.",
      "The plan fit on a paper napkin. We still needed three weekends, four rolls of tape and all of my sister's patience before the raft could float.",
      "The house sounds different at night. The stairs creak, the pipes hum, and somewhere someone is quietly typing one last message.",
      "The market smelled of cinnamon, fish and wet stone. A woman sold oranges and gave away one terrible joke with every bag.",
      "Programmers can spend an hour looking for one missing character. When they find it, they laugh, sigh and get straight back to work.",
      "Turtles can live for a very long time. Maybe it is because they never rush, rarely argue and always have their home with them.",
      "The train stopped in the middle of a field. For ten minutes everyone looked out of the window, and strangers suddenly began to talk.",
      "The first cake collapsed and the second one burned. We ate the third before anyone had the chance to take a picture of it."
    ], lang: [
      "Many years ago there was only one road in the valley, and it went all the way around the mountain. If you wanted to visit someone, you had to choose: left along the river or right through the forest. Some people swore by the water, others by the shade. One day a girl built a bench at the exact spot where both ways met. Since then everybody arrives a little later than planned, but nobody complains about it anymore.",
      "You do not learn to type fast with your fingers. You learn it with your head. At first you think about every single letter and look for it on the keys. After a while you remember small groups, such as the endings that show up all the time. Later you only think in whole words, and your hands take care of the rest. That is why ten calm and careful minutes every day will help you more than one long rush at the end of the week.",
      "The old cinema by the harbor had sixty seats and a projector that stopped at least once in every film. Then the lights came on, the owner walked in with a ladder, and everyone waited. During those breaks people talked, guessed and placed small bets on how the story would end. When a new machine arrived, everything ran without a problem. Many said that the sound was better now. But they still missed the breaks.",
      "In the year 1800 the astronomer William Herschel sent sunlight through a prism and held thermometers in the separate colors. The temperature rose from the blue end to the red end. Then he placed a thermometer next to the red, where no light could be seen at all. That turned out to be the warmest spot. He had found a kind of radiation that nobody can see. Today we call it infrared, and every thermal camera works with it.",
      "Our first game was a red square that ran away from a blue square. There was no music and no score, and after two minutes it crashed. We still played it all afternoon. Then we added a wall, then a key, then a second level. Every change broke something else, and every repair taught us something new. The red square is still around today. By now his name is Bernard, and he wears a hat.",
      "If you go to the beach early, you see things that are gone by noon. Bird tracks run across the wet sand, and between them lie shells, bits of wood and sometimes a bottle without a message. The water pulls back and leaves small pools where tiny shrimp are waiting. All you can hear is the waves and your own breath. Then the first dog comes running, jumps right into the middle of it, and the day begins for everyone.",
      "A keyboard looks simple, but there is a lot going on inside. When you press a key, a contact closes under it. A small chip checks many times per second which contacts are closed and sends a number to the computer. Only there is it decided which letter appears. That is why the same key can be a Z in one country and a Y in another, even though your finger lands on exactly the same spot."
    ] }
  };
  for (const l of ['de', 'en']) CK.quotes[l].push(...CK.texts[l].kurz, ...CK.texts[l].mittel);
  CK.code = {
    lua: [
      "local Players = game:GetService(\"Players\")",
      "local part = Instance.new(\"Part\")",
      "part.Position = Vector3.new(0, 10, 0)",
      "for i = 1, 10 do print(i) end",
      "if player.Character then return end",
      "task.wait(0.5)",
      "local function add(a, b) return a + b end",
      "part.Touched:Connect(onTouch)",
      "player.leaderstats.Coins.Value += 1",
      "local speed = math.random(16, 32)",
      "while true do task.wait(1) end",
      "table.insert(items, \"Sword\")",
      "for _, p in Players:GetPlayers() do",
      "humanoid.Health -= 25",
      "local x = workspace:FindFirstChild(\"Door\")"
    ],
    js: [
      "const list = [1, 2, 3];",
      "list.map(n => n * 2);",
      "function add(a, b) { return a + b; }",
      "if (!user) return null;",
      "document.querySelector(\"#app\");",
      "const res = await fetch(url);",
      "for (let i = 0; i < 10; i++) {}",
      "client.on(\"messageCreate\", handler);",
      "export default { name: \"ping\" };",
      "let score = Math.max(0, best);",
      "const { id, name } = player;",
      "setTimeout(() => start(), 500);"
    ]
  };
  CK.symbols = {
    sonder: [
      "#1",
      "(a)",
      "[0]",
      "{x}",
      "<b>",
      "\"ok\"",
      "'c'",
      "a+b",
      "a-b",
      "a*b",
      "a/b",
      "x=1",
      "!=",
      "==",
      "===",
      ">=",
      "<=",
      "&&",
      "||",
      "!x",
      "?:",
      "::",
      "->",
      "=>",
      "...",
      "@me",
      "$5",
      "50%",
      "7&",
      "a_b",
      "__x__",
      "/**",
      "*/",
      "//",
      "\\",
      "~/..",
      "*.js",
      "./a",
      "[]",
      "{}",
      "()",
      "();",
      "});",
      "];",
      "},",
      "\"\":",
      "${i}",
      "#fff",
      "&x",
      "*p",
      "i++",
      "--i",
      "+=",
      "-=",
      "**",
      "??",
      "?.",
      "|",
      "^",
      "~",
      "`",
      "a@b.c",
      "c:\\",
      "<!--",
      "-->",
      "</p>",
      "#!",
      "1/2",
      "3*4",
      "(2+3)",
      "[1,2]",
      "{a:1}",
      "$_",
      "@2x",
      "100%",
      "$9.99",
      "&",
      "*",
      "+",
      "="
    ],
    regex: [
      "^\\d+$",
      "\\w+@\\w+",
      "[a-z]+",
      "(foo|bar)",
      "^https?://",
      "\\s*",
      "[^\"]*",
      "\\.png$",
      "\\d{2,4}",
      "^#[0-9a-f]{6}$",
      "(?:ab)+",
      "\\bcat\\b",
      "[A-Z]\\w*",
      "^\\s+|\\s+$",
      "(\\d+)-(\\d+)",
      ".*?",
      "[\\w.-]+",
      "(?=.*\\d)",
      "\\/\\*.*\\*\\/",
      "^$",
      "[01]?\\d",
      "\\(\\d+\\)",
      "(?<year>\\d{4})",
      "^\\+?\\d+$",
      "<[^>]+>",
      "\\$\\{\\w+\\}",
      "(a|e|i|o|u)",
      "\\n{2,}",
      "[^\\s,;]+",
      "^[\\w-]{3,16}$",
      "\\\\",
      "(?!\\.)",
      "\\u00e4",
      "^(\\w)\\1$"
    ]
  };
}
