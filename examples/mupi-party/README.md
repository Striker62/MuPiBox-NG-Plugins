# MuPi Party · 0.1.0-beta.1

Erster lokaler Teststand, noch kein Pull Request und kein Katalogeintrag.
ID `community.mupi-party`. Offline-Spiele, Originalmotive und zwei selbst erzeugte
Instrumentalschleifen. Einstellungen und optionale eigene Bilder bleiben auf der Box.

## Drei Spiele
- **Stopptanz:** Auf bewussten Start spielt eine gebündelte Partymelodie. Nach
  zufälligen Zeitspannen pausiert sie, alle bleiben stehen. Niemand scheidet aus.
  Der rote Buzzer kann einen Wechsel auch bewusst auslösen. Native App-eigene
  Musikpausen werden verwendet; ältere Hosts stoppen/starten nur diese Musikstimme.
  Keine globalen `playback.control`-Aufrufe und kein automatisches Wiederstarten
  eines fremden Box-Titels. Eigene Bibliotheks-/Spotify-Musik ist in diesem
  ersten Stand noch nicht auswählbar.
- **Bilderraten:** 3×3 oder 4×4 Felder verdecken ein Bild. Zufällige Felder öffnen
  sich nacheinander. Buzzern hält das Aufdecken sofort an. Die Spielleitung
  bestätigt eine gesprochene Vermutung, deckt weiter auf oder zeigt die Lösung.
  Keine Spracherkennung und keine automatische Bewertung der Kinderstimme.
- **Was fehlt?:** Drei, vier oder sechs Bilder merken, kurze Verdeckung, dann
  fehlt genau ein Bild. Buzzern und die fehlende Sache benennen; die Spielleitung
  bestätigt, löst auf oder lässt die gleichen Bilder erneut merken.

## Bedienung und Buzzer
Großer roter Bildschirmknopf, Leertaste/Enter außerhalb anderer Bedienelemente
oder native Tastatur-Aktivierung des fokussierten Buzzerknopfs. Zusätzlich werden
vom Host weitergeleitete Controller-Ereignisse `A`/`START` mit `action:press`
angenommen. Wiederholte Tastaturereignisse werden ignoriert. Back/Escape führt
zur Spielauswahl; von dort zur MuPiBox.

Ein Bluetooth-ESP-Buzzer ist noch nicht geflasht oder auf echter Hardware getestet.
Der Drehregler-Taster wird **nicht direkt** aus GPIO gelesen: Er kann erst als
Spiel-Buzzer dienen, wenn der Box-Host ein passendes Eingabeereignis an die App
weitergibt. Eine normale globale Play/Pause-Belegung reicht dafür nicht.

Bei App-/Browser-Pause stoppen Timer und die App-eigene Musik. Wieder sichtbar
geworden, geht es erst nach „Weiterspielen“ bewusst weiter. Rätselfortschritt und
Merkbilder bleiben dabei erhalten; ein unterbrochenes Bildladen beginnt neu.

## Verwaltung und eigene Bilder
App-Verwaltung öffnen: Spiele, Raster, Zeiten, Merkbildanzahl, Partymelodie und
TTS wählen. Eigene JPEG/PNG/WebP-Dateien (maximal 8 MiB Eingang) werden nach
Signaturprüfung als JPEG mit maximal 1280 Pixel Kantenlänge und 2 MiB gespeichert.
Bis zu zwölf eigene Bilder ergänzen die acht mitgelieferten Motive. Bildtitel
lassen sich bearbeiten und dienen als Lösung für die Spielleitung.

Dateien: `CommunityApps/community.mupi-party/images/`. Ein Upload legt eine
neue, zufällig benannte Datei an und überschreibt keine vorhandene. Erst
„Änderungen speichern“ übernimmt die Zuordnungen revisionsgeprüft. Entfernen
löscht nur den Verweis aus dem Entwurf; schon hochgeladene Dateien werden nicht
ungefragt gelöscht. Auch ein verworfener Entwurf kann daher Bilddateien zurücklassen.

Rechte: `storage`, `audio`, `shared-assets`, `controller`; Admin separat
`settings.read/write`, `files.read/write`, ausschließlich `images`. Kein Netzwerk,
keine Mikrofonaufnahme, keine privaten Core-APIs und keine Gerätepfade.
TTS nutzt die vorhandene Box-Konfiguration. Der normale Browserpreview täuscht
keine hörbare Musik oder TTS vor; echte Audio-/Drehregler-Abnahme auf der Box nötig.

## Gestaltung und Lizenz
Originale SVG-Ratebilder und selbst synthetisierte Instrumentalmelodien: MIT,
siehe LICENSE.txt. Das neue MuPi-Party-Cover wurde mit dem integrierten
Bildwerkzeug erzeugt. Die öffentliche MuPi-Klavier-Illustration diente nur als
Figuren-/Stilreferenz; es wurden keine privaten Core-Assets übernommen.
Icon und Cover verwenden im ersten Teststand dieselbe quadratische PNG-Datei.
Siehe ARTWORK.md für Bildprompt und Herkunft.

## Lokale Prüfung

`node --test tests/mupi-party.test.cjs` prüft Spielzustände, sichere
Bildzuordnungen und die ausschließlich App-eigene Musiksteuerung einschließlich
verzögertem Musikstart beim Verlassen. `python tools/test_mupi_party_browser.py`
prüft die Oberfläche in Edge bei 800 × 480 und 480 × 320 sowie die Verwaltung
mit simuliertem SDK. Das ersetzt keine Prüfung von Audio, Touch und Drehregler
auf der Box. `python tools/build_mupi_party_audio.py` erzeugt die beiden
Originalmelodien reproduzierbar neu.

Paket erstellen: `python tools/mupiapp.py pack examples/mupi-party dist/mupi-party.mupiapp --exclude README.md --exclude ARTWORK.md`.
