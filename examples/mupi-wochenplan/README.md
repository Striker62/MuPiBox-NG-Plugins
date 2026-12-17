# MuPi-Wochenplan

Eine digitale Magnettafel für Kinder: Pro Wochentag eine farbige Spalte, dazu eine Schublade mit Bildmagneten. Kinder stellen ihre Woche per Touch oder Maus selbst zusammen.

**Version: 1.0.0** · eigenständig installierbare Community-App; noch kein offizieller Katalogeintrag.

## Wochenansicht und Bearbeiten

Die App startet mit der großen Wochenübersicht **ohne Magnet-Schubladen**. Tage lassen sich vergrößern und Magnete vorlesen; der Plan kann dabei nicht versehentlich verändert werden.

Durch **Doppeltippen auf die Tafel** werden die Schubladen und Änderungsfunktionen eingeblendet. Die obere Titelleiste entfällt; sichtbar bleibt ein kleiner Zurück-Pfeil. Die eingeblendete Taste **Fertig** (Haken) beendet das Bearbeiten und zeigt wieder die reine Übersicht. Änderungen werden bereits während des Bearbeitens gespeichert. Doppeltippen ist eine einfache Umschaltung, kein Passwortschutz. Am PC funktioniert auch ein Doppelklick; die Taste F2 schaltet den Modus ebenfalls um. Bei jedem neuen App-Start ist zunächst wieder die Wochenansicht aktiv.

## Auf der Tafel

- Sieben Spalten von Montag bis Sonntag. Der heutige Tag wird hervorgehoben.
- 63 bunte, plastisch gestaltete Bildmagnete im Stil des MuPi-Covers, in fünf Kategorien: Alltag, Familie, Termine, Freizeit und besondere Tage.
- Magnete ziehen und ablegen oder einen Magneten antippen und danach auf einen Tag tippen. Ein Magnet kann mehrfach verwendet werden.
- Bereits gesetzte Magnete auf andere Tage verschieben, mit den Pfeiltasten im Auswahlbereich umsortieren oder zurücklegen.
- Bis zu zwölf Magnete je Tag. Die Spalten lassen sich bei Bedarf scrollen.
- Den Tagesnamen antippen, um den Tag groß anzusehen. Im Bearbeitungsmenü öffnet die Sonne den heutigen Tag und das Raster die gesamte Woche. Der Zurück-Pfeil führt aus der Tagesansicht ebenfalls zur Woche.
- Beim Anlegen eines Magneten kann eine Uhrzeit eingegeben oder **Ohne Uhrzeit** gewählt werden. Abbrechen legt keinen Magneten an. Uhrzeiten erscheinen gut lesbar in der Tagesansicht; die Wochenübersicht bleibt ohne Zeitbeschriftungen.
- Im Bearbeitungsmodus öffnet **Doppeltippen oder Doppelklick auf eine eingeplante Kachel** die Uhrzeiteingabe. Dort kann die Uhrzeit nachgetragen, geändert oder entfernt werden.
- Magnete werden von früh nach spät angezeigt. Einträge ohne Uhrzeit folgen danach, gleiche Uhrzeiten behalten ihre relative Reihenfolge. Das gilt auch für vorhandene Pläne und die Vorlesereihenfolge. Keine Weckfunktion oder Erinnerungsalarme.
- Automatisches Vorlesen ist standardmäßig ausgeschaltet. Es kann in der Web-Verwaltung oder über die Lautsprechertaste aktiviert werden. Eine zusätzliche Taste dient zum Vorlesen des ausgewählten Tages bzw. des heutigen Tages.
- Änderungen werden auf der Box gespeichert und können über den gebogenen Pfeil rückgängig gemacht werden (bis zu 20 Schritte während der laufenden Sitzung).

Die Woche wiederholt sich wie bei einer echten Magnettafel. Es gibt keinen automatischen Wochenwechsel, kein selbsttätiges Leeren und keine Punkte oder Belohnungen. Die App startet ohne Sprachansage.

## Web-Verwaltung

In der MuPiBox-Administration **Community-Apps → MuPi-Wochenplan → App-Verwaltung öffnen**.

Unter **Magnete** stehen Überschrift, Vorlesen, Beschriftungen, Kategorien, Verfügbarkeit und Namen zur Verfügung. Bis zu 24 eigene Magnete können ergänzt werden. PNG, JPEG oder WebP mit höchstens 2 MB und 4 Megapixeln können als eigene Magnetbilder hochgeladen werden.

Unter **Wochenvorlage** lässt sich eine typische Woche mit Magneten und optionalen Uhrzeiten vorbereiten. Eine Beispielwoche kann in den Entwurf geladen werden. Nach **Alles speichern** übernimmt die normale App-Anzeige die Einstellungen automatisch. Eine geänderte Wochenvorlage muss weiterhin ausdrücklich im Spiel geladen werden.

Die Vorlage wird beim ersten Start verwendet. Spätere Vorlagenänderungen überschreiben den Kinderplan nicht automatisch. Im Spiel kann die Vorlage bewusst über das Menü geladen werden; vor dem Ersetzen erscheint eine Bestätigung. Auch das Leeren einer Woche wird bestätigt und bleibt rückgängig machbar.

Ausgeschaltete Magnete verschwinden aus der Schublade, bleiben aber auf bereits geplanten Tagen erhalten. Eigene Bilddateien werden beim Austauschen oder Ausblenden nicht automatisch gelöscht. Bei Speicherfehlern bleibt der Entwurf erhalten; konkurrierende Änderungen in der Web-Verwaltung werden über eine Revision erkannt.

## Speicher und eigene Bilder

App-ID: `community.mupi-wochenplan`. Der gemeinsame Kinderplan der Box liegt im eigenen SDK-Speicher unter `week-plan-v1`; getrennte Kinderprofile und eine Planhistorie über mehrere Wochen sind nicht enthalten.

Eigene Bilder liegen ausschließlich unter `CommunityApps/community.mupi-wochenplan/magnete/`. Die Web-Verwaltung schreibt neue, eindeutige Dateinamen und überschreibt vorhandene Dateien nicht. Keine externen Bild-URLs, keine Unterordner außerhalb dieses App-Bereichs. Ohne Zugriff auf ein eigenes Bild bleibt ein Ersatzsymbol sichtbar. Für den ersten Test ist kein eigener Inhalt erforderlich.

Spielrechte: `storage`, `audio`, `shared-assets`. Verwaltungsrechte: `settings.read`, `settings.write`, `files.read`, `files.write`, begrenzt auf `magnete`. Die App verwendet keine Kamera, kein Mikrofon, keine Musikplayer-Steuerung und keine privaten Core-APIs. Die TTS-Stimme der Box muss für Sprachansagen eingerichtet sein; ohne Ton bleibt die Tafel bedienbar.

Bei einer Unterbrechung pausiert die Bedienung. Fortsetzen erfolgt über **Weitermachen**. Bei einem Speicherfehler bleibt der aktuelle Plan sichtbar und kann erneut gespeichert werden. Die App meldet fehlgeschlagenes Laden, statt einen unbekannten gespeicherten Plan automatisch zu ersetzen.

## Installation

Das `.mupiapp`-Paket über **Community-Apps → eigenes Plugin testen → App-Paket auswählen** installieren und die angezeigten App- und Verwaltungsrechte freigeben. Alle mitgelieferten Magnete und das Cover sind lokal im Paket enthalten. Herkunft: [ARTWORK.md](ARTWORK.md), Code-Lizenz: [LICENSE.txt](LICENSE.txt).

## Entwicklung

Die Oberfläche ist für Querformat ab 480 × 320 ausgelegt; 800 × 480 ist die Hauptansicht. Tests unter `tests/test_wochenplan*` prüfen die Datenlogik und den tatsächlichen UI-Code mit einer simulierten öffentlichen SDK. Reale TTS, Touch-Runner und Bildfreigaben müssen auf der Box geprüft werden.

```sh
python tools/mupiapp.py pack examples/mupi-wochenplan dist/MuPi-Wochenplan-1.0.0.mupiapp --exclude README.md --exclude ARTWORK.md
python tools/mupiapp.py validate dist/MuPi-Wochenplan-1.0.0.mupiapp
```


Sprachausgabe in der Webansicht wird über die Box ausgegeben. Deshalb ist die Voreinstellung aus. Die bewusste Vorlesetaste funktioniert weiterhin. Eine zuvor ausdrücklich gespeicherte Vorlese-Einstellung bleibt erhalten; gegebenenfalls in der Web-Verwaltung einmal ausschalten und speichern.


Die mitgelieferten Magnetbilder sind Teil des App-Pakets und funktionieren auch in der Webansicht ohne Zugriff auf lokale Nutzerdaten. Vorhandene Pläne, Bezeichnungen und eigene Bilder bleiben beim Update erhalten.


Zum späteren Ändern der Uhrzeit im Bearbeitungsmodus einen gesetzten Magneten antippen und die Uhr-Taste wählen. Beim Verschieben auf einen anderen Tag bleibt seine Uhrzeit erhalten. Die Pfeiltasten sortieren nur Einträge ohne Uhrzeit; Termine mit Uhrzeit bleiben chronologisch eingeordnet.

## Automatische Aktualisierung

In der normalen Anzeige prüft die App alle fünf Sekunden auf gespeicherte Änderungen des Plans und der Einstellungen. Wochen- oder Tagesansicht bleibt dabei erhalten, ohne automatische Sprachansage. Während Bearbeiten, offenen Dialogen, Speichern, Pause oder ausgeblendeter App erfolgt keine Übernahme. Bei vorübergehenden Verbindungsfehlern bleibt der sichtbare Plan erhalten; die nächste Prüfung versucht es erneut. Gleichzeitiges Bearbeiten auf mehreren Geräten wird nicht zusammengeführt; bitte jeweils nur an einem Gerät bearbeiten.

## Enthaltene zusätzliche Motive

28 zusätzliche Motive im bisherigen Stil: Kochen, Einkaufen, Hände waschen, Pflanzen gießen, Müll entsorgen, Großeltern besuchen, Geschwisterzeit, Babysitter, Mama bei der Arbeit, Papa bei der Arbeit, Kinderarzt, Logopädie, Ergotherapie, Musikunterricht, Kinderturnen, Zoo, Bücherei, Kino, Wandern, Reiten, Übernachten, Ostern, Karneval, Halloween, Nikolaus, Ferien, Spazieren gehen, Restaurant. Die vorhandenen 35 Motive und ihre Kennungen bleiben unverändert. Der zusätzliche Bildbogen enthält sieben Spalten und vier Reihen bei 896 × 512 Pixeln.

## Eigene Magnete löschen

In der Web-Verwaltung einen eigenen Magneten auswählen und **Eigenen Magneten löschen** bestätigen, danach **Alles speichern**. Der Magnet entfällt aus der Auswahl und der Wochenvorlage; bei der nächsten Aktualisierung wird er auch auf eingeplanten Tagen nicht mehr angezeigt. Hochgeladene Bilddateien bleiben erhalten. Eingebaute Motive können über **In der Magnet-Schublade zeigen** ausgeblendet werden. Mindestens ein Magnet muss eingeschaltet bleiben.
