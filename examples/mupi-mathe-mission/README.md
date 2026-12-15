# MuPi Mathe-Mission

**Version 0.1.0-beta.8 · Testversion**

Lesen, überlegen und rechnen: MuPi Mathe-Mission bietet Sachaufgaben für Kinder der 3. Klasse. MuPi begleitet sie als älterer Entdecker mit Jacke, Rucksack und Notizbuch. Die App eignet sich zum gemeinsamen Üben zu Hause oder als ergänzendes Lernangebot in Schule und Betreuung.

## Die Missionen

Vier Themenwelten bringen Mathematik in Alltagssituationen:

| Thema | Beispiele |
| --- | --- |
| Schulausflug | Kleinbusse aufteilen, Picknick planen, Eintritt bezahlen |
| Einkaufen | Preise berechnen, Sticker zählen, Rückgeld bestimmen |
| Sport & Freizeit | Punkte zusammenzählen, Strecken und Trainingszeiten berechnen |
| Forscherstation | Längen, Gewichte und Flüssigkeitsmengen untersuchen, eine Tabelle auswerten |

Die App enthält **16 selbst geschriebene Aufgabenmuster mit wechselnden Zahlen**. Mit „Gemischte Missionen“ wechseln die Themen. Die gemischte Themenwahl zeigt eine gemeinsame Landschaft mit allen vier Themen aus dem MuPi-Cover. Vier illustrierte Rahmen im Abenteuer-Comicstil passen sich im Spiel der jeweiligen Aufgabe an; Text und Antworten bleiben auf gut lesbaren Flächen.

## So wird gespielt

Das Kind liest eine kurze Geschichte und überlegt, welche Rechnung zur Frage passt. Es gibt keinen Zeitdruck und keine Strafe für Fehlversuche. Je nach Einstellung stehen zwei Antwortarten zur Verfügung:

- **Zahl selbst eingeben:** Über die Bildschirmtastatur oder eine echte Tastatur antworten und „Antwort prüfen“ drücken. Die Einheit wird angezeigt. Geldbeträge können mit Komma eingegeben werden, zum Beispiel `3,50`.
- **Drei Antworten zur Auswahl:** Eine der großen Antwortkarten antippen. Die Antwort wird sofort geprüft. Nach einer falschen Wahl darf erneut gewählt werden. Die Reihenfolge wird bei jeder neuen Aufgabe gemischt.

Bei Zahlen- und Geldaufgaben erzeugt die App die beiden falschen Auswahlantworten automatisch. Jede eigene Aufgabe enthält eine Zahlenlösung und drei beschriftete Auswahlantworten. Die Einstellung gilt für alle Aufgaben.

Die Prüfung kontrolliert das Ergebnis. Nach einer richtigen Antwort erscheint ein möglicher Lösungsweg. Die nächste Mission startet über eine eigene Taste. Die Anzeige „gelöst“ zählt richtige Antworten während des aktuellen App-Starts.

Die mitgelieferten Aufgaben bieten drei aufeinander aufbauende Tipps. Eigene Aufgaben können bis zu drei Tipps enthalten. Die Vorlesetaste liest Aufgabe und gegebenenfalls Antwortmöglichkeiten vor; Tipps lassen sich ebenfalls vorlesen. Automatisches Vorlesen ist standardmäßig ausgeschaltet.

**Hinweis zum Ton:** Die Sprache wird über die TTS-Funktion und das Ausgabegerät der MuPiBox ausgegeben – auch bei Bedienung in der Webansicht auf einem Tablet.

## Verwaltung und eigene Aufgaben

Öffnen über **Community-Apps → MuPi Mathe-Mission → App-Verwaltung öffnen**.

Hier lassen sich einstellen:

- Zahlenraum bis 100 oder 1000; die mitgelieferten Geldaufgaben verwenden Beträge bis 50 Euro.
- Startthema und Freigabe von Aufgaben mit mehreren Rechenschritten oder Einheitenumrechnung.
- Zahleneingabe oder drei Antwortmöglichkeiten.
- Automatisches Vorlesen.
- Mitgelieferte Aufgaben, eigene Aufgaben oder beides. Im gemischten Modus wechseln passende eigene und mitgelieferte Aufgaben.
- Mindestzahl richtiger Antworten, bevor der app-eigene Zurück-Pfeil das Verlassen ermöglicht.

Der Editor bietet Platz für **bis zu 20 eigene Aufgaben**. Zu einer Aufgabe gehören Thema, Titel, Geschichte, Frage und die richtige Antwort. Optional können Tipps und ein Lösungsweg ergänzt werden. Zu jeder Zahlen- oder Geldantwort gehören eine Einheit sowie drei Auswahltexte mit markierter richtiger Karte. Ohne eigene Auswahltexte erzeugt der Editor Karten aus Zahl und Einheit. Im Spiel werden diese neu gemischt.

Eigene Aufgaben verwenden feste Texte und Zahlen. Sie können bearbeitet, aktiviert, deaktiviert und nach Bestätigung gelöscht werden. Zahlenraum, Thema und Freigabe mehrerer Rechenschritte bestimmen, welche Aufgaben im Spiel verfügbar sind. Die Vorschau hilft beim Prüfen; die fachliche Richtigkeit der eigenen Aufgaben und Lösungswege bitte selbst kontrollieren.

**„Alles speichern“ übernimmt die Änderungen. Danach die App neu öffnen.** Bei einem Speicherfehler bleibt der Entwurf erhalten. Wurde der Stand zwischenzeitlich anderswo geändert, verhindert eine Revisionsprüfung das unbemerkte Überschreiben.

## Neue Aufgaben per JSON

Die App kann bei jedem Start `tasks/tasks.json` aus ihrem freigegebenen App-Ordner laden. Alternativ lassen sich JSON-Dateien in der Web-Verwaltung importieren und Editor-Aufgaben exportieren. Format 2, Beispieldatei, Freigaben, Hinweise zu älteren Textaufgaben und Fehlerverhalten stehen in [TASKS-JSON.md](TASKS-JSON.md). Das Nachladen ist standardmäßig ausgeschaltet und benötigt die neue Berechtigung `shared-assets`.

## Zurück-Pfeil und Mindestzahl

Innerhalb einer Aufgabe führt der linke Pfeil immer zur Startseite. Dort erscheint er zum Verlassen der App erst nach der eingestellten Zahl richtiger Antworten. Die Vorgabe ist **5**, einstellbar sind **0 bis 100**. Bei 0 ist das Verlassen sofort möglich. Escape folgt derselben Regel. Auf der Startseite steht, wie viele Aufgaben noch richtig zu lösen sind. Sobald das Ziel erreicht ist, bestätigt die Anzeige die Freigabe. Die Vorlesetaste liest den Hinweis auf der Startseite mit vor.

Diese Regel gilt für die **Bedienung innerhalb der App**. Der äußere „Schließen“-Button der MuPiBox-Webansicht, Browser-Zurück und andere Bedienelemente der Box werden dadurch nicht gesperrt. Die Mindestzahl ist deshalb eine Spielregel und kein Zugriffsschutz.

Der Zähler beginnt bei jedem App-Start neu. Es werden keine Namen, dauerhaften Schülerprofile oder Lernverläufe gespeichert.

## Lernziele

Die Aufgaben üben das Verstehen kurzer Sachtexte, das Finden einer passenden Rechnung und das Einordnen des Ergebnisses mit Einheit. Die Auswahl orientiert sich an den Bereichen Modellieren, Zahl und Operation sowie Größen und Messen des [hessischen Kerncurriculums Mathematik für die Primarstufe](https://sts-ghrf-ruesselsheim.bildung.hessen.de/modul/mathe_hr_modul_a/Rechtliche_Grundlagen/KC_Mathematik_PrSt.pdf).

Die dortigen Erwartungen beziehen sich überwiegend auf das Ende der 4. Klasse. Diese App bietet eine eigene Auswahl für Klasse 3; sie ist keine vollständige oder amtlich geprüfte Lehrplanumsetzung. Der Lernstand des Kindes und die Unterrichtsfolge können abweichen. Geometrie und die Eingabe eigener Rechenwege gehören bisher nicht zum Funktionsumfang. Alle mitgelieferten Geschichten sind Originaltexte.

## Installation und Anzeige

Das Testpaket `MuPi-Mathe-Mission-Test-beta8.mupiapp` über den Entwickler-Datei-Upload für Community-Apps installieren und die angezeigten Berechtigungen bestätigen. Nach Updates geöffnete App-Fenster schließen und neu starten.

Die App ist für Touchscreens im Querformat ausgelegt, insbesondere **800 × 480 Pixel**; kleinere Ansichten ab 480 × 320 werden unterstützt. Längere Aufgabentexte lassen sich scrollen. Auch die eigenständige Webansicht auf einem Tablet ist nutzbar. Alle Bilder und Skripte sind im Paket enthalten; zusätzliche lokale Bildfreigaben sind nicht nötig. Die Rahmenbilder sind größenoptimiert.

Die Version ist noch nicht im offiziellen Katalog veröffentlicht. MuPi Rechenspaß für Kindergartenkinder bleibt eine separate App.

## Technik, Berechtigungen und Nachweise

App-ID: `community.mupi-mathe-mission`. Die App verwendet die öffentliche MuPiBox-SDK für Einstellungen, Vorlesen, Pausieren und Verlassen sowie die Admin-SDK zum Laden und Speichern ihrer Einstellungen. Benötigt werden `storage`, `audio`, für das optionale Dateinachladen `shared-assets` und die app-eigenen Admin-Einstellungsrechte. Keine Kamera, kein Mikrofon, keine Musiksteuerung und keine externen Bildquellen.

Aufgabenprüfung, Editor und Bedienung werden mit automatisierten Tests geprüft. Browserprüfungen verwenden simulierte SDKs; reales Audio und Touch auf der Box bitte zusätzlich testen.

Bildnachweise: [ARTWORK.md](ARTWORK.md) · Lizenz: [LICENSE.txt](LICENSE.txt).

```sh
python tools/mupiapp.py pack examples/mupi-mathe-mission dist/MuPi-Mathe-Mission-Test-beta8.mupiapp --exclude README.md --exclude ARTWORK.md
python tools/mupiapp.py validate dist/MuPi-Mathe-Mission-Test-beta8.mupiapp
node --test tests/test_mathe_mission.cjs
python tests/test_mathe_mission_browser.py
```
