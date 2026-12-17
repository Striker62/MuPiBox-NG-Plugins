# Sicherung der MuPiBox-App-Arbeitsstände · 17. Dezember 2026

Reine Sicherung vor späterem Aufräumen, keine freigegebene Version und kein aufgelöster Integrationsstand. Der ursprüngliche sichtbare Arbeitsstand einschließlich des offenen Konflikts in `tools/publish_catalog.py` ist erhalten. Keinen Pull Request oder Release aus diesem Branch erstellen.

## Umfang

Alle versionierten und nicht ignorierten neuen Dateien des Arbeitsordners `MuPiBox-NG-Plugins-five-buttons`, einschließlich Party, Rechenspaß, Wochenplan, Mathe-Mission, Tests und SDK-Abgleichsnotiz. Der bisher nur lokale Commit `bdd9a2d` ist über die Elternhistorie enthalten.

Ein zusätzlicher Eltern-Commit erhält die gestagten Dateiversionen. `git-state.json` dokumentiert ursprünglichen HEAD, Merge-Partner, sämtliche Index-Stufen und SHA-256-Prüfsummen der sichtbaren Arbeitsdateien. Alle referenzierten Index-Objekte sind über die Sicherungshistorie erreichbar. Bei Textdateien kann die Git-Zeilenenden-Normalisierung gelten.

Ältere eigene FotoSpaß-Entwürfe und der Quellcode des Standalone-PC-Adventskalenders liegen unter `local-drafts/`; ohne Audio-/Buchmedien. `draft-files.json` enthält die Inhaltsprüfsummen.

## Maßgebliche aktuelle App-Branches

- `feature/mupi-escape`
- `feature/mupi-party`
- `feature/mupi-rechenspass`
- `feature/mupi-wochenplan`
- `feature/mupi-mathe-mission`
- `feature/community-timer-sdk`
- `feature/wochenplan-alarms`

Die eigenständigen App-Branches bleiben die getesteten Entwicklungsstände. Insbesondere liegt die Alarmversion im Alarm-Branch, während der ältere gemeinsame Arbeitsstand hier zusätzlich gesichert ist. Der lokale Timer-/Alarm-Arbeitsordner wurde gegen `feature/wochenplan-alarms` geprüft: keine abweichenden oder zusätzlichen nicht ignorierten Quelldateien.

## Wiederherstellung und Grenzen

Die Index-Einträge enthalten Dateimodus, Git-Objekt und Stufe. Die Objekte sind über die Sicherungshistorie erreichbar. Eine spätere Wiederherstellung sollte in einem separaten Checkout erfolgen. Kein ursprünglicher Arbeitsordner, Merge-Index oder Branch wurde umgeschrieben. Es wurde nichts gelöscht.

Dies ist eine Sicherungsprüfung anhand von Dateiinhalten und Git-Objekten, keine erneute Funktionsprüfung aller Apps. Persönliche Medien, Zugangsdaten, private Core-Quellen, Caches und generierte Testausgaben sind nicht Teil dieser zusätzlichen Sicherung. Bereits versionierte Dateien der ursprünglichen Repository-Historie bleiben erhalten. Nicht versionierte allgemeine Hilfsskripte im äußeren `work`-Ordner werden dadurch nicht pauschal zur Löschung freigegeben.
