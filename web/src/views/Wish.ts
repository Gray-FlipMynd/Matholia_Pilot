import {harvestArt} from '../garden/HarvestArt'
import {wishStatus,type Wish} from '../core/wishes'
import type {SaveState} from '../types'

const icons=new Map<string,string>()
function wishIcon(w:Wish){
 if(!icons.has(w.crop)){
  const icon=document.createElement('canvas')
  icon.width=icon.height=84
  icon.getContext('2d')!.drawImage(harvestArt('crop_'+w.crop+'_4')!,0,0,84,84)
  icons.set(w.crop,icon.toDataURL())
 }
 return '<img alt="" width="42" height="42" src="'+icons.get(w.crop)+'">'
}
export function gardenWish(st:SaveState,li:number,place:'garden'|'mission'|'lesson'){
 const w=wishStatus(st,li)
 if(!w||!st.levels[li].stars.some(Boolean))return ''
 if(w.shared)return place==='mission'?'<div class="wishLine">'+wishIcon(w)+'<span><b>'+w.title+'</b>'+w.who+' · „'+w.memory+'“</span></div>':''
 const garden=place==='garden'
 const actions={
  seed:garden?'Saat wählen':'Zum Beet',water:garden?'Gießkanne wählen':'Gießen',grow:'Wächst mit jeder richtigen Lösung',
  harvest:garden?'Reife Pflanzen antippen':w.ripe+' reif · Jetzt ernten',wait:'Bereit für den Abschluss',give:'2 '+w.label+' zu '+w.who+' bringen'
 }
 const clickable=w.action!=='wait'&&w.action!=='grow'&&!(garden&&w.action==='harvest')
 const head=w.action==='give'?w.title:w.who+' · '+Math.min(2,w.count)+'/2 '+w.label+' im Korb'
 const tag=clickable?'button':'div'
 return '<'+tag+' class="wishLine" '+(clickable?'type="button" data-wish="'+li+'"':'')+'>'+wishIcon(w)+'<span><b>'+head+'</b>'+actions[w.action]+(clickable?' →':'')+'</span></'+tag+'>'
}
