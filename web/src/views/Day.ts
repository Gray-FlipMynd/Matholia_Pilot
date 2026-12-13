import {steps,submitDay,type Day} from '../core/day'
import {totalLP,advanceWateredCrops,logMilestone,markActiveDay,recordTodayStat,saveState} from '../core/state'
import {playSfx} from '../core/audio'
import type {SaveState} from '../types'
import {drawActor} from '../garden/Residents'
import {scene,measure} from '../garden/DayArt'
import './day.css'

type Actions={progress:()=>void,visit:()=>void,garden:()=>void,study:()=>void,refresh:()=>void}
const cloth={berry:'Erdbeere',sage:'Minze',honey:'Honig'}
const names={mila:'Mila',sami:'Sami',nora:'Nora'}
export function dayView(host:HTMLElement,s:SaveState,actions:Actions){
 const d=s.dayStory!
 function get<T extends HTMLElement=HTMLElement>(id:string){return host.querySelector<T>('#day-'+id)!}
 function frame(i:number,title:string,body:string){
  const a=steps[i]
  host.innerHTML=`<article class="kitaDay"><div class="dayTop"><span>${a.when} · ${i+1} / 3</span><button id="day-home">Zum Hof</button></div>
    <canvas width="960" height="296" aria-label="Nora, Sami und Mila am Frühstückstisch"></canvas>
    <h2>${title}</h2>${body}</article>`
  scene(host.querySelector('canvas')!,d,i,drawActor)
  get('home').onclick=actions.garden
  const side=host.closest('.pxSide');if(side)side.scrollTop=0
  if(innerWidth<=880)window.scrollTo(0,0)
 }
 function recap(){
  frame(2,'Unser Tag am Teich',`<p class="dayReceipt">3 von 3 Praxis-LP · Dreisatz</p>
   <p>${s.soup==='served'?'Frau Kaya hat die Suppe serviert.':totalLP(s)<4?'Noch ein Lernpunkt im Lernweg und sechs Karotten im Korb, dann kochst du mit Frau Kaya.':'Frau Kaya braucht sechs Karotten im Korb für die Suppe.'}</p>
   <p>Welche Decke soll auf dem Tisch am Teich bleiben?</p>
   <div class="fabrics">${Object.entries(cloth).map(([id,name])=>`<button data-cloth="${id}" aria-pressed="${d.cloth===id}">${name}</button>`).join('')}</div>
   <section class="dayReport"><b>Dein Dreisatz heute</b>${steps.map((a,i)=>`<details><summary>${a.title} · ${d.results[i]==='solo'?'ohne Hilfe':'mit Hilfe'}</summary><p>${a.proof}</p></details>`).join('')}</section>
   <button id="day-back" class="dayMain">Tisch im Garten ansehen →</button><button id="day-study" class="dayQuiet">Weiter zum Lernweg</button>
   ${d.results.some((v,i)=>v==='guided'&&!s.transfer?.[i])?'<button id="day-review" class="dayQuiet">Lernstand und Folgeaufgabe</button>':''}`)
  host.querySelectorAll<HTMLButtonElement>('[data-cloth]').forEach(b=>b.onclick=()=>{
    d.cloth=b.dataset.cloth as Day['cloth'];saveState(s)
    host.querySelectorAll('[data-cloth]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)))
    scene(host.querySelector('canvas')!,d,2,drawActor);playSfx('seed')
  })
  get('back').onclick=actions.garden;get('study').onclick=actions.study
  if(get('review'))get('review').onclick=actions.progress
 }
 function task(){
  const i=d.results.length
  if(i===steps.length)return recap()
  const a=steps[i]
  frame(i,a.title,`<p><b>${names[a.person]}</b> „${a.story}“</p>
  <form id="day-form" novalidate>
    <div class="dayLine dayLabels"><span>Menge</span><span>${a.from} ${a.group}</span><span>${a.to} ${a.group}</span></div>
    ${a.items.map((v,j)=>`<div class="dayLine"><button class="dayPick" type="button" data-pick="${j}" aria-label="${v.name} mit Regler abmessen">${v.name}</button><span>${v.amount} ${v.unit}</span>
      <label class="dayInput"><input inputmode="decimal" autocomplete="off" maxlength="10" id="day-v${j}" aria-label="${v.name} in ${v.unit} für ${a.to} ${a.group}" placeholder="?"><small>${v.unit}</small></label></div>`).join('')}
    <label class="measure" for="day-range"><span id="day-caption"></span><output id="day-count"></output></label>
    <input id="day-range" type="range" min="0">
    <div id="day-note" role="status"></div>
    <button class="dayMain" type="submit">${['Frühstück anrichten','Töpfe füllen','Schorle mischen'][i]} →</button>
    <button class="dayQuiet" id="day-help" type="button">Zeig mir einen Ansatz</button>
  </form>`)
  const slider=get<HTMLInputElement>('range'), note=get('note')
  const fields=a.items.map((_,j)=>get<HTMLInputElement>('v'+j))
  let active=0
  function select(j:number){
    active=j
    const v=a.items[j],raw=fields[j].value
    slider.step=String(v.step);slider.max=String(v.amount*2);slider.value=raw.replace(',','.')||'0'
    const canvas=host.querySelector('canvas')!
    scene(canvas,d,i,drawActor)
    const amount=Number(raw.replace(',','.'))
    measure(canvas,i,j,Number.isFinite(amount)?amount:0,Number(slider.max))
    get('caption').textContent=v.name+' abmessen'
    get('count').textContent=(raw||'–')+' '+v.unit
    slider.setAttribute('aria-label',v.name+' in '+v.unit)
    host.querySelectorAll(".dayPick").forEach((b,k)=>b.setAttribute("aria-pressed",String(j===k)))
    fields.forEach((f,k)=>f.parentElement!.classList.toggle('measuring',j===k))
  }
  function edit(j:number){
    fields[j].removeAttribute('aria-invalid')
    note.textContent='';d.draft=fields.map(f=>f.value.trim());saveState(s);select(j)
  }
  fields.forEach((field,j)=>{
    field.value=d.draft[j]||''
    field.onfocus=field.onclick=()=>select(j)
    host.querySelector<HTMLButtonElement>(`[data-pick="${j}"]`)!.onclick=()=>select(j)
    field.oninput=()=>edit(j)
  })
  select(Math.max(0,fields.findIndex(f=>!f.value)))
  slider.oninput=()=>{fields[active].value=slider.value;edit(active)}
  get('help').onclick=()=>{d.help=true;saveState(s);note.textContent=a.hint}
  get('form').onsubmit=e=>{
   e.preventDefault()
   if(!host.contains(e.currentTarget as Node))return
   const result=submitDay(s,i,fields.map(f=>f.value))
   if(result.kind==='stale')return
   if(result.kind!=='right'){
     const f=fields[result.at];f.setAttribute('aria-invalid','true')
     select(result.at);note.textContent=result.message;f.focus();saveState(s);return
   }
   markActiveDay(s)
   const {grew,rainWatered}=advanceWateredCrops(s)
   recordTodayStat(s,{tasks:1})
   logMilestone(s,'🌿',a.title+' · '+(d.results[i]==='solo'?'ohne Hilfe':'mit Hilfe'))
   saveState(s);actions.refresh();playSfx('win')
   const amounts=a.items.map(v=>v.amount*a.to/a.from+' '+(v.unit==='Stück'?v.name:v.unit+' '+v.name)).join(' · ')
   frame(i,['Alle am Tisch!','Die Minze ist gepflanzt!','Zum Wohl!'][i],`
    <p class="dayReceipt">+1 Praxis-LP · ${d.results.length} von 3</p>
    <p>${amounts}</p>${totalLP(s)===1?'<p>Die ersten Sonnenblumen stehen neben der Kita.</p>':''}<p>${a.after}</p>
    <p class="dayProof">${a.proof}</p>
    ${grew?`<p>Im Garten gewachsen · ${grew} ${grew===1?'Pflanze':'Pflanzen'}</p>`:''}
    ${rainWatered?'<p>Regen hat die Beete wieder auf drei Tropfen aufgefüllt.</p>':''}
    <button class="dayMain" id="day-next">${['Mit Sami in den Garten','Mila wartet am Teich','Tischdecke aussuchen'][i]} →</button>
    <button class="dayQuiet" id="day-look">Im Hof ansehen</button>`)
   get('next').onclick=i<2?actions.visit:task;get('look').onclick=actions.garden
  }
 }
 task()
}
