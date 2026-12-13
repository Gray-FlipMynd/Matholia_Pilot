import {soupStatus,plantSoup,checkSoup} from '../core/soup'
import {serveSoup} from '../garden/kitaKitchen'
import {sprite} from './Summer'
import {saveState} from '../core/state'

export function soupLabel(state){
 const {lp,inBasket,ready,ripe}=soupStatus(state)
 if(ready)return 'Mit Frau Kaya kochen →'
 if(!state.soup&&inBasket<6)return 'Mit Frau Kaya pflanzen →'
 return Math.min(lp,4)+'/4 LP · '+inBasket+'/6 Karotten'+(ripe?' · '+ripe+' reif':'')
}

export function kitchen(talk,state,actions,reward){
 const {lp,inBasket,ready,need,empty,ripe,plants}=soupStatus(state)
 const done=state.soup==='served'
 const start=!state.soup&&inBasket<6
 const seed=start&&empty.length>=need
 const harvest=ripe>0&&inBasket<6
 const dry=plants.some(p=>!p.moisture&&p.stage<4)
 const line=done?'Sami hat sogar die letzte Schüssel mit Brot ausgewischt. Schau mal, die Suppe dampft noch auf dem Tisch!':
 ready?'Mein Rezept reicht für 6 Kinder. Heute essen 18 mit. Wie viel kommt in den Topf?':
 seed?'Wir kochen für 18 Kinder. '+(need?'Ich habe noch Saatgut für '+need+' Karotten. ':'')+'Ich fülle deine Kanne auf. Gieße die trockenen Karotten. Einmal Gießen reicht für drei richtige Lösungen.':
 start?'Im Startbeet fehlen noch '+(need-empty.length)+' freie Plätze. Ernte zuerst ein paar Pflanzen.':
 harvest?'Die Karotten sind reif! Tippe sie im Beet an, um sie in den Korb zu legen.':
 need?'Uns fehlen noch '+need+' Karotten. Säe im Garten nach und gieße die neuen Pflanzen.':
 dry&&inBasket<6?'Die Erde ist trocken. Gieße die Karotten, damit sie weiterwachsen.':
 inBasket<6?'Mit jeder richtigen Lösung wachsen die Karotten eine Stufe.':'Die Zutaten sind da. Ab 4 Lernpunkten kochen wir zusammen.'
 const garden=done||dry&&inBasket<6||harvest||start&&!seed||need&&!seed
 talk.innerHTML=`<div class="visitTop"><div class="visitArt">${sprite('kaya')}</div><div><small>Mittag am Teich</small><h2 id="speakerName">Frau Kaya</h2></div><button aria-label="Schließen" data-close>×</button></div>
 <p>${line}</p>
 ${ready?`<form class="kettle"><b>6 Kinder · 2 Karotten · 400 ml Brühe</b>
 <div class="pot" aria-hidden="true"><div></div><span></span></div>
 <label>Karotten <output></output><input type="range" min="0" max="12" value="2" name="roots"></label>
 <label>Brühe <output></output><input type="range" min="0" max="2000" step="100" value="400" name="liquid"></label>
 <div role="status"></div><div class="visitActions"><button>Für 18 servieren</button></div></form>`:
 `<p class="soupStats">${done?reward?'Serviert · +'+reward.totalSun+' ☀ · +'+reward.rewardWater+' 💧 · '+reward.newHearts+'/5 ♥':'18 Portionen serviert':Math.min(lp,4)+'/4 Lernpunkte · '+inBasket+'/6 Karotten im Korb'}</p>
 <div class="visitActions"><button data-next>${seed?need?'Zusammen säen':'Kanne auffüllen':garden?'Zum Garten':'Zum Lernweg'} →</button></div>`}`
 talk.querySelector('[data-close]').onclick=()=>talk.close()
 if(!talk.open)talk.showModal()
 talk.scrollTop=0
 if(!ready){
  talk.querySelector('[data-next]').onclick=()=>{
   talk.close()
   if(seed){plantSoup(state);saveState(state);actions.refresh()}
   if(seed||garden)actions.home()
   else actions.learn()
  }
  return
 }
 const form=talk.querySelector('form'),{roots,liquid}=form.elements
 form.oninput=()=>{
  const [a,b]=form.querySelectorAll('output')
  a.value=roots.value;b.value=liquid.value+' ml'
  form.querySelector('.pot div').style.height=liquid.value/20+'%'
  form.querySelector('.pot span').innerHTML='<i></i>'.repeat(+roots.value)
  form.querySelector('[role=status]').textContent=''
 }
 form.oninput()
 form.onsubmit=e=>{
  e.preventDefault()
  const a=+roots.value,b=+liquid.value,err=checkSoup(state,a,b)
  if(err){form.querySelector('[role=status]').textContent=err;return}
  const payout=serveSoup(state,a,b)
  if(payout){actions.refresh();kitchen(talk,state,actions,payout)}
 }
}
