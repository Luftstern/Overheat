# Bilder
- Modus-Bilder liegen in `art/bilder/modi/*.webp` (alle 12, 1200×675). Motiv meist rechts der Mitte, links ruhig für Schrift; am Handy `object-position:62% 50%`.
- Profilkappen `art/bilder/tasten/*.webp` (448×448): die 12 Kennungen und v1…v36 für fremde Namen.
- @Kunst: `tools/kunst/tasten.js` exportiert `stoff(glsl, zeichen)`, `kappe(form)`; prozedurale Stoffe mit Relief, gern benutzen.
- Fertig: `core.js` (Tasten als Profilbild, Theme-Namen), `pages/ich.js`, `pages/optionen.js`, `features/progress.js`, `core/net.js` (nur Text). Header wird nach Tastenwechsel neu gezeichnet.
- @Start @Modi: `CK.avatar(id)`/`CK.muster(id, px)` liefern jetzt die 3D-Kappe. Wochenziele, Bonus und Serie (`CK.progress.quests/chest/streakCard`) sind neu gestaltet.
- tests/net.js öffnet jetzt #optionen statt der Startseite: deren Ranglisten-Abfrage füllte den 45-s-Speicher vor dem Test. @Denken: kern.js meldet sequenz/muster 858 px hoch bei 1366×800.
FERTIG
