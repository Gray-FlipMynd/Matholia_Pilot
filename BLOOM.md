# Matholia · Kita Sonnenwinkel

Das Kita-Jahr verbindet 18 MBA-Level und drei Vertiefungen mit Herbstküche, Wintermarkt, Atelier und See. Pro Level gibt es fünf Teilthemen mit jeweils drei Lernpunkten. Ein Lernpunkt öffnet den Praxisauftrag des Levels, zwölf Lernpunkte öffnen das nächste MBA-Level. Die drei Vertiefungen öffnen sich nach zwölf gemeisterten MBA-Leveln. Im Lernplan lässt sich freies Üben aktivieren.

Die 21 Aufträge haben jeweils drei feste Schritte. 16 Schritte bieten ein interaktives Modell. Der erste Lernpunkt und abgeschlossene Aufträge schalten insgesamt neun Fundstücke frei. Im Hof steht jeweils ein ausgewähltes Fundstück. Die Aufträge geben Sonnen. Lernpunkte gibt es im Training.

Das Training benötigt den Klassencode. Die vier Projekte im Hof und Lumis Bilderbuch mit 16 Himmelsgärten sind ohne Code spielbar. Nach dem Sommerfest gibt es ein Erinnerungsblatt und zwei weitere Zahlensätze.

Die Web-App liegt im Hauptverzeichnis, die bearbeitbaren Quellen unter `web/`. Der Branch verwendet die bestehende verschlüsselte Aufgabenbank. Der lokale Spielstand speichert auch das Kita-Jahr. Ältere Spielstände erhalten beim Laden leere Kapitel.

## Entwicklung

Mit Node 24 im Verzeichnis `web` ausführen.

```sh
npm ci
node check.mjs
npm run build
npm run preview
```

Der letzte Build-Schritt erstellt die vollständige Offline-Liste aus `dist`. Für das Update den Inhalt von `web/dist` ins Hauptverzeichnis übernehmen. Nur über HTTPS oder localhost arbeitet der Service Worker. Nach dem ersten Laden die Installation abwarten. Zum Versionswechsel offene App-Tabs schließen und neu öffnen.

Optional erstellt `python3 standalone.py` nach dem Build die lokale Datei `Matholia-Kitajahr.html`. Im Dateimodus hängt das dauerhafte Speichern vom Browser ab. Für den Unterricht empfiehlt sich die gehostete Version mit regelmäßigen Spielstandsexporten.

## Umfang

Die Tests verwenden für sieben statische Themen Platzhalter. Sie prüfen für die anderen 98 Themen die technische Konsistenz und rechnen für zwölf Transferformate je 1000 Fälle nach. Die Tests prüfen außerdem die 63 Lösungen der Aufträge, Fortschrittsregeln und Freischaltungen. Die bestehende Pilotlizenz gilt weiter. Native Projekte, Signierschlüssel und die ursprünglichen Generatoren für die verschlüsselte Datenbank gehören nicht zu diesem Web-Build.

Das Entfernen des Pilotarchivs aus dem aktuellen Dateibaum bereinigt die ältere Git-Historie nicht.
