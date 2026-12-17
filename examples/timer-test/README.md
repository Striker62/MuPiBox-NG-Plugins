# MuPi Timer-Test · 0.1.0-beta.1

Getrennte Entwicklertest-App für die dokumentierten Core-Timer. Noch keine Integration in den Wochenplan und kein offizieller Katalogeintrag.

## Installation

`MuPi-Timer-Test-beta1.mupiapp` über den Entwickler-Datei-Upload installieren. `timers`, `storage` und optional den benötigten Audiotest über `audio` genehmigen. Benötigt einen kompatiblen NG-Testhost mit Timer-Core; dauerhafte Speicherung ist ab 1.1.2-test.5 dokumentiert. Die Anzeige allein bestätigt keine erfolgreiche Geräteabnahme.

## Praxistest am lokalen Touchscreen

1. App öffnen. „Core-Timer erreichbar“ muss erscheinen. Andernfalls den genauen Fehler melden. Der PC-Browser/QR-Zugang kann Timeraufrufe ablehnen; direkt am Display testen.
2. Optional „Kurzen Testton bei Fälligkeit einschalten“ aktivieren. Vorher das konfigurierte Ausgabegerät prüfen.
3. Slot 1 auf 30 und Slot 2 auf 90 Sekunden setzen. Beide Fälligkeiten müssen angezeigt werden.
4. Einen Slot bewusst abbrechen und mit „Neu laden“ prüfen, dass nur der andere weiterbesteht.
5. App mit dem Zurück-Pfeil verlassen. Bei Fälligkeit muss der Core die App wieder öffnen. Protokoll und gegebenenfalls Ton beobachten.
6. Bei offener App prüfen, ob `timer.fired` ankommt. Der behandelte Slot wird danach abgeräumt. Bei ausgeschaltetem Ton bleibt die Zustellung trotzdem sichtbar.
7. Zum Neustarttest erneut 300 Sekunden oder mehr setzen, App verlassen und die Box rechtzeitig neu starten. Timer muss erhalten bleiben und bei Fälligkeit einmal behandelt werden.
8. App danach nochmals öffnen: kein zweiter Ton für denselben Timer. Auch zwei gleichzeitig fällige Slots separat prüfen.

Für ausgeschaltete Box, lange Ausfälle und Standby gelten die Core-Regeln; dies ist kein Einschalt-Wecker. Update der Test-App kann Timer löschen. Wenn die App pausiert oder unsichtbar ist, startet sie keinen Testton und hält nur die lokale Countdown-Anzeige an; gesetzte Core-Timer werden beim Schließen nicht automatisch abgebrochen.

Das Testprotokoll bleibt nur während der App-Ansicht sichtbar. Tonwahl und bis zu 20 behandelte Timer-Identitäten bleiben im app-eigenen Speicher. Keine personenbezogenen Daten, Cloud, Kamera oder Netzwerkberechtigung. Gestaltung: eigene HTML/CSS-Oberfläche, keine fremden Bilder. Lizenz: MIT.

## Entwicklertests

```sh
node --test tests/test_sdk_timers.cjs
python tools/mupiapp.py pack examples/timer-test dist/MuPi-Timer-Test-beta1.mupiapp --exclude README.md
python tools/mupiapp.py validate dist/MuPi-Timer-Test-beta1.mupiapp
```

Schnittstellenumfang und Grenzen: [Timer-SDK-Testdokumentation](../../docs/community-timer-preview.md).
