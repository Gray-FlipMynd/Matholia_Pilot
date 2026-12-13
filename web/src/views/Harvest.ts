import {nextDinner,produce,serveDinner,type HarvestChoice} from '../core/harvest.ts'
import {steps} from '../core/day.ts'
import {saveState,levelLP,totalLP,appliedLP,logMilestone,advanceWateredCrops,recordTodayStat,markActiveDay,LVL_PASS,formatDateDE,todayKey} from '../core/state.ts'
import {projects,done} from '../core/year.ts'
import {harvestArt} from '../garden/HarvestArt.ts'
import {playSfx} from '../core/audio'
import type {SaveState} from '../types'

type Callbacks={home:()=>void,refresh:()=>void,dinner:()=>void}
function present(dialog:HTMLDialogElement,title:string,html:string){
 dialog.setAttribute('aria-labelledby','speakerName')
 dialog.innerHTML=`<div class="visitTop"><h2 id="speakerName">${title}</h2><button aria-label="Schließen" data-close>×</button></div><div class="harvestPanel">${html}</div>`
 dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
export function feast(dialog:HTMLDialogElement,s:SaveState,actions:Callbacks){
 const {index,item,open}=nextDinner(s)
 if(!open)return
 const b=s.farm32.basket
 const choices:HarvestChoice[]=['berry','honey']
 const first=choices.find(v=>b[produce[v].id]>=2)
 present(dialog,item.title,`<p>${item.story}</p>
 <form><fieldset><legend>Was kommt auf den Tisch?</legend><div class="fruitChoices">${choices.map(v=>{
  const {id,label}=produce[v],amount=b[id]||0
  return `<label><input type="radio" name="fruit" value="${v}" ${amount<2?'disabled':v===first?'checked':''}><img src="${harvestArt('crop_'+id+'_4')!.toDataURL()}" alt="">${label}<small>${amount} im Korb</small></label>`
 }).join('')}</div></fieldset>
 ${first?`<p>Du verwendest zwei Stück. Ihre Farbe bestimmt die Blüten an der Brücke.</p>
 <label>${item.ask}<span class="harvestValue"><input name="amount" inputmode="decimal" autocomplete="off" required>${item.unit}</span></label>
 <p role="status"></p><button class="dayMain">Tisch decken</button>`:`<p>Ernte zwei Karotten oder zwei Erdbeeren. Deine Einladung bleibt erhalten.</p><button class="dayMain" type="button" data-home>Zum Beet →</button>`}</form>`)
 const home=()=>{dialog.close();actions.home()}
 if(!first){dialog.querySelector<HTMLButtonElement>('[data-home]')!.onclick=home;return}
 const form=dialog.querySelector('form')!
 form.onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(form)
  const error=serveDinner(s,index,data.get('fruit') as HarvestChoice,String(data.get('amount')))
  if(error){form.querySelector('[role=status]')!.textContent=error;return}
  markActiveDay(s);advanceWateredCrops(s);recordTodayStat(s,{tasks:1})
  logMilestone(s,'🌼',item.title+' · Blumen für die Brücke')
  saveState(s);actions.refresh();playSfx('win')
  const last=nextDinner(s).item
  present(dialog,item.title,`<p>${['Mila trägt die letzte Schale zum Steg. „Ich hab zwei Blüten für die Brücke übrig!“','Nora zündet die Laternen an. Am Bach blüht jetzt auch die andere Seite.','Sami hat einen zweiten Kasten auf der linken Seite bepflanzt.','Frau Kaya klappt den Korb zu. „Jetzt blühen beide Ufer!“'][index]}</p>
   <p>${last?'Nächstes Fest · '+last.title+(nextDinner(s).open?' ist bereit.':' ab '+last.at+' abgeschlossenen Kita-Aufträgen.'):done(s.year!)===21?'Euer Lichterbogen leuchtet!':'Schließe alle 21 Kita-Aufträge für den Lichterbogen ab.'}</p>
   <button class="dayMain">Zur Brücke →</button>`)
  dialog.querySelector<HTMLButtonElement>('.dayMain')!.onclick=home
 }
}
export function progress(dialog:HTMLDialogElement,s:SaveState,actions:Callbacks){
 const {item,completed,open}=nextDinner(s)
 const y=s.year!,d=s.dayStory!,total=totalLP(s),practice=appliedLP(s)
 const rows=projects.map(([,topic],i)=>{
  const lp=levelLP(s,i),chapter=y.chapters[i],pending=s.farm32.retryQueue.filter(v=>v.li===i).length
  if(!lp&&!pending&&!chapter.steps.length&&!s.levels[i].seen)return ''
  return `<tr><th>${topic}</th><td>${lp}/15</td><td>${chapter.steps.length}/3</td><td>${pending}</td></tr>`
 }).join('')
 const practiceNext=d.results.findIndex((v,i)=>v==='guided'&&!s.transfer?.[i])
 present(dialog,'Mein Lernstand',`<p class="tally"><b>${total} ${total===1?"Lernpunkt":"Lernpunkte"}</b><br>${total-practice} im Lernweg · ${practice} aus dem Praxistag</p>
 <p>Für deinen Garten zählen alle LP. Im Lernweg öffnen 1, 4 und 8 LP des jeweiligen Levels die drei Auftragsschritte.</p>
 <h3>Kita-Jahr · ${completed}/21 Aufträge</h3>
 ${open?`<button class="dayMain" data-feast>${item.title} mit Frau Kaya →</button>`:`<p>${item?item.title+(item.at===1?' nach dem ersten Kita-Auftrag.':' ab '+item.at+' abgeschlossenen Aufträgen.'):completed===21?'Der Lichterbogen ist fertig.':'Noch '+(21-completed)+' Aufträge bis zum Lichterbogen.'}</p>`}
 <h3>Dreisatz · ${practice}/3</h3>
 ${d.results.map((r,i)=>`<p>${steps[i].title}<br><b>${r==='solo'?'Selbstständig':s.transfer?.[i]?'Mit Hilfe · Folgeaufgabe gelöst':'Mit Hilfe oder Korrektur'}</b></p>`).join('')}
 ${practiceNext>=0?'<button class="dayMain" data-transfer>Mit neuen Zahlen üben →</button>':''}
 <details class="learningRecord"><summary>Übersicht für die Lehrkraft</summary>
 <p>Stand vom ${formatDateDE(todayKey())} · ${s.levels.filter((_,i)=>levelLP(s,i)>=LVL_PASS).length} von 21 Levelzielen erreicht. Je Level sind ${LVL_PASS} LP nötig.</p>
 ${rows?`<table><thead><tr><th>Thema</th><th>LP</th><th>Schritte</th><th>Üben</th></tr></thead><tbody>${rows}</tbody></table>
 <p>„Üben“ zählt offene Wiederholungen im Lernweg.</p>`:'<p>Noch kein Level bearbeitet.</p>'}
 <button class="dayQuiet" data-print>Drucken / PDF</button></details>`)
 const btn=(key:string,fn:()=>void)=>{const a=dialog.querySelector<HTMLButtonElement>('[data-'+key+']');if(a)a.onclick=fn}
 btn('feast',()=>{dialog.close();actions.dinner()})
 btn('print',()=>window.print())
 btn('transfer',()=>transfer(dialog,s,practiceNext,actions))
}
function transfer(dialog:HTMLDialogElement,s:SaveState,i:number,actions:Callbacks){
 const q=[
  ['Für 8 Kinder brauchen wir 320 g Joghurt. Wie viel brauchen 12 Kinder?',480,'g','Teile die Menge durch 8. Multipliziere dann mit 12.'],
  ['Für vier Töpfe reichen 14 Liter Erde. Wie viel brauchen sechs Töpfe?',21,'Liter','Rechne erst aus, wie viele Liter in einen Topf passen.'],
  ['Zehn Gläser brauchen 750 ml Apfelsaft. Wie viel brauchst du für vier Gläser?',300,'ml','Vier Gläser brauchen weniger Saft. Bestimme zuerst die Menge für ein Glas.']
 ] as const
 const [ask,result,unit,hint]=q[i]
 present(dialog,'Noch einmal selbst',`<form><p>${steps[i].title} · Übung ohne zusätzliche LP</p><label>${ask}<span class="harvestValue"><input inputmode="decimal" name="answer" required>${unit}</span></label><p role="status"></p><button class="dayMain">Prüfen</button></form>`)
 const f=dialog.querySelector('form')!
 f.onsubmit=e=>{
  e.preventDefault()
  const raw=String(new FormData(f).get('answer')).trim()
  if(!/^\d+([.,]\d+)?$/.test(raw)||Number(raw.replace(',','.'))!==result){f.querySelector('[role=status]')!.textContent=hint;return}
  if(s.transfer?.[i])return
  s.transfer??=steps.map(()=>false)
  s.transfer[i]=true
  markActiveDay(s);advanceWateredCrops(s);recordTodayStat(s,{tasks:1});saveState(s);actions.refresh();playSfx('win')
  present(dialog,'Geschafft!',`<p>${result} ${unit} stimmt. Die Folgeaufgabe ist jetzt in deinem Lernstand vermerkt.</p><button class="dayMain">Zum Lernstand</button>`)
  dialog.querySelector<HTMLButtonElement>('button.dayMain')!.onclick=()=>progress(dialog,s,actions)
 }
}
