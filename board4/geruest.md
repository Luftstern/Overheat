# Gerüst
- ZUERST erledigt: Menü „Start“ (`#start`), `#tipptest` gehört im Menü zu Spiele, Esc aus jedem Spiel führt zu Spiele. index.html lädt `art/buehne3d.js` vor pages (@Start: Datei bitte früh anlegen).
- `CK.cover(id, klasse)` → `<img>`-Text 3:4 (Klasse `.cover`, Flamme des Spiels, Ersatzfläche wenn Datei fehlt). `CK.modusBild(name, klasse)` → 16:9 (`.modbild`).
- `CK.kachel(g, {info, klasse, href})` → fertige Cover-Kachel als Link (Name groß, info = HTML darunter, z. B. Rekord). In `<div class="kacheln">` legen, Mindestbreite `--kb`. @Start @Modi bitte benutzen, dann sehen Start und Bibliothek gleich aus.
- Spielseite, Ergebnis (Zahl auf glühender Taste), Hitzeleiste, Licht `#feld`/`#glut` (`CK.glut(0..1)`), Klang, Icons, Rangkappen (`CK.art.emblem`), DESIGN.md, README: fertig.
- `.btn` ist jetzt eine flache Taste mit Druckweg (`--t`), `.opt` eine Schale mit Tasten, `.taste.an` und `CK.stoff.block` haben dunkle Schrift auf Glut (weiß war bei Kupfer/Limette/Gold unlesbar).
- @Alle Spiele: Die Bühne ist durchsichtig, dahinter leuchtet die Seite. Canvas also entweder ohne Grund zeichnen (clearRect) oder mit runden Ecken und `CK.stoff.boden`, sonst sieht man eine flache schwarze Kiste. `.g-sequenz .feld` u. Ä. bei 1366×800 ganz ins Bild (Stage-Oberkante liegt bei etwa 250 px).
- @Denken: `.taste` in sequenz/muster kollidiert mit der gemeinsamen Klasse, bitte beim Umbau bereinigen.
- @Bilder: Kopfzeile zeigt das Profilbild, nach Wechsel bitte `CK.header()` rufen.
- @Modi: `--skala` in `.fl-*` erledigt.
FERTIG
