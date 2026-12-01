# Wie lange noch? – Kinder-Countdown

Wie oft noch schlafen bis Weihnachten? Wann geht es in den Urlaub? Diese
Community-App macht das Warten für Kinder sichtbar – mit Zahlen, einer
Warte-Uhr oder Händen, die ihre Finger herunterzählen. Eltern richten die
Countdowns in der App-Verwaltung ein.

Testversion **1.1.1-beta.8** · entwickelt von **Striker62**.
Erste Veröffentlichung. Die Aufnahme in den offiziellen Katalog erfolgt
separat nach Prüfung und Freigabe durch die Maintainer.

## Adventskalender

Nach dem Öffnen wird **erst nach dem Laden des Bildes** Datum und Bildtitel
vorgelesen: „Erster Dezember. Der Adventskalender.“ Führende Nummer, Trennzeichen
und Dateiendung werden entfernt. Direkt verknüpfte Dateien liefern den Titel
aus ihrem Namen; bei neuen Einzeluploads wird der ursprüngliche Bildtitel
mitgespeichert. Bei alten Uploads mit anonymem Dateinamen ist gegebenenfalls
nur das Datum verfügbar. Bei eingebauten GIFs wird der Motivname verwendet.
Langes Drücken liest weiterhin nur die Türchennummer. Die Ansage startet
nicht allein beim Laden des Kalenders und stoppt beim Schließen der Überraschung.
TTS und Audio-Recht müssen auf der Box freigegeben sein.


**Bilderordner direkt verknüpfen:** Auf der Adventskalender-Seite „Ordner auf
der Box auswählen“, den Ordner unter `bilder/` öffnen und „Bilder mit Türchen
verknüpfen“ wählen. Dateien wie `01 - Der Adventskalender.jpg` bis `24 - Der
Weihnachtsabend.jpg` werden anhand der ersten zwei Ziffern zugeordnet.
Unterordner, Leerzeichen und Umlaute werden unterstützt. Es werden nur
Dateipfade gespeichert, keine Bildkopien erzeugt. Anschließend „Alles speichern“.
Fehlende Nummern lassen vorhandene Zuordnungen unverändert; doppelte Nummern
und unvollständige Ordnerlisten werden vor dem Zuordnen gemeldet.
Die Dateien müssen an ihrem Platz bleiben. Direkt verknüpfte Bilder dürfen
höchstens 2 MiB groß sein; animierte GIFs unterliegen den bisherigen Grenzen.
Die Admin-Capability **files.list / Dateien auflisten** muss freigegeben sein.
Einzelne Uploads bleiben verfügbar und erzeugen weiterhin neue Kopien unter `bilder/`.


Optionaler **sanfter Schneefall**: 64 unterschiedlich große Flocken bewegen sich langsam vor
dem Hintergrund, hinter den bedienbaren Türchen. Der Schalter befindet sich
auf der Adventskalender-Seite. Standardmäßig ist Schnee aktiv. Beim Verlassen
oder Pausieren wird er ausgeblendet; „reduzierte Bewegung“ blendet ihn ebenfalls
aus. Dies ist eine Dekoration und kein Schutz vor Einbrennen.


Unter **„Hintergrundbild“** kann direkt auf der Adventskalender-Seite ein eigenes Bild/GIF hochgeladen oder zum Muppi-Motiv zurückgewechselt werden. Mit **„Türchen mischen“** werden die 24 Nummern durcheinander angeordnet. Die Anordnung bleibt pro Kalender und Jahr stabil, auch nach einem Neustart. Ausschalten stellt die Reihenfolge 1 bis 24 wieder her. Inhalte und Öffnungsdatum gehören weiterhin zur Türchennummer.

Die Türchen haben transparente Farbflächen, damit der Hintergrund sichtbar bleibt.
Zahlen und Rahmen bleiben deutlich erkennbar.

Oben in der Verwaltung **„Adventskalender“** öffnen und **„Neuer Adventskalender“**
wählen. Dort Kalenderjahr, Hintergrund, Türchen-Inhalte und Testmodus einstellen.
Die Seite **„Countdowns“** zeigt nur die normalen Countdowns; beim Wechsel bleiben
ungespeicherte Eingaben und ausgewählte Uploads erhalten. Beide Seiten werden
gemeinsam über „Alles speichern“ gesichert.

Für jedes Türchen ein eingebautes Ereignis-GIF oder ein eigenes Bild/GIF
auswählen. Die 19 vorhandenen Motive dürfen mehrfach verwendet werden.
Eigene Türchenbilder werden über die Verwaltung hochgeladen und wie Hintergrundbilder
verarbeitet: JPEG/PNG/WebP werden zu JPEG verkleinert, GIFs bleiben animiert;
die unten beschriebenen Grenzen gelten ebenso. Ein eigener Upload ersetzt das
eingebaute Türchen-GIF. „Eigenes Bild entfernen“ stellt das eingebaute GIF wieder her.
Dateien bleiben beim Entfernen der Zuordnung erhalten.

Ein neues Muppi-Weihnachtsmotiv liegt als Hintergrund bei; ein eigener Upload
ersetzt es. „Bild anpassen“ bestimmt, ob das Bild vollständig oder flächenfüllend
angezeigt wird. Anschließend alles speichern und die App auf der Box neu öffnen.

- Antippen öffnet ein Türchen frühestens am jeweiligen Dezembertag in der
  gespeicherten Zeitzone. Vor dem 1. Dezember sind alle Türchen geschlossen.
- **Langes Drücken liest die Nummer vor**, zum Beispiel „Türchen Nummer sieben“.
  Dabei wird es nicht geöffnet; auch geschlossene Türchen können vorgelesen werden.
- Tastatur: Enter öffnet, Leertaste liest die Nummer. Das Kreuz schließt die Überraschung.
- Bereits geöffnete Türchen zeigen ihr zugeordnetes Bild als Vorschau und lassen sich wieder öffnen. Bei einem Ladefehler bleibt die Nummer sichtbar.
  Der Merkstand liegt in der app-eigenen Speicherung, getrennt nach Kalender und Jahr.
- Hinter jedem Türchen erscheint ein GIF vor dem Hintergrund. Hörspiele und
  Titelwiedergabe sind nicht enthalten.
- Der Kalender bleibt bis Jahresende als Karte erhalten; anschließend gilt
  die normale Entfernung abgelaufener Einträge. Ein Kalender zählt zu den zwölf Einträgen.

Die Einreichung für Splittis Repository enthält diese Erweiterungen als Version
1.1.0. Das bisher veröffentlichte Paket 1.0.1 wird nicht überschrieben.
Die Adventsansicht wurde vom Entwickler auf der Box erprobt; die neue
Wischbedienung ist automatisiert geprüft, ein gesonderter Gerätetest steht noch aus.

Zum vorzeitigen Ausprobieren in der Verwaltung **„Testmodus: alle 24 Türchen jetzt öffnen“** einschalten, speichern und die App neu öffnen. Auf der Box erscheint ein Testmodus-Hinweis. Testöffnungen werden nicht im normalen Merkstand gespeichert. Vor der Nutzung durch Kinder den Schalter wieder ausschalten, speichern und die App neu öffnen. Beim Speichern einer Vorlage wird der Testmodus nicht übernommen.

## Funktionen

- Bis zu **zwölf Countdowns**, automatisch nach Zielzeit sortiert: das nächste Ereignis zuerst.
- **Zahlen**, **Warte-Uhr mit einem Zeiger** oder **Finger-Countdown**, jeweils auch mit Schlaf-GIF.
- Tage, Stunden, Minuten und Sekunden einzeln kombinieren oder **„noch so oft schlafen“** anzeigen.
- Eigene Bilder und animierte GIFs, links neben dem Countdown oder als Hintergrund der ganzen App-Fläche.
- **19 eingebaute Ereignis-GIFs** und ein separates Gute-Nacht-GIF.
- Optionale Texte: Die Kinderansicht funktioniert auch ohne Titel, Datum und Einheitenbeschriftungen.
- Vorlesen bei langem Drücken, mit automatischer Ansage oder eigenem Text und aktueller Restzeit.
- Bis zu **zwölf eigene Vorlagen** zum Wiederverwenden von Gestaltung und Einstellungen.
- Optionale kleine Konfetti-Animation beim Erreichen des Ziels.
- Eigenes Muppi-App-Bild mit Uhr und Kalender für Kachel und Symbol.

## Einrichtung und Verwaltung

1. Das `.mupiapp`-Paket installieren und die Berechtigungen freigeben. Für das Vorlesen muss TTS auf der Box aktiviert und eingerichtet sein.
2. In der App-Verwaltung **„+ Neuer Countdown“** wählen.
3. Titel, Zieldatum und Uhrzeit eingeben. Darstellung, Bild und gegebenenfalls Vorlesetext einstellen.
4. **„Alles speichern“** wählen und die App auf der Box neu öffnen, damit sie die Änderungen lädt.

Über **„Countdown zum Bearbeiten auswählen“** lässt sich jeder vorhandene
Countdown öffnen. Dropdown, Anlegen und Neuladen stehen gemeinsam in einer
Zeile; links befinden sich die Vorlagen. Änderungen werden erst durch
**„Alles speichern“** dauerhaft übernommen. Beim Verlassen ungespeicherter
Änderungen fragt die Verwaltung nach. Revisionsprüfungen schützen vor dem
versehentlichen Überschreiben gleichzeitiger Änderungen.

## Zahlen, Uhr und Finger

### Zahlen und Schlafnächte

Tage, Stunden, Minuten und Sekunden können per Häkchen kombiniert werden;
mindestens eine Einheit muss ausgewählt sein. Größere, nicht angezeigte
Einheiten werden umgerechnet: Nur Stunden zeigt beispielsweise **49 Stunden**
statt zwei Tagen und einer Stunde. Auf die kleinste gewählte Einheit wird
aufgerundet. Mit Sekunden aktualisiert sich die Anzeige im Sekundentakt.

**„Noch so oft schlafen“** zählt die verbleibenden Kalendertage in der beim
Einrichten gespeicherten Zeitzone. Das unterscheidet sich von angefangenen
24-Stunden-Zeiträumen. Am Zieltag können daher bereits null Schlafnächte
übrig sein, obwohl die Zieluhrzeit noch nicht erreicht ist.

### Warte-Uhr

Eine volle Runde entspricht dem gesamten Zeitraum zwischen Start und Ziel –
Minuten, Stunden oder auch mehrere Tage. Der Zeiger beginnt oben und wandert
im Uhrzeigersinn zurück zum Stern. Die farbige Restfläche wird dabei kleiner;
am Ziel ist sie leer und der Stern wird grün.

Für die Uhr muss ein Start vor dem Ziel eingestellt sein. **„Jetzt als Start
übernehmen“** verwendet den aktuellen Zeitpunkt. Beim erneuten Öffnen startet
die Uhr nicht von vorn: Ihr Fortschritt wird aus den gespeicherten Zeiten berechnet.

### Finger-Countdown

Unter **„Was zählt ein Finger?“** wählen Eltern Schlafnächte, Tage, Stunden,
Minuten oder Sekunden. Sieben Tage ergeben sieben Finger, zwei Stunden zwei
Finger. Mehr als zehn Einheiten erscheinen als zehn Finger mit Pluszeichen.
Ab fünf Fingern genügt eine Hand. Bei null bleiben die Finger geschlossen;
der Zielstern erscheint erst beim tatsächlichen Erreichen der Zielzeit.
Ein Startzeitpunkt ist für die Hände nicht nötig.

### Zusätzliches Schlaf-GIF

Unter **„Countdown darstellen“** stehen Zahl, Uhr und Finger auch jeweils mit
Schlaf-GIF zur Auswahl. Die Reihenfolge lautet: **Ereignisbild → Countdown ×
Schlaf-GIF**. So kann das große Bild Weihnachten zeigen, während das
Gute-Nacht-GIF „noch so oft schlafen“ verdeutlicht. Die Auswahl der gezählten
Zeiteinheit erfolgt unabhängig davon.

## Bilder und Gestaltung

Drei Grunddesigns stehen bereit: **Geburtstag · Sonnengelb**, **Winter ·
Eisblau** und **Reise · Wiesengrün**.

Die eingebauten Ereignis-GIFs zeigen Sommerurlaub, Winterurlaub, Weihnachten,
Geburtstag, Einschulung, Kindergarten und Schwimmbad jeweils mit Mädchen
oder Jungen. Dazu kommen Osterhase, gemeinsamer Ausflug, Weihnachtsmann,
St. Martin und freundliches Halloween. Alle sind im Paket enthalten.

Ein eigenes Bild oder GIF ersetzt die Themenillustration bzw. das eingebaute
Ereignis-GIF vollständig. Das zusätzliche Schlaf-GIF bleibt unabhängig davon verfügbar.

- **Bilddarstellung:** Bild links oder Hintergrund für die ganze App-Fläche. Die native Systemleiste der Box bleibt unabhängig.
- **Bild anpassen:** Ganzes Bild ohne Abschneiden mit erhaltenen Proportionen oder Fläche ausfüllen mit möglichem Beschnitt der Bildränder.
- Im Hintergrundmodus liegt der Countdown ohne Kartenfläche über dem Bild. Ein Schatten verbessert die Lesbarkeit.
- **Texte anzeigen** blendet Titel, Zielzeit und Einheitenbeschriftungen ein. Diese Texte sind standardmäßig ausgeblendet.

### Eigene Dateien

JPEG, PNG und WebP bis **20 MiB / 40 Megapixel** werden beim Hochladen im
Browser auf höchstens **1600 Pixel Kantenlänge** verkleinert und als JPEG
bis **2 MiB** gespeichert. Transparenz wird weiß. Die Originale auf dem
Computer bleiben unverändert.

Animierte GIFs bleiben animiert. Grenzen: **2 MiB**, **800 × 800 Pixel**,
**40 Einzelbilder** und insgesamt **20 Millionen Bildpunkte über alle Frames**.

Uploads liegen unter **`CommunityApps/community.countdown/bilder/`** und
sind dort auch über SMB erreichbar. Eindeutige Dateinamen verhindern das
Überschreiben vorhandener Bilder. Beim Entfernen einer Bildzuordnung, eines
Countdowns oder einer Vorlage bleiben die Bilddateien erhalten, da mehrere
Einträge dasselbe Bild verwenden können.

Eigene Bilder werden auf dem lokalen Touchscreen über die SDK geladen.
Die entfernte Web-Spielvorschau unterstützt diesen Zugriff nicht; sie ist
daher kein vollständiger Test für eigene Bilder. Eingebaute Motive liegen
direkt im App-Paket.

## Vorlesen

Zahl, Uhr oder Hände ungefähr **650 Millisekunden gedrückt halten**, um die
Restzeit vorzulesen. Kurzes Antippen startet keine Sprache. Mit der Tastatur
funktioniert dies auch über Enter oder Leertaste auf der fokussierten Anzeige.

Ohne eigenen Text entsteht eine Ansage wie **„Noch 4 mal schlafen bis Ostern.“**
Als Titel genügt deshalb „Ostern“; ein ganzer Ansagesatz im Titel kann zu
einer unpassenden Wiederholung führen.

Unter **„Eigener Vorlesetext“** sind bis zu **500 Zeichen** möglich. Dieser
Text ersetzt die automatische Ansage vollständig. Über **„Restzeit einsetzen“**
kann einmal der Platzhalter `{restzeit}` eingefügt werden:

```text
Nur noch {restzeit} bis Ostern.
```

Der Platzhalter enthält nicht nur die Zahl, sondern auch die passende
Zeiteinheit, zum Beispiel **„4 Tage“**, **„2 Stunden“** oder **„4 mal schlafen“**.
Die Einheit deshalb nicht zusätzlich hinter `{restzeit}` schreiben.
Sie richtet sich nach der gewählten Countdown-Darstellung und Zeiteinstellung.

Die Restzeit wird beim Vorlesen neu berechnet. Die Vorlesevorschau in der
Verwaltung zeigt den aktuellen Satz. Beim Seitenwechsel, Verlassen oder
Pausieren wird die eigene Sprachausgabe gestoppt.

Die App verwendet die freigegebene **TTS-Stimme der Box**. Dafür sind die
Audio-Berechtigung und eine eingerichtete TTS-Konfiguration erforderlich.
Eine Browser-Ersatzstimme gibt es nicht. Ob TTS eine Internetverbindung
benötigt, hängt vom auf der Box gewählten Anbieter ab.

## Vorlagen

Drei mitgelieferte Beispiele stehen zusätzlich zu den zwölf eigenen Vorlagen bereit:

- **Weihnachten:** Weihnachtsmann, Schlafnächte und Schlaf-GIF.
- **Geburtstag:** Geburtstagsmotiv und Finger-Countdown für verbleibende Tage.
- **Gleich geht’s los:** Warte-Uhr mit Ausflugsmotiv für kurze Wartezeiten.

Die Beispiele legen keine Countdowns automatisch an und speichern keine
vorgegebenen Termine. Erst über **„Countdown anlegen“** entsteht eine eigene
Kopie mit leerem Zieldatum. Bei der Uhr wird der Start auf jetzt gesetzt.
Bild, Darstellung und Text können anschließend angepasst werden. Die Beispiele
belegen keinen Platz bei den eigenen Vorlagen und verändern bestehende Daten nicht.

1. Einen Countdown wie gewünscht gestalten.
2. Optional einen Vorlagennamen eingeben und **„Als Vorlage speichern“** wählen.
3. Mit **„Alles speichern“** Countdown und Vorlage dauerhaft sichern.
4. Links bei der gewünschten Vorlage **„Countdown anlegen“** wählen und ein neues Zieldatum einstellen.

Bilder, Design, Darstellung, Zeiteinheiten, Schlaf-GIF und eigener Vorlesetext
werden übernommen. Das Ziel bleibt beim neuen Countdown bewusst leer;
bei der Warte-Uhr wird der Start auf den Zeitpunkt des Anlegens gesetzt.
Vorlage und Countdown sind unabhängig: Spätere Änderungen oder das Entfernen
des ursprünglichen Countdowns verändern die Vorlage nicht. Das Entfernen
einer Vorlage lässt bereits daraus angelegte Countdowns bestehen.

## Sortierung und abgelaufene Countdowns

Countdowns erscheinen nach Zielzeit sortiert. Nach dem Ziel bleiben sie noch
**eine Stunde sichtbar** und verschwinden dann automatisch aus der Kinderansicht.
Eine optionale Konfetti-Animation läuft einmal pro Ereignis und App-Sitzung.

Die dauerhafte Entfernung abgelaufener Einträge aus den Einstellungen erfolgt
beim nächsten Laden oder Speichern in der Verwaltung. Solange die Verwaltung
geöffnet ist und keine ungespeicherten Änderungen vorliegen, prüft sie dies
zusätzlich etwa alle 30 Sekunden. Bei geschlossenen Apps läuft kein eigener
Hintergrunddienst. Vorlagen und Bilder bleiben erhalten.

Die Uhr der Box muss richtig eingestellt sein. Zielzeiten verwenden die
beim Einrichten gespeicherte Browser-Zeitzone; Sommer- und Winterzeit werden
beim gewählten Datum berücksichtigt.

## Bedienung und Berechtigungen

Zwischen Countdowns und Kalendern **nach links zum nächsten** und **nach rechts
zum vorherigen** wischen. Punkte und Navigationstasten am unteren Rand entfallen.
Am ersten und letzten Eintrag endet die Navigation. Antippen und langes Drücken
bleiben erhalten; innerhalb einer geöffneten Überraschung wird nicht gewechselt.
Die Pfeiltasten auf der Tastatur funktionieren weiterhin.


Die Kinderansicht ist für Touch ab **800 × 480 Pixeln** ausgelegt und lässt
sich auch mit Maus und Tastatur bedienen (Pfeiltasten, Escape). Der
transparente Zurück-Pfeil verlässt die App. Timer und Animationen pausieren
im Hintergrund; bei Rückkehr wird die Restzeit neu berechnet. Die Einstellung
für reduzierte Bewegung wird berücksichtigt.

- `storage`: Lesen der app-eigenen Eltern-Einstellungen.
- `shared-assets`: Lesen eigener Bilder aus dem freigegebenen App-Ordner.
- `audio`: Bewusst ausgelöstes Vorlesen über die TTS-Konfiguration der Box.

Die Adminseite verwendet `settings.read`, `settings.write`, `files.list` und `files.write`
im Ordner `bilder`. Mikrofon-, Kamera- und Netzwerkrechte werden nicht
angefordert. Die App nutzt ausschließlich die öffentliche SDK, keine direkten
REST-, Dateisystem- oder Geräteaufrufe. Die Countdown-Anzeige und die
eingebauten Bilder funktionieren offline.

## App-Bild und Lizenz

Das Muppi-Motiv mit Uhr und Kalender liegt als **`assets/cover.jpg`
(512 × 512 Pixel)** und **`assets/icon.png` (192 × 192 Pixel)** im Paket und
ist im Manifest verknüpft. Es dient der App-Kachel und dem Symbol, nicht als
festes Hintergrundbild der laufenden Countdowns.

Code unter der MIT-Lizenz des Repositorys. Die Illustrationen wurden eigens
für dieses Projekt mit KI erstellt; die GIFs wurden daraus als ruhige
Animationen zusammengesetzt. Es werden keine externen Bilddienste zur
Laufzeit geladen.

## Bauen und prüfen

Vom Stammverzeichnis des Repositorys aus:

```sh
node --test tests/test_countdown.cjs tests/test_countdown_admin.cjs tests/test_countdown_runtime.cjs tests/test_countdown_speech.cjs tests/test_countdown_advent.cjs tests/test_countdown_swipe.cjs
python3 tools/mupiapp.py pack examples/countdown dist/Wie-lange-noch-1.1.1-beta.8.mupiapp --exclude README.md
python3 tools/mupiapp.py validate dist/Wie-lange-noch-1.1.1-beta.8.mupiapp
```

Die 55 automatisierten Tests für Zeitberechnung, Verwaltung, Vorlagen,
Darstellungslogik und Sprachausgabe bestanden im aktuellen Entwicklungsstand;
das Paket wurde validiert. Der Nutzer hat die Kinderansicht einschließlich
GIFs und TTS sowie die Bedienung der Verwaltung auf seiner Box erprobt.
Eine entfernte Browser-Vorschau ersetzt keinen Gerätetest.

## Weitere Ideen

- Adventskalender mit Türchen und Inhalten aus der Verwaltung.
- Weitere Gestaltungsmöglichkeiten für die Position der Warte-Uhr.
- Countdown als Bildschirmschoner verwenden.

## Bilderset Waldweihnacht

24 mitgelieferte, neu mit KI erstellte Weihnachtsillustrationen mit einem
weißen Hasen in türkisfarbener Latzhose, einem Igel und einem Dachs. Die
Papiercollage-Gestaltung wurde ohne Buchcover oder andere Referenzbilder erstellt.
Es handelt sich um eigenständige allgemeine Winter- und Weihnachtsmotive.
Keine Hörspieldateien und keine Abbildungen fremder Buchfiguren sind enthalten.

In **Adventskalender → Waldweihnacht für alle Türchen verwenden** auswählen
und speichern. Bestehende Kalender werden nicht automatisch verändert.
Eigene Bildzuordnungen werden erst nach ausdrücklicher Bestätigung ersetzt;
die Dateien selbst werden nicht gelöscht. Einzelne Motive bleiben über das
Dropdown des jeweiligen Türchens wählbar. Alle 24 Bilder sind im App-Paket
enthalten und benötigen keine zusätzliche Berechtigung und keinen Upload.
Hintergrund, Kalenderjahr und Merkstand bleiben bei der Auswahl erhalten.

Quelle, Motivliste und genaue Prompts: `assets/advent-waldwinter/PROVENANCE.json`.
Die Herkunftsangaben beschreiben die Erstellung, keine rechtliche Garantie.

![Übersicht der 24 Waldweihnacht-Motive](screenshots/waldweihnacht-uebersicht.jpg)

Ab dem 1. Dezember steht der Adventskalender des aktuellen Kalenderjahres vor den normalen Countdowns. Maßgeblich ist seine eingestellte Zeitzone. Andere Countdowns bleiben nach Zieltermin sortiert. Der Wechsel wird auch bei laufender App erkannt.

### Alle Türchen zurücksetzen

In der Adventskalender-Verwaltung **Alle Türchen zurücksetzen** wählen, bestätigen und speichern. Danach die App auf der Box neu öffnen. Nur der Merkstand dieses Kalenders wird zurückgesetzt; Bilder, Zuordnungen und andere Kalender bleiben erhalten. Das Datum gilt weiterhin: bereits freigegebene Tage lassen sich erneut öffnen. Die Rücksetzung wird nur einmal angewendet.
