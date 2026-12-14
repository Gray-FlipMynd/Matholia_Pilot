# Lindenhain · Milas Naschgarten · Kapitel 1.1 bis 1.5

Diese eigenständige Szene liegt getrennt vom bisherigen Pilotprojekt. Öffne die Datei Lindenhain.html aus dem Repository-Stamm im Browser. Sie enthält alle Grafiken und Töne und benötigt keine Verbindung. Die Quelldateien in diesem Unterordner lassen sich auch über einen lokalen Webserver mit index.html starten.

Tippe auf Mila, das Beet oder einen Ort. Alternativ mit WASD oder Pfeiltasten laufen und mit E den nächsten Ort besuchen. Oben links öffnet sich die Ortsauswahl. Oben rechts liegen Tonregler und der bestätigungspflichtige Neustart. Musik ist zunächst aus.

Der Lernweg führt vom Aufteilen eines Beets über Bruchteile und Restmengen zum Kita-Frühstück. Nach Fehlern oder Hilfen bei Rechenaufgaben folgt eine zusätzliche Übung. Die fünf Abschlussaufgaben werten den ersten Versuch aus. Fehler können anschließend nachgearbeitet werden. Der Spielstand liegt lokal in einem eigenen Speicherbereich. Der alte Prototyp bleibt getrennt. Bei file-URLs hängt die Verfügbarkeit vom Browser und Dateipfad ab.

## Entwicklung

Im Repository-Stamm mit Python 3 bauen und mit Playwright für Python und Chromium testen. CHROME kann auf eine lokale Chromium-Installation zeigen.

```sh
python rebirth/build.py
python rebirth/tests/check.py
python rebirth/tests/routes.py
python rebirth/tests/equivalence.py
python rebirth/tests/site.py
python rebirth/tests/comparison.py
python rebirth/tests/garland.py
python rebirth/tests/lemonade.py
python rebirth/tests/print_lemonade.py
python rebirth/tests/visual.py
```

world.js enthält Bewegung, Wegsuche, Kamera, Ton und Speichern. lesson.js enthält die Lernsequenz sowie die Ortsdialoge. Der Build bettet die Spiellogik, Schriften und WebP-Grafiken ein. Die Tests schreiben temporäre Screenshots nach /tmp.

## Kapitel 1.2 · Erweitern und Kürzen

Nach dem ersten Kompetenzcheck führt „Weiter zu 1.2“ zum Pflanzkasten am Gewächshaus. Über „Lindenhain“ und „Lernweg“ sind beide Kapitel auch direkt erreichbar. Die Lernstände bleiben beim Wechsel getrennt erhalten, die Gartenwelt ist gemeinsam. Der vorhandene Spielstand aus 1.1 wird beim ersten Wechsel übernommen. Der Neustart in den Einstellungen setzt beide Kapitel zurück.

Im Abschnitt „Selbst üben“ zählt jede reguläre Aufgabe einzeln. Zusatzübungen behalten ihren eigenen Hinweis. Über „Zur Ernte“, „Zum Kita-Frühstück“ und den Check geht es direkt zum Ergebnis. „Weiter zu 1.2“ führt von dort zu Mila. Sind keine Fehler mehr offen, führt auch die Schaltfläche im Garten direkt ins nächste Kapitel.

Nach der ersten richtigen Antwort in 1.2 zeigt Mila den Standort vor dem Gewächshaus. Erst „Kasten hier aufstellen“ verändert den Garten. Wer die Szene schließt, kann über den Aufgabenknopf fortfahren. Bereits aufgestellte Kästen bleiben erhalten. Den Ablauf prüft `python rebirth/tests/site.py`.

Die 19 Aufgaben in equivalence.js umfassen 14 Lernaufgaben und fünf unabhängige Checkaufgaben. „python rebirth/tests/equivalence.py“ prüft den Wechsel, die Speicherung, die Auswahl von Pflanzplätzen und die Nacharbeit. „python rebirth/tests/visual.py“ prüft beide Kapitel auf vier Bildschirmbreiten.

## Kapitel 1.3 · Brüche vergleichen

Am Gewächshaus führt Mila vom Pflanzkasten zu den Jungpflanzen am Fenster. Die Lernenden vergleichen Anteile in gleich großen Krügen, stellen einen Füllstand ein und setzen Vergleichszeichen. Bei gleichem Nenner vergleichen sie die Zähler, bei gleichem positivem Zähler die Stückgröße. Anschließend erweitern sie auf einen gemeinsamen Nenner und prüfen eine falsche Begründung.

Nach der Wahl einer ausreichenden Wassermenge gießt der Spieler die Pflanzen selbst. Erst dann öffnen sich die Blüten. Sie bleiben beim Kapitelwechsel erhalten. Die fünf Checkaufgaben nach den 13 Lernaufgaben prüfen auch, wie sich unterschiedliche Gefäßgrößen auf den Vergleich auswirken. Fehler können im Anschluss mit Hilfe nachgearbeitet werden. Der Erstversuch bleibt gespeichert.

Die Kapitel sind über den Lernweg auch einzeln erreichbar. Auf der Ergebnisseite und bei abgeschlossener Nacharbeit über die Gartenschaltfläche geht es direkt ins nächste Kapitel. Der Einstieg in 1.3 legt keinen zusätzlichen Kasten an.

## Kapitel 1.4 · Brüche addieren und subtrahieren

Nach der Gießszene und dem Kompetenzcheck lädt Mila zum Pavillon ein. Der Lernweg führt in 15 Aufgaben vom Ergänzen und Entfernen gleich breiter Wimpel über das Erweitern und Kürzen bis zur Planung einer eigenen Festkette. Die farbigen Streifen lassen sich in Zwölftel teilen, ohne dass sich ihre Länge ändert. Das Lernheft zeigt beide Rechenarten.

Die Aufgaben mit freien Ergebnisbrüchen verlangen die vollständig gekürzte Form. Im Übungsteil unterscheidet die Rückmeldung einen wertgleichen, noch kürzbaren Bruch von einem Rechenfehler. Auch im Kompetenzcheck gilt die geforderte gekürzte Form. Die fünf Ergebnisse des ersten Versuchs bleiben nach der Korrektur erhalten.

Erst die Aktion „Kette aufhängen“ befestigt die zwölf Wimpel am Pavillon. Der Zustand bleibt beim Neuladen und beim Wechsel zwischen den Kapiteln erhalten. Das Skript tests/garland.py prüft die Lösungen anhand separat vorgegebener Werte, Fehleingaben, Nacharbeit, Direkteinstieg und Kapitelwechsel.

## Kapitel 1.5 · Brüche multiplizieren

Mila halbiert mit der Lerngruppe ein Rezept für 24 Kinder. Die 22 Lernaufgaben führen von wiederholter Addition zum Anteil eines Anteils und zur Multiplikationsregel. Im Flächenmodell wählt man zuerst Spalten und dann Zeilen. Nur die schraffierte Schnittfläche zählt. Beim Kürzen können Zähler und Nenner direkt ausgewählt werden. Die direkte Rechnung mit anschließendem Kürzen bleibt möglich.

Nach dem Üben stellt der Spieler den Getränketisch am Pavillon auf. Aus den eigenen Ergebnissen ergibt sich eine Liste mit 375 ml Erdbeersaft, 1 500 ml Mineralwasser, 125 ml Zitronensaft und 250 g Beeren. Jede Zutat wird separat abgemessen. Der Spielstand enthält sowohl die laufende Dosis als auch die bereits hinzugefügten Zutaten.

Der Check verlangt fünf vollständig gekürzte Ergebnisse. Die drei Hilfen stehen für Prüfungsaufgaben erst während der Nacharbeit zur Verfügung. Die Unterrichtsfassung Lernpfad-1.5.pdf enthält Aufgaben, Gesprächsimpulse, Hilfen und Lösungen. Abschlusspruefung-1.5.pdf ist die separate Kopiervorlage ohne Lösungen. Nach einer Änderung der Aufgaben zuerst die HTML neu bauen und dann tests/print_lemonade.py vom Repository-Stamm wie oben angegeben ausführen.
