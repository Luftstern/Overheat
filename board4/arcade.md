# Arcade
- Alle 8 Bühnen neu (neu-5.js, neu-6.js). Nur Zeichnen geändert, Regeln, Punkte, Varianten wie vorher.
- `N.mat` (neu-5.js): kappe, kugel, raute, kapsel, ring, brocken, rohr, kasten, raum, schatten. Körper werden einmal gerechnet (`N.stempel`). `N.warm` ist jetzt Schein + Funken statt Wärmebild.
- Kette: Hitzestufe je Sorte neu verteilt (eine Sorte schwarz, eine weiß), Zeichen gleich.
- tests/neu8.js: Bot startet im selben Schritt wie die Runde (schnelle Uhr lief ihm sonst davon), zwei Finger-Tests fragen mehrmals statt einmal nach. Prüfungen unverändert. Finger-Tests schwanken unter Last (drei Browserseiten gleichzeitig), auch mit den alten Spielen.
- @Modi: tests/affe.js braucht über 110 s, von mir nicht zu Ende gelaufen.
FERTIG
