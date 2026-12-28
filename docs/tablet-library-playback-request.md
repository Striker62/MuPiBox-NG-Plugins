# Ergänzung: zugeordnete Hörspiele direkt auf dem Tablet abspielen

Die neue Browser-Wiedergabe eigener Aufnahmen löst einen Teil des Anwendungsfalls. Zusätzlich sollen Bücherkiste und Wie lange noch?/Adventskalender bereits zugeordnete Hörspieltitel aus der lokalen oder NAS-Bibliothek direkt im gekoppelten Tablet-Browser abspielen können.

Aktuell startet `library.play` den Player der Box. Das Freigeben von `playback-control` würde deshalb noch keine unabhängige Tablet-Ausgabe ermöglichen.

Gewünscht ist ein eigener, ausdrücklich freigegebener Lese-/Audiozugriff für den ausgewählten Bibliothekstitel über das öffentliche SDK. Die App verwendet ihre gespeicherte Titelzuordnung; sie erhält keine beliebigen Dateipfade oder allgemeine NAS-Freigabe. Die Wiedergabe startet und stoppt auf dem Tablet und verändert den Box-Player nicht.

Die Berechtigung gilt für die gekoppelte App-Sitzung beziehungsweise den registrierten Browser und kann widerrufen werden. Das SDK meldet der App, ob diese Wiedergabe in der aktuellen Sitzung verfügbar ist. Eine notwendige erste Berührung zum Einschalten des Browser-Tons ist in Ordnung.

Abnahme: Auf der Box läuft Musik. Auf dem Tablet ein Adventstürchen oder eine Buchseite mit zugeordnetem Hörspiel öffnen. Der ausgewählte Titel ist nur am Tablet hörbar. Pause, Stoppen, Seitenwechsel und Schließen auf dem Tablet verändern die Box-Musik nicht.
