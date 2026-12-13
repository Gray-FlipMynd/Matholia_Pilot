import type {SaveState} from '../types'
import {totalLP} from './state.ts'

export function soupStatus(s:SaveState){
 const farm=s.farm32, inBasket=farm.basket.carrot||0
 const plants=Object.values(farm.plots).filter(p=>p.cropId==='carrot')
 const ripe=plants.filter(p=>p.stage===4).length
 const need=Math.max(0,6-inBasket-plants.length)
 const empty:string[]=[]
 for(let y=6;y<=8;y++)for(let x=2;x<=5;x++){
  const key=x+','+y
  if(!farm.plots[key]?.cropId&&!farm.decos[key])empty.push(key)
 }
 const lp=totalLP(s)
 return {inBasket,lp,ripe,need,empty,plants,ready:lp>=4&&inBasket>=6&&s.soup!=='served'}
}
export function plantSoup(s:SaveState){
 const {need,empty}=soupStatus(s)
 if(s.soup==='served'||s.soup==='planted'||empty.length<need)return false
 for(const key of empty.slice(0,need)){
  const moisture=s.farm32.weather==='rain'?3:s.farm32.plots[key]?.moisture||0
  s.farm32.plots[key]={tilled:true,cropId:'carrot',stage:1,moisture}
 }
 const dry=soupStatus(s).plants.filter(p=>!p.moisture&&p.stage<4).length
 s.water=Math.max(s.water,Math.min(6,dry))
 s.soup='planted'
 return true
}
export function checkSoup(s:SaveState,carrots:number,broth:number){
 if(!soupStatus(s).ready)return 'Für den Topf fehlen noch Zutaten oder Lernpunkte.'
 if(carrots!==6)return 'Teile die 18 Kinder in Sechsergruppen. Jede Gruppe braucht zwei Karotten.'
 if(broth!==1200)return 'Für jede Sechsergruppe brauchst du 400 ml. Addiere die Mengen der Gruppen.'
 return ''
}
