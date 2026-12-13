export type Summer = {
  scores:number[]; hints:number; errors:number; plan:number; house:string; replay:number
}
export function summerState(raw:unknown):Summer {
  const d=(raw??{}) as Partial<Summer>;
  const scores:number[]=[];
  if(Array.isArray(d.scores)) for(const n of d.scores.slice(0,12)){
    if(![1,2,3].includes(n))break;
    scores.push(n);
  }
  const int=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:0;
  return {scores,hints:Math.min(2,int(d.hints)),errors:int(d.errors),plan:int(d.plan)%3,
    house:['Eulennest','Wolkenburg','Blätterdach'].includes(d.house??'')?d.house!:'Eulennest',replay:int(d.replay)};
}
export const chapters=[
  ['Das Baumhaus','Mila','Flächen und Kosten','Mila und Sami haben sich eine Leseecke gewünscht. Jetzt fehlt nur noch ein Name fürs Baumhaus.'],
  ['Die Kräuterkiste','Sami','Abstände und Volumen','Sami steckt die letzten Minzpflanzen in die Erde. Ein Rotkehlchen hat die Kiste schon entdeckt.'],
  ['Das Picknick','Nora','Mengen und Mischungen','Die Schorle steht kühl. Mila legt Äpfel in den Korb und Sami bringt sein Lieblingsbuch mit.'],
  ['Das Sommerfest','Mila','Muster und Budget','Die Wimpel hängen! Alle Familien sind da. Unter der Eiche liest Nora den Kindern aus Lumis Buch vor.']
];
export interface Challenge{
  title:string; line:string; prompt:string; answer:number; unit:string;
  hint:string; work:string; kind?:'tiles'|'count'|'mix'|'choice'; options?:string[]; special?:[number,string];
}
export const de=(v:number)=>v.toLocaleString('de-DE',{maximumFractionDigits:3});
export function summerTasks(plan:number):Challenge[]{
  const width=3+plan, area=width*2, cost=10*width*3;
  const length=120+plan*20, litres=length*40*25/1000, bags=Math.ceil(litres/25);
  const kids=16+plan*4, juice=kids/4, apples=kids/2;
  const strings=3+plan, flags=strings*8, yellow=flags/4;
  return [
    {title:'Die Leseecke',line:'Wenn es regnet, wollen wir oben zusammen Bücher anschauen. Wie groß wird unser Boden?',
    prompt:`Der Boden ist ${width} m lang und 2 m breit. Lege für jeden Quadratmeter eine Matte aus.`,
    answer:area,unit:'Matten',kind:'tiles',hint:'Tippe auf die Kästchen im Plan. Ein Kästchen entspricht 1 m².',work:`2 × ${width} = ${area} m². Du kannst das Rechteck auch drehen.`},
    {title:'Bretter bestellen',line:'Der Tischler bringt die Bretter. Die sind genau so lang wie unser Baumhaus!',
    prompt:`Die Bretter liegen lückenlos nebeneinander. Jedes ist ${width} m lang und 20 cm breit. Wie viele braucht der Tischler für die 2 m breite Fläche?`,
    answer:10,unit:'Bretter',hint:'Wandle die Breite des Bodens in Zentimeter um. Die Länge passt schon.',work:'2 m sind 200 cm. 200 cm ÷ 20 cm = 10 Bretter.',special:[0.1,'Du hast Meter durch Zentimeter geteilt. Bringe beide auf dieselbe Einheit.']},
    {title:'Reicht die Kasse?',line:'Nora hat noch Geld für Farbe eingeplant. Was bleibt nach dem Holzkauf?',
    prompt:`Ein laufender Meter Holz kostet 3 €. Wir kaufen 10 Bretter mit je ${width} m Länge. In der Kasse sind ${cost+25} €. Wie viel bleibt übrig?`,
    answer:25,unit:'€',hint:'Berechne zuerst die Gesamtlänge und dann den Preis. Ziehe ihn vom Budget ab.',work:`10 × ${width} m × 3 €/m = ${cost} €. Von ${cost+25} € bleiben 25 €.`,special:[cost,'Das ist der Einkaufspreis. Wie viel bleibt in der Kasse?']},
    {title:'Platz für Minze',line:'Ich möchte mit den Kindern Minze pflanzen. An beiden Enden soll auch eine Pflanze stehen.',
    prompt:`Zwischen der ersten und letzten Pflanze liegen ${length} cm. Setze alle 20 cm eine Pflanze. Wie viele sind es insgesamt?`,
    answer:length/20+1,unit:'Pflanzen',kind:'count',hint:'Zähle die beiden Randpunkte mit. Die erste Pflanze steht bei 0 cm.',work:`${length} ÷ 20 = ${length/20} Abstände. Dazu kommt der Startpunkt, also ${length/20+1} Pflanzen.`,special:[length/20,'So viele Zwischenräume hast du. Auch vor dem ersten steht eine Pflanze.']},
    {title:'Erde für die Kiste',line:'Auf den Säcken stehen Liter. Mein Zollstock zeigt aber Zentimeter!',
    prompt:`Die Kiste wird innen auf ${length} cm Länge, 40 cm Breite und 25 cm Höhe gefüllt. Wie viele Liter Erde sind das?`,
    answer:litres,unit:'Liter',hint:'Multipliziere Länge, Breite und Füllhöhe. 1 000 cm³ sind 1 Liter.',work:`${length} × 40 × 25 = ${de(litres*1000)} cm³. Durch 1 000 erhältst du ${litres} Liter.`,special:[litres*1000,'Dein Volumen stimmt in cm³. Teile es für Liter durch 1 000.']},
    {title:'Im Gartencenter',line:'Wir können nur ganze Säcke mitnehmen. Es muss für die ganze Kiste reichen.',
    prompt:`Ein Sack enthält 25 Liter. Wie viele Säcke kaufen wir mindestens für ${litres} Liter?`,
    kind:'choice',options:[bags-1,bags,bags+1].sort((a,b)=>Math.sin(a*7)-Math.sin(b*7)).map(n=>n+' Säcke'),answer:bags,unit:'Säcke',hint:'Teste, ob die Anzahl mal 25 schon ausreicht. Bleibt ein Rest, brauchst du noch einen Sack.',work:`${bags-1} Säcke enthalten nur ${(bags-1)*25} Liter. ${bags} Säcke reichen mit ${bags*25} Litern.`},
    {title:'Alle bekommen etwas',line:'Heute darf jedes Kind seinen Becher selbst füllen. Lass uns die Schorle vorbereiten.',
    prompt:`Für ${kids} Kinder planen wir je 250 ml. Wie viele Liter Schorle brauchen wir zusammen?`,
    answer:juice,unit:'Liter',hint:'Vier Becher ergeben einen Liter.',work:`${kids} × 250 ml = ${de(kids*250)} ml = ${juice} Liter.`},
    {title:'Die Saftbar',line:'Mila hat das Rezept gezeichnet. Ein Teil Apfelsaft und drei Teile Wasser.',
    prompt:`Mische ${juice} Liter Schorle im Verhältnis 1 zu 3. Stelle die Saftmenge ein. Den Rest füllen wir mit Wasser auf.`,
    answer:juice/4,unit:'l Saft',kind:'mix',hint:'Die Mischung besteht aus vier gleich großen Teilen. Genau einer ist Apfelsaft.',work:`${juice} l ÷ 4 = ${de(juice/4)} l Saft. Dazu kommen ${de(juice*3/4)} l Wasser.`},
    {title:'Apfelspalten',line:'Wir teilen die Äpfel so auf, dass jedes Kind gleich viel bekommt.',
    prompt:`Jedes der ${kids} Kinder bekommt zwei Apfelviertel. Wie viele ganze Äpfel schneiden wir auf?`,
    answer:apples,unit:'Äpfel',hint:'Ein Apfel ergibt vier Viertel. Wie viele Kinder bekommen damit ihre Portion?',work:`${kids} × 2 = ${kids*2} Viertel. Geteilt durch 4 sind das ${apples} Äpfel.`},
    {title:'Von Ast zu Ast',line:'An jedem Seil sollen acht Wimpel hängen. Die können wir alle selbst bemalen!',
    prompt:`Wir haben ${strings} Seile mit je acht Wimpeln. Wie viele Stoffdreiecke schneiden wir aus?`,
    answer:flags,unit:'Wimpel',hint:'Jedes Seil braucht die gleiche Anzahl. Addiere für jedes Seil acht.',work:`${strings} × 8 = ${flags} Stoffdreiecke.`},
    {title:'Sonnengelb',line:'Jeder vierte Wimpel soll so gelb sein wie meine Hose.',
    prompt:`25 % der ${flags} Wimpel sind gelb. Wie viele gelbe Wimpel malen wir?`,
    answer:yellow,unit:'gelbe Wimpel',hint:'25 von 100 sind ein Viertel. Teile die Gesamtzahl durch vier.',work:`${flags} × 0,25 = ${yellow} gelbe Wimpel.`},
    {title:'Die letzte Bestellung',line:'Für die Stoffe gibt uns der Laden Rabatt. Können wir den Rest für neue Bücher aufheben?',
    prompt:`Der Stoff kostet ${flags} €. Wir bekommen 20 % Rabatt. Für den Versand kommen danach 3 € dazu. Wie viel bezahlen wir insgesamt?`,
    answer:(flags*8+30)/10,unit:'€',hint:'Vom Stoffpreis zahlen wir 80 %. Der Versand wird nicht rabattiert.',work:`${flags} € × 0,8 + 3 € = ${de((flags*8+30)/10)} €.`,special:[flags*.8,'Das ist der reduzierte Stoffpreis. Der Versand kommt noch dazu.']}
  ];
}
export function checkSummer(q:Challenge,raw:string){
  const s=raw.trim().replace(',','.');
  if(!/^\d+(?:\.\d+)?$/.test(s))return 'Gib eine Zahl ein. Ein Komma ist erlaubt.';
  const n=Number(s);
  if(n===q.answer)return '';
  if(q.special && Math.abs(n-q.special[0])<1e-8)return q.special[1];
  if(q.kind==='tiles')return 'Schau, wo im Plan noch eine Matte fehlt.';
  if(q.kind==='mix')return n>q.answer?'Zu viel Saft. Der Wasseranteil soll dreimal so groß sein.':'Es fehlt noch Saft. Auf einen Teil Saft kommen drei Teile Wasser.';
  return n>q.answer?'Dein Ergebnis ist zu groß. '+q.hint:'Dein Ergebnis ist zu klein. '+q.hint;
}

// Count alone is insufficient. Every cell in the bounding rectangle must be filled.
export function isFloor(tiles:Set<number>,columns:number){
  const length=columns-1
  if(tiles.size!==2*length)return false
  const x=[...tiles].map(i=>i%columns), y=[...tiles].map(i=>Math.floor(i/columns))
  const width=Math.max(...x)-Math.min(...x)+1, height=Math.max(...y)-Math.min(...y)+1
  return Math.min(width,height)===2 && Math.max(width,height)===length
}
