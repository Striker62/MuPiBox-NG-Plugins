# MuPi Eingabetest · 0.1.0-beta.1

Minimaler Gerätevergleich für den gemeldeten Neustart bei langem Drücken auf das Zahlenfeld der Timer-Test-App beta.1. Keine Timer-Berechtigung, kein Countdown, kein automatisches Neuladen und keine Audiofunktion. Verwendet die öffentliche SDK vor unserer Timer-Erweiterung, damit diese als zusätzliche Variable entfällt.

## Ablauf am Box-Touchscreen

1. Installieren und nur App-Datenspeicher freigeben. Die Felder enthalten ausschließlich Beispielwerte.
2. Mit ausgeschalteter Option „Native Kontextmenüs zulassen“ Text-, Zahlen-, schreibgeschütztes und Uhrzeitfeld jeweils kurz und danach lange berühren.
3. Notieren, welches Feld eine Tastatur/Zeitauswahl öffnet oder einen Neustart auslöst.
4. Für den gezielten Fehlervergleich optional native Kontextmenüs zulassen und wiederholen. Dabei kann der gemeldete Neustart erneut auftreten. Keine geplanten Tests/Alarme auf dem Gerät unterbrechen.
5. Nach einem Neustart die Test-App wieder öffnen und die letzten gespeicherten Ereignisse ansehen. Eingabeinhalte werden nicht protokolliert, nur Feldkennung, Ereignis und Zeitpunkt. Ein Absturz kann das letzte noch nicht gespeicherte Ereignis verlieren.
6. Unmittelbar danach Diagnose-ZIP sichern und zusammen mit dem betroffenen Feld und Menü-Schalterzustand für die Core-/Qt-Prüfung verwenden. Ein erhöhter App-Startzähler allein unterscheidet keinen WebEngine- von einem vollständigen UI-Neustart.

Der Vergleich grenzt den Auslöser ein; er ist keine nachgewiesene Reparatur des Core. Die Zeit-Tasten in Timer-Test beta.2 bleiben ein Workaround.


Weitere Geräte-Rückmeldung: Auch langes Drücken auf andere Flächen zeigte das Startlogo; nur am Uhrzeitfeld blieb der Neustart aus. Zur weiteren Trennung wurde ein [statischer Minimaltest ohne App-JavaScript und SDK](../static-touch-test/README.md) ergänzt.
