// Chapter records contain only learning progress. The garden and audio are shared.
const equivalence = []
const topics = ['Milas Pflanzplan','Gleiche Anteile','Erweitern','Kürzen','Selbst üben','Fehler finden','Pflanzplan','Kompetenzcheck']
const chapterTitles=['','Bruchteile bestimmen','Erweitern und Kürzen','Brüche vergleichen','Addieren und Subtrahieren','Brüche multiplizieren','Brüche dividieren']
function chapter(){return s.chapter||1}
function activeTasks(){return [null,tasks,equivalence,comparisons,garlandTasks,drinks,divisionTasks][chapter()]}
function following(){return chapter()<chapterTitles.length-1?chapter()+1:0}
function checkStart(){return activeTasks().length-5}
function changeChapter(number){
  restoreFirst()
  const from=s.chapter||1
  if(from!==number){
    const fields=['step','draft','extra','marks','review','revising']
    s.records??={}
    s.records[from]={}
    for(const key of fields){
      s.records[from][key]=s[key]
      delete s[key]
    }
    Object.assign(s,s.records[number]||{step:0,draft:{},marks:[],review:[]})
    delete s.records[number]
    s.chapter=number
    save()
    caption()
  }
  lesson()
}
function chapters(){
  if(s.original)return show('Lindenhain · Wiederholung','Wiederholung beenden?',
    '<p>Dein erster Check und dein Garten bleiben erhalten. Die laufende Übungsrunde endet beim Verlassen.</p>',
    [['Weiter üben',lesson],['Zurück zum Lernweg',()=>{restoreFirst();chapters()},'quiet']])
  show('Lindenhain · Bruchrechnung','Dein Lernweg',
    '<p>Wähle ein Kapitel. Dein letzter Stand bleibt in jedem Kapitel erhalten.</p>',
    chapterTitles.slice(1).map((_,i)=>{
      const n=i+1
      const record=n===(s.chapter||1)?s:s.records?.[n]
      const status=record?.marks.length===5?' · '+record.marks.filter(Boolean).length+'/5':record?.step?' · Fortsetzen':''
      return ['1.'+n+' · '+chapterTitles[n]+status,()=>changeChapter(n),n===(s.chapter||1)?'go':'quiet']
    }))
}
function portrait(){return '<img class="portrait" src="'+sprites[12].toDataURL()+'">'}
function focusSite(animate=true){
  if(animate)visitStart=performance.now()
  panel.classList.add('placement','visit')
  box.scrollTop=0
}
function nurseryIntro(){
  const bridge=s.growth===8?'„Die Erdbeeren beim Frühstück haben der Nachbargruppe geschmeckt!':'„Die Nachbargruppe möchte Erdbeeren pflanzen.'
  show('Mila · Kapitel 1.2','Ein Kasten für die Nachbargruppe',
    portrait()+'<p>'+bridge+' Hier ist Platz für ihren Kasten. Zwei Drittel sollen Erdbeeren werden. Passen acht von zwölf Plätzen?“</p>',
    [['Plan untersuchen',next]])
  focusSite()
}

// The first answer unlocks a site visit. Only the placement action commits
// the garden change. A pending visit can be resumed from the chapter draft.
let visitStart=0,placedAt=null
function placing(){return panel.open && panel.classList.contains('placement') && !panel.classList.contains('visit')}
function siteVisit(animate=true){
  const built=!!s.nursery
  if(animate){visitStart=performance.now();placedAt=null}
  show('Mila · Vor dem Gewächshaus',built?'Der Kasten steht!':'Hier ist Platz für euren Kasten',
    '<img class="portrait" src="'+sprites[13].toDataURL()+'"><p>'+
    (built?'„Zwölf Plätze in sechs Zweiergruppen. Welche bepflanzen wir mit Erdbeeren?“':
     '„Genau, ⅔ sind 8 von 12! Hier am Stern ist Platz für den Kasten der Nachbargruppe. Die Tür bleibt frei.“')+'</p>',
    [[built?'Weiter zum Pflanzplan':'Kasten hier aufstellen',()=>{
      if(built)return next()
      if(s.nursery)return
      s.nursery=1
      placedAt=performance.now()
      save();caption();tone(523)
      siteVisit(false)
    }]])
  panel.classList.add('placement')
  box.scrollTop=0
  guardPlacement(built)
}
function guardPlacement(built){
  if(!stillAir.matches){
    const button=box.querySelector('.go')
    button.disabled=true
    setTimeout(()=>{button.disabled=false},built?480:680)
  }
}
function siteView(ms){
  const elapsed=Math.max(0,ms-visitStart)
  const p=stillAir.matches?1:Math.min(1,elapsed/620)
  const blend=p*p*(3-2*p)
  // Keep the table still when the confirmation changes the dialog height.
  const top=placingJug()&&jugFrame?.width===width&&jugFrame.height===height
    ?jugFrame.top:panel.getBoundingClientRect().top
  const side=chapter()>=4&&width>=680&&width>height*1.55&&height<=520
  const area=side?height:Math.max(90,top-18)
  const pavilion=chapter()>=4, near=chapter()===3
  const zoom=Math.max(scale,pavilion ? Math.min((side?width*.49:width)/(gathering()?435:377),area/(gathering()?305:220),3.2) : near ? Math.min(width/266,area/222,3.2) : Math.min(width/463,area/375,1.9))
  panel.classList.toggle('beside',side)
  const z=scale+(zoom-scale)*blend
  const x=clamp((pavilion?260:near?1079:1050)-width*(side?.25:.5)/zoom,0,1585-width/zoom)
  const y=pavilion?clamp((gathering()?791:757)-area*.49/zoom,0,992-area/zoom):clamp((near?204-area*.51/zoom:329-area*.77/zoom),0,992-height/zoom)
  const leftEdge=left+(x-left)*blend,topEdge=viewY+(y-viewY)*blend
  ctx.save()
  if(pavilion){ctx.fillStyle='#233f23';ctx.fillRect(0,0,width,height)}
  ctx.scale(z,z);ctx.translate(-leftEdge,-topEdge)
  ctx.drawImage(bg,0,0);doorFrames()
  if(pavilion && topEdge+height/z>992){
    const bottom=topEdge+height/z
    const shade=ctx.createLinearGradient(0,902,0,992)
    shade.addColorStop(0,'#233f2300');shade.addColorStop(1,'#233f23')
    ctx.fillStyle=shade;ctx.fillRect(0,902,1585,bottom-902)
  }
  const t=ms/1000
  if(windOn())windShadows(t)
  const camera={left:leftEdge,top:topEdge,scale:z}
  branches(windOn()?t:0,false,camera)
  bed(t)
  pavilionGuests(ctx,t)
  branches(windOn()?t:0,true,camera)
  festoon(t)
  if(placingJug()&&!gathering()){
    if(!s.dispenser)placementTarget(299,811,15,6,t,blend)
    else animatePlacement(ms,jugPlacedAt,28,()=>drinksInWorld(t),299,796,7,3,11)
  }else drinksInWorld(t)
  groupBadges(ctx,t)
  if(!panel.classList.contains('visit'))windowFlowers(ctx,t)
  if(panel.classList.contains('visit')){
    planter(ctx,t)
    windowFlowers(ctx,t,(ms-waterStart)/1000)
  }else if(!s.nursery){
    ctx.save()
    ctx.globalAlpha=blend
    ctx.beginPath()
    ctx.roundRect(895,294,218,65,10)
    ctx.fillStyle='#77461ba8';ctx.fill()
    ctx.strokeStyle='#4a301c';ctx.lineWidth=5;ctx.stroke()
    ctx.setLineDash([12,6]);ctx.strokeStyle='#ffed9c';ctx.lineWidth=3
    ctx.lineDashOffset=stillAir.matches?0:-t*12;ctx.stroke()
    ctx.restore()
    const bob=stillAir.matches?0:Math.sin(t*3)*3
    ctx.drawImage(inventory,944,943,300,301,985,302+bob,39,39)
  }else{
    animatePlacement(ms,placedAt,42,()=>planter(ctx,t),1006.5,310,16,6,43)
  }
  ctx.restore()
}
function animatePlacement(ms,start,lift,paint,x,y,size,count,spacing){
  const a=start===null||stillAir.matches?1:clamp((ms-start)/450,0,1)
  ctx.save()
  ctx.translate(0,-lift*(1-a)**3)
  ctx.globalAlpha=Math.min(1,a*4)
  paint()
  ctx.restore()
  if(a<=.32||a>=1)return
  ctx.save()
  ctx.globalAlpha=Math.sin((a-.32)/.68*Math.PI)
  for(let j=0;j<count;j++){
    const sx=x+(j-(count-1)/2)*spacing-size/2
    const sy=y-size/2-35*a+Math.sin(j)*size*.75
    ctx.drawImage(inventory,944,943,300,301,sx,sy,size,size)
  }
  ctx.restore()
}
function plan(parts){
  // The positions of all twelve plants stay fixed while dividers move.
  return '<div class="seedPlan" role="img" aria-label="Zwölf Plätze. Acht für Erdbeeren, vier für Blumen. '+parts+' gleich große Gruppen.">'+
    Array.from({length:12},(_,i)=>'<i class="'+(i<8?'fruitSlot':'bloomSlot')+'"></i>').join('')+
    Array.from({length:parts-1},(_,i)=>'<b style="left:'+100*(i+1)/parts+'%"></b>').join('')+'</div>'
}
function equivalentBook(back){
  show('Lernheft · 1.2','Gleicher Anteil, andere Einteilung',
    plan(3)+'<div class="sum">'+frac(2,3)+' = '+frac(8,12)+'</div>'+plan(12)+
    '<p><b>Erweitern</b> · Multipliziere Zähler und Nenner mit derselben positiven ganzen Zahl. Hier rechnest du oben und unten mal 4.</p>'+
    '<p><b>Kürzen</b> · Teile beide Zahlen ohne Rest durch denselben gemeinsamen Teiler. Hier teilst du durch 4.</p>'+
    '<p>Vollständig gekürzt ist der Bruch, wenn nur noch die 1 beide Zahlen ohne Rest teilt.</p>',
    [['Zurück',back]])
}
function equivalentTask(phase,title,text,fields,solution,hints,extra={}){
  equivalence.push({phase,title,text,fields,solution,hints,...extra})
}
function fractionPair(phase,a,b,k,reduce=false,extra={}){
  const x=reduce?a*k:a,y=reduce?b*k:b,m=reduce?a:a*k,n=reduce?b:b*k
  const op=reduce?'÷':'×'
  const title=reduce?'Kürze vollständig':'Erweitere mit '+k
  equivalentTask(phase,title,'<div class="sum">'+frac(x,y)+' = '+frac('?','?')+'</div>',
    ['Neuer Zähler','Neuer Nenner'],[m,n],[
      reduce?'Welche Zahl größer als 1 teilt beide Zahlen ohne Rest?':'Jedes Teil wird in '+k+' gleich große Stücke zerlegt.',
      reduce?'Teile beide Zahlen durch '+k+'.':'Multipliziere beide Zahlen mit '+k+'.',
      x+' '+op+' '+k+' = '+m+' und '+y+' '+op+' '+k+' = '+n+'.'
    ],{source:[x,y],reduce,...extra})
}
equivalentTask(1,'Teile jedes Drittel','Zerlege jedes Drittel mit dem Regler in vier gleich große Teile. Beobachte, wie sich der Bruch verändert.',
  [{range:3,start:1,name:'Teile je Drittel'}],[3],['Die drei großen Gruppen bleiben gleich breit.','Drei Gruppen mit je vier Plätzen ergeben zwölf.','Bei vier Teilen pro Drittel sind 8 von 12 Plätzen für Erdbeeren vorgesehen.'],{divider:true,nursery:1})
equivalentTask(1,'Was hat sich verändert?',plan(3)+plan(12)+'Welche Aussage beschreibt beide Pläne?',
  [{choices:['Im zweiten Plan wachsen mehr Erdbeeren.','Der Anteil bleibt gleich. Nur die Einteilung ist feiner.','Der erste Plan hat weniger Plätze.']}],[1],
  ['Zähle die Pflanzen in beiden Plänen.','Nur die Trennlinien haben sich verändert.','Beide zeigen dieselben acht Erdbeerplätze auf zwölf Plätzen.'])
equivalentTask(2,'Von Dritteln zu Zwölfteln','Beim Erweitern multiplizierst du Zähler und Nenner mit derselben Zahl. Ergänze den Plan.'+
  '<div class="sum">'+frac(2,3)+' = '+frac('?',12)+'</div>', ['3 × □ = 12','Neuer Zähler'],[4,8],
  ['Wie oft passt 3 in 12?','Rechne 12 ÷ 3. Multipliziere auch die 2 mit diesem Faktor.','3 × 4 = 12 und 2 × 4 = 8. Also gilt ⅔ = 8/12.'])
fractionPair(2,3,5,2)
fractionPair(2,1,4,3)
equivalentTask(3,'Zurück zu größeren Gruppen','Beim Kürzen teilst du Zähler und Nenner durch dieselbe Zahl. Fasse je vier benachbarte Plätze zu einer Gruppe zusammen.'+plan(3),
  ['8 ÷ 4','12 ÷ 4'],[2,3],['Wie viele Vierergruppen enthalten Erdbeeren?','Zähle danach alle Vierergruppen.','8 ÷ 4 = 2 und 12 ÷ 4 = 3. Aus 8/12 wird ⅔.'],{nursery:2})
equivalentTask(3,'Wann bist du fertig?','Ein Bruch ist vollständig gekürzt, wenn außer 1 kein gemeinsamer Teiler bleibt. Welche Form von 12/18 ist vollständig gekürzt?',
  [{choices:['6/9','2/3','4/6']}],[1],['Alle drei Brüche sind gleich viel wert.','Bei 6/9 kannst du durch 3 teilen, bei 4/6 durch 2.','Nur bei 2/3 haben Zähler und Nenner keinen gemeinsamen Teiler größer als 1.'])
fractionPair(3,3,4,3,true)
fractionPair(4,4,7,3)
fractionPair(4,5,8,4,true)
equivalentTask(4,'Finde den fehlenden Nenner','<div class="sum">'+frac(3,8)+' = '+frac(15,'?')+'</div>',['Nenner'],[40],['Vergleiche die Zähler.','15 ÷ 3 = 5. Erweitere auch den Nenner.','3 × 5 = 15 und 8 × 5 = 40.'])
equivalentTask(5,'Stimmt Milas Rechnung?','„Ich habe oben und unten 2 dazugezählt. Jetzt ist ⅔ gleich ⅘.“ Was sagst du?',
  [{choices:['Das stimmt, weil beide Zahlen um 2 wachsen.','Das stimmt nicht. Zum Erweitern muss man multiplizieren.']},'Zähler bei Nenner 6'],[1,4],
  ['Erweitern bedeutet malnehmen.','Um von 3 auf 6 zu kommen, verdoppelst du.','Verdopple auch die 2. Es gilt ⅔ = 4/6 und nicht 4/5.'])
equivalentTask(6,'Der Pflanzkasten','Die Nachbargruppe bekommt zwölf Plätze. Markiere für Erdbeeren genau ⅔ der sechs Zweiergruppen. In die anderen Gruppen kommen Blütenpflanzen.',
  [{tiles:6}],[4],['Wie viele Zweiergruppen bilden ein Drittel?','Erweitere ⅔ auf Sechstel.','4 von 6 Gruppen sind 8 von 12 Plätzen.'],{nursery:3})
equivalentTask(6,'Ein Schild für das Beet','Gib beide Anteile vollständig gekürzt an. Acht von zwölf Plätzen sind für Erdbeeren, der Rest für Blütenpflanzen.',
  ['Erdbeeren · Zähler','Erdbeeren · Nenner','Blüten · Zähler','Blüten · Nenner'],[2,3,1,3],
  ['Von zwölf Plätzen bleiben vier für Blüten.','Kürze 8/12 und 4/12 jeweils durch 4.','⅔ Erdbeeren und ⅓ Blütenpflanzen ergeben gemeinsam ein ganzes Beet.'],{nursery:4})
fractionPair(7,3,7,4)
fractionPair(7,5,6,6,true)
equivalentTask(7,'Fehlender Zähler','<div class="sum">'+frac(5,9)+' = '+frac('?',36)+'</div>',['Zähler'],[20],['Von 9 auf 36 wird erweitert.','36 ÷ 9 = 4.','5 × 4 = 20 und 9 × 4 = 36.'])
equivalentTask(7,'Gleichwertige Brüche','Welcher Bruch ist genauso groß wie 6/10?',[{choices:['3/4','12/15','9/15']}],[2],['Kürze zunächst 6/10.','6/10 sind 3/5. Erweitere jetzt mit 3.','6/10 = 3/5 = 9/15.'])
equivalentTask(7,'Ein zweiter Kasten','Ein neuer Kasten hat 18 Plätze. Der Anteil der Erdbeeren bleibt bei 8/12. Wie viele Plätze bekommen sie?',
  ['Erdbeerplätze'],[12],['Kürze 8/12 zuerst vollständig.','Erweitere ⅔ auf Achtzehntel.','8/12 = 2/3 = 12/18. Es sind zwölf Plätze.'])

function planter(c,t){
  if(!s.nursery)return
  c.save()
  c.translate(888,286)
  c.drawImage(beds,0,0,550,275,0,0,235,83)
  for(let i=0;i<12;i++){
    const x=34+i%6*33,y=29+Math.floor(i/6)*22
    const berry=(s.berryPairs||[0,1,2,3]).includes(i%6)
    if(s.nursery>=2&&(berry||s.nursery>=3)){
      c.save()
      c.translate(x,y)
      if(windOn()&&c===ctx)c.rotate(sway(t,x+888,y+286,'berry',i)*.023)
      if(berry&&s.nursery===4)c.drawImage(sprites[14],-16,-27,32,31)
      else if(berry)c.drawImage(inventory,347,11,245,299,-11,-22,22,25)
      else c.drawImage(inventory,314,641,309,284,-13,-20,26,24)
      c.restore()
    }
    if(i<5){
      c.fillStyle='#edb462'
      c.fillRect(x+15,13,2,46)
    }
  }
  if(s.nursery===4){
    c.fillStyle='#66321b';c.fillRect(79,60,78,21)
    c.fillStyle='#ffe2a2';c.fillRect(81,62,74,17)
    c.font='bold 14px sans-serif';c.fillStyle='#462613';c.fillText('⅔  +  ⅓',96,75)
  }
  c.restore()
}
function planterPhoto(){
  const c=$('photo').getContext('2d')
  c.drawImage(bg,835,238,340,140,0,0,510,210)
  c.scale(1.5,1.5);c.translate(-835,-238)
  planter(c,0)
}

// A replay is an isolated rehearsal. Retain the completed record, checks,
// open corrections and garden together, including across reloads.
function repeatChapter(){
  const n=chapter(),original=s
  const scene=['', ['growth','nursery','watered','garland','berryPairs'],
    ['nursery','watered','berryPairs'],['watered'],['garland'],[],[]]
  const practice=structuredClone(original)
  for(const field of [...scene[n],'tables','served','partySeen','extra'])delete practice[field]
  if(n<=5)for(const field of ['dispenser','poured','batch'])delete practice[field]
  if(n===1)practice.growth=0
  s={...practice,original,step:0,draft:{},marks:[],review:[],revising:false,attempts:[],records:{}}
  save();caption();lesson()
}
function restoreFirst(){
  if(!s.original)return
  const {music,sound,wind}=s
  s=s.original
  Object.assign(s,{music,sound,wind})
  focusBed=false
  lastTable=-1
  save();caption()
}
function finishRepeat(){
  restoreFirst()
  summary()
}
