// Chapter 1.4. One pennant occupies one equal interval of a decoration.
const garlandTasks=[]
const garlandTopics=['Am Pavillon','Teile verbinden','Teile abziehen','Gleiche Einteilung','Kürzen','Selbst üben','Die Festkette','Kompetenzcheck']
function ribbonTask(phase,title,text,fields,solution,hints,extra={}){
  garlandTasks.push({phase,title,text,fields,solution,hints,...extra})
}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
function operation(phase,x,y,sign,u,v,options={}){
  const n=y/gcd(y,v)*v, a=x*n/y, b=u*n/v
  const sum=a+sign*b, factor=gcd(sum,n)
  const result=[sum/factor,n/factor], op=sign===1?' + ':' − '
  const expression=frac(x,y)+op+frac(u,v)
  const work=(y===v?'':frac(a,n)+op+frac(b,n)+' = ')+frac(sum,n)+(factor===1?'':' = '+frac(...result))
  const tip=y===v?'Die Teile sind gleich groß. Der Nenner bleibt gleich.':'Finde ein gemeinsames Vielfaches von '+y+' und '+v+'.'
  const method='Rechne mit dem Nenner '+n+'. Im Zähler steht '+a+op+b+'.'+(factor>1?' Kürze danach.':'')
  ribbonTask(phase,options.title||'Berechne den Bruch',
    (options.story||'<div class="fractionView">'+expression+' = ?</div>')+
    '<div class="reduceNote">Gib das Ergebnis vollständig gekürzt an.</div>',
    ['Zähler','Nenner'],result,[tip,method,'<div class="fractionView">'+work+'</div>'+ (options.after||method)],
    {arithmetic:{x,y,u,v,sign},...options})
}
function arithmeticHint(t,[p,q],fallback){
  const {x,y,u,v,sign}=t.arithmetic,[a,b]=t.solution
  if(!Number.isSafeInteger(p)||!Number.isSafeInteger(q))return 'Zähler und Nenner müssen ganze Zahlen sein.'
  if(q===0)return 'Ein Nenner darf nie null sein. Die Einteilung bleibt beim Subtrahieren erhalten.'
  if(q<0||p<0)return 'Hier ist das Ergebnis positiv. Prüfe die Reihenfolge der Brüche.'
  if(p*b===q*a)return 'Der Wert stimmt! Kürze Zähler und Nenner noch durch '+gcd(p,q)+'.'
  if(p===x+sign*u && q===y+sign*v)return 'Du hast auch die Nenner verrechnet. Mache die Teile zuerst gleich groß und verrechne nur die Zähler.'
  if(y!==v&&p===x+sign*u&&(q===y||q===v))return 'Diese Teile sind verschieden groß. Erweitere zuerst auf einen gemeinsamen Nenner.'
  if(p*y*v===q*(x*v-sign*u*y))return sign===1?'Hier kommen Teile dazu. Addiere die Zähler nach dem Erweitern.':'Hier werden Teile weggenommen. Ziehe den zweiten Anteil ab.'
  return fallback
}
ribbonTask(1,'Rot und Gold','Acht gleich breite Wimpel bilden eine Kette. Drei sind rot. Ergänze zwei goldene. Welcher Bruchteil ist dann farbig?',
  [{name:'Goldene Wimpel',range:5,start:0,step:1},'Zähler','Nenner'],[2,5,8],
  ['Ziehe den Regler auf zwei goldene Wimpel.','Zähle alle farbigen Wimpel. Die ganze Kette hat acht Plätze.','Drei rote und zwei goldene Wimpel belegen fünf von acht Plätzen.'],{ribbon:'add'})
operation(1,2,7,1,3,7,{title:'Gleich große Teile',after:'Die Teile bleiben Siebtel. Nur ihre Anzahl ändert sich.'})
ribbonTask(2,'Zwei kommen ab','Von acht Wimpeln sind sieben rot. Nimm zwei rote ab. Wie viel der ganzen Kette bleibt rot?',
  [{name:'Abnehmen',range:7,start:0,step:1},'Zähler','Nenner'],[2,5,8],
  ['Stelle ein, wie viele rote Wimpel du abnimmst.','Sieben minus zwei. Die Kette behält acht Plätze.','7/8 − 2/8 = 5/8. Die freien Plätze gehören weiter zum Ganzen.'],{ribbon:'take'})
operation(2,8,11,-1,5,11)
ribbonTask(3,'Erst gleich groß machen','Erweitere beide Anteile auf Zwölftel.<div class="fractionView">'+frac(1,3)+' = '+frac('?',12)+' &nbsp; '+frac(1,4)+' = '+frac('?',12)+'</div>',
  ['Zähler links','Zähler rechts'],[4,3],
  ['Wie oft passen 3 und 4 jeweils in 12?','Erweitere links mit 4, rechts mit 3.','⅓ = 4/12 und ¼ = 3/12. Jetzt kannst du die Zähler addieren.'],{subdivide:true})
operation(3,1,3,1,1,4,{title:'Zusammenfügen',after:'Vier Zwölftel und drei Zwölftel ergeben sieben Zwölftel.'})
operation(3,5,6,-1,1,4,{title:'Was bleibt?',after:'Aus Sechsteln und Vierteln werden Zwölftel. Erst dann ziehst du ab.'})
operation(4,1,6,1,1,3,{title:'Zum Schluss kürzen',after:'Teile Zähler und Nenner von 3/6 durch 3.'})
operation(4,7,8,-1,3,8)
ribbonTask(5,'Stimmt das?','„Ein Halb plus ein Drittel sind zwei Fünftel“, sagt Mila. Welche Erklärung hilft ihr?',
  [{choices:['Ja, addiere oben und unten.','Nein, erst in Sechstel umwandeln.','Nein, nur die Nenner addieren.']}],[1],
  ['Kann die Summe kleiner als ein Halb sein?','Schreibe ½ als 3/6 und ⅓ als 2/6.','3/6 + 2/6 = 5/6. Die Summe ist größer als jeder der beiden Anteile.'])
operation(5,3,10,1,1,4)
operation(5,7,9,-1,1,6)
operation(5,5,12,1,1,3)
operation(6,1,1,-1,7,12,{title:'Platz für Türkis',story:'Am Pavillon soll ⅓ der Kette rot und ¼ golden sein. Zusammen sind das 7/12. Welcher Anteil bleibt für Türkis?',after:'Die ganze Kette entspricht zwölf Zwölfteln.'})
ribbonTask(6,'Gestalte die Festkette','Verteile zwölf Wimpel. ⅓ soll rot sein, ¼ golden und 5/12 türkis. Türkis füllt die freien Plätze.',
  [{name:'Rot',range:12,start:0,step:1},{name:'Gold',range:12,start:0,step:1}],[4,3],
  ['Rechne jeden Anteil in Zwölftel um.','Ein Drittel von zwölf sind vier Wimpel. Ein Viertel sind drei.','Vier rote, drei goldene und fünf türkise Wimpel passen genau.'],{ribbon:'finish',hang:true})
operation(7,3,11,1,4,11)
operation(7,9,10,-1,3,10)
operation(7,1,4,1,2,5)
operation(7,7,8,-1,1,3)
operation(7,1,3,1,1,6,{title:'Für das nächste Fest',story:'Ein Drittel einer Kette ist grün, ein Sechstel gelb. Wie groß ist der grüne und gelbe Anteil zusammen?'})

function garlandIntro(){
  show('Mila · Kapitel 1.4','Eine Kette fürs Gartenfest',portrait()+
    '<p>„Die Kinder haben Stoff in drei Farben gesammelt. Wie teilen wir die Kette auf, damit jede Farbe ihren Platz bekommt? Alle Wimpel sind gleich breit.“</p>',
    [['Wimpel verteilen',next]])
  focusSite()
}
function ribbonBook(back){
  show('Lernheft · 1.4','Brüche zusammenrechnen',
    '<p><b>1. Gleich große Teile bilden</b><br>Finde einen gemeinsamen Nenner. Erweitere jeweils oben und unten mit derselben Zahl.</p>'+
    '<div class="fractionView">'+frac(1,2)+' = '+frac(3,6)+' &nbsp; '+frac(1,3)+' = '+frac(2,6)+'</div>'+
    '<p><b>2. Nur die Zähler verrechnen</b><br>Der Nenner benennt die Teile. Sechstel bleiben Sechstel.</p>'+
    '<div class="fractionView">'+frac(3,6)+' + '+frac(2,6)+' = '+frac(5,6)+' &nbsp; &nbsp; '+frac(3,6)+' − '+frac(2,6)+' = '+frac(1,6)+'</div>'+
    '<p><b>3. Kürzen</b><br>Teile oben und unten durch denselben Teiler, bis kein gemeinsamer Teiler größer als 1 bleibt. Beispiel: 4/6 = 2/3.</p>',[['Zurück',back]])
}
function ribbonView(mode,[a,b]){
  const el=$('visual'),full=mode==='finish',count=full?12:8
  const red=full?a:mode==='add'?3:7-a,gold=full?b:mode==='add'?a:0,free=count-red-gold
  if(!el.firstChild)el.innerHTML='<canvas class="ribbon" width="600" height="126" aria-hidden="true"></canvas><div aria-live="polite"></div>'
  const c=el.firstChild.getContext('2d')
  c.clearRect(0,0,600,126);c.save();c.scale(2,2)
  flags(c,7,7,286,red,gold,count,full,0,1)
  c.restore()
  el.lastChild.textContent=free<0?'Zu viele Wimpel: '+(-free)+' zu viel':red+' rot · '+(mode==='take'?'':gold+' gold · ')+free+(full?' türkis':' frei')
  el.lastChild.style.color=free<0?'#a52916':''
}
let hungAt=-Infinity
function hangRibbon(){
  const hung=!!s.garland
  show('Mila · Am Pavillon',hung?'Die Festkette hängt!':'Zwölf Wimpel, drei Farben',
    portrait()+'<p>'+(hung?'„Da flattert sie! Die Kinder würden am liebsten gleich anstoßen. Nach fünf Aufgaben holen wir das Rezept.“':'„Vier rote, drei goldene und fünf türkise Wimpel. Hängst du die Kette hier zwischen die Pfosten?“')+'</p>',
    [[hung?'Check starten':'Kette aufhängen',()=>{
      if(hung)return next()
      s.garland=true;hungAt=performance.now();tone(659);save();caption();hangRibbon()
    }]])
  const unfolding=hung&&!stillAir.matches&&performance.now()-hungAt<1050
  focusSite(!unfolding)
  if(unfolding){
    const button=box.querySelector('.go')
    button.disabled=true;setTimeout(()=>button.disabled=false,1050)
  }
}
// The same pixel rows appear in the workbench and under the pergola.
const cloth=[
  ['#642733','#a83a37','#e95845','#ff9970'],
  ['#78361e','#cd711d','#ffbf30','#fff39b'],
  ['#173d43','#16706d','#38b5a2','#97efd1'],
  ['#876239','#ceaf77','#f7e5b7','#fff6db']
]
function flags(c,x,y,width,red,gold,count,filled,time,progress){
  const pitch=width/count
  const curve=f=>Math.round(y+Math.sin(Math.PI*f)*width*.057)
  c.save()
  for(let i=0;i<width*progress;i++){
    const h=curve(i/width)
    c.fillStyle='#542a19';c.fillRect(x+i,h,1,4)
    c.fillStyle='#f7bf62';c.fillRect(x+i,h+1,1,1)
  }
  for(let i=0;i<count;i++){
    const k=clamp(progress*(count+1)-i,0,1)
    if(!k)continue
    const f=(i+.5)/count,cx=Math.round(x+f*width),cy=curve(f)+2
    const pal=cloth[i<red?0:i<red+gold?1:filled?2:3]
    const wave=time?gust(time,cx,cy)*2.5+Math.sin(time*4-i*.64)*1.4:0
    const len=Math.round(pitch*1.12*k)
    for(let j=0;j<len;j++){
      const r=j/len,w=Math.max(1,Math.floor((pitch-2)*(1-r)/2)),mid=cx+Math.round(wave*r*r)
      c.fillStyle='#34201860';c.fillRect(mid-w+2,cy+j+2,2*w+1,1)
      c.fillStyle=pal[0];c.fillRect(mid-w,cy+j,2*w+1,1)
      if(w>1){
        c.fillStyle=pal[j===1?3:j<4?1:2];c.fillRect(mid-w+1,cy+j,2*w-1,1)
        c.fillStyle=pal[1];c.fillRect(mid+w-2,cy+j,2,1)
        if(w>3){c.fillStyle=pal[3];c.fillRect(mid-w+2,cy+j,1,1)}
        const gem=3-Math.abs(j-Math.round(len*.38))
        if(gem>=0&&gem<w-1){c.fillStyle=pal[3];c.fillRect(mid-gem,cy+j,2*gem+1,1)}
      }
    }
  }
  c.restore()
}
function festoon(t){
  if(!s.garland)return
  const k=stillAir.matches?1:clamp((t*1000-hungAt)/950,0,1)
  flags(ctx,120,697,277,4,3,12,true,windOn()?t:0,k)
  for(const x of [120,397])if(x===120||k===1)
    ctx.drawImage(inventory,314,641,309,284,x-16,683,32,29)
}
function splitRibbons(d){
  const host=$('visual')
  if(host.firstChild)return
  host.innerHTML='<div class="fractionBands"></div><button class="quiet" type="button" aria-pressed="false"></button>'
  const button=host.lastChild
  function redraw(){
    host.firstChild.innerHTML=[3,4].map(den=>{
      const n=d.split?12:den
      return '<div class="band" role="img" aria-label="Ein '+(den===3?'Drittel':'Viertel')+' markiert, insgesamt '+n+' Abschnitte" style="--parts:'+n+'">'+
        Array.from({length:n},(_,i)=>'<i class="'+(i<n/den?(den===3?'roseBand':'goldBand'):'')+'"></i>').join('')+'</div>'
    }).join('')
    button.textContent=d.split?'Ursprüngliche Einteilung':'In Zwölftel teilen'
    button.setAttribute('aria-pressed',!!d.split)
  }
  button.onclick=()=>{d.split=!d.split;redraw();save()}
  redraw()
}
