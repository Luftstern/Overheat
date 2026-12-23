# Overheat – Design

Vorbild: `design/muster.png`. Die Seite ist eine Wärmebildkamera: Ruhendes ist kalt und dunkel, Berührtes wird warm. **Farbe heißt Hitze, Hitze heißt Leistung.** Alles andere ist Schwarz, Weiß, Grau.

## Farbe
- Nur `CK.heat(v)`, `CK.heatText(v)` (für Text, immer lesbar) mit v = Wert / Rekord bzw. Richtwert, oder die Tokens `--h0 … --h5`, `--acc` (aktiv, h4), `--heiss` (kälteste lesbare Stufe), `--skala` (Verlauf, nur für Balken).
- Neutral: `--bg --ink --mute --line --deep --c2 --c3`, stärkster Kontrast `--weiss`. Nie feste Farben schreiben: Die helle Palette „Black Hot“ dreht alles um.
- Fehler sind kalt (`--err`) und immer durch- oder unterstrichen. Ausnahme von der einen Skala: Farbton und Farbfalle, dort sind Farben die Aufgabe.
- Zehn Paletten = Themes (`html[data-set]`, Werte in `core/waerme.js` und `style.css`). Textkontrast mindestens 4,5.

## Schrift
- `Archivo` (`--ui`): Text normal breit, Überschriften und Zahlen `font-stretch:115%`, 700, eng. `Martian Mono` (`--mono`, 87 %): getippter Text, Code, Messwerte in Spielen.
- `font-stretch` immer nach der Kurzform `font:` setzen. Eine riesige Zahl pro Ansicht. Normale Groß- und Kleinschreibung.

## Aufbau
- Keine Karten, Rahmen, Schatten, Pillen. Ordnung durch Ausrichtung, Abstand, Schriftgröße und einzelne 1-px-Linien. Listen sind Zeilen oder Tabellen. Radien 0 bis 4 px.
- Eine Hauptaktion je Ansicht: weiße Fläche (`.btn.go`). Der Rest ist Text, grau, bei Hover hell, aktiv heiß.
- Spiele: Bühne ohne Rahmen, Körper sind Kreis, Quader oder Linie. Ziel und Gefahr unterscheiden sich auch ohne Farbe (gefüllt, Umriss, Form). Spuren und Aufprall über `CK.waerme(canvas)`.
- Keine Figuren, Tiere, Landschaft, kein Glas, kein Neon, kein Verlauf in Schrift, keine Technik-Deko.

## Bewegung und Ton
- 80 bis 200 ms, ease-out, kein Überschwingen. Wärme kühlt von selbst aus, danach steht alles still. `prefers-reduced-motion` und `CK.S.cfg.calm` beachten.
- Töne kurz, trocken, tief (`core/sound.js`). Musik ist ein leiser Puls, der mit der Hitzeleiste dichter wird.

## Sprache
Knapp, du-Form, sachlich. Keine Ausrufe, Witze, Emojis, Slogans, erfundenen Zahlen. Immer `CK.T('Deutsch', 'English')`.
