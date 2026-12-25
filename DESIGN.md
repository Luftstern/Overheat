# Overheat – Design „Übersicht“

Vorbild: `/mnt/project-files/overheat/design5/index.html`, Entwurf 1. Ein ruhiges Werkzeug wie Monkeytype: links immer die ganze Spieleliste, rechts das Spiel. Man sieht sofort, wo alles ist, und kann sofort loslegen. **Flach, ordentlich, wenig Farbe.**

## Farbe
- Flächen aus der Palette: `--bg` Seite, `--case` Leiste, `--deep` Fläche und Knopf, `--feld` Spielfeld, `--line` Linie, `--ink` Schrift, `--mute` leise Schrift.
- Genau eine Akzentfarbe `--acc` (Schrift darauf `--acci`). Sie zeigt, was gewählt ist, was gerade zählt oder was man drücken soll. Alle Spiele und Seiten nehmen dieselbe. Fehler `--err`.
- Nur wo ein Spiel verschiedene Farben zum Spielen braucht (Kette, Fallkörper, 2048, Leitungen, Farbfalle, Chart mit mehreren Reihen): `--b1` bis `--b5`.
- Canvas nimmt `CK.farbe('acc')` usw. oder `CK.stoff.*`, in jedem Bild neu gelesen, nie feste Hexwerte. Zwölf Paletten (`core/waerme.js`), alle dunkel.

## Form
- Flach. Keine Verläufe, kein Leuchten, keine Schatten, kein Glanz, keine 3D-Tasten, keine Texturen, keine Partikel, kein Bildschirmwackeln.
- **Keine Bilder**: keine Cover, keine Szenen, keine gerenderten Dinge. Hintergrund eines Spielfelds ist eine Farbe.
- Ecken 4 bis 8 px. Keine Karten und Kästchen um Texte: Ordnung machen Abstand, eine Linie (`1px solid var(--line)`), Listen und Tabellen (`.table`). Eine Fläche `--deep` oder `--feld` nur für Dinge, die man anfasst, und für Spielfelder.
- Spielfiguren und Körper sind einfache, klare geometrische Formen in einer Farbe, gut unterscheidbar vom Grund (Kontrast mindestens 3).

## Schrift
- Rubik 400 und 500 (700 nur Logo), getippter Text und Code Roboto Mono 400. Normale Groß- und Kleinschreibung, keine Versalien, kein Sperren.
- `h1` 28 px, `h2` 20 px, Text 15 bis 16 px, nichts unter 13 px. Große Zahl nur, wo sie das Ergebnis ist (höchstens etwa 120 px).
- Text links ausgerichtet; mittig nur im Spielfeld.

## Verboten
Alles, was nach Vorlage aussieht: Kachelwände, Kästchen mit Zahl und Label, riesige Überschriften, Slogans, Einleitungssätze ohne Inhalt, Icons in farbigen Feldern, Pillen, Emojis, Hitze- und Glut-Deko.

## Bewegung und Ton
Kurz und direkt (50 bis 160 ms), nur als Rückmeldung oder weil das Spiel sich bewegt. Dafür gibt es `CK.fx` (`art/fx.js`), nichts Eigenes bauen. `prefers-reduced-motion` und `CK.S.cfg.calm` beachten.

## Sprache
Knapp, du-Form, sachlich. Keine Ausrufe, Emojis, erfundenen Zahlen. Wörter wie Glut, Flamme, glühen, schmelzen nur als Eigenname eines Spiels oder Modus. Immer `CK.T('Deutsch', 'English')`.
