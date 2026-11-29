# Wie lange noch? – Kinder-Countdown

## Ideen für die nächsten Erweiterungen

- TTS bei langem Drücken auf Uhr oder Zahl: ab Beta 20 umgesetzt.
- Adventskalender mit Türchen und Inhalten aus der Adminseite.
- **„2 Hände, 10 Finger Countdown“** – Idee vom 28. November 2026,
  als zusätzliche Darstellung ab Beta 18 umgesetzt.


Version **0.1.0-beta.23** · eigenständige Community-App von Striker62.

Beta 23 ergänzt das eigene Muppi-App-Bild als `assets/cover.jpg` und
`assets/icon.png` für die App-Kachel.

Beta 22 fasst die Verwaltung kompakter zusammen: Countdown-Auswahl,
„Neuer Countdown“ und „Gespeicherten Stand laden“ stehen in einer Zeile.
„Bilddarstellung“ und „Bild anpassen“ stehen ebenfalls nebeneinander.
Bei schmalen Fenstern dürfen die Elemente umbrechen.

Das Schlaf-GIF wird direkt unter **„Countdown darstellen“** gewählt:
Zahlen, Warte-Uhr und Finger sind jeweils mit oder ohne Schlaf-GIF verfügbar.
Die separate Schlaf-GIF-Checkbox entfällt. Bestehende Einstellungen und
Vorlagen werden auf die entsprechende Auswahl abgebildet; die Kinderansicht
und TTS bleiben unverändert.

Beta 21 ergänzt **„Eigener Vorlesetext“** pro Countdown (bis 500 Zeichen).
Der Text ersetzt die automatische Ansage vollständig; weder ein weiterer
Satzanfang noch der Titel werden angehängt. Optional über **„Restzeit einsetzen“**
einmal `{restzeit}` einfügen, z. B. „Nur noch {restzeit} bis Ostern.“ Die Restzeit
wird beim Vorlesen aktuell berechnet. Die Vorschau in der Verwaltung zeigt
den tatsächlichen Satz. Ohne eigenen Text gilt weiterhin die automatische
Ansage; dafür genügt als Titel „Ostern“ statt eines ganzen Ansagesatzes.
Der eigene Text wird gespeichert und in Vorlagen übernommen. Das Schlaf-GIF
bleibt unverändert.

Beta 20 liest die Restzeit nach etwa 650 ms langem Drücken auf Zahl, Uhr
oder Hände mit der freigegebenen TTS-Stimme der Box vor. Kurzes Antippen
startet keine Sprache; Enter/Leertaste auf der fokussierten Anzeige sind
ebenfalls möglich. Verlassen, Seitenwechsel und Pause stoppen die eigene
Sprachausgabe. Die Sperre für Textauswahl und Kontextmenü bleibt erhalten.
Die neue **Audio-Berechtigung muss freigegeben** und TTS auf der Box
aktiviert sein. Keine Browser-Ersatzstimme oder externen Dienste der App.

Die Hände zählen jetzt tatsächliche Restmengen statt zehn proportionale
Stufen. Unter **„Was zählt ein Finger?“** Schlafnächte, Tage, Stunden,
Minuten oder Sekunden wählen: sieben Tage ergeben sieben Finger, zwei
Stunden zwei Finger. Mehr als zehn Einheiten werden als zehn Finger mit
einem Pluszeichen dargestellt. Angefangene Zeiteinheiten werden aufgerundet;
Schlafnächte entsprechen Kalendertagen. Die Hände benötigen keinen Start
mehr, nur die Warte-Uhr verwendet weiterhin Start und Ziel.

Beta 19 unterbindet Textauswahl, Ziehen und Browser-Kontextmenü auf der
Countdown-Anzeige. Das ist ein erster Gegenversuch für das gemeldete kurze
Schwarzwerden beim langen Halten auf einer Zahl; die Ursache in der
Touch-Laufzeit ist damit noch nicht nachgewiesen. Eine TTS-Aktion beim
langen Halten ist weiterhin nicht eingebaut. Gerätetest erforderlich.

Beta 18 ergänzt **„Finger-Countdown · 10 bis 0“** unter „Countdown darstellen“.
Start und Ziel legen wie bei der Warte-Uhr den gesamten Zeitraum fest. Dieser
wird in zehn gleich große Abschnitte aufgeteilt; nach jedem Abschnitt wird
ein Finger eingeklappt. Zehn bis sechs Finger werden auf zwei Händen gezeigt,
fünf bis null auf einer. Am Ziel erscheinen eine geschlossene Hand und ein
Stern, optional mit Konfetti. Ereignisbild und Schlaf-GIF bleiben kombinierbar.

Die Finger zeigen Fortschrittsstufen, nicht automatisch verbleibende Tage
oder Nächte. Bei zehn Tagen fällt jeden Tag ein Finger weg, bei zehn Minuten
jede Minute. Der gespeicherte Start verhindert einen Neustart beim erneuten
Öffnen. Eigene SVG-Handgrafiken, keine zusätzlichen Berechtigungen.

Beta 17 zeigt Zahl oder Warte-Uhr zuerst, danach das Malzeichen **×** und
rechts das Schlaf-GIF. In der seitlichen Bilddarstellung ergibt sich damit
„Ereignisbild · Zahl/Uhr × Schlafen“. Das Malzeichen erscheint nur bei
aktiviertem Schlaf-GIF.

Beta 16 ersetzt beim Laden eines eigenen Ereignisbilds oder GIFs die
Themenillustration vollständig. Sonne, Hügel und Themensymbol werden nicht
mehr hinter dem Bild angezeigt. Die seitliche Bildfläche behält ihre volle
Breite. Bei „Ganzes Bild anzeigen“ sind freie Ränder neutral; „Fläche ausfüllen“
füllt den Bereich mit entsprechendem Beschnitt. Bei einem Ladefehler kehrt
die Anzeige zum Themenmotiv zurück.

Beta 15 ergänzt Weihnachtsmann, St. Martin mit Laternenumzug und freundliche
Halloween-Kostüme. Damit sind 19 Ereignis-GIFs direkt auswählbar. Die drei
neuen Animationen haben ebenfalls 384 × 384 Pixel und zwei ruhige Frames;
sie sind etwa 151 bis 169 KB groß und enthalten keine blinkenden Effekte.

Beta 14 vergrößert das Schlaf-GIF von 96 auf 192 Pixel und die einzelne
Zahl daneben von 48 auf 96 Pixel. Die Hintergrund-Darstellung nutzt dafür
eine breitere Vordergrundfläche. Bei mehreren Zeiteinheiten oder schmalen
Fenstern werden die Ziffern passend verkleinert, damit die Anzeige hineinpasst.

Unter **„Eingebautes Ereignis-GIF“** stehen 16 neue, ruhige Animationen zur
Auswahl: Sommerurlaub, Winterurlaub, Weihnachten, Geburtstag, Einschulung,
Kindergarten und Schwimmbad jeweils mit Mädchen oder Jungen sowie Osterhase
und gemeinsamer Ausflug. Alle GIFs haben 384 × 384 Pixel, zwei Frames und
liegen zwischen etwa 106 und 165 KB. Die Illustrationen wurden eigens für
dieses Projekt generiert und als kleine Endlosschleifen zusammengesetzt.
Keine fremden Figuren oder externen Bilddienste werden zur Laufzeit geladen.

Ereignis-GIFs sind lokal im Paket enthalten und benötigen keinen Upload oder
SMB-Zugriff. Eigene Bilder/GIFs können sie ersetzen. Die Auswahl wird in
Vorlagen übernommen; das zusätzliche Schlaf-GIF bleibt unabhängig davon.

Beta 13 trennt Ereignisbild und Schlafensymbol. In der Verwaltung lässt sich
**„Schlaf-GIF neben Zahl oder Uhr anzeigen“** einschalten. Das kleine
Gute-Nacht-GIF ist im Paket enthalten und benötigt keinen eigenen Upload.
Es erscheint neben der Zahl bzw. der Warte-Uhr. Das große eigene Bild oder
GIF kann weiterhin das Ereignis zeigen, seitlich oder als Hintergrund.
Die Option ist pro Countdown wählbar und wird in Vorlagen übernommen.
Die Gute-Nacht-Illustration wurde für dieses Projekt neu generiert und
als ruhige Animation zusammengesetzt; kein fremdes Bildmaterial verwendet.

Beta 12 sortiert Countdowns automatisch nach Zielzeit, vom frühesten bis
zum spätesten Ziel, sowohl auf der Box als auch in der Verwaltung. Die
manuellen Sortierbuttons entfallen. Nach Erreichen bleibt ein Countdown
eine Stunde sichtbar und verschwindet dann automatisch aus der Kinderansicht.
Beim Öffnen werden bereits abgelaufene Einträge sofort ausgeblendet.

Die normale SDK kann Eltern-Einstellungen nur lesen. Die dauerhafte Löschung
der Einträge erfolgt daher automatisch beim nächsten Laden/Speichern in der
Verwaltung und während sie geöffnet ist etwa alle 30 Sekunden, solange keine
ungespeicherten Änderungen vorliegen. Revisionsprüfungen schützen parallele
Änderungen. Bei geschlossenen Apps läuft kein eigener Hintergrunddienst.
Vorlagen und gemeinsame Bild-/GIF-Dateien bleiben erhalten. Die Uhr der Box
muss korrekt eingestellt sein.

Beta 11 ergänzt bis zu zwölf **eigene Vorlagen** im linken Bereich der
Verwaltung. Einen Countdown einrichten, optional einen Vorlagennamen eingeben
und **„Als Vorlage speichern“** wählen. **„Alles speichern“** sichert Countdowns
und Vorlagen gemeinsam. Links über **„Countdown anlegen“** eine Vorlage
verwenden; das Zieldatum ist bewusst leer und muss neu festgelegt werden.
Bei der Warte-Uhr wird der Start auf den Zeitpunkt des Anlegens gesetzt.

Bild/GIF, Design, Textoption, Zeiteinheiten, Uhrdarstellung und Bildanpassung
werden übernommen. Vorlagen und neue Countdowns sind unabhängig: Änderungen
oder Entfernen des ursprünglichen Countdowns verändern die Vorlage nicht.
Eine Vorlage kann nach Bestätigung entfernt werden; bereits daraus angelegte
Countdowns bleiben erhalten. Gemeinsame Bilder werden nicht gelöscht.
Auch ein gerade ausgewähltes, noch nicht hochgeladenes Bild wird beim
gemeinsamen Speichern für Vorlage und Countdown sicher übernommen.

Beta 10 ergänzt die **Warte-Uhr mit einem Zeiger**. In der Verwaltung unter
„Countdown darstellen“ wählen und einen Start vor dem Ziel festlegen;
„Jetzt als Start übernehmen“ setzt ihn auf den aktuellen Zeitpunkt. Eine
volle Runde entspricht dem gesamten gewählten Zeitraum, egal ob Minuten,
Stunden oder mehrere Tage. Der Zeiger beginnt oben, wandert im Uhrzeigersinn
und kommt am Ende wieder oben beim Stern an. Die farbige Restfläche wird
kleiner und ist am Ziel leer; der Stern wird grün. Damit unterscheiden sich
Start und Ziel trotz derselben oberen Zeigerposition sichtbar.

Die Uhr zeigt keine Ziffern. Bilder, animierte GIFs, optionale Texte und
Konfetti bleiben kombinierbar. Start und Ziel werden gespeichert; beim
Neustart wird der Fortschritt aus der aktuellen Uhrzeit berechnet. Vor
dem Start bleibt die Fläche voll, nach dem Ziel leer. Bei der Warte-Uhr
sind die Zahlen-Einheiten ausgeblendet. Alte Countdowns behalten ihre
Zahlendarstellung. Gerätetest der neuen Uhr steht noch aus.

Beta 9 ergänzt **„Bild anpassen“**: standardmäßig wird das ganze Bild bzw.
GIF ohne Abschneiden und mit erhaltenen Proportionen gezeigt. Freie Ränder
sind bei abweichendem Seitenverhältnis normal. Alternativ lässt sich die
Fläche mit beschnittenen Bildrändern vollständig ausfüllen. Die Einstellung
gilt für Hintergrund und seitliches Bild und wird pro Countdown gespeichert.

Beta 8 vereinfacht die Kinderansicht: oben bleibt nur ein transparenter
Zurück-Pfeil. App-Titel und Aktualisieren-Schaltfläche entfallen; zum Laden
gespeicherter Änderungen die App erneut öffnen. Die Countdown-Zahlen liegen
im Hintergrundmodus ohne Kartenfläche direkt über dem Bild, mit Schatten
für die Lesbarkeit. Titel, Datum und Einheitenbeschriftungen sind über
**„Texte anzeigen“** optional und zunächst aus. Am Ziel erscheint ohne Texte
ein Stern mit der optionalen Konfetti-Animation.

**Tage, Stunden, Minuten und Sekunden** werden einzeln per Häkchen ausgewählt.
Mindestens eine Einheit ist erforderlich. Nicht angezeigte größere Einheiten
werden umgerechnet: nur Stunden zeigt z. B. 49 Stunden; nur Minuten 2940.
Es wird zur kleinsten ausgewählten Einheit aufgerundet. Bei gewählten Sekunden
aktualisiert sich die Anzeige im Sekundentakt. Alte Einstellungen werden auf
die entsprechenden Häkchen übertragen. „Noch so oft schlafen“ bleibt als
eigene Alternative erhalten.

Beta 7 bietet je Countdown die Bilddarstellung **„Bild links“** oder
**„Bild als Hintergrund für den ganzen Bildschirm“**. Der Hintergrund
füllt die App-Fläche einschließlich der Bereiche hinter Navigation und
App-Kopfzeile; die native MuPiBox-Systemleiste bleibt davon unabhängig.
Der Countdown liegt rechts auf einer hellen, leicht durchscheinenden Karte.
Auch GIFs sind als Hintergrund möglich. Die Bildränder können zum Füllen
beschnitten werden. Ohne eigenes Bild bleibt das gewählte Design sichtbar;
bestehende Countdowns behalten ihre seitliche Darstellung.

Beta 6 verwendet ausschließlich das Dropdown zur Countdown-Auswahl.
Anlegen und Neuladen stehen ebenfalls oben; der linke Bereich bleibt für
künftige Vorlagen reserviert. Noch keine fertigen Vorlagen enthalten.

Beta 5 zeigt direkt oben in der Verwaltung eine Auswahl aller Countdowns
mit Anzahl und Nummer. Damit lassen sich auch bei schmalen Ansichten und
ähnlichen Titeln alle Ereignisse eindeutig auswählen. Ein Regressionstest
prüft Anlegen, Speichern, Neuladen und Bearbeiten zweier Countdowns.

Beta 4 verkleinert den Ereignistitel und passt Abstände sowie Zahlen an die
durch die MuPiBox-Leiste reduzierte Displayhöhe an. Titelzeilen werden nicht
mehr durch die Flex-Anordnung zusammengedrückt. Das eigene GIF wurde auf der
Box erfolgreich angezeigt; die flüssige Animation ist im Gerätetest zu prüfen.

Beta 3 unterstützt animierte GIFs als eigene Bilder. Sie bleiben im
Originalformat erhalten: bis 2 MiB, 800 × 800 Pixel, 40 Einzelbilder und
insgesamt 20 Millionen Bildpunkte über alle Frames. Dateikopf, Bildblöcke
und Größen werden vor dem Speichern und Anzeigen geprüft. Die tatsächliche
Animation auf dem Touchdisplay ist noch auf der Box zu testen.

Beta 2 lädt das gemeinsame Datumsmodul direkt aus dem Admin-Verzeichnis.
Die Verwaltung benötigt dadurch keinen Zugriff auf einen übergeordneten
Paketordner mehr.

Eltern richten bis zu zwölf Countdowns in der App-Verwaltung ein. Kinder
blättern auf der Box durch große Karten für Geburtstag, Weihnachten, Urlaub
oder eigene Anlässe. Drei Designs (Geburtstag, Winter und Reise), ein eigenes
Bild, drei Zeitdarstellungen und eine einmalige Konfetti-Animation pro Ziel
und App-Sitzung sind enthalten. Keine externen Dienste oder Abhängigkeiten.

## Einrichtung

1. `.mupiapp` installieren und die Berechtigungen freigeben.
2. In der App-Verwaltung einen Countdown anlegen, Titel, Datum und Uhrzeit
   sowie Design und Anzeige wählen. Ein eigenes Bild ist optional.
3. **Alle Countdowns speichern**. Auf der Box aktualisieren oder neu öffnen.

Die Verwaltung erlaubt Bearbeiten, Sortieren und Entfernen. Die Einstellungen
werden erst durch Speichern übernommen. Gleichzeitige Änderungen werden über
Revisionen gegen versehentliches Überschreiben geschützt. Entfernen eines
Bildes löst nur dessen Zuordnung; vorhandene Bilddateien werden nicht gelöscht.

## Zeit und Darstellung

- **Tage:** angefangene verbleibende 24-Stunden-Zeiträume, aufgerundet.
- **Tage, Stunden und Minuten:** auf volle Minuten aufgerundet; ohne Sekunden.
- **Noch so oft schlafen:** Anzahl der Kalendertage in der beim Einrichten
  gespeicherten Zeitzone. Am Zieltag steht „Heute ist es so weit“.
- Nach Erreichen des Ziels bleibt die Karte als „Hurra! Es ist so weit“ stehen.
  Abgelaufene Countdowns können Eltern ändern oder entfernen.
- Die Uhr der Box muss korrekt eingestellt sein. Die Browser-Zeitzone beim
  Einrichten bestimmt die Zielzeit; Sommer-/Winterzeit berücksichtigt der
  Browser beim gewählten Datum. Kein täglicher Internetzugriff erforderlich.

## Bilder und Berechtigungen

`storage` liest die app-eigenen Eltern-Einstellungen. `shared-assets` liest
ausschließlich `CommunityApps/community.countdown/bilder/`.
Die Adminseite benötigt `settings.read`, `settings.write` und `files.write`
im Ordner `bilder`. `audio` erlaubt bewusst ausgelöstes Vorlesen über die
TTS-Konfiguration der Box. Keine Mikrofon-, Kamera- oder Netzwerkrechte.

JPEG, PNG oder WebP bis 20 MiB / 40 Megapixel werden im Browser auf höchstens
1600 Pixel Kantenlänge verkleinert und als JPEG bis 2 MiB gespeichert.
Transparenz wird weiß. Eindeutige Namen und Anlegen ohne Überschreiben schützen
vorhandene Dateien. Die Originale auf dem Computer bleiben unverändert.

## Bedienung und Technik

Touch ab 800 × 480, Maus und Tastatur (Pfeiltasten, Escape). Eigener Zurück-
Button nutzt die SDK. Timer und Animationen pausieren bei Hintergrundbetrieb;
bei Rückkehr wird die Zeit neu berechnet. Reduzierte Bewegung wird respektiert.
SDK-Kopie entspricht dem öffentlichen SDK dieses Repositorys. Die App nutzt
keine direkten REST-, Dateisystem- oder Geräteaufrufe.

Eigene CSS-Grafiken; Code unter der MIT-Lizenz des Repositorys. Kein fremdes
Bildmaterial. Im ersten Teststand wird das Standard-Kategoriebild der Box
verwendet. Ein eigenes Kachelbild und ein Adventskalender mit Türchen sind
spätere Erweiterungen. Die App ist noch nicht im offiziellen Katalog.

## Bauen und prüfen

```sh
node --test tests/test_countdown.cjs tests/test_countdown_admin.cjs tests/test_countdown_runtime.cjs
python3 tools/mupiapp.py pack examples/countdown dist/Wie-lange-noch-0.1.0-beta.13.mupiapp --exclude README.md
python3 tools/mupiapp.py validate dist/Wie-lange-noch-0.1.0-beta.13.mupiapp
```

Die grundlegende Logik ist automatisiert geprüft. Gerätetest und visuelle
Abnahme auf der Box stehen für diesen neuen Teststand noch aus.
