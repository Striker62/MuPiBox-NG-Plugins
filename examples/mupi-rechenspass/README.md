# MuPi Rechenspaß – erster Teststand

Originale Community-App unter MIT, ID `community.rechenspass`, Version 0.2.0-beta.9.
Noch kein offizieller Katalogeintrag und kein Pull Request: zunächst auf der Box testen.

## 0.2.0-beta.9: erste neue Gartenansicht

Plus und Minus mit Äpfeln zeigen plastische rote Zählobjekte an einem grünen Baum. Bei Plus hängen die beiden Ausgangsmengen an zwei Bäumen. Ein zunächst leerer Korb sammelt nach der richtigen Antwort alle Äpfel in einer kurzen Animation. Bei Minus wandern nur die als weggenommen markierten Äpfel in den Korb; der Rest bleibt am Baum. Die drei Antworttasten sind gelb, blau und rosa. Die erste Plus-/Minus-Aufgabe nutzt im gemischten Modus das Fruchtmotiv, spätere Aufgaben bleiben gemischt. Rechenlogik und Antippen zum Zählen bleiben erhalten; diese Beispielansicht ergänzt kein neues Ziehen oder Ernten. Die anderen Lernbereiche bleiben zunächst unverändert.

## Bisheriger MuPi-Lerngarten

Die Oberfläche verwendet einen gebündelten MuPi-Gartenhintergrund mit ruhiger Mitte.
Bei Plus und Minus hängen die tatsächlich zählbaren Äpfel vor einer Baumkrone.
Autos stehen auf Straßenflächen; Mal-Aufgaben zeigen eine Fahrspur pro Reihe.
Beim Verteilen bleibt der Vorrat thematisch passend gestaltet, die Körbe bleiben
als klare Ziele erhalten. Sortieraufgaben haben neutrale, gut erkennbare Felder.
Die Kulisse enthält keine zusätzlichen Äpfel oder Autos, die mitgezählt werden könnten.
Zahlenmengen, Aufgabenregeln, TTS und gespeicherte Einstellungen bleiben erhalten.

Das Rasterbild `assets/learning-garden.png` wurde mit dem integrierten Bildwerkzeug
erzeugt. Herkunft und vollständiger Prompt: ARTWORK.md. Die Baumkrone ist eine
originale, lokale SVG-Zeichnung; Straßen und Spuren entstehen aus CSS. Die vorhandenen
Zählobjekte bleiben unabhängig davon anklickbar und verschiebbar.

## Sortieren und Zuordnen

Auf dem Startbildschirm **Rechnen** oder **Sortieren** auswählen. Oben wechselt
bei Bedarf die Symboltaste zwischen den Bereichen. Im Sortierbereich:

- **Farben:** Gleich große Autos in zwei oder drei Farben zu Farbfeldern zuordnen.
- **Formen:** Gleichfarbige Kreise, Dreiecke und optional Vierecke zur gleichen Form legen.
- **Größen:** Gleichfarbige Äpfel als klein/groß, optional klein/mittel/groß zuordnen.
- **Mengen:** Kärtchen mit einem, zwei oder drei Äpfeln/Autos zu gleich vielen Punkten legen.
  Es sind keine geschriebenen Zahlen als Antwort erforderlich.

Es wird immer nur **ein Merkmal** verändert. Verschieben mit Finger/Maus oder
Ding antippen und danach das Ziel antippen. Ein falsches Ziel verändert den
Stand nicht und gibt eine freundliche Hilfe. Nach vollständiger Zuordnung
erscheint ein Stern; das Kind startet die nächste Aufgabe selbst.

Die Verwaltung schaltet alle acht Rechen-/Lernbereiche einzeln frei. Es ist auch
reiner Sortierbetrieb möglich. Fürs Sortieren zwei oder drei Zuordnungsfelder
wählen. Die neue Version benötigt keine weiteren Rechte; bestehende
Recheneinstellungen bleiben erhalten. Kombinierte Merkmale und überlappende
Mengen sind noch nicht Bestandteil dieses ersten Sortier-Teststands.

## Beta 4: natürliche Vorlesetexte

Zahlen werden für TTS bis zwanzig ausgeschrieben. Vor Gegenständen heißt es
„ein Apfel“ oder „ein Auto“, bei Minus „Nimm einen Apfel weg“ beziehungsweise
„Nimm ein Auto weg“. Auch „eine Reihe“ und „in jeder Reihe liegt ein Apfel“
werden grammatisch passend vorgelesen. Bildschirmzahlen bleiben unverändert.

## Beta 3: größere Gegenstände

Autos und Äpfel nutzen die freie Fläche im Vorrat und in den Körben. Die Größe
passt sich an Display, Korbgröße und Gegenstandsanzahl an (bis 96 Pixel statt
bisher fest 44 Pixel im normalen Querformat). Bei vielen Gegenständen wird
schrittweise verkleinert. Die Vorschau unter dem Finger vergrößert sich passend.
Auch die Reihenbilder bei Mal erlauben größere Gegenstände. Rechenlogik und
bestehende Einstellungen bleiben erhalten.

## Beta 2: Geteilt selbst verteilen, Mal in Reihen

Bei Geteilt startet die erste Runde im Zahlenraum ab 10 mit **6 Autos und 3 leeren
Körben** (bei festem Fruchtmotiv mit Äpfeln). Mit Finger oder Maus ein Ding in den
gewünschten Korb ziehen. Dinge lassen sich auch zwischen Körben und zurück in den
Vorrat bewegen. Tipp-Alternative: Ding antippen, danach die Korbüberschrift.
Erst wenn alle Dinge gleichmäßig verteilt sind, werden die Antworttasten aktiv.
Eine abgebrochene Geste oder App-Pause verschiebt nichts; kein Ding geht verloren.

Bei Mal startet die erste Runde ab Zahlenraum 10 mit **2 Reihen aus je 5 Dingen**.
Der Tauschpfeil macht daraus **5 Reihen mit je 2 Dingen**. Zahlenaufgabe und
Spracherklärung passen sich an, die Gesamtmenge bleibt gleich. Weitere Mal-Aufgaben
haben höchstens fünf Reihen und fünf Spalten. Im Zahlenraum bis 5 bleiben auch
die Einstiegsbeispiele innerhalb dieser Grenze.

## Spielen
- Vier einzeln freischaltbare Rechenarten: Plus, Minus, Mal und Geteilt.
- Zahlenräume bis 5, 10 und 20; keine negativen Zahlen und keine Division mit Rest oder durch null.
- Plus fügt zwei Mengen zusammen, Minus zeigt weggenommene Dinge durchgestrichen,
  Mal deutlich getrennte Reihen und Geteilt leere Körbe zum selbst Verteilen.
- Originale lokale SVG-Äpfel und Spielzeugautos. Antippen markiert Dinge als gezählt;
  erneutes Antippen nimmt die Markierung zurück. Bei Geteilt können Gegenstände
  mit Finger oder Maus verschoben werden. Alternativ ein Ding und danach den Zielkorb antippen.
- Drei große Antworttasten, freundliche Hilfe bei einem Fehler, Stern bei Erfolg.
  Ein Pfeil führt bewusst zur nächsten Aufgabe; keine Zeitlimits oder Noten.
- Aufgaben und Hilfe über die vorhandene TTS-Stimme der Box. Kein automatischer Ton
  beim bloßen Öffnen; automatische Ansage erst nach „Los geht’s“ und wählbar in der Verwaltung.
- Spielbar per Touch und Maus, Zahlen 1/2/3 für Antwortpositionen, Escape zum Verlassen.

## Verwaltung und Rechte
Die App benötigt `storage` für die eigenen Admin-Einstellungen und `audio` für TTS.
TTS muss in der Box eingerichtet und freigegeben sein. Die Browser-Vorschau simuliert
keine Stimme. Ohne TTS bleibt die App voll visuell spielbar.

App-Verwaltung öffnen: Rechenarten, Zahlenraum, Früchte/Spielsachen und Zahlenanzeige
wählen. Mindestens ein Rechen- oder Lernbereich muss aktiv bleiben. Speichern nutzt den
Revisionsschutz der öffentlichen Admin-SDK. Vorschau und Verwaltung spielen keinen Ton.
Die gleichen Werte stehen auch im deklarativen Einstellungsformular bereit.

Alle Admin-Dateien liegen unter `admin/`; keine Zugriffe auf andere App-Bereiche,
keine Netzverbindungen, Kamera, Mikrofon, eigenen Audiodateien oder privaten Core-APIs.
Kein globaler Player-Stopp beim Öffnen, Pausieren oder Verlassen. Nur eigene TTS wird beendet.

## Grenzen
Zunächst Äpfel und Autos; weitere Früchte und Spielsachen können nach dem Gerätetest folgen.
Nur eine aktive Lernrunde, keine Kinderkonten und keine Lernstandsüberwachung.
Automatisierte Browserprüfungen ersetzen keinen echten 5-Zoll-Touchscreen- und TTS-Test.

## Prüfung und Entwicklung

```sh
node --test tests/test_rechenspass.cjs
python -m unittest discover -s tests -p test_rechenspass_browser.py -v
python tools/build_rechenspass_art.py
python tools/mupiapp.py pack examples/mupi-rechenspass dist/MuPi-Rechenspass.mupiapp --exclude README.md --exclude ARTWORK.md
```

Die Browserprüfung benötigt Chromium sowie `MUPIBOX_RUN_BROWSER_SMOKE=1`;
`MUPIBOX_TEST_BROWSER` kann einen lokalen Browserpfad vorgeben. Sie testet
die tatsächlichen Skripte in isolierten 800×480- und 480×320-Rahmen sowie
die Verwaltung sowie Baum-/Straßenszenen und unveränderte Objektzahlen. Die Mengenprüfung umfasst 6.000 generierte Aufgaben.
Cover und Icon werden mit Pillow aus eigenen geometrischen Zeichnungen erzeugt.

Die Gartenmotive werden vollständig und proportional in die verfügbare Breite und Höhe eingepasst, auch bei großen Browserfenstern und nach Anzeige der Rückmeldung.

Die Ernteanimation lässt sich durch die nächste Aufgabe oder einen Bereichswechsel abbrechen; Pause zeigt sofort den fertigen Zustand. Bei reduzierten Bewegungen werden die Äpfel ohne Flug an ihr Ziel gesetzt.

## Passende Zielfelder bei Geteilt

Autos werden auf Straßen mit Fahrbahnmarkierungen verteilt, Äpfel in die geflochtenen Körbe aus der Gartenansicht. Auch Hinweise und Vorlesetexte benennen die passenden Ziele. Ziehen, Antippen und Tastaturbedienung bleiben erhalten. Sortierfelder bleiben unverändert.

## Mal: Fahrspuren und Apfelreihen

Bei Mal steht jede Autoreihe auf einer eigenen Straße mit grünen Rändern und gelber Markierung. Äpfel verwenden die plastischen Gartenmotive in klar getrennten grünen Reihen. Die Gegenstände passen sich proportional an die verfügbare Reihenhöhe und -breite an. Die Beschriftung nennt Reihenanzahl und Gegenstände je Reihe. Der Tauschpfeil wechselt weiterhin Reihen und Spalten, ohne Menge oder Ergebnis zu ändern. Keine zusätzlichen Rasterbilder.

Neues passendes MuPi-Icon mit Apfel und Spielzeugauto: Icon 192 × 192 und Cover 512 × 512 Pixel, beide aus demselben Originalmotiv proportional verkleinert.

## Große Sortierziele

Farben, Formen, Größen und Mengen verwenden große plastische Erkennungszeichen auf hellen Zielplaketten. Die Größe passt sich dem Display an (bis 160 Pixel). Mengen zeigen exakt ein, zwei oder drei große blaue Punkte. Formen behalten dieselbe Farbe, Größen dieselbe Apfelfarbe und relative Skalierung; es wird weiterhin nur ein Merkmal verändert. Alle neuen Sortierzeichen sind lokale SVG-Grafiken ohne zusätzliche Rasterbilder.

## Abwechslung beim Sortieren

Jede Aufgabe enthält pro Ziel ein bis drei Kärtchen. Im Modus mit zwei Zielfeldern wechseln die ausgewählten Farben, Formen und Punktmengen; Größen bleiben für den direkten Vergleich klein/groß. Im gemischten Mengenmodus wechseln Äpfel und Autos. Größenfelder bleiben aufsteigend geordnet. Reines Umordnen derselben Kärtchen zählt nicht als neue Aufgabe: eine inhaltlich identische direkte Wiederholung im selben Lernbereich wird vermieden, auch beim Zurückwechseln in den Bereich.
