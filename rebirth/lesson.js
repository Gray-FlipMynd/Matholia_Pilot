function caption(){$('title').textContent=['Milas Erdbeerbeet','Bruchteile entdecken','Gemeinsam rechnen','Selbst rechnen','Töpfe verteilen','Mein Erdbeerbeet'][s.step]}
function show(tag,title,html,actions=[]){
 keys.clear();goal=null;path=[];walking=false
 box.innerHTML='<small>'+tag+'</small><h2>'+title+'</h2>'+html+'<div role="status" id="feedback"></div><div class="actions"></div>'
 for(let [label,fn,style] of actions){
 let b=document.createElement('button');b.className=style||'go';b.textContent=label;b.onclick=fn;box.lastChild.append(b)}
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function done(){panel.close();save()}
function advance(){s.step++;s.draft={};save();caption();tone(659);lesson()}
function group(n,count,active){
 let html='<div class="groups">'
 for(let i=0;i<n;i++)html+='<div class="group '+(i<active?'active':'')+'">'+('<i style="background-image:url('+sprites[14].toDataURL()+')"></i>').repeat(count)+'</div>'
 return html+'</div>'
}
function success(label,detail){
 return '<div class="success" role="status"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="20" fill="#227453"/><path d="M11 21l7 7 14-15" stroke="#fff9db" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><div><strong>'+label+'</strong>'+detail+'</div></div>'
}
function question(){
 let guided=s.step===2
 let items=guided?[['Eine Gruppe',5],['Drei Gruppen',15]]:[['Anzahl der Töpfe',12]]
 let title=guided?'Wie viel sind ¾ von 20?':'Wie viel sind ⅗ von 20?'
 let message=guided?'Teile 20 Töpfe in vier gleich große Gruppen. Wie viele Töpfe stehen in einer Gruppe und wie viele in drei Gruppen?':'Für eine andere Gruppe brauchst du drei Fünftel von 20 Töpfen. Wie viele nimmst du mit?'
 let hints=guided?['Der Nenner 4 steht für vier gleich große Gruppen.','Rechne zuerst 20 ÷ 4. Nimm das Ergebnis danach dreimal.',group(4,5,3)+'20 ÷ 4 = 5. Drei Gruppen enthalten 3 · 5 = 15 Töpfe.']:['In wie viele gleich große Gruppen teilst du die 20 Töpfe?','Fünf Gruppen sind das Ganze. Gesucht sind drei davon.',group(5,4,3)+'20 ÷ 5 = 4. Drei Gruppen enthalten 3 · 4 = 12 Töpfe.']
 function help(){let n=s.draft.h||0;$('feedback').innerHTML=hints[Math.min(n,2)];s.draft.h=n+1;save();$('feedback').scrollIntoView({block:'nearest'})}
 function solved(){
   const result=guided?'¾ von 20 sind 15 Töpfe.':'⅗ von 20 sind 12 Töpfe.'
   const number=guided?5:4
   const detail='20 ÷ '+(guided?4:5)+' = '+number+' &nbsp; → &nbsp; 3 × '+number+' = '+(number*3)
   show('Bruchteile · '+(guided?'Gemeinsam':'Selbstständig'),title,
     success('Richtig gerechnet!',result)+
     '<div class="worked" aria-hidden="true">'+group(guided?4:5,number,3)+'</div>'+
     '<p>Drei gleich große Gruppen mit je <b>'+number+' Töpfen</b> gehören zum gesuchten Anteil.</p><div class="sum">'+detail+'</div>',
     [[guided?'Weiter':'Zum Pflanzplan',advance]])
   box.querySelector('.go').focus({preventScroll:true})
 }
 if(s.draft.solved){solved();return}
 function check(){
 let values=items.map((_,i)=>$('in'+i).value.trim())
 if(values.some(v=>!/^\d{1,3}$/.test(v))){$('feedback').textContent='Trage in jedes Feld eine ganze Anzahl ein.';return}
 let wrong=items.findIndex((a,i)=>+values[i]!==a[1])
 s.attempts.push({step:s.step,values,help:s.draft.h||0,correct:wrong===-1});save()
 if(wrong===-1){s.draft.solved=true;save();tone(784);solved();return}
 let v=+values[wrong];s.draft.errors=(s.draft.errors||0)+1;save()
 if(s.draft.errors>1){help();return}
 $('feedback').textContent=v>20?'Der Anteil ist kleiner als das Ganze. Prüfe, ob dein Ergebnis dazu passt.':(!guided&&v===4||guided&&wrong===1&&v===5)?'Das ist eine Gruppe. Wie viele Töpfe enthalten drei solche Gruppen?':guided&&wrong===0&&v===15?'Das sind schon drei Gruppen. Wie viele Töpfe stehen in einer?':'Prüfe zuerst die Zahl unter dem Bruchstrich. Sie bestimmt die Anzahl der gleich großen Gruppen.'
 }
 show('Bruchteile · '+(guided?'Gemeinsam':'Selbstständig'),title,'<p>'+message+'</p><form>'+items.map(([a],i)=>'<label>'+a+'<input id="in'+i+'" type="number" inputmode="numeric" min="0" max="999"></label>').join('')+'</form>',[['Hilfe',help,'quiet'],['Prüfen',check]])
 box.querySelector('form').onsubmit=e=>{e.preventDefault();check()}
 items.forEach((_,i)=>{let a=$('in'+i);a.value=s.draft[i]??'';a.oninput=()=>{s.draft[i]=a.value;save()}})
}
function lesson(){
 switch(s.step){
 case 0:show('Mila · Naschgarten','Ein Beet zum Selberpflücken','<img class="portrait" src="'+sprites[13].toDataURL()+'"><p>„Können wir ein paar Erdbeeren für die Nachbargruppe aufheben? Die anderen würde ich gern hier einpflanzen.“</p><p>Du lernst, wie du einen Bruchteil einer Menge bestimmst. Wähle eine Einfassung für euer Beet.</p>',[['Naturstein',()=>{s.wood=1;advance()},'quiet'],['Holz',advance]]);break
 case 1:{
 let n=s.draft.n||1
 function render(){show('Bruchteile · Verstehen','Zwölf Töpfe, drei Gruppen','<p>Zwölf Töpfe sind gleichmäßig auf drei Schalen verteilt. In jede passen vier Töpfe. Eine volle Schale ist <b>ein Drittel</b> der Menge.</p>'+group(3,4,n)+'<div class="sum">12 ÷ 3 = 4 &nbsp; → &nbsp; '+n+' von 3 Schalen</div><p>'+(n===1?'Was passiert, wenn du eine zweite Schale dazunimmst?':'Der Nenner 3 gibt die Anzahl aller gleich großen Gruppen an. Der Zähler 2 sagt, wie viele du nimmst. <b>⅔ von 12 sind 2 · 4 = 8 Töpfe.</b>')+'</p>',n===1?[['Zweite Schale dazunehmen',()=>{n=2;s.draft.n=n;save();render()}]]:[['Zurück',()=>{n=1;s.draft.n=n;save();render()},'quiet'],['Selbst probieren',advance]])}
 render();break}
 case 2:case 3:question();break
 case 4:{
 let planned=s.draft.plan
 show('Naschgarten · Anwenden','24 Töpfe für zwei Gruppen','<p>Für unser Beet nehmen wir <b>¾ von 24 Töpfen</b>. Den Rest bekommt die Nachbargruppe.</p>'+(planned?success('Dein Plan stimmt!','18 Töpfe für uns, 6 für die Nachbarn.')+'<p>Wähle für unser Beet die passenden Schalen mit je sechs Töpfen aus.</p><div class="plate"></div><p id="count"></p>':'<label>Für das Beet<input id="a" type="number" inputmode="numeric"></label><label>Für die Nachbarn<input id="b" type="number" inputmode="numeric"></label>'),[[planned?'Einpflanzen':'Plan prüfen',()=>{
 if(!planned){
 if($('a').value.trim()!=='18'||$('b').value.trim()!=='6'){$('feedback').textContent='Ein Viertel bleibt übrig. Teile 24 zuerst durch vier, dann nimm drei dieser Gruppen.';s.draft.h=1;save();return}
 s.draft.plan=true;save();tone(784);lesson();return}
 if(s.chosen.length!==3){$('feedback').textContent='Vergleiche die gewählte Menge mit den geplanten 18 Töpfen.';return}
 advance()}]])
 if(planned){
 function count(){$('count').textContent='Beet · '+s.chosen.length*6+'   /   Nachbargruppe · '+(24-s.chosen.length*6)}
 for(let i=0;i<4;i++){let b=document.createElement('button');b.style.backgroundImage='url('+sprites[14].toDataURL()+')';b.setAttribute('aria-label','Schale '+(i+1)+' mit sechs Töpfen');b.setAttribute('aria-pressed',s.chosen.includes(i));b.onclick=()=>{$('feedback').textContent='';s.chosen=s.chosen.includes(i)?s.chosen.filter(x=>x!==i):[...s.chosen,i];b.setAttribute('aria-pressed',s.chosen.includes(i));save();count();tone(440)};box.querySelector('.plate').append(b)}count()
 }else for(let id of ['a','b']){$(id).value=s.draft[id]||'';$(id).oninput=()=>{s.draft[id]=$(id).value;save()}}
 break}
 case 5:show('Mila · Naschgarten','Die ersten Erdbeeren',success('Richtig aufgeteilt!','Drei von vier Schalen sind im Beet.')+'<img class="portrait" src="'+sprites[13].toDataURL()+'"><p>„Wir haben drei Schalen eingepflanzt. Die vierte bringe ich gleich rüber!“</p><div class="sum">24 ÷ 4 = 6 &nbsp; → &nbsp; 3 × 6 = 18</div><p>18 Pflanzen wachsen im Beet. 6 bleiben für die Nachbargruppe.</p>',[['Zum Beet',()=>{done();route(903,650,()=>{focusBed=true;flip=false;face=1})}]]);break}
}
function visit(i){
 if(i<2)return lesson()
 let [name,text]=[['Kita Lindenhain','Die Gummistiefel trocknen auf der Veranda. Mila ist draußen am Erdbeerbeet.'],['Im Gewächshaus','Hier haben wir die Jungpflanzen vorgezogen. Jede Schale fasst sechs Töpfe.'],['Unter der Linde','Auf der runden Bank ist noch ein Platz im Schatten frei.'],['Frühstücksplatz','Von hier kannst du die Erdbeeren sehen. Bald kommt die Nachbargruppe zum Frühstück.'],['Am Bach','Unter der Brücke blitzt ein kleiner Fisch auf.']][i-2]
 show('Lindenhain',name,'<p>'+text+'</p>',[['Zurück',done,'quiet'],['Zu Mila',()=>{done();go(0)}]])
}
function init(){
 $('close').onclick=done;panel.onclose=save
 $('quest').onclick=()=>{if(ready)s.step?lesson():go(0)}
 $('map').onclick=()=>{if(!ready)return;show('Lindenhain','Wohin möchtest du?','<p>Tippe auf einen Ort oder laufe mit WASD oder den Pfeiltasten. Mit E untersuchst du den nächsten Ort.</p>',zones.map(([n],i)=>[n,()=>{done();go(i)},i?'quiet':'go']))}
 $('options').onclick=()=>{
 show('Project Bloom','Einstellungen',['Musik','Effekte'].map((l,i)=>'<label>'+l+'<input type="range" min="0" max="100" id="vol'+i+'"></label>').join('')+'<p>'+(fail?'Speichern ist gesperrt.':'Dein Fortschritt bleibt in diesem Browser, sofern lokales Speichern erlaubt ist.')+'</p>',[['Neustart',()=>show('Neustart','Garten zurücksetzen?','<p>Alle Eingaben, Pflanzen und Fortschritte dieser Gartenprobe werden gelöscht.</p>',[['Abbrechen',done,'quiet'],['Zurücksetzen',()=>{focusBed=false;s=structuredClone(defaults);face=1;flip=false;caption();done()}]]),'quiet'],['Fertig',done]])
 ;['music','sound'].forEach((n,i)=>{let a=$('vol'+i);a.value=s[n]*100;a.oninput=()=>{s[n]=+a.value/100;save()};a.onchange=()=>tone(523,.16,.5,i===0)})}
}
