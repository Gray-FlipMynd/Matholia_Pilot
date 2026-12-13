import type {SaveState} from '../types'
import {done} from './year.ts'

// The harvest choice also sets the colour of the flowers on the bridge.
export type HarvestChoice='berry'|'honey'
export const dinners=[
 {at:1,title:'Apfelfest',story:'Mila hat das Kompott fertig. Wir legen Obst und Gemüse zum Knabbern dazu.',ask:'Vier Kinder teilen sich einen Teller. Wie viele Teller brauchen 20 Kinder?',unit:'Teller',answer:5,hint:'Bilde Gruppen von je vier Kindern.'},
 {at:6,title:'Lichterabend',story:'Nora stellt Laternen auf das Fensterbrett. Wir decken die Tische im warmen Licht.',ask:'An vier Tischen sitzen je sechs Kinder. Ein Viertel hilft beim Servieren. Wie viele helfen?',unit:'Kinder',answer:6,hint:'Berechne zuerst die Gesamtzahl. Teile sie dann durch vier.'},
 {at:11,title:'Blütenbrunch',story:'Sami bringt den ersten Blumenstrauß auf die Terrasse. Wir bereiten das Buffet vor.',ask:'Ein Tisch ist 2 m lang und 80 cm breit. Wie groß ist seine Fläche in Quadratmetern?',unit:'m²',answer:1.6,hint:'Rechne die 80 cm in Meter um. Multipliziere Länge und Breite.'},
 {at:16,title:'Sommerpicknick',story:'Frau Kaya packt den Korb für den Ausflug. Die Kinder stimmen über den Nachtisch ab.',ask:'15 von 20 Kindern wünschen sich Obstsalat. Wie viel Prozent sind das?',unit:'%',answer:75,hint:'Erweitere den Bruch mit dem Nenner 20 auf Hundertstel.'}
]
export const produce={berry:{id:'strawberry',label:'Erdbeeren'},honey:{id:'carrot',label:'Karotten'}}
export function readDinners(data:unknown,completed:number):HarvestChoice[]{
 const out:HarvestChoice[]=[]
 if(Array.isArray(data))for(const v of data){
  if((v!=='berry'&&v!=='honey')||out.length>=dinners.length||completed<dinners[out.length].at)break
  out.push(v)
 }
 return out
}
export function nextDinner(s:SaveState){
 const index=s.dinners?.length??0,item=dinners[index],completed=s.year?done(s.year):0
 return {index,item,completed,open:!!item&&completed>=item.at}
}
export function serveDinner(s:SaveState,index:number,choice:HarvestChoice,value:string){
 const next=nextDinner(s)
 if(!next.open||index!==next.index)return 'Dieser Tisch ist schon gedeckt oder noch nicht frei.'
 if(choice!=='berry'&&choice!=='honey')return 'Wähle deine Ernte.'
 const id=produce[choice].id,b=s.farm32.basket
 if(!(b[id]>=2))return 'Ernte zuerst zwei '+produce[choice].label+'.'
 if(!/^\d{1,5}([.,]\d{1,3})?$/.test(value.trim()))return 'Gib eine Zahl ein.'
 if(Number(value.replace(',','.'))!==next.item.answer)return next.item.hint
 b[id]-=2;if(!b[id])delete b[id]
 s.dinners??=[]
 s.dinners.push(choice)
 return ''
}
