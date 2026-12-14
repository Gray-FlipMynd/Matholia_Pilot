// Chapter 1.3. All water amounts are fractions of a one-litre jug.
const comparisons=[]
const compareTopics=['Am Gewächshaus','Wasserstände','Gleiche Nenner','Gleiche Zähler','Gleicher Nenner','Selbst üben','Gießzeit','Kompetenzcheck']
let waterStart=-Infinity
function compare(phase,title,text,fields,solution,hints,extra={}){
  comparisons.push({phase,title,text,fields,solution,hints,...extra})
}
function relation(phase,x,y,u,v,reason,tip,extra={}){
  const answer=1+Math.sign(x*v-u*y)
  const pair=frac(x,y)+' &nbsp; ? &nbsp; '+frac(u,v)
  compare(phase,extra.title||'Setze das passende Zeichen',
    (extra.lead||'')+'<div class="fractionView">'+pair+'</div>',
    [{choices:['&lt;','=','&gt;']}],[answer],
    [tip,reason,frac(x,y)+' '+['&lt;','=','&gt;'][answer]+' '+frac(u,v)+'<br>'+reason],
    {relation:true,...extra})
}
function compareIntro(){
  show('Mila · Kapitel 1.3','Welcher Krug reicht?',
    portrait()+'<p>„Die Jungpflanzen am Fenster brauchen Wasser. Beide Krüge fassen einen Liter. In welchem ist mehr?“</p>',
    [['Krüge vergleichen',next]])
  focusSite()
}
function compareBook(back){
  show('Lernheft · 1.3','Brüche vergleichen',
    '<p>Die offene Seite des Zeichens zeigt zur größeren Zahl. Die Spitze zeigt zur kleineren.</p>'+
    '<p><b>Gleiche Nenner</b> · Je mehr gleich große Teile, desto größer der Anteil.</p><div class="fractionView">'+frac(3,8)+' &gt; '+frac(1,8)+'</div>'+
    '<p><b>Gleiche positive Zähler</b> · Je mehr Teile ein Ganzes hat, desto kleiner ist jedes Teil.</p><div class="fractionView">'+frac(2,5)+' &lt; '+frac(2,3)+'</div>'+
    '<p><b>Beides verschieden</b> · Erweitere auf denselben Nenner. Vergleiche dann die Zähler.</p><div class="fractionView">'+frac(2,3)+' = '+frac(8,12)+' &gt; '+frac(6,12)+' = '+frac(1,2)+'</div>'+
    '<p>Vergleichst du Wassermengen, achte auch auf die Größe der Gefäße.</p>',[['Zurück',back]])
}
compare(1,'Zwei gleich große Krüge','Welcher Krug enthält mehr Wasser?',
  [{choices:['Der linke Krug','Beide gleich viel','Der rechte Krug']}],[2],
  ['Vergleiche die Wasserlinien.','Beide Krüge fassen gleich viel. Rechts steht das Wasser höher.','Rechts sind ¾ Liter, links ½ Liter. Drei Viertel sind mehr als zwei Viertel.'],{water:[1,2,3,4]})
compare(1,'Auf gleicher Höhe','Links ist ein halber Liter. Stelle rechts genauso viel Wasser in Achteln ein.',
  [{name:'Achtel rechts',range:8,start:1}],[4],
  ['Vergleiche die Höhe des Wassers.','Erweitere ½ mit 4.','Vier Achtel sind genauso viel wie ein Halb.'],{water:[1,2,1,8],adjust:true})
relation(2,5,8,3,8,'Fünf Achtel sind mehr als drei Achtel.','Die Teile sind gleich groß. Vergleiche die Zähler.',{lead:'Die offene Seite zeigt zur größeren Zahl. Die Spitze zeigt zur kleineren.',water:[5,8,3,8]})
relation(2,2,7,6,7,'Zwei Siebtel sind weniger als sechs Siebtel.','Wie viele gleich große Teile nimmst du jeweils?')
relation(3,1,4,1,2,'Ein Viertel ist halb so groß wie ein Halb.','Je mehr gleich große Teile, desto kleiner jedes Stück.',{water:[1,4,1,2],lead:'Beide Zähler sind gleich. Was passiert mit der Größe der Teile?'})
relation(3,3,5,3,8,'Drei Fünftel sind mehr als drei Achtel, weil jedes Fünftel größer ist.','Du nimmst jeweils drei Stücke. Welche Stücke sind größer?')
compare(4,'Dieselbe Einteilung','Erweitere beide Brüche auf Zwölftel.<div class="fractionView">'+frac(2,3)+' = '+frac('?',12)+' &nbsp; '+frac(3,4)+' = '+frac('?',12)+'</div>',
  ['Zähler links','Zähler rechts'],[8,9],
  ['Mit welchem Faktor wird jeder Nenner zu 12?','Erweitere links mit 4 und rechts mit 3.','⅔ = 8/12 und ¾ = 9/12. Jetzt sind die Teile gleich groß.'])
relation(4,2,3,3,4,'8/12 ist kleiner als 9/12.','Nutze die Zwölftel aus der letzten Aufgabe.')
relation(4,4,6,2,3,'Kürze 4/6 mit 2. Beide Brüche haben denselben Wert.','Auch ein Gleichheitszeichen ist möglich.')
relation(5,5,6,7,9,'5/6 = 15/18 und 7/9 = 14/18.','18 ist ein gemeinsamer Nenner.')
relation(5,3,10,2,5,'2/5 = 4/10. Drei Zehntel sind weniger.','Schreibe beide Brüche in Zehnteln.')
compare(5,'Stimmt Milas Begründung?','„⅜ ist größer als ⅗, weil 8 größer ist als 5.“',
  [{choices:['Ja, der größere Nenner entscheidet.','Nein, Achtel sind kleiner als Fünftel.','Nein, gleiche Zähler bedeuten Gleichheit.']}],[1],
  ['Stelle dir zwei gleich große Beete vor.','Du wählst jeweils drei Teile. Welche sind kleiner?','Drei kleinere Stücke ergeben hier den kleineren Anteil. ⅜ < ⅗.'])
compare(6,'Wasser für die Jungpflanzen','Wir brauchen mindestens ⅔ Liter. Nur ein Krug reicht. Welchen nimmst du?',
  [{choices:['Links · ⅝ Liter','Rechts · ¾ Liter']}],[1],
  ['Mindestens bedeutet genauso viel oder mehr.','Vergleiche in Vierundzwanzigsteln. Du brauchst 16/24 Liter.','⅝ = 15/24 reicht nicht. ¾ = 18/24 reicht für die Pflanzen.'],{irrigate:true})
relation(7,4,9,7,9,'Vier Neuntel sind weniger als sieben Neuntel.','Vergleiche die Zähler.')
relation(7,5,7,5,11,'Bei gleicher Anzahl sind Siebtel größer als Elftel.','Beide Zähler sind gleich.')
relation(7,6,10,9,15,'Beide Brüche lassen sich zu ⅗ kürzen.','Kürze beide Brüche.')
relation(7,7,12,3,5,'35/60 ist kleiner als 36/60.','Erweitere auf Sechzigstel.')
compare(7,'Zwei Gießkannen','Eine 2-Liter-Kanne ist halb voll. Eine 1-Liter-Kanne ist zu ¾ gefüllt. Welche enthält mehr Wasser?',
  [{choices:['Die 2-Liter-Kanne','Beide gleich viel','Die 1-Liter-Kanne']}],[0],
  ['Die Kannen sind unterschiedlich groß.','Berechne zuerst die Menge in Litern.','Die halbe 2-Liter-Kanne enthält 1 Liter. Das ist mehr als ¾ Liter.'])
function waterView(t,a){
  const target=$('visual')
  if(!target.firstChild)target.innerHTML='<div class="jugs">'+
    '<div><canvas aria-hidden="true"></canvas><span></span></div>'.repeat(2)+'</div>'
  const [x,y,u,v]=t.water
  target.querySelectorAll('canvas').forEach((canvas,i)=>{
    const [n,d]=i?[t.adjust?a:u,v]:[x,y]
    pour(canvas,n,197,d)
    canvas.nextSibling.innerHTML=frac(n,d)+' Liter'
  })
}
function watering(){
  const doneWater=!!s.watered
  show('Mila · Gießzeit',doneWater?'Die Blüten öffnen sich':'Der rechte Krug reicht!',
    portrait()+'<p>'+(doneWater?'„Schau, die erste Blüte! Die Kinder wollen ihre Farben für die Wimpel am Pavillon übernehmen. Noch fünf Vergleiche, dann gehen wir hin.“':current().hints[2]+' Gieße die Töpfe am Fenster.')+'</p>',
    [[doneWater?'Check starten':'Jetzt gießen',()=>{
      if(doneWater)return next()
      s.watered=true
      waterStart=performance.now()
      save();caption();tone(784);watering()
    }]])
  const pouring=doneWater && !stillAir.matches && performance.now()-waterStart<1600
  focusSite(!pouring)
  if(pouring){
    const button=box.querySelector('.go')
    button.disabled=true
    setTimeout(()=>{button.disabled=false},1600)
  }
}
function windowFlowers(c,t,elapsed=3){
  if(!s.watered)return
  const time=stillAir.matches?3:elapsed
  c.save()
  const spots=[[1036,192],[1061,191],[1086,190],[1106,194],[1041,228],[1061,229],[1084,226],[1106,230]]
  if(time<1.35){
    c.save()
    c.globalAlpha=Math.min(1,(1.35-time)*4)
    c.translate(1121-65*time,133);c.rotate(-.53)
    c.drawImage(sprites[15],-39,-38,76,76)
    c.restore()
    for(let i=0;i<32;i++){
      const p=(time*2+i/32)%1
      if(time<p*.5||time-p*.5>1)continue
      const x=Math.round(1101-65*(time-p*.5)+Math.sin(i)*10), y=Math.round(146+78*p)
      c.fillStyle='#267795';c.fillRect(x-1,y,5,7)
      c.fillStyle='#cfffff';c.fillRect(x,y,3,5)
    }
  }
  spots.forEach(([x,y],i)=>{
    const k=clamp((time-.35-(7-i)*.112)*2.8,0,1)
    if(!k)return
    c.save();c.translate(x,y)
    if(windOn())c.rotate(sway(t,x,y,'berry',i)*.028)
    c.scale(k,k);c.drawImage(inventory,314,641,309,284,-12,-15,24,22);c.restore()
  })
  c.restore()
}
