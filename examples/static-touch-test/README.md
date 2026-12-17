# MuPi Langdruck-Flächentest · 0.1.0-beta.2

Statischer Vergleich ohne App-JavaScript, SDK oder Berechtigungen. Der normale Host-Runner bleibt beteiligt. Keine Unterdrückung von Kontextmenüs durch Ereigniscode.

## Testflächen

1. Leere Farbfläche.
2. Normaler auswählbarer Text und freie Fläche.
3. Echtes PNG-Bild als img-Element.
4. Dasselbe PNG als CSS-Hintergrund.
5. Auswählbarer Text über demselben CSS-Hintergrundbild.
6. Text ohne Bild, Textauswahl per CSS deaktiviert.
7. Natives Uhrzeitfeld als Gegenvergleich.

Direkt am Touchscreen testen. Jeweils Flächennummer, Uhrzeit, ungefähre Haltezeit und Ergebnis notieren. Bei Neustart Diagnoseprotokoll sichern. Ein Browsercheck ersetzt den Gerätetest nicht.

Im vorherigen Minimaltest ist laut Geräteprotokoll auch ohne App-Skripte der native Prozess mupibox-ui mit status=11/SEGV abgestürzt. Welche native Funktion betroffen ist, bleibt ohne Stacktrace offen.
