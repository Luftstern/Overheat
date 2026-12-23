# Overheat – Design „Nacht“

Vorbild: `design/nacht.png`. Nachts am Schreibtisch läuft eine schwarze mechanische Tastatur heiß. Alles sind matte schwarze Körper, die im Spiel anfangen zu glühen. **Bilder, Körper, Licht, große Schrift.** Keine Seite besteht nur aus grauem Text.

## Farbe
- Grund `--bg` fast schwarz, Schrift `--ink`, `--mute`, stärkster Kontrast `--weiss`, Linien `--line`. Farbe kommt immer von etwas Glühendem, nie als Deko-Fläche.
- Jeder Bereich hat seine Flamme: Tippen Glut, Klicken Gas, Reflexe Lithium, Denken Kupfer. `html[data-zone]` setzt sie für die Seite, `.fl-type .fl-click .fl-reflex .fl-mind` für einzelne Teile.
- Tokens `--h0` (kalt) bis `--h5` (heiß), `--acc` für Text, `--skala` für Balken. In JS `CK.flamme(zone)`, `CK.heat(v)`, `CK.heatText(v)`. Nie feste Glutfarben: Themes (`html[data-set]`, zehn Stück, alle dunkel) tauschen sie. Werte stehen in `style.css` und `core/waerme.js`, bitte gleich halten.
- Schrift auf glühenden Flächen ist dunkel (`--acci`, `#140806`). Textkontrast mindestens 4,5, bei großen Zahlen 3.
- Fehler sind kalt (`--err`) und immer auch an Form oder Strich zu erkennen. Farbton und Farbfalle dürfen echte Farben zeigen.

## Schrift
- `--display` Big Shoulders 800/900: Überschriften in Versalien, sehr groß und eng, und große Zahlen. `--ui` Instrument Sans: Text. `--mono` Martian Mono: getippter Text und Code. Nichts unter 13 px.

## Körper
- `.taste` ist der Grundkörper: `.an` glüht, `.hell` weiße Kappe, `.down` gedrückt, Höhe `--t`. `.btn` ist dieselbe Taste in flach, `.btn.go` glüht und kommt einmal je Ansicht vor, `.btn.ghost` ist reiner Text. `.opt` ist eine Schale mit Tasten.
- Bilder: `.kachel` (Cover mit Name), `.cover` 3:4, `.modbild` 16:9, Profilbild `.av`. Gebaut werden sie mit `CK.kachel`, `CK.cover`, `CK.modusBild`, `CK.avatar`. Neue Bilder entstehen in `tools/kunst`.
- Canvas: `CK.stoff.block/quader/kugel/schein/boden`. Licht kommt von links oben, Heißes wirft Schein auf seine Umgebung. Kein `shadowBlur`, kein CSS-`filter` in laufenden Spielen.
- Hinter der Seite liegen kühles Streulicht und unten der Schein des Bereichs (`#glut`). Er wird im Spiel mit der Hitzeleiste stärker.

## Verboten
Regenbogen-RGB, Neonröhren-Schrift, Verlauf in Schrift, Glas-Karten, Pillen, gleichförmige Kästchen mit Zahl und Label, Technik-Deko, Emojis, Gesichter, Figuren, Icons in runden Farbfeldern, gesperrte Mini-Überschriften.

## Bewegung und Ton
- Taste runter in 50 ms, Treffer glühen auf und kühlen in 300 bis 600 ms ab, sonst kurz und direkt. Danach steht alles still. `prefers-reduced-motion` und `CK.S.cfg.calm` beachten.
- Töne sind eine mechanische Tastatur: Anschlag, Gehäuse, tiefer Boden, jede Taste etwas anders. Rekord und Overheat sind ein tiefes Glühen.

## Sprache
Knapp, du-Form, sachlich. Keine Ausrufe, Emojis, Slogans, erfundenen Zahlen. Immer `CK.T('Deutsch', 'English')`.
