# Matholia · Bloom

Sonnenwinkel startet ohne Code mit vier Projekten zu je drei Aufgaben. Das Projektheft zeigt die Rechenwege. Nach dem Fest gibt es ein Erinnerungsblatt zum Drucken und zwei weitere Zahlensätze. Lumis Bilderbuch enthält die Himmelsgärten. Der Klassencode öffnet den bisherigen Lernpfad.\n\nDie Web-App liegt im Hauptverzeichnis, die bearbeitbaren Quellen unter `web/`. Der Branch verwendet die bestehende verschlüsselte Aufgabenbank. Die Kita speichert Fortschritt und Sonnen im lokalen Spielstand.

## Entwicklung

Mit Node 24 im Verzeichnis `web` ausführen.

```sh
npm ci
node check.mjs
npm run build
npm run preview
```

Der letzte Build-Schritt erstellt die vollständige Offline-Liste aus `dist`. Für das Update den Inhalt von `web/dist` ins Hauptverzeichnis übernehmen. Nur über HTTPS oder localhost arbeitet der Service Worker. Nach dem ersten Laden die Installation abwarten. Zum Versionswechsel offene App-Tabs schließen und neu öffnen.

Optional erstellt `python3 standalone.py` nach dem Build eine lokale HTML-Fassung. Im Dateimodus hängt das dauerhafte Speichern vom Browser ab. Für den Unterricht empfiehlt sich die gehostete Version mit regelmäßigen Spielstandsexporten.

## Umfang

Die Tests verwenden für sieben statische Themen Platzhalter. Sie prüfen für die anderen 98 Themen die technische Konsistenz und rechnen für drei neue Transferformate je 1000 Fälle nach. Die bestehende Pilotlizenz gilt weiter. Native Projekte, Signierschlüssel und die ursprünglichen Generatoren für die verschlüsselte Datenbank gehören nicht zu diesem Web-Build.

Das Entfernen des Pilotarchivs aus dem aktuellen Dateibaum bereinigt die ältere Git-Historie nicht.
