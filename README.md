# Overheat

Tipptest und 40 weitere kurze Tipp-, Klick-, Reflex- und Denkspiele auf Deutsch und Englisch. Aussehen: `DESIGN.md`. Kein Build, keine Abhängigkeiten: `index.html` doppelklicken. Läuft genauso als claude.ai-Artifact. Die gemeinsame Rangliste läuft über Firebase und nur unter der GitHub-Pages-Adresse (siehe `DB.md`).

## Aufbau

| Datei | Inhalt |
|---|---|
| `core.js` | Helfer, Zufall, Ereignisse, Spielstand, Sprache, Spiel-Registrierung, Level, Themes, Aufgaben, Erfolge |
| `core/run.js` | laufende Runde (`ctx`), Spielseite, Ergebnis, `CK.play` |
| `core/hitze.js` | `CK.hitze`: unsichtbarer Wert, der nur steuert, wie dicht die Musik spielt; ändert nie Punkte |
| `core/shell.js` | Kopfzeile, Seitenwechsel mit Farbschnitt, Tasten, Start; `CK.gruppen()` nennt die fünf Spielgruppen mit ihren Spielen |
| `core/waerme.js` | die zwölf Paletten und in „Bunt“ die Szenen (Farben je Spiel und Seite), einzige Stelle mit Farben; `CK.farbe(name)` für Canvas-Spiele, `CK.szenenName(id)` |
| `core/stoff.js` | `CK.stoff`: flache Grundformen für Canvas-Spiele |
| `core/sound.js` | Töne und Musik, alle berechnet |
| `core/net.js` | `CK.board`: Rangliste, Profil, Sicherung |
| `core/fire.js`, `vendor/` | Verbindung zu Firebase und die drei SDK-Dateien (13.5.1) |
| `art/` | Icons, `fx.js` (Zahl läuft hoch, Splitter, Stauchen), `demo.js` (laufende Vorschau jedes Spiels: `CK.vorschau(id)`, dann `CK.beleben(el)`) |
| `words.js`, `games/` | Wortlisten und Spiele |
| `features/` | Ränge, Quests, Serien, Tagesbonus, Tageslauf, Geheimnisse, Suche; `modes.js` Anstieg und Seite Modi, `waechter.js` Fünf Kerne, `party.js` 2 bis 4 Leute an einem Gerät, `duell-link.js` Herausforderung als Adresse, `chaos.js` Regel-Karten |
| `pages.js`, `pages/` | Startseite „Lobby“ mit Spielwahl, Kacheln und Bändern (`start.js`), Seite Spiele, Rangliste, Profil, Statistik, Erfolge, Optionen |
| `style.css` | Tokens, Grundelemente, Themes; Spielseite und Ergebnis bringen ihre Regeln in `core/run.js` selbst mit |

Reihenfolge beim Laden: core, art, words, games, features, pages, dann `CK.boot()`. Beim Laden nichts aufrufen, was erst später kommt, das geht in `CK.on('boot', …)`.

Der Spielstand liegt in `localStorage` unter `klickwerk-v1` (alter Name, damit Rekorde von früher bleiben). Neue Daten kommen nach `CK.S.data.<name>`. Manche Spiele legen dort Zwischenzeiten oder Bestweiten ab (`alphabet`, `schulte`, `kletterwand.hoch`, `leuchtturm.ueb`, `weit`), der Tastentest die abgewählten Tasten (`fehlt`).

## Neues Spiel anlegen

`CK.game({...})` in einer Datei unter `games/` aufrufen und die Datei in `index.html` einbinden. In `core/shell.js` seine `id` bei einer der fünf Gruppen eintragen, dann steht es auf der Startseite, auf der Seite Spiele und in der Statistik. In `core/waerme.js` (`WO`) eine Szene geben und in `art/demo.js` eine Vorschau zeichnen. Bilddateien gibt es nicht.

- `id` (nur a-z, auch Adresse `#id`), `name`, `group` (`type` | `click` | `reflex` | `mind`; die Fähigkeit für Prüfungen, Kerne und Wochenziele, nicht die Spielgruppe), `desc` (kurz), `how` (Anleitung, 1–2 Sätze), `icon` (SVG-Inhalt, viewBox 48×48, nur Linien), `isNew`, `quick` (Runde unter 40 s, taugt für den Anstieg), `tags`
- `better` (`high` | `low`), `par` (Richtwert für geübte Spieler, Zahl oder `variante => Zahl`; ohne `par` keine Rekorde), `limit: [min, max]` (Plausibilität für die Rangliste), `format(wert)`, `scoreLabel`
- `opts`: `[{id, label, values:[[wert,text]], def, when?(opts), record?:false}]`. Jede Kombination hat einen eigenen Rekord, außer `record:false`. Die Option `stufe` (`leicht` | `mittel` | `schwer`) steht hervorgehoben vorn.
- `mount(ctx)` baut die Runde in `ctx.el` auf. Neustart ruft `mount` neu auf, deshalb allen Zustand in `mount` halten.

`ctx`: `el`, `opts`, `on(ziel, typ, fn)`, `after(fn, ms)`, `every(fn, ms)`, `frame((dt, t) => …)` (`return false` stoppt), `clean(fn)`, `start()`, `countdown(fn, 3)`, `finish({score, facts:[[label, wert]], note?, extra?:Element, valid?:false})`, `restart()`, `setOpts(patch)`, `best()`, `sound(name, wert?)`, `reduced`, `remote`, `seed`, `data` + `save()`, `typer({char, back, backWord, enter, blur})` (Texteingabe für PC und Handy).

Listener und Timer nur über `ctx`, dann räumt der Kern sie weg. Aufgaben nur mit `CK.rnd/pick/shuffle/rand` würfeln, damit der Tageslauf für alle gleich ist; Zierrat mit `Math.random()`. `Tab` (Neustart) und `Esc` (zurück) gehören dem Kern.

## Erweitern

- `CK.on('start' | 'finish' | 'xp' | 'level' | 'ach' | 'route' | 'boot' | 'sync' | 'overheat', fn)`; bei `level` und `ach` unterdrückt `return true` den Standard-Hinweis.
- `CK.play(id, {opts, seed, onFinish(r) → true, onQuit, bar, noRestart})` startet eine Runde ferngesteuert. `frei: true`: zählt nicht für Rekorde und Rangliste (Party, Chaos, Herausforderung).
- `CK.hitze.gut(stärke)` / `CK.hitze.schlecht()`: den Wert von Hand ändern; die Töne `hit`, `combo`, `win`, `error` … lösen es von selbst aus.
- Listen: `CK.pages`, `CK.nav`, `CK.homeBlocks` (Seite Heute), `CK.settings`, `CK.resultExtras`, `CK.themes`, `CK.ACH`.

## Sprache

`CK.T('Deutsch', 'English')` wählt den Text. Der Umschalter lädt die Seite neu, deshalb dürfen Texte beim Laden gelesen werden. Zahlen über `CK.num()`.

## Tests (Playwright)

- `node tests/kern.js`: Speichern, zwei Tabs, gehaltene Tasten, Import, beschädigte Stände, `CK.play`, alle Seiten von 320 bis 1366 px
- `node tests/net.js`: Rangliste und Sicherung mit nachgebauter Datenbank
- `tests/fire.js`: Rangliste und `firestore.rules` gegen den Firebase-Emulator (Aufruf in `DB.md`)
- `node tests/start.js`: Startseite mit Tasten, Rad und Wischen, Suche, alte Adressen, Menü, Geheimnis im Logo
- `node tests/ueben.js`: Übungsrunde im Tipptest ändert keine Rekorde
- `node tests/tastentest.js`: Tastaturgrößen und abgewählte Tasten im Tastentest
- `node tests/affe.js [de|en]`: drückt in jedem Spiel wild herum, sucht Skriptfehler, Überlauf und deutsche Reste
- `node tests/englisch.js`: spielt einzelne Spiele gezielt bis zum Ergebnis
- `node tests/spiele.js [spiel …]`: Bots spielen die 16 neuen Spiele auf allen Stufen bis zum Ergebnis (alle zusammen etwa sechs Minuten; `HANDY=1`, `LANG2=en`, `STUFE=leicht`)
- `node tests/neu8.js [spiel …]`: Bot, Untätig- und Berührungs-Test der acht neuesten Spiele (`NUR=bot|leer|finger`, `HANDY=1`)
- `node tests/modi.js [waechter|link|party|chaos|lauf|seiten]`: alle Modi samt Herausforderungs-Link (ohne Angabe gut vier Minuten)
- `node tests/neugier.js [de|en]`: was klickbar aussieht, tut das Erwartete
- `node tests/tippen.js`: Umlaute, Akzenttasten, Handytastatur mit Wortvorschau
- `node tests/breiten.js [seiten|spiele] [de|en]`: alle Seiten und Spiele von 320 bis 2560 px, Zoom 125 und 150 %, Handy quer
- `node tests/altstand.js`: Spielstand der alten Version laden (Vorbereitung im Kopf der Datei)
- `node tests/kontrast.js [palette,palette]`: Textkontrast aller Seiten und einiger Spiele in allen zwölf Paletten
- `node tests/reste.js`: keine Wörter der alten Inselwelt in sichtbaren Texten
