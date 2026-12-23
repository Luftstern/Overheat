# Datenbank

`core/net.js` (`CK.board`) spricht mit einer von zwei Datenbanken, beide mit denselben Dokumenten (unten).

## Firebase (die echte Rangliste)
- Projekt `overheat-2dc7f`, kostenloser Spark-Tarif, Firestore in europe-west3. Code: `core/fire.js`, wird erst geladen, wenn die Seite unter einer Adresse aus `HOSTS` läuft. Lokal (file://) gibt es keine Rangliste.
- Lesen geht ohne Anmeldung. Erst "Mitmachen" meldet anonym an. Löscht jemand die Browserdaten, kommt er an seinen alten Eintrag nicht mehr heran.
- `firestore.rules` ist die Kopie der Regeln in der Konsole. Nach Änderungen dort neu veröffentlichen.
- Die Werte in `CONFIG` sind keine Geheimnisse, sie stehen in jeder Firebase-Website. Geschützt wird nur über die Regeln.
- **Google-Anmeldung** ist seit 23.12.2026 an, freiwillig und nur für die Sicherung über mehrere Geräte. Ausschalten: in `core/fire.js` `GOOGLE = false`, dann verschwinden Knopf und Sicherung. Die Support-E-Mail steht in der Firebase Console unter den Projekteinstellungen.
- Test mit Emulator (firebase-tools 14, Java 21, Auth-Port 9099, Firestore-Port 8085): `firebase emulators:exec --project overheat-2dc7f "node tests/fire.js"`.

## claude.ai-Artifact (Reserve, derzeit nicht eingeschaltet)
Der Code kann auch die Datenbank von claude.ai nutzen (Fähigkeiten `db` und `user`). Test: `node tests/net.js`.

### Wer kann dort mitmachen
Schreiben (Rangliste und Sicherung) dürfen der Besitzer, eingeladene Bearbeiter und bei Team-/Enterprise-Konten Mitglieder ab "Contributor". Alle anderen Besucher, auch über einen öffentlichen Link, können angemeldet nur lesen. Wer nicht angemeldet ist, bekommt keine Datenbank. Die Seite erkennt das am ersten abgelehnten Schreiben (`status.readOnly`) und sagt es im Block "Globale Rangliste".

## Dokumente
**`board/<id>`** (öffentlich, nur nach "Mitmachen"; ein Dokument pro Spieler)
| Feld | Inhalt |
|---|---|
| `v` | 1 |
| `name`, `avatar` | selbst gewählter Spitzname (2–20 Zeichen), Bild-Kennung |
| `total` | Gesamtpunkte: je Spiel bester Wert/Richtwert × 100, höchstens 150. Dient nur dem Sortieren, wird beim Lesen neu gerechnet |
| `r_<spiel>_<variante>` | Bestwert als Zahl; `-` in der Variante wird `_`, andere Sonderzeichen `_x<hex>_` |
| `t` | `{feld: Sekunden}` Zeitpunkt des Bestwerts |
| `d_JJJJ_MM_TT` | Tages-Challenge, Wert/Richtwert × 10000 (Sortieren) |
| `dr` | `{datum: [wert, spiel, variante, sekunden]}`, 7 Tage |

**`data/users/<id>/save`** (privat): `v`, `epoch` (Zeitpunkt der letzten Löschung), `save` (Spielstand als JSON-Text). Höchstens 230 KB (Grenze der Datenbank: 256 KiB); wird es mehr, fallen ältere Verläufe weg, Rekorde nie.

**Auf dem Gerät** (`localStorage`): Profil in `CK.S.data.board`, Tageswerte in `CK.S.data.boardDaily`. Eigener Schlüssel `overheat-net` für Abgleich-Zustand (Konto-Kennung, `epoch`, Schalter, offene Löschungen); er liegt nicht im Spielstand, weil er zum Gerät gehört.

## Verhalten
- **Zusammenführen**: je Rekord der bessere Wert, Zähler und Tage der größere, Erfolge vereinigt, Verlauf vereinigt (60). Fabrik ganz vom weiteren Stand. Laufender Kampf, Chaoslauf und Runde auch, nie gemischt. Stammt die Sicherung von diesem Gerät, wird nicht zusammengeführt, sondern überschrieben. Eigene Regeln über `CK.board.mergers.<name>`.
- **Löschen** leert Sicherung und Eintrag, auch nachträglich, wenn man offline war. Ein anderes Gerät mit altem Stand löscht nichts von selbst und holt nichts zurück, es fragt in den Optionen. Dasselbe, wenn sich im selben Browser ein anderes Konto anmeldet.
- **Schreiben** nur bei Änderungen (wer nur schaut, legt nichts an): Rekord nach 4 s gebündelt, Sicherung höchstens einmal pro Minute, immer ein Vorgang gleichzeitig. Fehler: 15 s, 30 s … bis 10 min.
- **Lesen**: eine Abfrage (100 Spieler nach `total`) für alle Listen, 45 s zwischengespeichert. Ab 100 Spielern je Liste eine gezielte Abfrage.
- **Fremde Daten**: Typ, Länge und Grenzen je Spiel werden beim Lesen geprüft (`LIMITS` in net.js oder `limit:[min,max]` am Spiel), Punkte selbst nachgerechnet.

## Grenzen
- Die Grenzen halten nur grobe Fälschungen ab. Werte entstehen im Browser, ein glaubhafter erfundener Wert lässt sich nicht erkennen.
- Die Dokument-Kennung ist die Konto-Kennung. Die Seite löst sie nicht in Namen auf; wer die Seite bearbeiten darf, könnte eine Version veröffentlichen, die das tut.
- In Team- und Enterprise-Konten können Besitzer und Bearbeiter meist sehen, welche Kollegen die Seite geöffnet haben, und wann ein Eintrag geschrieben wurde. Bei wenigen Besuchern lässt sich ein Spitzname so einer Person zuordnen.
- Platz: 100 MB für alle zusammen, also mindestens rund 400 Spieler mit randvoller Sicherung, meist weit mehr.

## Capability-Erklärung
Gegen die Doku geprüft (Runtime 0.2.111): `board/<id>` hat 2, `data/users/<id>/save` 4 Segmente, beide gerade, also Dokumente; `board` 1, also Sammlung. Die Regel an der Vorsilbe `board` setzt wie verlangt `read` und `write`, `{self}` steht am Ende.

Genau so setzen (ganze Erklärung der Seite; `user` ohne `scopes`, damit die Seite Name und E-Mail gar nicht lesen kann):

```json
{
  "db": {
    "rules": [
      { "path": "", "read": "view", "write": "owner" },
      { "path": "board", "read": "view", "write": "owner" },
      { "path": "board/{self}", "read": "view", "write": "interact" },
      { "path": "data/users/{self}", "read": "interact", "write": "interact" }
    ]
  },
  "user": {}
}
```

- `""`: niemand außer dem Besitzer legt sonst irgendwo etwas ab.
- `board/{self}`: alle lesen, jeder schreibt nur seinen eigenen Eintrag. Der Besitzer kann Einträge löschen (Moderation).
- `data/users/{self}`: privat, auch der Besitzer sieht es nicht. Für `data/users` bewusst keine eigene Regel, sie würde die Daten öffnen.
- Neue Seite: erst veröffentlichen, dann erklären. Bestehende Seite: erst erklären, dann veröffentlichen.
