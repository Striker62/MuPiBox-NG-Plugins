# Community-Apps: eigene lokale Admin-Seiten

**Verfügbar in MuPiBox NG Alpha 92.** Die ursprüngliche RFC ist durch den
implementierten Admin-SDK-Vertrag abgelöst. Die laufzeitunabhängige
Verwaltung ist ab Alpha 84 dokumentiert; Audioaufnahme ab Alpha 87.

Die vollständige, aktuelle Spezifikation einschließlich Manifest,
Admin-Capabilities, Revisionsschutz, Dateigrenzen und Sicherheitsmodell:
[Eigene Admin-Webseiten für Community-Apps](admin-pages-ai-guide.de.md).
Für Audioaufnahme siehe [Audioaufnahme im Admin-SDK](community-admin-audio-recording.md).

## Minimales, ausführbares Beispiel

[docs/examples/community-admin](examples/community-admin/) enthält ein
kleines installierbares Beispiel: normale App ohne Admin-Rechte,
separate Admin-Seite mit Einstellungen und Liste eigener Bücher.
Die Admin-Seite wird ausschließlich über die bestehende, authentifizierte
MuPiBox-Verwaltung geöffnet; ein eigener Webserver ist nicht erforderlich.

```bash
python3 tools/mupiapp.py pack docs/examples/community-admin dist/community-admin.mupiapp --exclude README.md
python3 tools/mupiapp.py validate dist/community-admin.mupiapp
node --check docs/examples/community-admin/admin/admin.js
```

Die Admin-API wird vom Host injiziert, nicht vom Plugin simuliert.
Bei verweigerter Freigabe, fehlender Sitzung, Revisionskonflikt oder
fehlendem SDK darf die App keinen erfolgreichen Schreibvorgang anzeigen.
Vor dem Speichern den aktuellen Revisionswert lesen. Bei HTTP 409
den Stand neu laden und Änderungen bewusst erneut anwenden.
Bei neuen Dateien ist expectedRevision eine leere Zeichenkette, keine
Null. Es gibt keinen beliebigen Dateisystem- oder Netzwerkzugriff.

## Abnahme auf dem Zielgerät

1. Paket mit Admin-Rechten installieren, benötigte Capabilities einzeln prüfen.
2. App-Verwaltung öffnen, Einstellungen laden und speichern, neu öffnen.
3. Schreibrecht widerrufen: ein erneuter Schreibversuch muss scheitern.
4. Eine zweite Sitzung ändert Einstellungen: der ältere Revisionswert
   darf nicht überschreiben.
5. Die normale Touch-App darf keine Admin-Bridge besitzen.
6. App aktualisieren; Einstellungen und app-eigene Dateien müssen erhalten bleiben.

Automatische Paketvalidierung und Syntaxprüfung ersetzen diese
Geräteabnahme nicht. Für ein umfassenderes Praxisbeispiel siehe
[Bücherkiste](../examples/Buecherkiste/) und deren Admin-Code.
