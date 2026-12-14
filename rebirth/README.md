# Lindenhain · Gartenprobe 01

Diese eigenständige Szene liegt getrennt vom bisherigen Pilotprojekt. Öffne die Datei Lindenhain.html aus dem Repository-Stamm im Browser. Sie enthält alle Grafiken und Töne und benötigt keine Verbindung. Die Quelldateien in diesem Unterordner lassen sich auch über einen lokalen Webserver mit index.html starten.

Tippe auf Mila, das Beet oder einen Ort. Alternativ mit WASD oder Pfeiltasten laufen und mit E den nächsten Ort besuchen. Oben links öffnet sich die Ortsauswahl. Oben rechts liegen Tonregler und der bestätigungspflichtige Neustart. Musik ist zunächst aus.

Die Gartenprobe zeigt ein kurzes Beispiel zu Bruchteilen, geführtes und freies Rechnen sowie die Verteilung von 24 Pflanzen. Sie enthält noch keine Kompetenzfreigabe, Langzeitdiagnose oder vollständige Unterrichtsstunde. Das Beet wechselt nach dem Transfer vom leeren zum bepflanzten Zustand. Haus und Gewächshaus haben noch keine Innenräume. Spielstände liegen nur im lokalen Browser. Beim Öffnen über file hängt ihre Verfügbarkeit vom Browser und Dateipfad ab.

## Entwicklung

Im Repository-Stamm mit Python 3 bauen und mit Playwright für Python und Chromium testen. CHROME kann auf eine lokale Chromium-Installation zeigen.

```sh
python rebirth/build.py
python rebirth/tests/check.py
python rebirth/tests/routes.py
```

world.js enthält Bewegung, Wegsuche, Kamera, Ton und Speichern. lesson.js enthält die Lernsequenz sowie die Ortsdialoge. Der Build bettet beide Skripte und drei WebP-Grafiken ein. Die Tests schreiben temporäre Screenshots nach /tmp.
