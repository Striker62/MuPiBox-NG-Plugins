# MuPi Mathe-Mission · 0.1.0-beta.5

Erste eigenständige Testversion mit Sachaufgaben für ein Kind in Klasse 3. App-ID: `community.mupi-mathe-mission`. Noch kein offizieller Katalogeintrag und kein Pull Request. Die Kindergarten-App MuPi Rechenspaß bleibt separat.

## Spielen

MuPi tritt als älterer Entdecker mit Jacke, Rucksack und Notizbuch auf. Auf der Startseite wählt das Kind Schulausflug, Einkaufen, Sport & Freizeit, Forscherstation oder gemischte Missionen.

Die erste Fassung enthält **16 selbst geschriebene Aufgabenmuster mit wechselnden Zahlen**. Themen sind Anzahlen und Grundrechenarten, Geld und Rückgeld, Zeitspannen, Längen, Gewichte, Flüssigkeitsmengen und eine kleine Beobachtungstabelle. Der Einstieg verwendet den Zahlenraum bis 100. Bis 1000 und Aufgaben mit mehreren Rechenschritten bzw. einer Meter-/Zentimeterumrechnung sind in der Verwaltung wählbar. Geldaufgaben verwenden Beträge bis 50 Euro.

Die Aufgabe gibt keine Rechenart vor. Das Kind liest die Geschichte, findet einen Rechenweg und gibt die Zahl über die Bildschirmtastatur oder eine echte Tastatur ein. Die Einheit wird angezeigt. Bei Geld ist ein Komma möglich, zum Beispiel `3,50`; bei ganzen Zahlen wird kein Tausenderpunkt eingegeben. Die Prüfung kontrolliert das Ergebnis, nicht den individuellen Rechenweg. Nach einer richtigen Antwort zeigt die App einen möglichen Lösungsweg mit Rechnung und Einheit. Die nächste Aufgabe startet ausdrücklich über die Taste. Es gibt keinen Zeitdruck und keine Strafe für Fehlversuche.

Drei Tipps helfen schrittweise: Was ist gesucht? Welche Angaben bzw. Zusammenhänge helfen? Welche Rechnung passt? Die Vorlesetaste liest auf Wunsch. Automatisches Vorlesen ist standardmäßig aus; Sprache wird von der TTS-Konfiguration der Box übernommen und auch bei Bedienung auf einem Tablet über die Box ausgegeben.

## Verwaltung

**Community-Apps → MuPi Mathe-Mission → App-Verwaltung öffnen.**

- Zahlenraum bis 100 oder 1000.
- Startthema; das Kind kann auf der Startseite ein anderes Thema wählen.
- Mehrere Rechenschritte und Einheitenumrechnung zuschalten.
- Automatisches Vorlesen zuschalten.

Die Verwaltung zeigt eine Beispielaufgabe und speichert mit Revisionsprüfung. Bei einem Fehler bleibt der Entwurf erhalten. Nach Änderungen die App neu öffnen. Aufgaben, Eingaben und die Anzeige „gelöst“ gelten nur für die aktuelle Sitzung. Es werden keine Namen oder dauerhaften Schülerprofile angelegt.

## Anlehnung an die hessischen Vorgaben

Orientierung: [Hessisches Kerncurriculum Mathematik, Primarstufe](https://sts-ghrf-ruesselsheim.bildung.hessen.de/modul/mathe_hr_modul_a/Rechtliche_Grundlagen/KC_Mathematik_PrSt.pdf), insbesondere die Bereiche Modellieren, Zahl und Operation sowie Größen und Messen. Die dort beschriebenen Erwartungen beziehen sich überwiegend auf das Ende von Klasse 4; der konkrete Lernweg in Klasse 3 wird schulisch ausgestaltet.

Die App greift kurze Sachtexte, das Übersetzen in Rechnungen und die Rückbeziehung der Ergebnisse auf die Situation auf. Zahlenräume und Themen dieser Testversion sind eine eigene Auswahl für Klasse 3 und keine vollständige oder amtlich geprüfte Lehrplanumsetzung. Die Geschichten sind Originaltexte, keine kopierten Schulbuchaufgaben. Geometrie, offene Modellierungsaufgaben und die Erklärung eigener Lösungswege sind noch nicht Bestandteil der ersten Version.

## Gestaltung und Installation

Alle Bilder und Skripte liegen im Paket. Cover 512 × 512 und Icon 192 × 192 Pixel verwenden dasselbe neue MuPi-Motiv. Hintergrund und Themenzeichen sind lokale CSS-/SVG-Grafiken. Herkunft: [ARTWORK.md](ARTWORK.md), Lizenz: [LICENSE.txt](LICENSE.txt).

Das Paket `MuPi-Mathe-Mission-Test-beta5.mupiapp` über den Entwickler-Datei-Upload für Community-Apps installieren und die angezeigten Berechtigungen bestätigen. Nach Updates geöffnete App-Fenster schließen und neu starten. Hauptansicht: 800 × 480 im Querformat; kleinere Ansichten scrollen den Aufgabentext bei Bedarf. Auf Tablets funktioniert die eigenständige Webansicht ohne lokale Bildfreigaben.

Verwendet werden nur die öffentliche SDK für Einstellungen, TTS, Lebenszyklus und App-Ende sowie die separate Admin-SDK für Einstellungen. Keine Kamera, kein Mikrofon, keine Musiksteuerung, keine privaten Core-APIs und keine externen Bildquellen. Browserprüfungen verwenden simulierte SDKs; reales Audio und Touch auf der Box zusätzlich testen.

```sh
python tools/mupiapp.py pack examples/mupi-mathe-mission dist/MuPi-Mathe-Mission-Test-beta5.mupiapp --exclude README.md --exclude ARTWORK.md
python tools/mupiapp.py validate dist/MuPi-Mathe-Mission-Test-beta5.mupiapp
node --test tests/test_mathe_mission.cjs
```

Die Zurück-Taste links führt aus einer Aufgabe zunächst zur Startseite und erst von dort aus der App. Die Escape-Taste verhält sich genauso. Es gibt keine zusätzliche Home-Taste im Kopfbereich.


## Eigene Aufgaben und Verlassen

Die Web-Verwaltung enthält einen Editor für bis zu 20 eigene Aufgaben: Thema, Titel, Geschichte, Frage, Zahlen- oder Geldantwort, Einheit, bis zu drei optionale Tipps und einen freien Lösungsweg. Eigene Aufgaben haben feste Zahlen. Antwort und Erklärung bitte selbst fachlich prüfen. Aufgaben können aktiviert, bearbeitet und nach Bestätigung gelöscht werden. „Alles speichern“ übernimmt den Entwurf; danach die App neu öffnen.

Die Aufgabenquelle lässt sich auf Beispiele, eigene Aufgaben oder beides einstellen. Im gemischten Modus wechseln passende eigene Aufgaben und Beispiele. Zahlenraum, Thema und Freigabe mehrerer Rechenschritte filtern die Auswahl.

Die Mindestzahl vor dem Verlassen ist in der Verwaltung von 0 bis 100 einstellbar (Standard: 5). Gezählt werden richtige Antworten pro App-Start. Innerhalb einer Mission führt der linke Pfeil immer zur Startseite. Dort erscheint er erst nach Erreichen der Mindestzahl zum Verlassen der App. Escape hält dieselbe Regel ein. Dies ist kein Zugriffsschutz: Die äußere Box-Bedienung bleibt verfügbar. Fortschritt wird nicht dauerhaft gespeichert.

Eigene Aufgaben werden als strukturierte App-Einstellungen gespeichert, ohne zusätzliche Datei- oder Netzwerkberechtigungen. Bei Ladefehlern kann erneut geladen werden; ungültige Einstellungen werden nicht still durch Beispiele ersetzt.


## Themenrahmen

Vier lokale, größenoptimierte WebP-Rahmen im Abenteuer-Comicstil begleiten Schulausflug, Einkaufen, Sport und Forscherstation. Der Rahmen richtet sich nach der tatsächlichen Aufgabe, auch bei gemischten Missionen und eigenen Aufgaben. Die Startseite folgt der Themenwahl; „Gemischte Missionen“ verwendet den neutralen Hintergrund. Aufgabenfläche und Zahlenfeld bleiben ruhig und gut lesbar. Keine neuen Berechtigungen.


## Antwortmodus

In der Web-Verwaltung unter „Antworten im Spiel“ wählen: „Zahl selbst eingeben“ (bisheriger Standard) oder „Drei Antworten zur Auswahl“. Im Auswahlmodus ersetzt eine Gruppe großer Antworttasten die Zahlentastatur. Antippen prüft sofort; bei einer falschen Wahl kann erneut gewählt werden. Nur eine richtige Lösung zählt zur Mindestzahl. Die Reihenfolge wird bei jeder neuen Aufgabe gemischt. Bei Zahlen- und Geldaufgaben erzeugt die App zwei unterschiedliche falsche Zahlen neben der richtigen Antwort; alle drei zeigen die Einheit. Die Vorlesetaste liest auch die angebotenen Antworten vor. Auf der Tastatur wählen 1, 2 und 3 die Antwort A, B beziehungsweise C.

Eigene Aufgaben können als „Drei Textantworten“ angelegt werden: Antworten A, B und C eingeben und die richtige Textantwort markieren. Auch hier wird die Reihenfolge im Spiel gemischt. Textaufgaben verwenden immer Antworttasten, unabhängig vom allgemeinen Zahlenmodus. Zum Beispiel: „Um 14 Uhr“, „Um 16 Uhr“, „Um 17 Uhr“. Es gibt keine freie Texteingabe auf dem kleinen Display. Aufgaben im Editor prüfen, alles speichern und die App neu öffnen. Bestehende Zahlenaufgaben und Einstellungen bleiben erhalten.
