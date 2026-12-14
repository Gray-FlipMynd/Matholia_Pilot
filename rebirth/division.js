// 1.6 · Measuring out portions and sharing a fixed quantity.
const divisionTasks=[]
const divisionTopics=['Am Pavillon','Portionen zählen','Gleich verteilen','Kehrwert bilden','Mit dem Kehrwert rechnen','Selbst üben','Ausschenken','Kompetenzcheck']
function divideTask(phase,title,text,solution,hints,extra={}){
  const fields=solution.length===2?['Zähler','Nenner']:[extra.unit||'Becher']
  if(solution.length===2)text+='<div class="reduceNote">Kürze vollständig.</div>'
  divisionTasks.push({phase,title,text,fields,solution,hints,...extra})
}
function quotient(phase,title,a,b,c,d,story=''){
  const p=a*d,q=b*c,k=gcd(p,q)
  const left=frac(a,b),right=d===1?c:frac(c,d)
  const equation=left+' ÷ '+right
  divideTask(phase,title,story||'<div class="fractionView">'+equation+'</div>',[p/k,q/k],
    ['Lass die erste Zahl stehen. Durch welche Zahl teilst du?',
     'Multipliziere mit dem Kehrwert von '+right+', also mit '+frac(d,c)+'.',
     '<div class="fractionView">'+equation+' = '+left+' · '+frac(d,c)+' = '+frac(p/k,q/k)+'</div>'+ (story?'So viel Liter bekommt jedes Kind.':'')],
    {quotient:[a,b,c,d]})
}
divideTask(0,'Der erste Krug','Ein Liter steht bereit. Jeder Becher fasst ¼ l. Wie viele Becher kannst du ganz füllen?',
  [4],['Pro Becher nimmst du ein Viertel weg.','Ein Liter sind vier Viertelliter.','1 ÷ ¼ = 4. Vier volle Becher ergeben wieder einen Liter.'],{portions:[4,4,1]})
divideTask(1,'Ein Rest im Krug','Im Krug sind noch ¾ l. Wie viele Becher zu je ¼ l kannst du füllen?',
  [3],['Das Ganze ist weiterhin ein Liter.','Zähle, wie oft ¼ in ¾ steckt.','¾ ÷ ¼ = 3. Die drei Viertel reichen für drei Becher.'],{portions:[3,4,1]})
divideTask(1,'Kleinere Becher','Wieder hast du ¾ l. Diesmal fasst ein Becher ⅛ l. Wie viele werden voll?',
  [6],['Jeder Becher ist nur halb so groß wie zuvor.','Erweitere ¾ auf Achtel.','¾ = 6/8. Sechs Achtelliter passen hinein, also ¾ ÷ ⅛ = 6.'],{portions:[6,8,1]})
divideTask(1,'Zwei Striche pro Becher','Ein Krug enthält 6/8 l. Ein Becher fasst 2/8 l. Wie viele Becher werden voll?',
  [3],['Eine Portion umfasst zwei Achtel.','Wie viele Paare stecken in sechs Achteln?','6/8 ÷ 2/8 = 6 ÷ 2 = 3. Bei gleicher Stückgröße zählen wir die Stücke.'],{portions:[6,8,2]})
quotient(2,'Diesmal sind es drei Kinder',3,4,3,1,'Verteile ¾ l gleichmäßig auf drei Kinder. Wie viel Liter bekommt jedes Kind?')
divisionTasks.at(-1).guide='Jetzt kennst du die Anzahl der Kinder. Gesucht ist die Größe einer Portion.'
quotient(2,'Zwei Kinder teilen',3,4,2,1,'Zwei Kinder teilen sich ¾ l zu gleichen Teilen. Wie viel Liter bekommt jedes Kind?')
divideTask(3,'Aus der Portion wird eine Eins','Mit welchem Bruch musst du ⅔ multiplizieren, damit 1 entsteht?',
  [3,2],['Zähler und Nenner des Produkts sollen gleich sein.','Vertausche Zähler und Nenner von ⅔.','⅔ · 3/2 = 6/6 = 1. Deshalb heißt 3/2 der Kehrwert von ⅔.'])
divideTask(3,'Eine ganze Zahl umdrehen','Gib den Kehrwert von 5 als Bruch an.',[1,5],
  ['Schreibe 5 als Bruch.','5 = 5/1. Vertausche oben und unten.','5 · ⅕ = 1. Der Kehrwert von 5 ist ⅕.'])
quotient(4,'Warum wird daraus ein Produkt?',3,4,2,3)
divisionTasks.at(-1).guide='Multipliziere beide Zahlen der Division mit 3/2. Das Verhältnis bleibt gleich und ⅔ wird zu 1. Übrig bleibt ¾ · 3/2.'
quotient(4,'Erst kürzen',4,5,2,3)
quotient(5,'Durch eine ganze Zahl',5,6,2,1)
quotient(5,'Durch einen Bruch',7,8,7,10)
quotient(5,'Das Ergebnis wird kleiner',3,5,9,4)
quotient(5,'Über Kreuz kürzen',14,15,21,25)
divideTask(6,'Für zwölf Kinder','Von 2 l bleiben ½ l für die Helfer im Krug. Wie viele Becher zu je ⅛ l kannst du mit dem übrigen Getränk füllen?',
  [12],['Ziehe zuerst die Reserve ab.','1½ l sind 12/8 l.','(2 − ½) ÷ ⅛ = 12. Für jedes Kind reicht ein Becher.'],{serve:true})
divideTask(7,'Becher zählen','Wie viele Becher zu je ⅛ l lassen sich aus ⅝ l füllen?',[5],
  ['Vergleiche die Einheiten.','Jeder Becher nimmt ein Achtel auf.','⅝ ÷ ⅛ = 5 Becher.'])
quotient(7,'Verteilen',5,8,4,1,'Vier Kinder teilen sich ⅝ l gleichmäßig. Wie viel Liter bekommt jedes Kind?')
quotient(7,'Durch einen Bruch teilen',3,7,2,5)
quotient(7,'Vollständig kürzen',8,9,10,3)
divideTask(7,'Am Nachbartisch','Von 2 l bleiben ¾ l in Reserve. Wie viele Becher zu je ¼ l kannst du mit dem Rest füllen?',
  [5],['Ziehe die Reserve ab.','Schreibe 2 l als acht Viertelliter.','(8/4 − ¾) ÷ ¼ = 5 Becher.'])

function divisionIntro(){
  show('Mila · Kapitel 1.6','Wie viele Becher?',portrait()+'<p>„Zwei Liter Erdbeerlimonade für unser Fest! Wir wollen auch etwas für die Helfer aufheben. Probieren wir zuerst mit einem Liter aus, wie weit wir kommen.“</p>',[['Portionen planen',next]])
  focusSite()
}
function divisionBook(back){
  show('Lernheft · Kapitel 1.6','Brüche dividieren',
    '<p><b>Wie viele Portionen?</b> ¾ l in Becher zu ¼ l füllen.</p><div class="sum">¾ ÷ ¼ = 3 Becher</div>'+
    '<p><b>Wie groß ist eine Portion?</b> ¾ l auf drei Kinder verteilen.</p><div class="sum">¾ ÷ 3 = ¾ · ⅓ = ¼ l</div>'+
    '<p>Multipliziere mit dem Kehrwert der zweiten Zahl. Nur der zweite Bruch wird umgedreht. Durch null darfst du nie teilen.</p>'+
    '<div class="fractionView">'+frac(2,5)+' ÷ '+frac(3,4)+' = '+frac(2,5)+' · '+frac(4,3)+' = '+frac(8,15)+'</div>'+
    '<p>Probe durch Multiplikation mit dem ursprünglichen Teiler.</p>',[['Zurück',back]])
}
function divisionHint(t,[x,y],fallback){
  const [a,b,c,d]=t.quotient
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1)return 'Gib zwei positive ganze Zahlen ein.'
  if(x*b*c===y*a*d)return 'Der Wert stimmt. Kürze Zähler und Nenner noch durch '+gcd(x,y)+'.'
  if(x*b*d===y*a*c)return 'Du hast mit dem Teiler multipliziert. Bilde zuerst seinen Kehrwert.'
  if(x*a*d===y*b*c)return 'Das ist der Kehrwert des Ergebnisses. Lass den ersten Bruch stehen.'
  return fallback
}
function portionView(t,d){
  const [start,total,size]=t.portions
  const root=$('visual')
  if(root.firstChild)return
  root.innerHTML='<canvas id="portionJug" width="600" height="210" aria-hidden="true"></canvas><div role="status"></div><button>Becher füllen</button>'
  const btn=root.querySelector('button'),c=$('portionJug').getContext('2d')
  const measure=document.createElement('canvas')
  function paint(){
    const count=d.filled||0,left=start-count*size
    c.drawImage(bg,188,773,160,56,0,0,600,210)
    pour(measure,left,350,total)
    c.drawImage(measure,36,0,192,188)
    for(let i=0;i<count;i++){
      pour(measure,1,350,1)
      c.drawImage(measure,211+i%3*99+Math.floor(i/3)*25,35+Math.floor(i/3)*44,85,83)
    }
    root.querySelector('[role=status]').textContent='Im Krug verbleiben '+left+'/'+total+' l'
    btn.textContent=left?'Becher füllen':'Noch einmal'
  }
  btn.onclick=()=>{d.filled=((d.filled||0)+1)%(start/size+1);save();paint();tone(440+d.filled*45)}
  paint()
}
function serveGroup(){
  if(s.served){
    show('Mila · Am Pavillon','Alle zwölf sind versorgt!',portrait()+'<p>„Zwölfmal ⅛ l sind 1½ l. Für die Helfer bleibt ½ l. Die Kinder warten mit dem Anstoßen auf dich. Schaffst du die letzten fünf Aufgaben?“</p>',[['Check starten',next]])
    focusSite(performance.now()/1000-toastStart>1);return
  }
  if(s.tables)return pourRound()
  show('Gartenfest · Ausschenken','Zwölf Becher zu je ⅛ l',
    '<p>Stelle den Messbecher für ein Kind ein. Der Krug enthält 2 000 ml. Es sollen 500 ml übrig bleiben.</p>'+
    '<canvas id="mixScene" width="600" height="226"></canvas><div style="display:flex;justify-content:space-around;font-size:0.9em"><span>Pro Kind</span><span>Rest im Krug</span></div><label class="meter"><input aria-label="Milliliter pro Kind" type="range" min="0" max="250" step="25" value="'+(s.draft.ml||0)+'"><output></output></label><div id="balance" role="status"></div>',
    [['Ausschenken',()=>{
      if(s.draft.ml*12!==1500){$('feedback').textContent='Ein Liter hat 1 000 ml. Teile durch acht.';return}
      s.tables=[];save();caption();tone(784);serveGroup()
    }]])
  const slider=box.querySelector('.meter input')
  slider.oninput=()=>{
    const ml=s.draft.ml=+slider.value,rest=2000-12*ml
    box.querySelector('output').textContent=ml+' ml'
    $('feedback').textContent=''
    $('balance').textContent=rest<0?'Es fehlen '+(-rest)+' ml.':'Nach zwölf Bechern bleiben '+rest+' ml.'
    const c=$('mixScene').getContext('2d'),jug=document.createElement('canvas')
    c.drawImage(bg,186,761,158,60,0,0,600,226)
    pour(jug,ml,350,250);c.drawImage(jug,66,26,196,192)
    pour(jug,Math.max(rest,0),350,2000);c.drawImage(jug,349,0,228,222)
    save()
  }
  slider.oninput()
}
