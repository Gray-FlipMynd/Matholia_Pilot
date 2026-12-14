# Lindenhain · Milas Naschgarten · Kapitel 1.1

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
