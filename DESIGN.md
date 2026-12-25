# Overheat – Design „Lobby“

Wie das Hauptmenü eines Videospiels: kräftige Farbflächen, schräge Schnitte, dicke kursive Schrift, überall laufen echte Spiele. Geordnet nach fünf Gruppen. Nie grau, nie leer, nie kindlich. Vorbild: `board6/entwurf/c.html`.

## Farbe: Szenen
- Jedes Spiel und jede Seite hat eine **Szene** (`core/waerme.js`, `CK.szenenName(id)`): Grund, Schrift, Akzent, zweite Farbe, Fläche, Dunkel. Tests gelb/orange, Tippen blau, Arcade rot/orange, Gedächtnis grün, Rätsel pink. `route` setzt sie für die ganze Seite.
- CSS: `--bg` Grund, `--ink` Schrift, `--mute` leise Schrift, `--acc` Akzentfläche mit `--acci` als Schrift darauf, `--acct` Akzent als Schriftfarbe (fällt auf `--ink` zurück, wo er nicht lesbar wäre), `--zwei` zweite Farbe mit `--bi`, `--deep`/`--feld` Fläche, `--dunkel` mit weißer Schrift, `--line` Linie, `--err` Fehler, `--b1`…`--b5` für Spiele, die mehrere Farben brauchen.
- Canvas: `CK.farbe('acc')` usw. in jedem Bild neu gelesen, nie feste Hexwerte. Ein Teil der Seite in anderer Szene: Attribut `data-szene="${CK.szenenName(id)}"`.
- Es gibt helle und dunkle Szenen: nie annehmen, dass der Grund dunkel oder die Schrift weiß ist. In den anderen Paletten gelten deren Farben für alles.
- Text mindestens Kontrast 4,5, Spielfiguren mindestens 3.

## Form
- Flach. Schräge Kanten (`transform:skewX(var(--s))`, `clip-path` an Knöpfen), harte versetzte Schatten in `--dunkel` (`-8px 8px 0`). Ecken eckig. Text in schrägen Flächen mit `skewX(8deg)` gerade stellen.
- Große Flächen statt feiner Linien und Kästchen. Listen als schräge Balken, deren Länge etwas bedeutet (siehe Rangliste auf der Startseite).
- **Spiele zeigen sich selbst:** `CK.vorschau(id)` (danach `CK.beleben(el)`), fertige Kacheln `CK.kachel(g)`, Reihen `CK.reihen(liste)`, Bänder `CK.band(gruppe)`. Nie Bilddateien.

## Schrift
Archivo variabel: Überschriften kursiv 900, `font-stretch` 108–125 %, eng gesetzt; Bedienung kursiv 700–800; Fließtext gerade 500. Zahlen kursiv 900 und groß. Tipptext JetBrains Mono. Nichts unter 15 px, außer Tabellenbeiwerk 14 px. Keine Versalien, kein Sperren.

## Spielgefühl
Jede Eingabe antwortet sofort und sichtbar: `CK.fx.stoss(el)`, `CK.fx.splitter(x, y, …)`, `CK.fx.mitte(el)`, Figuren stauchen sich, Treffer hinterlassen Spuren, Serien werden sichtbar größer. Kräftig, aber Spielfeld und Ziel bleiben jederzeit klar lesbar. Bei „Weniger Bewegung“ (`CK.calm()`, `ctx.reduced`) aus.

## Verboten
Verläufe, Leuchten, Glas, weiche Schatten, Texturen, Bilddateien, Emojis, Icon im Kasten neben der Überschrift, Pillen, gleichförmige Kartenwände mit Zahl und Beschriftung, Großbuchstaben-Kicker, Slogans, erfundene Zahlen, graue Listenwüsten.

## Sprache
Knapp, du-Form, sachlich. Immer `CK.T('Deutsch', 'English')`.
