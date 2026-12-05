# Bücherkiste für MuPiBox NG

Mit der Bücherkiste können Kinder Bilderbücher auswählen, durchblättern, vergrößern und vorlesen lassen. Die App bringt **Ole und der verschwundene Knopf** (16 Bildseiten) und **Henne und Adler** (10 Bild- und Textseiten plus eine Urheberseite) mit. Eigene Bücher erscheinen zusätzlich im Regal.


## Neu: Bücher direkt in der MuPiBox-Administration verwalten (1.1.0)

Die Bücherkiste liefert optional eine **eigene Admin-Webseite**
`admin/index.html` mit. Nach dem Update des NG-Hosts (Admin-Page-Feature)
erscheint in der Karte der installierten App die Schaltfläche
**Verwaltung öffnen**. Die vorhandene MuPiBox-Admin-Sitzung reicht
vollkommen aus – es gibt **keine zweite Anmeldung**.

Dort können eigene Bücher erstellt und bearbeitet, Titel und Seitenlayouts
geändert, Bildseiten hochgeladen, Vorschaubilder geladen und Vorlesetexte
erfasst werden. Eigene Bücher können mit Bestätigung in einen geschützten
Papierkorb verschoben werden. Die Leseansicht für Kinder bekommt
**keine** dieser Schreibrechte.

Die Verwaltungsseite verwaltet ausschließlich den bereits vorhandenen
eigenen SMB-Bücherbereich und verwendet
`MuPiBoxAdminSDK.files.*`. Vorhandene eigene Bücher und die
mitgelieferten Standardbücher bleiben erhalten. Bilder werden beim
Upload lokal im Browser nach JPEG konvertiert. Die App schreibt
`books/<buch-id>/book.json`, `images/01.jpg`, `tts/pages.json` und
ggf. `text/pages.json`. Im Admin nicht möglich: geschützte
Originalbuch-Dateien aus dem App-Paket bearbeiten oder Dateien
außerhalb des Bücherordners lesen.

**Abhängigkeit:** Diese Funktion setzt die neue NG-Host-Admin-Bridge
voraus. Auf alten Box-Versionen lässt sich das neue Paket mit `admin`
nicht installieren. Die vollständige SDK-Dokumentation:
`docs/admin-pages-ai-guide.de.md` im Plugin-Repository.


## Installation und Bedienung

Installiere das `.mupiapp`-Paket in der Community-App-Verwaltung. Erlaube **SMB-Inhalte** (`shared-assets`) für eigene Bücher und **Audio** für das Vorlesen. Öffne die Bücherkiste am Touchscreen. Mit **Regal** kommst du aus dem Buch zurück zur Bücherauswahl. Der Pfeil im Regal führt zurück zur MuPiBox.

Die Bücherkiste nutzt die Stimme, die unter **Admin → Text-to-Speech** eingestellt ist. Für alle drei Tasten braucht die MuPiBox die erweiterten TTS-Funktionen, die laut SDK-Dokumentation ab **NG Alpha 58** vorgesehen sind. Die Tasten erscheinen, wenn TTS verfügbar ist und die Seite einen Vorlesetext hat.

| Taste | Funktion |
| --- | --- |
| Buch mit Lautsprecher | Liest ab der aktuellen Seite vor und blättert selbst weiter. |
| Seite mit Lautsprecher | Liest die aktuelle Seite und danach jede Seite, zu der du selbst blätterst. |
| Lautsprecher | Liest die aktuelle Seite einmal vor. |

Die aktive Taste zeigt ein **Stopp-Quadrat**. Tippe darauf, um den Modus zu beenden. Im Modus „Seite mit Lautsprecher“ bleibt das Quadrat auch zwischen den Seiten sichtbar. Beim Zurückgehen ins Regal endet das Vorlesen.

## Eigene Bücher über das Netzwerk hinzufügen

Lege pro Buch einen eigenen Ordner unter `CommunityApps/community.buecherkiste/books/` in deiner MuPiBox-Freigabe an. Bei einem als `Q:` eingebundenen Laufwerk ist das beispielsweise `Q:\CommunityApps\community.buecherkiste\books\mein-buch`.

```text
CommunityApps/
└── community.buecherkiste/
    └── books/
        └── mein-buch/
            ├── book.json
            ├── images/
            │   ├── 01.jpg
            │   └── 02.jpg
            └── tts/
                └── pages.json
```

Speichere die JSON-Dateien als UTF-8. Die Dateinamen in der `book.json` müssen zu den Dateien im Buchordner passen. Dieses Beispiel verwendet die erste Bildseite zugleich als Cover.

```json
{
  "title": "Mein Bilderbuch",
  "cover": "images/01.jpg",
  "imagePattern": "images/{page:02d}.jpg",
  "layout": "full-page",
  "tts": "tts/pages.json"
}
```

`{page:02d}` erzeugt die Nummern `01`, `02` und so weiter. Nummeriere die Bilder lückenlos ab 1. Unterstützt werden JPEG, PNG, WebP und GIF. Pro Bild sind bis zu 8 MiB möglich, pro JSON-Datei bis zu 256 KiB. Die App durchsucht bis zu 60 zusätzliche Buchordner und bis zu 200 Seitennummern je Buch.

### Vorlesetexte

In `tts/pages.json` gehört der erste Eintrag zur ersten Bildseite und der zweite zur zweiten Bildseite.

```json
{
  "pages": [
    { "text": "Mia findet einen roten Schlüssel." },
    { "text": "Der Schlüssel passt zur kleinen Tür." }
  ]
}
```

Die Vorlesefunktion unterstützt bis zu 600 Zeichen je Seite. Halte die Reihenfolge ein und verwende für eine Seite ohne Vorlesetext einen leeren Eintrag wie `{"text":""}`. Bei einem reinen Bilderbuch kannst du den Ordner `tts/` und das Feld `tts` weglassen.

### Text neben dem Bild und Urheberangaben

Für getrennte Bilder und sichtbare Texte setzt du `"layout": "image-and-text"` und ergänzt `"text": "text/pages.json"` in der `book.json`. Lege die Datei im Buchordner unter `text/pages.json` an. Sie verwendet dieselbe Seitenstruktur wie das Beispiel für Vorlesetexte. Der sichtbare Text kann auch als Vorlesetext dienen.

Wenn `book.json` die Felder `author` und `license` enthält, ergänzt die Bücherkiste eine Schlussseite mit Urheber- und Lizenzangaben. Optional kannst du `illustrator`, `translator`, `source` und `license_url` angeben.

### Bücher im Regal finden

Die App erkennt die direkten Unterordner von `books/` automatisch. Verwende für Ordnernamen Buchstaben ohne Umlaute, Ziffern, Bindestriche oder Unterstriche und höchstens 80 Zeichen. Gleiche Buchtitel sind möglich, solange die Bücher in getrennten Ordnern liegen. Optional legt `books/index.json` mit beispielsweise `{"books":["mein-buch","zweites-buch"]}` eine bevorzugte Reihenfolge fest.

Kehre nach Änderungen aus einem Buch ins Regal zurück oder starte die App neu. Lege eigene Dateien in der Netzwerkfreigabe ab, damit sie unabhängig vom installierten App-Paket bleiben.

## Quellen und Lizenzen

**Henne und Adler**: Text von Ann Nduku, Illustrationen von Wiehan de Jager, deutsche Übersetzung von Anna Westpfahl. [Storybooks African Languages / African Storybook](https://storybooksafricanlanguages.net/stories/de/0158/) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

## Gerätetest

Der App-Entwickler hat die drei Vorlesetasten und eigene SMB-Bücher auf MuPiBox NG Alpha 65 getestet.
## Buchverwaltung 1.1.2-beta.1

Die Verwaltung verwendet das Layout des lokalen Bucheditors: Bücherliste,
Titel und Ordnerkennung links, Seitenminiaturen darunter sowie große
Seitenvorschau und Vorlesetext rechts. Bilder lassen sich hinzufügen,
entfernen und mit den Pfeilen umsortieren; der Text bleibt bei seinem Bild.
Ein separates erstes Cover wird ausdrücklich markiert, erhält keinen
Vorlesetext und wird nicht als Inhaltsseite gezählt. Beim Entfernen des
Covers wird die Cover-Markierung zurückgesetzt. Ohne separates Cover ist
die erste Inhaltsseite zugleich das Titelbild.

Die Seite wird über „App-Verwaltung öffnen“ in der angemeldeten MuPiBox-
Administration geöffnet. Alpha 85 oder neuer wird für diesen Test empfohlen.
Dateizugriffe verwenden ausschließlich die freigegebene Admin-SDK und den
eigenen `books`-Ordner. Die normale Leseansicht behält ihr Design. Die
vorhandene Aufteilung langer Vorlesetexte in höchstens 500 Zeichen große
TTS-Blöcke ist auch in diesem Paket enthalten; die Verwaltung kürzt Texte
nicht. Leere Seitentexte bleiben erhalten.

„Buch speichern“ übernimmt den gesamten Entwurf und aktualisiert die
`index.json` unter Erhalt vorhandener Einträge. Die Bearbeitung unterstützt `full-page` und `image-and-text`. Beim zweiten
Layout bleiben sichtbarer Text und Vorlesetext getrennt bearbeitbar.
OCR bleibt im lokalen Flask-Editor, da die Admin-SDK keine OCR anbietet.
Ungespeicherte Entwürfe gehen beim Neuladen verloren.

Zum Schutz bestehender Bücher werden geänderte Bildfolgen und Texte unter
neuen Dateinamen geschrieben, bevor `book.json` revisionsgeprüft auf den
neuen Stand verweist. Unveränderte Bildfolgen werden wiederverwendet.
Die ursprünglichen Dateien bleiben erhalten und zählen weiterhin gegen
die Host-Quota (128 MiB/2000 Dateien einschließlich Papierkorb). Es gibt
keine automatische endgültige Bereinigung und keine hostseitige Transaktion
über mehrere Dateien. Falls nur die Aktualisierung der Bücherliste scheitert,
wird das gespeicherte Buch mit einer sichtbaren Warnung gemeldet; erneutes
Speichern versucht den Listeneintrag nochmals. Bei Konflikten mit SMB-
Änderungen das Buch neu öffnen. Ein fehlgeschlagener Upload kann ungenutzte
Dateien hinterlassen, verändert aber noch nicht das veröffentlichte Buch.

### Abgleich mit dem offiziellen Stand für Alpha 93

Die integrierte Anlage neuer Bücher mit Buchtitel und Ordnername bleibt erhalten.
Bücher und die letzte gespeicherte Seite können nach Bestätigung über die SDK
in den Papierkorb verschoben werden; für ein ganzes Buch muss die Buch-ID
eingegeben werden. Unvollständige Buchordner bleiben in der Liste sichtbar.
Fehler lassen Formulare und Entwürfe geöffnet. Nur ungespeicherte Änderungen
lösen beim Buchwechsel eine Rückfrage aus.

Parallele Änderungen an Buchbeschreibung sowie geladenen Textdateien werden vor
dem Speichern erkannt. Bestehende Bilder werden durch das Speichern nicht
überschrieben. Die Rechte, App-ID und Bücherordner bleiben gegenüber 1.1.1 gleich.
Der Katalogeintrag beschreibt weiterhin die bereits veröffentlichte 1.1.1.

Dieser Pull Request ist auf den Bucheditor begrenzt. Die separat entwickelte
Aufnahme-Erweiterung wird hier nicht eingeführt; diese bleibt auf ihrem eigenen
Entwicklungszweig. Ein Hardwaretest dieses zusammengeführten Editors auf Alpha 93
steht noch aus.


## Stable-Abgleich mit SDK 1.2 (5. Dezember 2026)

Die vorhandenen Lese-, TTS- und Verwaltungsfunktionen verwenden weiterhin dieselben Rechte. SDK 1.2 bietet zusätzlich library.folders(), library.tracks() und library.play() für bereits indizierte lokale/NAS-Hörspiele. Eine Zuordnung von Buchseiten zu diesen Titeln ist damit als Erweiterung möglich, in diesem Editor-Stand aber noch nicht eingebaut. Eigene, app-isolierte Mikrofonaufnahmen sind dadurch nicht automatisch abspielbar.

Neue Methoden müssen vom Host ausdrücklich über seine Fähigkeiten gemeldet werden.
Die öffentliche SDK allein aktiviert sie auf einer älteren Box nicht. Für die
Bibliothekssuche und das Starten von Hörspielen sind die getrennten Rechte
`media-library` und `media-library-control` erforderlich. Sie werden erst mit
der entsprechenden App-Funktion angefordert; dieser Abgleich erweitert die
bestehenden App-Berechtigungen nicht.
