export type Chapter = {shared?:boolean,steps:number[],help:number,mistakes:number};
export type Year = {selected:number, chapters:Chapter[], display:number, season:number};
const bounded=(x:unknown,max:number,fallback=0)=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=max?x:fallback;
export function yearState(data:unknown):Year{
  const d=(data??{}) as Partial<Year>;
  return {selected:bounded(d.selected,20), display:bounded(d.display,8,-1),season:bounded(d.season,3),
    chapters:Array.from({length:21},(_,i)=>{
      const part=d.chapters?.[i],steps:number[]=[];
      if(Array.isArray(part?.steps))for(const n of part.steps.slice(0,3)){
        if(!bounded(n,3))break;
        steps.push(n);
      }
      return {steps,...(steps.length===3&&part?.shared===true?{shared:true}:{}),help:bounded(part?.help,2),mistakes:bounded(part?.mistakes,999)};
    })};
}
export const requiredLP=(step:number)=>[1,4,8][step]??0;
export const seasons=['Herbst','Winter','Frühling','Sommer'];
export const places=['Kita-Küche','Wintermarkt','Atelier','Am See'];
export const seasonOf=(i:number)=>i<5?0:i<10?1:i<15?2:3;
export const gifts=['Sonnenblumen','Saftstand','Bollerwagen','Tannenbaum','Puppentheater','Staffelei','Windmühle','Lesezelt','Vogelbad'];
export const unlocks=[0,1,2,4,6,9,12,16,21];
export const done=(y:Year)=>y.chapters.filter(c=>c.steps.length===3).length;
export function giftCount(y:Year,lp:number){
  const n=done(y);
  return lp>0?unlocks.filter(need=>need<=n).length:0;
}
export function displayed(y:Year,lp:number){
  const max=giftCount(y,lp)-1;
  return y.display<0||y.display>max?max:y.display;
}
type Step=[string, number, string, string, string, string[]?];
type Project=[string,string,string,string,Step[],string];
// Each scene is a short, linked case. Numeric answers refer to the displayed unit.
export const projects:Project[]=[
 ['Die Apfelküche','Rationale Zahlen','Mila','Unsere Äpfel werden zu Kompott. Hilfst du mir, den Saft für alle Gruppen einzuteilen?',[
 ['Heute früh waren es −3 °C. Jetzt ist es 8 Grad wärmer. Wie warm ist es jetzt?',5,'°C','Gehe auf dem Zahlenstrahl von −3 acht Schritte nach rechts.','−3 + 8 = 5 °C.'],
 ['Von 2 Litern Apfelsaft brauchen wir ¾ Liter für das Kompott. Wie viel bleibt?',1.25,'Liter','Schreibe 2 als acht Viertel.','8/4 − 3/4 = 5/4 Liter, also 1,25 Liter.'],
 ['Wie viele Becher mit je ¼ Liter kannst du mit dem Rest ganz füllen?',5,'Becher','Jedes Viertel ergibt einen Becher.','5/4 ÷ 1/4 = 5. Alle fünf Becher sind voll.']
 ],'Mila schenkt den letzten Becher ein. Der Saft reicht genau.'],
 ['Das Frühstücksbuffet','Brüche und Prozent','Sami','Die Kinder haben abgestimmt, welches Brot sie möchten. Jetzt müssen wir bestellen.',[
 ['Von 24 Kindern wählen 18 ein Vollkornbrötchen. Wie hoch ist ihr Anteil?',75,'%','Teile die Stimmen durch die Gesamtzahl.','18 ÷ 24 = 0,75 = 75 %.'],
 ['Die Bestellung kostet vor dem Rabatt 20 €. Die Bäckerei gibt 15 % Nachlass. Wie viel sparen wir?',3,'€','Zehn Prozent sind 2 €. Bestimme noch fünf Prozent.','20 € × 0,15 = 3 €.'],
 ['Wir bezahlen nach dem Rabatt 17 €. Das sind 85 % des Listenpreises. Welcher Listenpreis steht auf der Rechnung?',20,'€','Rechne zuerst auf 1 % zurück.','17 ÷ 85 × 100 = 20 €.']
 ],'Sami holt das Frühstück ab und legt die Brötchen in den Wagen.'],
 ['Muster aus Apfelkernen','Potenzen und Wurzeln','Nora','Unsere Gruppe legt quadratische Bilder mit Apfelkernen. Wir brauchen die richtige Menge.',[
 ['Ein Muster hat 6 Reihen mit je 6 Kernen. Wie viele Kerne sind das?',36,'Kerne','Ein Quadrat mit Seitenlänge 6 hat 6² Felder.','6² = 36.'],
 ['Aus vier solchen Bildern legen wir ein einziges großes Quadrat. Wie viele Kerne enthält es?',144,'Kerne','Viermal so viele wie im kleinen Quadrat.','4 × 36 = 144.'],
 ['Wie viele Kerne liegen nun entlang einer Seite des großen Quadrats?',12,'Kerne','Welche Zahl ergibt mit sich selbst multipliziert 144?','√144 = 12.']
 ],'Nora hängt das Bild der Gruppe ans Küchenfenster.'],
 ['Die Backwerkstatt','Terme','Mila','Für jede Gruppe packe ich dieselbe Kiste. Wie viele Plätzchen muss ich backen?',[
 ['In jede von drei Kisten kommen x Sterne und 4 Monde. Welcher Term zählt alle Plätzchen?',0,'','Multipliziere beide Summanden mit 3.','3(x + 4) = 3x + 12.',['3x + 12','3x + 4','7x']],
 ['Zwei zusätzliche Bleche liefern je x Sterne. Wie lautet der neue Term?',2,'','Fasse nur gleichartige Terme zusammen.','3x + 12 + 2x = 5x + 12.',['5x + 14','17x','5x + 12']],
 ['Wir wählen x = 8. Wie viele Plätzchen backen wir insgesamt?',52,'Stück','Setze 8 in den vereinfachten Term ein.','5 × 8 + 12 = 52.']
 ],'Die Kisten für die drei Gruppen sind gepackt.'],
 ['Die Familienrunde','Gleichungen','Nora','Zum Elterncafé kommen mehr Familien als gedacht. Hilf mir beim Tischplan.',[
 ['4 Plätze sind für das Team reserviert. 3 gleich große Tische und diese Plätze bieten insgesamt 22 Sitzplätze. Wie viele Plätze hat ein Tisch?',6,'Plätze','Ziehe erst die vier reservierten Plätze ab.','3x + 4 = 22, also x = 6.'],
 ['Nun sollen 25 Gäste an Tischen mit je 6 Plätzen sitzen. Wie viele ganze Tische brauchen wir mindestens?',5,'Tische','Prüfe, ob vier Tische genügen.','4 × 6 = 24. Für den letzten Gast brauchen wir Tisch 5.'],
 ['Die 25 Gäste und 4 Teammitglieder sitzen jetzt an den fünf Tischen mit je 6 Plätzen. Wie viele Stühle sind noch frei?',1,'Stühle','Vergleiche 30 Plätze mit der Zahl aller Personen.','30 − (25 + 4) = 1.']
 ],'Nora stellt den letzten freien Stuhl ans Fenster.'],
 ['Kasse am Marktstand','Lineare Gleichungssysteme','Sami','Wir verkaufen Sterne und Karten. Auf dem Kassenzettel fehlt, wie viele es jeweils waren.',[
 ['16 Stück sind verkauft. Ein Stern kostet 2 €, eine Karte 3 €. Wir zählen 39 €. Welche Gleichung beschreibt die Einnahmen für s Sterne und k Karten?',1,'','Multipliziere jede Anzahl mit ihrem Preis.','2s + 3k = 39. Dazu kommt s + k = 16.',['s + k = 39','2s + 3k = 39','3s + 2k = 39']],
 ['16 Stück für 39 €. Wie viele Karten zu 3 € waren dabei, wenn jeder Stern 2 € kostet?',7,'Karten','16 Sterne allein brächten 32 €. Jede Karte bringt einen Euro mehr.','39 − 2 × 16 = 7 Karten.'],
 ['Wie viele Sterne sind auf dem Kassenzettel zu ergänzen?',9,'Sterne','Ziehe die Karten von 16 ab.','16 − 7 = 9. Die Probe ergibt 18 € + 21 € = 39 €.']
 ],'Sami und Nora schließen die Kasse gemeinsam ab.'],
 ['Kinderpunsch','Verhältnisse','Mila','Der Punsch soll beim zweiten Markt genauso schmecken wie beim ersten.',[
 ['Für 8 Portionen benötigen wir 2 Liter. Wie viele Liter brauchen wir für 24 Portionen?',6,'Liter','Vergleiche zuerst 24 mit 8.','24 ÷ 8 = 3, also 2 × 3 = 6 Liter.'],
 ['Die 6 Liter enthalten Saft und Tee im Verhältnis 1 zu 2. Wie viel Saft brauchen wir?',2,'Liter','Ein Saftteil und zwei Teeteile sind drei Teile.','6 ÷ 3 = 2 Liter Saft.'],
 ['Wir verwenden stattdessen 200-ml-Becher. Wie viele füllen wir mit 6 Litern?',30,'Becher','Wandle zuerst in Milliliter um.','6 000 ÷ 200 = 30.']
 ],'Mila zeichnet das Rezept für die nächste Gruppe auf.'],
 ['Der Kerzenstand','Lineare Funktionen','Nora','Wir wollen den Stand bezahlen und mit dem Rest Bücher kaufen.',[
 ['Die Standmiete beträgt 18 €. Pro Kerze bleiben nach Materialkosten 3 € übrig. Welcher Term beschreibt den Gewinn bei x Kerzen?',2,'','Die Miete fällt einmal an.','G(x) = 3x − 18.',['18x − 3','3x + 18','3x − 18']],
 ['Bei wie vielen verkauften Kerzen ist die Miete genau gedeckt?',6,'Kerzen','Setze den Gewinn gleich null.','3x − 18 = 0 ergibt x = 6.'],
 ['Ein Buch kostet 24 €. Wie viele Kerzen müssen wir insgesamt verkaufen, um auch das Buch zu bezahlen?',14,'Kerzen','Die Einnahmen müssen Miete und Buch abdecken.','3x = 18 + 24, also x = 14.']
 ],'Das neue Buch bekommt einen Platz in der Leseecke.'],
 ['Ein Bogen aus Licht','Quadratische Funktionen','Sami','Für den Wintermarkt zeichnen wir einen leuchtenden Torbogen. Wo hängen wir den Stern auf?',[
 ['Der Entwurf hat die Höhe h(x) = −0,5(x − 2)² + 2 in Metern. Bei welchem x liegt der höchste Punkt?',2,'m','Am höchsten ist der Bogen, wenn die Klammer null ist.','Der Scheitel ist S(2 | 2).'],
 ['Wie hoch ist der Bogen h(x) = −0,5(x − 2)² + 2 bei x = 1 m?',1.5,'m','Quadriere zuerst 1 − 2.','−0,5 × 1 + 2 = 1,5 m.'],
 ['Wie breit ist der Bogen h(x) = −0,5(x − 2)² + 2 am Boden?',4,'m','Löse h(x) = 0 und bilde den Abstand der beiden Lösungen.','(x − 2)² = 4 ergibt x = 0 und x = 4. Die Breite ist 4 m.']
 ],'Sami setzt den Stern auf die Mitte der Zeichnung.'],
 ['Die Lichterpost','Wachstum','Mila','Jeden Abend schicken wir doppelt so viele selbst gemalte Lichterkarten wie am Abend zuvor.',[
 ['Am ersten Abend gehen 3 Karten auf die Reise, danach 6 und 12. Welche Wachstumsart passt?',1,'','Betrachte den Faktor von Abend zu Abend.','Der Faktor bleibt 2. Das Wachstum ist exponentiell.',['Linear','Exponentiell','Konstant']],
 ['Wie viele Karten senden wir allein am fünften Abend?',48,'Karten','Vom ersten bis zum fünften Abend sind es vier Verdopplungen.','3 × 2⁴ = 48.'],
 ['Wie viele Karten wurden an allen fünf Abenden zusammen verschickt?',93,'Karten','Addiere die Tagesmengen einschließlich Tag 1.','3 + 6 + 12 + 24 + 48 = 93.']
 ],'Die Kinder verteilen die letzte Lichterpost vor den Ferien.'],
 ['Das Wellenbild','Weitere Funktionsarten','Sami','Unsere Papierwelle soll auf jedes Blatt gleich oft passen.',[
 ['Das Muster folgt h(x) = 3 · sin(πx/4) + 5. Alle Längen sind in cm. Wie groß ist die Amplitude?',3,'cm','Der Faktor vor dem Sinus bestimmt den Ausschlag.','Die Amplitude ist 3 cm.'],
 ['Wie hoch ist der höchste Punkt über dem unteren Blattrand?',8,'cm','Addiere den Ausschlag zur Mittellinie.','5 + 3 = 8 cm.'],
 ['Wie lang ist eine vollständige Welle bei h(x) = 3 · sin(πx/4) + 5?',8,'cm','Die Periode ist 2π geteilt durch den Faktor vor x.','2π ÷ (π/4) = 8 cm.']
 ],'Die Papierwellen schmücken die Fenster im Atelier.'],
 ['Schmetterlingsdruck','Geometrische Grundlagen','Nora','Wir falten Papier und drucken zwei spiegelgleiche Flügel.',[
 ['Die Faltlinie liegt bei x = 5. Der linke Punkt hat x = 2. Welchen x-Wert hat sein Spiegelpunkt?',8,'','Beide Punkte haben den gleichen Abstand zur Faltlinie.','5 + (5 − 2) = 8.'],
 ['Die beiden Punkte liegen bei (2 | 4) und (8 | 4). Welchen x-Wert hat ihr Mittelpunkt?',5,'','Bilde den Mittelwert der x-Werte.','(2 + 8) ÷ 2 = 5.'],
 ['Auf dem Flügel liegt ein Dreieck mit 65° und 45°. Wie groß ist der dritte Winkel?',70,'°','Die drei Innenwinkel ergeben zusammen 180°.','180° − 65° − 45° = 70°.']
 ],'Nora klappt das Blatt auf und beide Flügel passen genau zusammen.'],
 ['Fahnen für den Hof','Flächen und Einheiten','Mila','Wir schneiden bunte Dreiecke für den Hof aus Stoffresten.',[
 ['Ein Wimpel hat eine Grundseite von 20 cm und eine Höhe von 30 cm. Wie groß ist seine Fläche?',300,'cm²','Teile das Produkt der beiden Maße durch zwei.','20 × 30 ÷ 2 = 300 cm².'],
 ['Wie viel Stofffläche brauchen 12 Wimpel ohne Verschnitt?',3600,'cm²','Alle 12 Wimpel sind gleich groß.','12 × 300 = 3 600 cm².'],
 ['Wie groß ist die Gesamtfläche in Quadratmetern?',0.36,'m²','Ein Quadratmeter enthält 10 000 Quadratzentimeter.','3 600 ÷ 10 000 = 0,36 m².']
 ],'Mila sortiert die fertigen Wimpel nach Farben.'],
 ['Die Bühnenkulisse','Pythagoras und Ähnlichkeit','Sami','Ich möchte das Bühnenbild erst klein auf Papier ausprobieren.',[
 ['Das rechteckige Modell ist 30 cm breit und 40 cm hoch. Wie lang ist die Diagonale?',50,'cm','Nutze a² + b² = c².','√(30² + 40²) = 50 cm.'],
 ['Die echte Kulisse ist 120 cm breit. Welchen Streckfaktor brauchen wir?',4,'','Teile die echte Breite durch die Modellbreite.','120 ÷ 30 = 4.'],
 ['Wie lang ist die Diagonale der echten Kulisse in Metern?',2,'m','Auch die Diagonale wird viermal so lang.','4 × 50 cm = 200 cm = 2 m.']
 ],'Die Bühne ist bereit für das Figurentheater.'],
 ['Das Schattentheater','Trigonometrie','Nora','Im Bühnenmodell zeichnen wir die Lichtstrahlen als rechtwinklige Dreiecke.',[
 ['Ein Lichtstrahl ist 2 m lang und steigt unter 30° zur Waagerechten. Welche Rechnung ergibt die Höhe?',1,'','Gesucht ist die Gegenkathete zur gegebenen Hypotenuse.','sin(30°) = Höhe ÷ 2.',['2 · cos(30°)','2 · sin(30°)','2 ÷ sin(30°)']],
 ['Wie hoch endet dieser Strahl über seinem Startpunkt?',1,'m','sin(30°) = 0,5.','2 m × 0,5 = 1 m.'],
 ['Ein zweiter Strahl steigt 1 m bei 1 m waagerechtem Abstand. Wie groß ist sein Steigungswinkel?',45,'°','Die beiden Katheten sind gleich lang.','tan(α) = 1 ergibt α = 45°.']
 ],'Nora hebt die erste Schattenfigur ins Licht.'],
 ['Packen für den See','Körper und Raum','Sami','Wir brauchen eine Kiste für alle Spielwürfel. Wie viele passen hinein?',[
 ['Die Kiste misst innen 40 cm × 30 cm × 20 cm. Wie groß ist ihr Volumen in Litern?',24,'Liter','Berechne zuerst das Volumen in cm³.','24 000 cm³ sind 24 Liter.'],
 ['Ein Spielwürfel hat eine Kantenlänge von 10 cm. Wie groß ist sein Volumen in cm³?',1000,'cm³','Multipliziere die Kantenlänge dreimal miteinander.','10³ = 1 000 cm³.'],
 ['Wie viele dieser Würfel passen ohne Lücken in die leere Kiste?',24,'Würfel','Zähle die Würfel in Länge, Breite und Höhe.','4 × 3 × 2 = 24 Würfel.']
 ],'Sami verstaut die gepackte Kiste im Bollerwagen.'],
 ['Vögel am Steg','Daten und Diagramme','Mila','Wir haben fünfmal gleich lange die Vögel am Steg gezählt.',[
 ['Unsere Zählungen sind 2, 8, 3, 5 und 2. Wie groß ist der Median?',3,'Vögel','Ordne die fünf Werte und nimm den mittleren.','2, 2, 3, 5, 8 ergibt den Median 3.'],
 ['Wie groß ist der Mittelwert der fünf Zählungen?',4,'Vögel','Teile die Summe durch fünf.','20 ÷ 5 = 4.'],
 ['Bei wie viel Prozent der Zählungen waren es genau zwei Vögel?',40,'%','Bei zwei von fünf Zählungen waren es zwei Vögel.','2 ÷ 5 × 100 = 40 %.']
 ],'Mila zeichnet die Beobachtungen ins Naturheft.'],
 ['Der Fühlbeutel','Wahrscheinlichkeit','Sami','Im Beutel sind drei rote und zwei blaue Spielsteine. Wir ziehen blind.',[
 ['Wie groß ist die Chance auf Rot bei einer Ziehung in Prozent?',60,'%','Drei von fünf Steinen sind rot.','3/5 = 60 %.'],
 ['Wir legen den Stein zurück. Wie hoch ist die Wahrscheinlichkeit für zweimal Rot in Prozent?',36,'%','Multipliziere die beiden Wahrscheinlichkeiten.','0,6 × 0,6 = 0,36 = 36 %.'],
 ['Jetzt starten wir mit allen fünf Steinen und ziehen zweimal ohne Zurücklegen. Wie groß ist die Chance auf zweimal Rot?',30,'%','Nach dem ersten roten Stein bleiben zwei rote von vier übrig.','3/5 × 2/4 = 30 %.']
 ],'Sami zeichnet zwei Spielregeln für die nächste Gruppe.'],
 ['Seerosen im Modell','Logarithmen','Nora','Wir legen aus Papier ein Modell vom See. Jeden Tag verdoppeln wir die Zahl der Blätter.',[
 ['Zu Beginn sind es 5 Blätter. Wie viele sind es nach drei Verdopplungen?',40,'Blätter','Nutze 5 · 2³.','5 × 8 = 40.'],
 ['Nach wie vielen Verdopplungen sind es 160 Blätter?',5,'','Teile durch den Startwert und suche die passende Zweierpotenz.','log₂(160/5) = log₂(32) = 5.'],
 ['Der Modellsee fasst nur 100 Blätter. Nach wie vielen vollen Verdopplungen ist er zuletzt noch nicht voll?',4,'','Vergleiche die Stufen direkt vor 160.','5 × 2⁴ = 80 < 100. Beim fünften Schritt reicht der Platz nicht.']
 ],'Nora hält das Wachstum mit einem Foto fest.'],
 ['Der Lageplan','Dreieckssätze','Mila','Wir zeichnen den Weg vom Zelt über die Wiese zum Steg als Dreieck.',[
 ['Zwei Strecken von 5 m und 8 m schließen einen Winkel von 60° ein. Wie lang ist die dritte Seite?',7,'m','Verwende den Kosinussatz mit cos(60°) = 0,5.','√(25 + 64 − 2 × 5 × 8 × 0,5) = 7 m.'],
 ['Wie lang ist die gesamte Runde?',20,'m','Addiere die drei Seiten.','5 + 8 + 7 = 20 m.'],
 ['Auf dem Plan entsprechen 2 cm einem Meter. Wie lang ist die Runde auf dem Papier?',40,'cm','Für jeden Meter zeichnest du 2 cm.','20 × 2 cm = 40 cm.']
 ],'Mila markiert den Rundweg auf der Karte.'],
 ['Das Glücksrad','Erwartungswert','Nora','Wir planen ein Glücksrad mit acht gleich großen Feldern für das Abschlussfest.',[
 ['Zwei Felder bringen je vier Spielmarken, die übrigen keine. Wie groß ist die Gewinnchance in Prozent?',25,'%','Zwei der acht Felder gewinnen.','2 ÷ 8 = 25 %.'],
 ['Wie viele Marken geben wir im Mittel pro Dreh aus?',1,'Marken','Gewichte beide möglichen Auszahlungen mit ihrer Wahrscheinlichkeit.','4 × 0,25 + 0 × 0,75 = 1 Marke.'],
 ['Wie viele Marken erwarten wir als Gesamtauszahlung bei 60 Drehungen?',60,'Marken','Multipliziere den Erwartungswert mit der Anzahl der Drehungen.','60 × 1 = 60. Das tatsächliche Ergebnis kann abweichen.']
 ],'Alle Kinder drehen noch einmal am Rad.']
];
export function correct(step:Step,raw:string){
  const s=raw.trim().replace(',','.').replace('−','-');
  const f=s.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
  if(f&&!step[5])return Number(f[2])>0&&Number(f[1])/Number(f[2])===step[1];
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)&&Number(s)===step[1];
}
