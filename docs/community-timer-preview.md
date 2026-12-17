# Experimentelle Timer-SDK-Erweiterung · 17. Dezember 2026

Eigene Test-Erweiterung auf Basis der veröffentlichten [Core-Entwicklerdoku](https://github.com/splitti/MuPiBox-NG/blob/develop/DEVELOPMENT.md#community-web-app-timers-initial-sdk). Keine offizielle Freigabe des öffentlichen SDK-Umfangs und kein Hardware-Abnahmebericht. Die erste dauerhafte Core-Implementierung ist ab NG **1.1.2-test.5** beschrieben. Ältere Hosts können `timers` bei Installation oder Aufruf ablehnen.

## JavaScript

```js
await sdk.timers.set(1, 60);       // Slot 1, in 60 Sekunden
const result = await sdk.timers.list();
await sdk.timers.cancel(1);
sdk.on('timer.fired', ({slot}) => { /* danach Core-Liste abfragen */ });
```

Drei dokumentierte Bridge-Aufrufe, keine direkten HTTP-/Admin-Routen: `timer.set`, `timer.list`, `timer.cancel`. Slots sind ganze Zahlen 1 oder 2, Verzögerungen ganze Sekunden von 5 bis 2592000 (30 Tage). Antworten enthalten `timers` mit `slot`, ISO-Zeit `dueAt` und booleschem `delivered`. Eine leere/null Timer-Liste wird als leere Liste behandelt; andere ungültige Antworten werden abgelehnt. `timer.fired` wird nur für die zwei gültigen Slots weitergereicht.

Manifest-Berechtigung `timers` samt Begründung ausdrücklich deklarieren und am Host freigeben. `audio` ist unabhängig davon für den Signalton nötig; die Test-App benötigt `storage` zur persistenten Behandlung bereits zugestellter Timer. Der Paketprüfer erkennt nur die zusätzlich dokumentierte Berechtigung; bestehende Archiv-, Größen-, Pfad- und Freigabeprüfungen bleiben wirksam. Die SDK-Erweiterung lässt API-Version 1 und Revision 1.2 bestehen und ergänzt nur einen experimentellen Namensraum. Alte Methoden ändern ihr Verhalten nicht. Ein unterstützter Namensraum im JavaScript beweist weder einen kompatiblen Core noch eine Freigabe.

Die Test-App prüft die tatsächliche Verfügbarkeit zunächst mit dem lesenden `timer.list` statt sie aus einer möglicherweise älteren Capability-Liste abzuleiten. Ein alter oder verweigernder Host zeigt einen Fehler und aktiviert keine Timer-Bedienelemente. Die eigenständige Vorschau simuliert keine Timer.

## Core-Verhalten laut Dokumentation

Zwei Slots je App und aktivem lokalen Profil. Timer bleiben nach App-Ende, Core-Neustart und Ausschalten in SQLite erhalten. Die Box muss zur Ausführung laufen; Standby, Profilregeln und Kindersicherung werden nicht umgangen. Bei Fälligkeit kann die App geöffnet und damit eine andere App oder Wiedergabe unterbrochen werden. Ein offenes Fenster erhält `timer.fired`; ein neu geöffnetes Fenster muss `timer.list` nach zugestellten Einträgen abfragen. Das fünfminütige Nachlauffenster begrenzt veraltete Alarme.

`delivered` bedeutet, dass der native Host den einmaligen Start beansprucht hat; es beweist keinen hörbaren Ton. Ein Signal wird von der App selbst angefordert. Die Test-App merkt die Identität Slot + dueAt vor dem Signal im App-Speicher und räumt den Timer nach der Behandlung mit `timer.cancel` ab. So sollen erneutes Öffnen und wiederholte Ereignisse keinen zweiten Ton erzeugen. Schlägt das persistente Merken fehl, gibt es keinen Ton und keine automatische Löschung. Ein Fehler beim Ton wird angezeigt; ein erneuter automatischer Tonversuch erfolgt nicht.

Remote-Vorschau und QR-gekoppelte Browser dürfen keine Timer planen. App-Update, Deaktivierung, Deinstallation, Profilentfernung und Entzug der Timerberechtigung löschen betroffene Timer. Eine Wahl „nur Signal oder App öffnen“ pro Ereignis gehört nicht zur ersten Schnittstelle.

## Stand der Prüfung

Automatisierte SDK- und App-Tests verwenden ausschließlich simulierte öffentliche Bridges. Echte SQLite-Persistenz, Rückkehr zum Touchscreen, App-Verdrängung, Profil-/Freigabeentzug, Standby und hörbarer Ton müssen auf der Box geprüft werden. Keine Timer auf einem echten Gerät wurden durch die Entwicklung gesetzt.


Automatisierter Stand dieses Testpakets: SDK-Timer-/Plattformtests und Browser-UI-Prüfungen erfolgreich. Die vorhandene Paketprüfer-Suite bestand 24 Prüfungen; eine weitere konnte unter Windows wegen fehlendem Recht zum Anlegen eines Dateisystem-Symlinks (WinError 1314) nicht ausgeführt werden. Der ZIP-Symlink-Ablehnungstest bestand. Diese Einschränkung wurde nicht durch Abschalten einer Schutzprüfung umgangen.


## Erste Geräte-Rückmeldung · 17. Dezember 2026

Der Anwender hat beide Slots bei geöffneter App inklusive `timer.fired`, je einem hörbaren Ton und anschließendem Abräumen bestätigt. In diesem ersten Protokoll war Slot 1 etwa 60 Sekunden verspätet; Slot 2 erschien pünktlich. Ein zweiter Durchlauf mit verlassener App führte laut Anwender zu zwei automatischen App-Öffnungen bei ungefähr passenden Zeiten. Diese Rückmeldung ersetzt weder eine exakte Zeitmessung noch den noch offenen Neustarttest. Details im [Test-App-Protokoll](../examples/timer-test/README.md#rückmeldung-vom-gerät--17-dezember-2026).
