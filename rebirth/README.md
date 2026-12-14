# Lindenhain · Milas Naschgarten · Kapitel 1.1 und 1.2

Diese eigenständige Szene liegt getrennt vom bisherigen Pilotprojekt. Öffne die Datei Lindenhain.html aus dem Repository-Stamm im Browser. Sie enthält alle Grafiken und Töne und benötigt keine Verbindung. Die Quelldateien in diesem Unterordner lassen sich auch über einen lokalen Webserver mit index.html starten.

Tippe auf Mila, das Beet oder einen Ort. Alternativ mit WASD oder Pfeiltasten laufen und mit E den nächsten Ort besuchen. Oben links öffnet sich die Ortsauswahl. Oben rechts liegen Tonregler und der bestätigungspflichtige Neustart. Musik ist zunächst aus.

Der Lernweg führt vom Aufteilen eines Beets über Bruchteile und Restmengen zum Kita-Frühstück. Nach Fehlern oder Hilfen bei Rechenaufgaben folgt eine zusätzliche Übung. Die fünf Abschlussaufgaben werten den ersten Versuch aus. Fehler können anschließend nachgearbeitet werden. Der Spielstand liegt lokal in einem eigenen Speicherbereich. Der alte Prototyp bleibt getrennt. Bei file-URLs hängt die Verfügbarkeit vom Browser und Dateipfad ab.

## Entwicklung

Im Repository-Stamm mit Python 3 bauen und mit Playwright für Python und Chromium testen. CHROME kann auf eine lokale Chromium-Installation zeigen.

```sh
python rebirth/build.py
python rebirth/tests/check.py
python rebirth/tests/routes.py
```

world.js enthält Bewegung, Wegsuche, Kamera, Ton und Speichern. lesson.js enthält die Lernsequenz sowie die Ortsdialoge. Der Build bettet beide Skripte und drei WebP-Grafiken ein. Die Tests schreiben temporäre Screenshots nach /tmp.

## Kapitel 1.2 · Erweitern und Kürzen

Nach dem ersten Kompetenzcheck führt „Weiter zu 1.2“ zum Pflanzkasten am Gewächshaus. Über „Lindenhain“ und „Lernweg“ sind beide Kapitel auch direkt erreichbar. Die Lernstände bleiben beim Wechsel getrennt erhalten, die Gartenwelt ist gemeinsam. Der vorhandene Spielstand aus 1.1 wird beim ersten Wechsel übernommen. Der Neustart in den Einstellungen setzt beide Kapitel zurück.

Im Abschnitt „Selbst üben“ zählt jede reguläre Aufgabe einzeln. Zusatzübungen behalten ihren eigenen Hinweis. Über „Zur Ernte“, „Zum Kita-Frühstück“ und den Check geht es direkt zum Ergebnis. „Weiter zu 1.2“ führt von dort zu Mila. Sind keine Fehler mehr offen, führt auch die Schaltfläche im Garten direkt ins nächste Kapitel.

Nach der ersten richtigen Antwort in 1.2 zeigt Mila den Standort vor dem Gewächshaus. Erst „Kasten hier aufstellen“ verändert den Garten. Wer die Szene schließt, kann über den Aufgabenknopf fortfahren. Bereits aufgestellte Kästen bleiben erhalten. Den Ablauf prüft `python rebirth/tests/site.py`.

Die 19 Aufgaben in equivalence.js umfassen 14 Lernaufgaben und fünf unabhängige Checkaufgaben. „python rebirth/tests/equivalence.py“ prüft den Wechsel, die Speicherung, die Auswahl von Pflanzplätzen und die Nacharbeit. „python rebirth/tests/visual.py“ prüft beide Kapitel auf vier Bildschirmbreiten.
