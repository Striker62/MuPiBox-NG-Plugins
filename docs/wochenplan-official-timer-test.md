# MuPi-Wochenplan mit offizieller Timer-SDK · Teststand beta.5

Die App 1.1.0-beta.5 nutzt unverändert die SDK-Datei und den Paketprüfer von splitti/MuPiBox-NG-Plugins PR #152, Commit c8fa3f9de7d7d0185a7c7215795155ea16c7aec5. Das ist noch ein offener SDK-Entwurf, kein offizielles Release. Verwendet werden sdk.timer.set/list/cancel und sdk.timer.onFired. Vor dem Zugriff wird sdk.supports('timer.set') geprüft.

Die vorherigen Gerätetests verwendeten eine eigene sdk.timers-Fassade. Sie bestätigen daher nicht automatisch die vorliegende Version. Für Splittis Abnahme sind Tests dieser App bei offener App, nach App-Ende sowie nach Box-Neustart mit Alarmton nötig. Die genaue Anleitung steht in examples/mupi-wochenplan/README.md.

Die bestehende 12-/24-Stunden-Eingabe und individuelle Vorlaufzeiten bleiben erhalten. Unterstützt der Host Timer nicht oder fehlt die Freigabe, wird kein Alarm vorgetäuscht; die Eingabe von Erinnerung und Vorlauf bleibt ab beta.4 im Browser zum Konfigurieren möglich. Das Vormerken im Core bleibt ausschließlich einer berechtigten Box-Sitzung vorbehalten. Ältere Core-Versionen können bereits die Installation ablehnen. Nach Installation/Core-Update müssen gelöschte Timer neu gesetzt werden. Keine Katalogveröffentlichung oder Pull-Request-Erstellung für die App vor dem Gerätetest.

Automatisierte Prüfung: unveränderte Vendor-SDK gegen die eigene kanonische Datei; offizieller Bridge-Vertrag und Manifest-Schema; Modelldaten, Terminreihenfolge, Vorlauf, doppelte Zustellung, Null- und ungültige Timer-Listen; Browser mit der tatsächlich geladenen SDK und simuliertem dokumentiertem Host. Diese Prüfung beweist weder echte Audioausgabe noch SQLite-Persistenz oder das native Öffnen der App auf dem Raspberry Pi.

Ab beta.5 erscheint nach erfolgreich gespeicherten Erinnerungsänderungen einmal je App-Start ein Hinweis, falls diese Sitzung keine bestätigte Timer-Berechtigung hat. Er erklärt den Abgleich bei geöffnetem Wochenplan auf der Box und weist darauf hin, dass diese Ansicht den dortigen App-Status nicht feststellen kann. Bereits vorgemerkte Timer laufen bei geschlossener App weiter. Fehlgeschlagene Speicherungen zeigen diesen Erfolgshinweis nicht.
