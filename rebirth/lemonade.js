// 1.5 · The task data also supplies the printable teaching guide.
const drinks=[],drinkTopics=['Rezeptbuch','Mehrere Becher','Anteil vom Anteil','Die Regel','Vorher kürzen','Selbst üben','Limonadenstation','Kompetenzcheck']
const recipe=[['Erdbeersaft','¾ l',375],['Mineralwasser','3 l',1500],['Zitronensaft','¼ l',125],['Erdbeeren','½ kg',250]]
const voices=[
 'Im Buch steht das Rezept für 24 Kinder. Heute kommt erst eine Gruppe mit zwölf. Wie viel Saft brauchen wir für sie?',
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
function stationStep(mode){
  if(mode==='set'){
    if(s.dispenser){
      show('Mila · Rezept für zwölf','Der Tisch steht!',portrait()+'<p>„Jetzt passen wir die Mengen an. Jede richtige Rechnung kommt auf unsere Zutatenliste.“</p>',[['Zutaten berechnen',next]])
      focusSite();return
    }
    show('Mila · Am Pavillon','Platz für die Limonade',portrait()+'<p>„Hier rechts neben dem Pavillon steht unser Getränketisch gut. Stell ihn auf, dann passen wir das Rezept an.“</p>',[['Tisch aufstellen',()=>{s.dispenser=true;s.poured=0
      if(!free(s.x,s.y)){s.x=607;s.y=808}
      tone(659);save();caption();stationStep('set')}]])
    focusSite();return
  }
  const i=s.poured||0
  if(i===4){
    show('Mila · Gartenfest','Die Limonade ist fertig!',portrait()+'<p>„Zwei Liter Flüssigkeit und 250 g Erdbeeren! '+voices[7]+'“</p>',[['Check starten',next]])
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
    c.drawImage(bg,136,704,294,112,0,0,600,226)
    c.fillStyle='#39200a66';c.fillRect(0,0,600,226)
    c.save();c.translate(438,201);c.scale(1.55,1.55)
    const flow=clamp((part-.32)/.52,0,1)
    drinkStand(c,part,i,flow);c.restore()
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
        const x=375+Math.round(57*f),y=56-Math.round(54*f*(1-f))+Math.round(30*f*f)
        if(i===3){if((j+Math.floor(flow*35))%11===0)c.drawImage(inventory,0,0,305,315,x,y,20,20)}
        else{c.fillStyle=['#e03350','#58c5dd','#f8c938'][i];c.fillRect(x,y,7,9);c.fillStyle='#fffb';c.fillRect(x,y,4,2)}
      }
    }
  }
  slider.oninput=()=>refresh();refresh()
}
function drinkStand(c,t,n=s.poured||0,flow=0){
  c.save()
  c.fillStyle='#25190660';c.beginPath();c.ellipse(0,0,81,12,0,0,Math.PI*2);c.fill()
  for(const x of [-65,53]){
    c.fillStyle='#482019';c.fillRect(x,-45,15,46);c.fillStyle='#af622e';c.fillRect(x+3,-43,7,40)
  }
  c.drawImage(beds,0,0,550,275,-84,-65,168,39)
  c.fillStyle='#f9dfa1';c.fillRect(-68,-54,136,24)
  for(let j=0;j<17;j++){c.fillStyle='#c9544f88';c.fillRect(-68+8*j,-54,4,24)}
  c.fillStyle='#c9544f88';for(let j=0;j<3;j++)c.fillRect(-68,-54+8*j,136,4)
  c.drawImage(inventory,13,952,300,292,-42,-116,81,79)
  if(n||flow){
    const levels=[0,9,44,47,47,47]
    const h=Math.round(levels[n]+flow*(levels[n+1]-levels[n]))
    c.fillStyle=n+flow<=1?'#ae2136':'#f55a57';c.fillRect(-26,-47-h,39,h)
    c.fillStyle='#ffae95';c.fillRect(-26,-47-h,39,3)
    c.fillStyle='#fffbda99';c.fillRect(-23,-43-h,3,Math.max(1,h-6))
    if(n>=2)for(let k=0;k<11;k++)c.fillRect(-20+k*13%30,-49-((k*17+t*11)%38),2,2)
    if(n+flow>3)for(let k=0;k<3;k++)c.drawImage(inventory,2,2,300,308,-25+k*11,-99+Math.sin(k+t)*2,13,14)
  }
  c.fillStyle='#632c14';c.fillRect(-33,-105,52,7);c.fillStyle='#edb954';c.fillRect(-31,-104,48,3)
  c.fillStyle='#542710';c.fillRect(-10,-56,9,17);c.fillStyle='#ffc057';c.fillRect(-8,-55,5,14)
  c.drawImage(inventory,940,50,308,249,-76,-76,45,38)
  for(let k=0;k<3;k++)c.drawImage(inventory,0,0,305,315,-74+10*k,-74,19,19)
  for(let k=0;k<2;k++)c.drawImage(inventory,13,952,300,292,22+k*19,-66,26,26)
  c.restore()
}
function drinksInWorld(t){
  if(!s.dispenser)return
  ctx.save();ctx.translate(708,820);drinkStand(ctx,stillAir.matches?0:t);ctx.restore()
}
