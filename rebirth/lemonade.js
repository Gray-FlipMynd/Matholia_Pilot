// 1.5 · The task data also supplies the printable teaching guide.
const drinks=[],drinkTopics=['Rezeptbuch','Mehrere Becher','Anteil vom Anteil','Die Regel','Vorher kürzen','Selbst üben','Limonadenstation','Kompetenzcheck']
const recipe=[['Erdbeersaft','¾ l',375],['Mineralwasser','3 l',1500],['Zitronensaft','¼ l',125],['Erdbeeren','½ kg',250]]
const voices=[
 'Die ersten zwölf Kinder haben Durst. Oje, unser Rezept reicht für 24! Wie viel Saft brauchen wir für die erste Runde?',
 'Stell dir vor, du leerst drei gleich volle Becher in einen Krug. Wie kannst du die lange Plusrechnung abkürzen?',
 'Bisher haben wir ganze Becher genommen. Jetzt brauchen wir nur die Hälfte von dem, was im Krug ist.',
 'Schau auf die Anzahl der Felder. Kannst du die beiden Zahlen im Ergebnis schon vor dem Abzählen vorhersagen?',
 'Die Zahlen werden groß. Können wir die Rechnung schon vor dem Multiplizieren vereinfachen?',
 'Jetzt bist du dran. Prüfe vor dem Rechnen, wie groß das Ergebnis ungefähr sein müsste.',
 'An die Messbecher! Rechne zuerst die Mengen für zwölf Kinder aus. Danach mischen wir genau diese Portion.',
 'Fünf neue Aufgaben zeigen dir, was du schon allein kannst.'
]
function drinkTask(phase,title,text,solution,hints,extra={}){
  const first=!drinks.some(t=>t.phase===phase)
  const fields=extra.options?[{choices:extra.options}]:extra.labels||['Zähler','Nenner']
  drinks.push({phase,title,text,fields,solution,hints,voice:first?voices[phase]:'',...extra})
}
function product(phase,x,y,u,v,extra={}){
  const p=x*u,q=y*v,g=gcd(p,q)
  const left=y===1?String(x):frac(x,y)
  const calculation='<div class="fractionView">'+left+' · '+frac(u,v)+' = ?</div>'
  const tip=y===1?'Schreibe die ganze Zahl als Bruch mit Nenner 1.':'Multipliziere oben mit oben und unten mit unten.'
  drinkTask(phase,extra.title||'Berechne das Produkt',(extra.story||calculation)+'<div class="reduceNote">Gib den Bruch vollständig gekürzt an.</div>',
    [p/g,q/g],extra.guidance||[tip,
    'Oben rechnest du '+x+' · '+u+', unten '+y+' · '+v+'.'+(g>1?' Prüfe, ob du kürzen kannst.':''),
    '<div class="fractionView">'+left+' · '+frac(u,v)+' = '+frac(p,q)+(g>1?' = '+frac(p/g,q/g):'')+'</div>'+(extra.why||(g>1?'Teile beide Zahlen durch '+g+'.':'Der Bruch ist schon vollständig gekürzt.'))],
    {factors:[x,y,u,v],...extra})
}
const recipeCard='<div class="recipe">'+recipe.map(([name,amount])=>'<span>'+name+'</span><b>'+amount+'</b>').join('')+'</div>'
drinkTask(0,'Für zwölf Kinder',recipeCard+'Welchen Anteil des Rezepts für 24 Kinder brauchen wir für zwölf Kinder? Kürze vollständig.',[1,2],
 ['Vergleiche die beiden Gruppengrößen.','Schreibe zwölf von 24 als Bruch.','12/24 = ½. Wir brauchen von jeder Zutat die Hälfte.'])
drinkTask(0,'Ein Liter als Maß','Wie viele Viertelliter ergeben einen ganzen Liter?',[4],
 ['Ein Viertel ist einer von vier gleichen Teilen.','Ergänze ¼ + ¼ + ¼ bis zum Ganzen.','4 · ¼ l = 1 l. Vier gleich große Portionen füllen den Liter.'],{labels:['Anzahl']})
product(1,3,1,1,4,{title:'Drei Becher',story:'Gieße dreimal ¼ Liter in den Krug. Wie viele Liter sind es zusammen?',beakers:true,
 guidance:['Tippe dreimal auf „¼ l eingießen“.','Addiere ¼ + ¼ + ¼. Die Viertel bleiben gleich groß.','¼ + ¼ + ¼ = 3 · ¼ = ¾. Im Krug sind ¾ Liter.']})
product(1,4,1,1,8,{title:'Vier gleiche Portionen'})
product(1,3,1,2,5,{title:'Mehr als ein Ganzes',why:'6/5 ist größer als 1. Drei Portionen zu je zwei Fünfteln ergeben sechs Fünftel.'})
drinkTask(2,'Die Hälfte des Safts','Der Krug enthält ¾ Liter. Entnimm genau die Hälfte davon. Stelle die entnommene Menge in Achtellitern ein.',[3],
 ['Die Hälfte bezieht sich auf den Saft, nicht auf den ganzen Krug.','¾ Liter sind sechs Achtelliter. Teile sechs durch zwei.','½ · ¾ l = ⅜ l. Im Krug bleiben ebenfalls ⅜ l.'],{measure:true,labels:[{name:'Achtelliter',range:6,start:0,step:1}]})
function areaTask(x,y,u,v){
  const g=gcd(x*u,y*v)
  product(2,x,y,u,v,{title:'Anteil eines Anteils',area:true,story:'Markiere zuerst '+u+'/'+v+' der Fläche. Wähle davon '+x+'/'+y+'. Welcher Anteil des Ganzen ist das?',
   guidance:['Wähle '+u+' von '+v+' Spalten. Die ganze Fläche bleibt der Bezug.','Wähle danach '+x+' von '+y+' Zeilen. Zähle nur die schraffierten Felder.','Von '+(y*v)+' Feldern sind '+(x*u)+' doppelt markiert. '+x+'/'+y+' · '+u+'/'+v+' = '+(x*u)+'/'+(y*v)+(g>1?' = '+(x*u/g)+'/'+(y*v/g):'')+'.']})
}
areaTask(2,3,3,4)
areaTask(3,4,2,5)
drinkTask(3,'Entdecke die Regel','½ · ¾ = ⅜ und ⅔ · ⅖ = 4/15. Welche Regel passt zu beiden Rechnungen?',[1],
 ['Betrachte Zähler und Nenner getrennt.','Wie entstehen 4 und 15 aus den Zahlen 2, 3, 2 und 5?','Zähler mal Zähler, Nenner mal Nenner. Du brauchst keinen gemeinsamen Nenner.'],{options:['Oben und unten addieren','Oben und unten multiplizieren','Erst den zweiten Bruch umdrehen']})
product(3,2,5,3,4)
product(3,3,7,2,5)
product(4,3,8,4,9,{title:'Kürzen über Kreuz',cancel:true,guide:'Tippe auf einen Zähler und einen passenden Nenner. Du kannst auch direkt rechnen.',
 guidance:['Suche einen gemeinsamen Teiler bei einer Zahl oben und einer unten.','Kürze 3 und 9 durch 3 sowie 4 und 8 durch 4.','⅜ · 4/9 = ½ · ⅓ = ⅙. Auch 12/72 gekürzt ergibt ⅙.']})
product(4,5,12,6,7,{cancel:true})
product(4,4,9,3,8,{cancel:true})
product(5,2,5,3,7)
product(5,3,4,2,9)
product(5,5,6,3,10)
product(5,4,1,7,12)
drinkTask(5,'Wird es immer mehr?','„Ein Produkt ist immer größer als beide Faktoren.“ Welche Rechnung widerlegt die Aussage?',[2],
 ['Suche ein Ergebnis, das kleiner als ein Faktor ist.','Was passiert, wenn du von ¾ nur die Hälfte nimmst?','½ · ¾ = ⅜. Bei einem positiven Ausgangswert verkleinert ein Faktor zwischen 0 und 1 den Wert.'],{options:['2 · 3 = 6','3 · 4 = 12','½ · ¾ = ⅜'],station:'set'})
product(6,1,2,3,4,{title:'Erdbeersaft',story:'Für 24 Kinder sind ¾ Liter Saft vorgesehen. Wie viele Liter brauchst du für zwölf Kinder?',why:'⅜ Liter sind 375 ml.'})
product(6,1,2,3,1,{title:'Mineralwasser',story:'Im Originalrezept stehen 3 Liter Wasser. Wie viele Liter brauchst du für die halbe Menge?',why:'3/2 Liter sind 1 500 ml.'})
drinkTask(6,'Zitrone und Beeren','Halbiere ¼ Liter Zitronensaft und ½ kg Erdbeeren. Trage die Mengen in Millilitern und Gramm ein.',[125,250],
 ['1 Liter sind 1 000 ml. 1 kg sind 1 000 g.','Halbiere 250 ml und 500 g getrennt.','⅛ Liter sind 125 ml. ¼ kg sind 250 g.'],{labels:['Saft in ml','Beeren in g'],station:'mix'})
product(7,5,1,1,6,{title:'Fünf Portionen'})
product(7,2,7,3,5,{title:'Zwei Brüche'})
product(7,3,4,2,5,{title:'Vollständig kürzen'})
product(7,7,12,8,21,{title:'Große Faktoren'})
product(7,2,3,3,4,{title:'Basteln in der Kita',story:'Ein Kind braucht ¾ Meter Band. Für die kleine Variante reichen ⅔ dieser Länge. Wie viele Meter sind das?',why:'Für die kleine Variante genügt ein halber Meter.'})
function drinkIntro(){
  show('Mila · Kapitel 1.5','Erdbeerlimonade fürs Fest',portrait()+'<p>„'+voices[0]+'“</p>',[['Rezept öffnen',next]])
  focusSite()
}
function drinkBook(back){
  show('Lernheft · Kapitel 1.5','Anteil eines Anteils',
    '<p>„Von“ bedeutet hier mal. Die erste Zahl sagt, wie viel du vom zweiten Anteil nimmst.</p><div class="fractionView">'+frac(2,3)+' · '+frac(3,4)+' = '+frac(6,12)+' = '+frac(1,2)+'</div><p>Multipliziere die Zähler miteinander und die Nenner miteinander. Eine ganze Zahl wie 3 kannst du als 3/1 schreiben.</p><p>Kürze einen Zähler und einen Nenner durch dieselbe Zahl. Das geht vor oder nach dem Multiplizieren.</p>'+recipeCard,[['Zurück',back]])
}
function productError(t,[a,b],fallback){
  const [x,y,u,v]=t.factors,[p,q]=t.solution
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b<=0||a<0)return 'Verwende ganze Zahlen und einen positiven Nenner.'
  if(a*q===b*p)return 'Der Wert stimmt. Kürze beide Zahlen noch durch '+gcd(a,b)+'.'
  if(a===x+u&&b===y+v)return 'Du hast oben und unten addiert. Hier steht ein Malzeichen.'
  if(a*p===b*q)return 'Prüfe, ob du Zähler und Nenner vertauscht hast.'
  if(a*y*u===b*x*v)return 'Beim Multiplizieren bleibt der zweite Bruch stehen. Drehe ihn nicht um.'
  if(x<y&&a*v>=b*u)return 'Du nimmst nur einen Teil. Dein Ergebnis muss kleiner sein als der zweite Faktor.'
  return fallback
}
function drinkVisual(t,d,vals,exam){
  const host=$('visual')
  if(exam)return
  if(t.factors && d.errors>=2 && !t.area && !t.cancel && !t.beakers && t.factors[0]<t.factors[1] && t.factors[2]<t.factors[3]){
    const [x,y,u,v]=t.factors
    host.innerHTML='<div class="gridNote">Markierter Anteil vom Ganzen</div><div class="areaLab mini" style="--n:'+v+'">'+Array.from({length:y*v},(_,i)=>'<i class="'+(i%v<u?(i<x*v?'overlap':'juice'):'')+'"></i>').join('')+'</div><div>'+x*u+' von '+y*v+' Feldern schraffiert</div>'
  }
  if(t.beakers||t.measure){
    const amount=t.measure?vals[0]:d.cups||0
    if(!host.firstChild){
      host.innerHTML='<div class="jugs">'+(t.measure?'<div><canvas></canvas>Rest</div><div><canvas></canvas>Entnommen</div>':'<div><canvas></canvas></div>')+'</div>'
      if(t.beakers){
        const button=document.createElement('button')
        button.className='quiet';host.append(button)
        button.onclick=()=>{d.cups=((d.cups||0)+1)%4;save();drinkVisual(t,d,vals,false)}
      }
    }
    const jugs=host.querySelectorAll('canvas')
    if(t.measure){pour(jugs[0],6-amount,350,8);pour(jugs[1],amount,350,8)}
    else{pour(jugs[0],amount,350,4);host.lastChild.textContent=amount===3?'Neu beginnen':'¼ l eingießen · '+amount+'/3'}
  }
  if(t.area){
    const [x,y,u,v]=t.factors
    d.cols??=[];d.rows??=[]
    function paint(focus){
      const rows=!!d.second,chosen=rows?d.rows:d.cols
      const each=rows?y:v
      host.innerHTML='<div class="gridNote">'+(rows?'2 · Wähle '+x+' Zeilen':'1 · Wähle '+u+' Spalten')+'</div><div class="areaLab '+(rows?'rowLab':'')+'" style="--n:'+each+'"></div><div class="areaStatus" aria-live="polite"></div>'
      const grid=host.children[1]
      for(let i=0;i<each;i++){
        const b=document.createElement('button')
        b.setAttribute('aria-label',(rows?'Zeile ':'Spalte ')+(i+1))
        b.setAttribute('aria-pressed',chosen.includes(i))
        for(let j=0;j<(rows?v:1);j++){
          const cell=document.createElement('i')
          if(d.cols.includes(rows?j:i))cell.className=rows&&chosen.includes(i)?'overlap':'juice'
          b.append(cell)
        }
        b.onclick=()=>{
          if(chosen.includes(i))chosen.splice(chosen.indexOf(i),1)
          else chosen.push(i)
          $('feedback').textContent='';save();paint(i)
        }
        grid.append(b)
      }
      host.lastChild.textContent=rows?d.rows.length*d.cols.length+' von '+y*v+' Feldern schraffiert':d.cols.length+' von '+v+' Spalten markiert'
      const button=document.createElement('button')
      button.className='quiet';button.textContent=rows?'Spalten ändern':'In Zeilen teilen'
      button.disabled=!rows&&d.cols.length!==u
      button.onclick=()=>{d.second=!rows;d.rows=[];save();paint(0)}
      host.append(button)
      if(focus!=null)grid.children[focus].focus({preventScroll:true})
    }
    if(!host.firstChild)paint()
  }
  if(t.cancel){
    d.numbers??=t.factors.slice()
    function paint(note='Wähle eine Zahl oben und eine unten.'){
      host.innerHTML='<div class="cross">'+[0,2].map(i=>'<div>'+[i,i+1].map(k=>'<button aria-label="'+(k%2?'Nenner ':'Zähler ')+d.numbers[k]+'" aria-pressed="'+(k===d.chosen)+'" data-k="'+k+'">'+(d.numbers[k]!==t.factors[k]?'<del>'+t.factors[k]+'</del> ':'')+d.numbers[k]+'</button>').join('')+'</div>').join(' · ')+'</div><div aria-live="polite">'+note+'</div>'
      host.querySelectorAll('button').forEach(button=>button.onclick=()=>{
        const k=+button.dataset.k,j=d.chosen
        if(j==null){d.chosen=k;paint(k%2?'Wähle einen Zähler.':'Wähle einen Nenner.')}
        else{
          delete d.chosen
          const g=gcd(d.numbers[k],d.numbers[j])
          if(k%2===j%2)paint('Kürze immer oben und unten.')
          else if(g===1)paint('Diese Zahlen haben keinen gemeinsamen Teiler über 1.')
          else{d.numbers[k]/=g;d.numbers[j]/=g;paint('Beide Zahlen durch '+g+' geteilt.')}
        }
        save()
      })
    }
    if(!host.firstChild)paint()
  }
}
function drinkGate(t,d){
  if(t.beakers&&d.cups!==3)return 'Gieße zuerst alle drei Portionen ein.'
  if(t.area&&(!d.second||d.rows.length!==t.factors[0]))return 'Markiere erst die Spalten und dann die angegebene Anzahl Zeilen.'
}
let jugPlacedAt=null,jugFrame=null
function placingJug(){
  return panel.open&&chapter()===5&&current()?.station==='set'&&s.draft?.ok&&panel.classList.contains('visit')
}
function placementTarget(x,y,rx,ry,t,blend){
  ctx.save()
  ctx.globalAlpha=blend
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.fillStyle='#77461ba8';ctx.fill()
  ctx.strokeStyle='#4a301c';ctx.lineWidth=2;ctx.stroke()
  ctx.setLineDash([4,2]);ctx.strokeStyle='#ffed9c';ctx.lineWidth=1.5
  ctx.lineDashOffset=stillAir.matches?0:-t*6;ctx.stroke()
  ctx.restore()
}
function stationStep(mode,animate=true){
  if(mode==='set'){
    if(animate){jugPlacedAt=null;jugFrame=null}
    const built=!!s.dispenser
    show('Mila · Am Pavillon',built?'Der Krug steht bereit!':'Platz für die Limonade',
      portrait()+'<p>'+(built?'„Jetzt passen wir das Rezept für 24 Kinder an. Heute sind wir nur zwölf.“':
        '„Stell den Krug rechts neben die Sonnenblumen auf den Tisch.“')+'</p>',
      [[built?'Zutaten berechnen':'Krug bereitstellen',()=>{
        if(built)return next()
        if(s.dispenser)return
        s.dispenser=true;s.poured=0
        jugFrame={width,height,top:panel.getBoundingClientRect().top}
        jugPlacedAt=performance.now()
        save();caption();tone(523);stationStep('set',false)
      }]])
    focusSite(animate)
    guardPlacement(built)
    return
  }
  const i=s.poured||0
  if(i===4){
    show('Mila · Gartenfest','Die Limonade ist fertig!',portrait()+'<p>„Mmmh, das duftet! Zwei Liter Limonade und 250 g Beeren. Nach den fünf Aufgaben schauen wir, wie viel jedes Kind bekommt.“</p>',[['Check starten',next]])
    focusSite();return
  }
  const [name,,target]=recipe[i],unit=i===3?' g':' ml',step=i===3?50:125
  const amounts=s.batch, goal=amounts[i]
  const max=[1000,2000,500,500][i]
  show('Rezept für zwölf · '+(i+1)+' von 4',name+' abmessen',
    '<p>Deine Rechnung ergibt <b>'+goal+unit+'</b>. Stelle die Menge ein und gib sie dazu.</p>'+
    '<canvas id="mixScene" width="600" height="226"></canvas><label class="meter"><input aria-label="'+name+'" type="range" min="0" max="'+max+'" step="'+step+'" value="'+(s.draft.dose||0)+'"><output></output></label>',
    [[i===3?'Beeren dazugeben':'Eingießen',()=>{
      if(+slider.value!==target){$('feedback').textContent=+slider.value<target?'Noch etwas mehr.':'Das ist zu viel. Stelle weniger ein.';return}
      s.poured=i+1;s.draft.dose=0;save();caption();tone(523+i*75)
      slider.disabled=true;box.querySelector('.go').disabled=true
      const start=performance.now()
      function serve(now){
        if(!panel.open||!canvas.isConnected)return
        const part=stillAir.matches?1:Math.min(1,(now-start)/930)
        if(part===1)return stationStep('mix')
        refresh(part);requestAnimationFrame(serve)
      }
      requestAnimationFrame(serve)
    }]])
  const slider=box.querySelector('.meter input'),canvas=$('mixScene'),c=canvas.getContext('2d')
  const measure=document.createElement('canvas')
  function refresh(part=0){
    if(!part){s.draft.dose=+slider.value;save()}
    box.querySelector('output').textContent=slider.value+unit
    $('feedback').textContent=''
    c.clearRect(0,0,600,226)
    c.drawImage(bg,91,743,294,111,0,0,600,226)

    c.save();c.translate(424,145);c.scale(2.04,2.04)
    const flow=clamp((part-.32)/.52,0,1)
    placeJug(c,i,flow);c.restore()
    const move=clamp(part/.32,0,1)
    c.save();c.translate(134+192*move,110-59*move);c.rotate(move*1.03);c.scale(1-.48*move,1-.48*move);c.translate(-134,-110)
    if(i===3){
      c.drawImage(inventory,940,50,308,249,51,78,180,140)
      for(let n=0;n<Math.round(+slider.value*(1-flow)/50);n++)c.drawImage(inventory,0,0,305,315,54+n%5*32,97-Math.floor(n/5)*26,46,46)
    }else{
      pour(measure,+slider.value*(1-flow),[350,202,48][i],max)
      c.drawImage(measure,24,0,228,222)
    }
    c.restore()
    if(flow>0&&flow<1){
      for(let j=0;j<35;j++){
        const f=j/34
        const x=375+Math.round(47*f),y=56-Math.round(54*f*(1-f))+Math.round(40*f*f)
        if(i===3){if((j+Math.floor(flow*35))%11===0)c.drawImage(inventory,0,0,305,315,x,y,20,20)}
        else{c.fillStyle=['#e03350','#58c5dd','#f8c938'][i];c.fillRect(x,y,7,9);c.fillStyle='#fffb';c.fillRect(x,y,4,2)}
      }
    }
  }
  slider.oninput=()=>refresh();refresh()
}
// The sunflower pitcher is ~21 px wide without its handle. Keep the glass
// on that grid, with sunlight on the left and reflected wood along the foot.
const jugFrames=new Map()
function jugSprite(amount,berries){
  const level=Math.round(16*amount/2000),key=level+(berries?32:0)
  if(jugFrames.has(key))return jugFrames.get(key)
  const a=document.createElement('canvas')
  a.width=28;a.height=27
  const p=a.getContext('2d')
  function shape(path,color,stroke,width=1){
    const outline=new Path2D(path)
    if(color){p.fillStyle=color;p.fill(outline)}
    if(stroke){p.lineWidth=width;p.strokeStyle=stroke;p.stroke(outline)}
    return outline
  }
  function shade(...colors){
    const g=p.createLinearGradient(2,0,21,0)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function spot(x,y,w,h,color){
    p.fillStyle=color;p.fillRect(x,y,w,h)
  }
  const ink='#392421',sun='#fff9ce'
  const loop='M18 7 C28 -1 29 16 20 18'
  shape(loop,null,ink,4)
  shape(loop,null,'#c7a576',2)
  shape('M19 7 Q24 3 25 8 M24 12 L22 15',null,sun)
  const body=shape('M1 3 L5 7 L5 10 Q0 20 5 24 Q11 27 19 24 Q23 20 18 10 L18 3Z',
    shade('#b8834e','#ffedb9ec','#fff6ceb0','#ffe2ad94','#b8926da6','#765442','#392725'),ink,1.4)
  p.save();p.clip(body)
  if(level){
    const y=23-level
    // A shallow ellipse follows the changing width of the glass.
    const top=level>12?6.6:8
    p.fillStyle=shade('#923524','#f58844','#ffab58','#f16a39','#df4830','#a62d24','#631f21')
    p.fillRect(2,y,19,24-y)
    p.beginPath();p.ellipse(11.5,y,top,1.6,0,0,Math.PI*2)
    p.fillStyle='#ffaf58';p.fill()
    spot(7,y-1,5,1,'#ffe596')
    if(berries){
      for(const [x,dy] of [[13,-2],[8,0]]){
        spot(x,y+dy,4,2,'#ac2721');spot(x+1,y+dy+1,2,2,'#d63720')
        spot(x,y+dy-1,2,1,'#657324');spot(x+1,y+dy,1,1,'#ffdea2')
      }
    }
  }
  shape('M3 19 Q9 25 21 20 L20 26 H3Z','#59251952')
  shape('M4 22 Q12 26 19 22',null,'#f8cd8f',1.2)
  p.restore()
  shape('M1 3 Q7 0 16 1.5 Q21 3 16 4 Q10 5 1 3Z','#74442d',ink)
  shape('M1 3 L6 2 L13 1.8 M4 4 Q10 6 18 4',null,sun)
  spot(6,6,2,4,sun);spot(6,11,1,2,sun)
  spot(5,13,2,4,sun);spot(5,17,1,2,'#ffdfa2')
  spot(8,12,1,2,'#fff6bd');spot(17,15,1,3,'#ffd9899c')
  spot(7,23,4,1,sun)
  jugFrames.set(key,a)
  return a
}
function placeJug(c,n,flow=0,given=0){
  const volume=[0,375,1875,2000,2000,2000]
  const amount=volume[n]+flow*(volume[n+1]-volume[n])-given*125
  c.save()
  // Inherit the tabletop’s sampling mode, including during camera zoom.
  for(const [x,y,w,h,color] of [[5,-1,14,3,'#59270d59'],[1,-1,9,2,'#351914b3']]){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  c.drawImage(jugSprite(amount,n===4||n===3&&flow>.6),-11,-26)
  c.restore()
}
function drinksInWorld(){
  if(!s.dispenser&&!gathering())return
  ctx.save();ctx.translate(299,814)
  placeJug(ctx,gathering()?4:s.poured||0,0,cupsGiven())
  ctx.restore()
  if(s.served){
    ctx.drawImage(inventory,940,50,308,249,216,788,35,28)
    for(let i=0;i<3;i++)ctx.drawImage(inventory,0,0,305,315,218+i*8,786-(i%2)*4,15,15)
  }
}
