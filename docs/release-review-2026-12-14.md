# Release- und SDK-Abgleich vom 14. Dezember 2026

## Sync

- Offizieller Plugin-Hauptzweig: `splitti/MuPiBox-NG-Plugins`, Commit
  `2ac97c4b54bcc1c66eabe8bf63b307ff407d6b82` (12. Dezember 2026).
- Unser bisheriger Remote-Hauptzweig: `6532279`. Lokales `main` zunächst per
  Fast-forward aktualisiert und anschließend mit dem offiziellen Hauptzweig
  zusammengeführt. Bei Konflikten alter Bücherkiste-/FotoSpaß-Fassungen wurden
  die bereits geprüften Upstream-Dateien übernommen.
- Keine neue öffentliche SDK seit dem letzten Abgleich am 12. Dezember.
  Kanonische SDK und Produktionscode der vier übernommenen Apps entsprechen
  Upstream. Lokale Windows-Zeilenenden sind kein SDK-Unterschied.
- Rechenspaß (`feature/mupi-rechenspass`, `24722e7`) und MuPi Party
  (`feature/mupi-party`, `893283b`) enthalten den aktuellen Upstream-Hauptzweig
  und dieselbe SDK bereits. Ihre Testfunktionen werden durch diesen Sync
  nicht in `main` übernommen und nicht veröffentlicht.

## Box-Releases

Öffentliche Quellen:

- [Release-Manifest](https://releases.mupibox.de/manifest.json)
- [Stable 1.1.1](https://mupibox.de/mupibox-ng-stable-1-1-1/)
- [Stable-Release-Notizen](https://releases.mupibox.de/releases/1.1.1/release-notes.txt)
- [Test-Release-Notizen](https://releases.mupibox.de/releases/1.1.2-test.1/release-notes.txt)
- [Öffentliche SDK](https://github.com/splitti/MuPiBox-NG-Plugins/blob/main/docs/sdk-api-reference.md)

Stable **1.1.1**, veröffentlicht am 14. Dezember um 00:50 Uhr MEZ:
Profile, getrennte Medienbibliotheken, Favoriten, Hörpositionen und Zeitregeln;
erweiterte Elternoberfläche; Verbesserungen für Audioausgabe, Wiedergabefortsetzung,
Spotify-Synchronisierung, NAS, WLAN und Backups. Tag-/Nachtdesigns und saisonale
Effekte wurden erweitert. Direkte experimentelle TIDAL-/YouTube-Music-Provider
sind nicht enthalten.

Test **1.1.2-test.1**, veröffentlicht am 14. Dezember um 10:27 Uhr MEZ:
zusätzliche Profilverwaltung und Suchverknüpfungen, direkte GitHub-Fehlermeldelinks;
weitere Sicherheitsprüfungen für Community-App-Hosting, Fotospeicherung,
Galeriezugriffe, Archive und lokale NAS-Kopien. SQLite-, MQTT- und WebSocket-
Abhängigkeiten wurden aktualisiert. Der Herausgeber nennt Geräteprüfungen für
Display, Provider-Wiedergabe und Neuinstallation weiterhin als offen.

Das sind Box-Funktionen; sie begründen keine zusätzliche Plugin-Berechtigung
oder öffentliche SDK-Methode. Der private Kern wurde nicht eingesehen.

## Bedeutung für unsere Apps

| App / Quellversion | Ergebnis | Geräteprüfung unter neuem Release |
| --- | --- | --- |
| Bücherkiste 1.2.0-beta.16 | Bibliotheksauswahl, sichere Titelreferenzen, Aufnahmen und Editor unverändert nutzbar laut öffentlichem SDK-Vertrag | Buch speichern/erweitern, lokale Bilder im Browser und auf Touch, Zuordnung und Wiedergabe testen; neue Profil-/Medienfreigaben berücksichtigen |
| Wie lange noch? 1.2.0-beta.6 | Kalenderbild-, Türchen- und Bibliotheksfunktionen benötigen keine neue SDK | Eigene Bilder laden, Türchen öffnen, Audio starten, externe Pause und fremde Wiedergabe beim Schließen prüfen |
| FotoSpaß 1.3.1-beta.3 | Keine neue Kamera-SDK; Fotospeicherung und Galerie im neuen Testrelease härter geprüft | Aufnahme, Speichern, Galerieimport und Admin-Upload mit vorhandenen Bildern prüfen; keine behauptete Helligkeitskorrektur durch das Box-Release |
| Phoniebox-Emulator 0.2.0-beta.4 | Tasten und Favoritenalbum verwenden die unveränderte Player-/Bibliotheks-SDK | Zuordnung, Play/Pause, Lautstärke und Ausgabeziel testen; native Phoniebox-Ansicht und Community-App bleiben getrennte Oberflächen |
| Rechenspaß 0.2.0-beta.2 (lokaler Testzweig) | SDK bereits aktuell; keine Quelländerung erforderlich | Neue Garten-/Straßen-/Baumszenen und TTS am Gerät prüfen |
| MuPi Party 0.1.0-beta.3 (lokaler Testzweig) | SDK bereits aktuell; keine Quelländerung durch diesen Abgleich | Box-Lied wählen, Tanzpausen und bewussten Ausstieg testen, außerdem eigene Bilder und langsame TTS |

## Weiter offene öffentliche SDK-Möglichkeiten

- Kein dediziertes Ereignis „ausgewählter Bibliothekstitel beendet“.
- `library.play` startet weiterhin ab dem gewählten Titel innerhalb eines Ordners;
  kein öffentliches Single-Track-/No-Autoadvance-Argument.
- Globale Player-Befehle haben weiterhin keinen atomaren Parameter „nur für diese
  Wiedergabesitzung“. Statusprüfung und anschließender Befehl sind getrennt.
- Keine dokumentierte Weiterleitung des GPIO-Drehreglerdrucks als Plugin-Buzzer.
  Die öffentlichen Controller-Ereignisse allein garantieren keine GPIO-Zuordnung.
- Keine neue öffentliche Profil-API für eigene Spielstände pro Kind. Automatische
  Trennung eigener App-Daten pro Profil wird durch den SDK-Vertrag nicht zugesichert.

## Prüfungen und Grenzen

- 249 Node-Tests für SDK, Bücherkiste, Countdown, FotoSpaß, Phoniebox-Emulator
  und gemeinsame Bibliotheks-/Dateifunktionen bestanden.
- Python-Paket-, Katalog-, Manifest- und Theme-Suite: 106 Prüfungen, davon
  94 bestanden und 12 umgebungsbedingt übersprungen (11 Browserprüfungen
  nicht aktiviert, 1 Symlink-Prüfung mangels Windows-Recht). Protokoll:
  `dist/sync-dec14-python.log`.
- Bücherkiste, Countdown, FotoSpaß und Phoniebox-Emulator erfolgreich gepackt
  und mit dem aktuellen Paketprüfer validiert.
- Anfängliche Windows-Testprobleme: Theme-Dateipfade mit Backslashes statt
  Paket-Slashes; Test-Fixtures auf `.as_posix()` korrigiert. Der Symlink-Test
  wird nur bei Windows-Fehler 1314 (fehlendes Erstellungsrecht) übersprungen;
  auf Linux bleibt die tatsächliche Symlink-Abwehrprüfung aktiv.
- Keine neue App-Funktion, keine neuen Rechte unserer App-Pakete und kein PR.
  Eine Installation der Box-Firmware wurde nicht ausgeführt. Lokale Mock-/Paket-
  Tests beweisen keine Ausführung auf Stable 1.1.1 oder Test 1.1.2-test.1.
