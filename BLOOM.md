# Matholia · Kita Sonnenwinkel

Das Kita-Jahr verbindet 18 MBA-Level und drei Vertiefungen mit Herbstküche, Wintermarkt, Atelier und See. Pro Level gibt es fünf Teilthemen mit jeweils drei Lernpunkten. Die drei Auftragsschritte öffnen bei 1, 4 und 8 LP im jeweiligen Level. Zwölf Lernpunkte öffnen das nächste MBA-Level. Die drei Vertiefungen öffnen sich nach zwölf gemeisterten MBA-Leveln. Im Lernplan lässt sich freies Üben aktivieren.

Die 21 Aufträge haben jeweils drei feste Schritte. 16 Schritte bieten ein interaktives Modell. Der erste Lernpunkt und abgeschlossene Aufträge schalten insgesamt neun Fundstücke frei. Im Hof steht jeweils ein ausgewähltes Fundstück. Die Aufträge geben Sonnen. Im Lernweg sind 315 LP möglich. Die drei Aufgaben am Teich bringen je einen weiteren Praxis-LP. Diese zählen im Garten, ohne die Levelgrenzen zu verschieben.

Das Training benötigt den Klassencode. Lumis Bilderbuch mit 16 Himmelsgärten ist ohne Code spielbar. Nach dem Sommerfest gibt es ein Erinnerungsblatt und zwei weitere Zahlensätze.

Die Web-App liegt im Hauptverzeichnis, die bearbeitbaren Quellen unter `web/`. Der Branch verwendet die bestehende verschlüsselte Aufgabenbank. Der lokale Spielstand speichert auch das Kita-Jahr. Ältere Spielstände erhalten beim Laden leere Kapitel.

## Entwicklung

Mit Node 24 im Verzeichnis `web` ausführen.

```sh
npm ci
node check.mjs
for test in tests/*.mjs; do node "$test" || exit 1; done
npm run build
npm run preview
```

Der letzte Build-Schritt erstellt die vollständige Offline-Liste aus `dist`. Für das Update baut `node release.mjs` die App neu und kopiert die Offline-Dateien ins Hauptverzeichnis. Nur über HTTPS oder localhost arbeitet der Service Worker. Nach dem ersten Laden die Installation abwarten. Zum Versionswechsel offene App-Tabs schließen und neu öffnen.

Optional erstellt `python3 standalone.py` nach dem Build die lokale Datei `Matholia-Hofleben.html`. Im Dateimodus hängt das dauerhafte Speichern vom Browser ab. Für den Unterricht empfiehlt sich die gehostete Version mit regelmäßigen Spielstandsexporten.

## Umfang

Die Tests verwenden für sieben statische Themen Platzhalter. Sie prüfen für die anderen 98 Themen die technische Konsistenz und rechnen für zwölf Transferformate je 1000 Fälle nach. Die Tests prüfen außerdem die 63 Lösungen der Aufträge, Fortschrittsregeln und Freischaltungen. Die bestehende Pilotlizenz gilt weiter. Native Projekte, Signierschlüssel und die ursprünglichen Generatoren für die verschlüsselte Datenbank gehören nicht zu diesem Web-Build.

Das Entfernen des Pilotarchivs aus dem aktuellen Dateibaum bereinigt die ältere Git-Historie nicht.

## Hofleben

Garten, Lernweg und Menü teilen sich den Hof. Ein Klick auf ein Beet holt den Garten zurück. Gegossene Pflanzen wachsen bei richtig gelösten Aufgaben. Tierbesuche bringen einen Albumeintrag. Nach dem Aufdecken eines Rechenwegs gibt es eine Sonne für eine selbst gelöste Kontrollaufgabe aus demselben Level.

Die Oberfläche liegt in `web/src/hof.js` und `web/src/hof.css`. Die aktuelle Grafik liegt in `web/src/garden/`. Zu den Canvas-Zeichnungen gehören `Scenery.ts`, `People.ts`, `Treehouse.ts`, `Finds.ts` und `HarvestArt.ts`. Die vier Musikstücke liegen in `public/0.mp3` bis `public/3.mp3`.

## Lebendiger Sonnenwinkel

Tippe auf eine Figur oder drücke in ihrer Nähe E. Nora begleitet das Kita-Jahr im Haus. Mila und Sami öffnen das aktuelle Sommerprojekt. Drei, sechs, neun und zwölf gelöste Sommeraufgaben verändern den Garten. Bei einer Wiederholung bleiben die Bauwerke erhalten. Lumi wartet am Teich und wechselt nach jeweils vier abgeschlossenen Inseln seine Form. Beide Nebenwege bleiben im Menü erreichbar.

Figuren und Projekte werden über `web/src/garden/Residents.ts` eingebunden. Für den Bewertungstest mit `npm run dev` den lokalen Server starten und in einem separaten Testprofil `/tests/rating.html` öffnen. Die Seite prüft leere Eingaben, Leerzeichen, falsche Antworten, fehlende Auswahl und unvollständige Kontrollen. Sie stellt den lokalen Spielstand am Ende wieder her.


## Ernte-Update prüfen

1. Im frischen Browserprofil die drei Aufgaben am Teich lösen. Erwartet werden 3 Praxis-LP, 0 LP in Level 1 und Sonnenblumen neben dem Haus. Bei Hilfe oder Korrektur erscheint unter „Mein Lernstand“ eine Folgeaufgabe ohne zusätzliche LP.
2. Einen Punkt im Lernweg verdienen. Mit insgesamt 4 LP und 6 Karotten kann Frau Kaya die Suppe für 18 Kinder kochen. Falsche Mengen dürfen keine Zutaten verbrauchen.
3. Nach 1, 6, 11 und 16 abgeschlossenen Kita-Aufträgen jeweils ein Fest über „Mein Lernstand“ öffnen. Eine korrekte Lösung verbraucht zwei Erdbeeren oder zwei Karotten und fügt einen Blumenkasten hinzu. Den Stand nach dem Neuladen prüfen.
4. Bei 21 abgeschlossenen Aufträgen und vier Festen erscheint der Lichterbogen. Die Auswahl der Blumen bleibt erhalten.
5. Die Übersicht für die Lehrkraft über die LP-Anzeige öffnen. Den Ausdruck im Zielbrowser prüfen.
