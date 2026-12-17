# MuPi Langdruck-Minimaltest · 0.1.0-beta.1

Statische HTML-Seite als nächster Schritt zur Ursachenanalyse. Keine Skripte oder SDK im App-Paket, keine Berechtigungen, keine Ereignisbehandlung, kein Neuladen und keine automatischen Aktionen. Die native MuPiBox-Kopfzeile bleibt als Rückweg sichtbar. Der Host bettet die Seite weiterhin in seinen normalen Runner ein; dessen Code ist nicht Teil dieser Test-App.

## Gerätebefund vor diesem Minimaltest

Der Anwender berichtet, dass langes Berühren auch außerhalb eines Eingabefelds das Startlogo der Touch-Oberfläche erscheinen lässt. Nur am Uhrzeitfeld trat der Neustart nicht auf. Dies ist ein Hinweis auf eine unterschiedliche native Behandlung der Berührung, aber noch kein Nachweis für einen bestimmten Prozessabsturz oder eine konkrete Fehlerstelle.

## Vergleich am lokalen Touchscreen

1. Installieren und direkt am Box-Touchscreen öffnen. Es werden keine App-Berechtigungen benötigt.
2. Lange auf die markierte freie Fläche drücken. Falls das Startlogo erscheint, Zeitpunkt notieren und sofort ein Diagnose-ZIP sichern.
3. Nach erneutem Öffnen Text-, Zahlen- und schreibgeschütztes Feld mit dem Uhrzeitfeld vergleichen, soweit dies ohne wiederholtes unnötiges Auslösen möglich ist.
4. Wichtig sind: Betroffene Fläche/Feld, ungefähre Haltezeit, Verhalten nach Loslassen und ob das Startlogo erneut erscheint.

Wenn der Fehler hier auftritt, sind Timer-Code, unsere SDK-Erweiterung und die JavaScript-Ereignisprotokollierung als notwendige Auslöser ausgeschlossen. Die konkrete Ursache im Host/Qt/WebEngine bleibt anhand der Prozess- und Systemprotokolle zu klären. Wenn er hier nicht auftritt, muss der Vergleich zum instrumentierten Eingabetest weitergeführt werden. Keine Hardware-Abnahme wird aus einer Browser- oder Paketprüfung abgeleitet.
