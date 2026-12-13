import type {SaveState} from '../types'
type Result='solo'|'guided'
export type Day={results:Result[],draft:string[],help:boolean,cloth:'berry'|'sage'|'honey'}
type Measure={name:string,amount:number,unit:string,step:number}
type Activity={
  person:'nora'|'mila'|'sami',title:string,when:string,story:string,
  from:number,to:number,group:string,items:Measure[],hint:string,after:string,proof:string
}
export const steps:Activity[]=[
 {person:'nora',title:'Frühstück für 18',when:'Am Morgen',
 story:'Die Nachbargruppe isst mit! Mein Rezept reicht für zwölf Kinder. Wie viel brauchen wir für alle 18?',
 from:12,to:18,group:'Kinder',items:[
 {name:'Äpfel',amount:4,unit:'Stück',step:1},
 {name:'Joghurt',amount:600,unit:'g',step:50},
 {name:'Haferflocken',amount:240,unit:'g',step:20}],
 hint:'Teile das Rezept in zwei gleich große Portionen für je sechs Kinder. Für 18 Kinder brauchst du drei solche Portionen.',
 after:'Der Tisch am Teich ist gedeckt. Mila stellt für die Gäste noch sechs Schalen dazu.',
 proof:'18 sind anderthalbmal so viele wie 12. Jede Zutat brauchst du also einmal ganz und einmal zur Hälfte.'},
 {person:'sami',title:'Sami pflanzt Minze',when:'Im Garten',
 story:'Drei gleiche Töpfe fassen zusammen 9 Liter Erde. Wie viel Erde brauche ich für fünf solche Töpfe?',
 from:3,to:5,group:'Töpfe',items:[{name:'Erde',amount:9,unit:'l',step:1}],
 hint:'Verteile erst die neun Liter gleichmäßig auf die drei Töpfe. Wie viel passt in einen Topf?',
 after:'Fünf Minztöpfe stehen links am Zaun. Ein paar Blätter kommen heute in die Schorle.',
 proof:'9 l geteilt durch 3 ergibt 3 l pro Topf. Für 5 Töpfe sind das 15 l.'},
 {person:'mila',title:'Die letzte Karaffe',when:'Am Nachmittag',
 story:'Für 8 Gläser Minzschorle nehmen wir 600 ml Apfelsaft. Heute fülle ich nur 6 Gläser. Wie viel Saft brauche ich bei gleichem Mischverhältnis?',
 from:8,to:6,group:'Gläser',items:[{name:'Apfelsaft',amount:600,unit:'ml',step:25}],
 hint:'Wie viel Apfelsaft ist in einem Glas? Teile zuerst durch acht. Für sechs Gläser brauchst du weniger als vorher.',
 after:'Mila schenkt die letzte Schorle ein. Auf dem Tisch steht jetzt eure Karaffe.',
 proof:'600 ml geteilt durch 8 ergibt 75 ml pro Glas. Für 6 Gläser brauchst du 450 ml.'}
]
const numeric=/^\d{1,6}(?:[.,]\d{1,3})?$/
export function readDay(raw:unknown):Day{
 const v=(raw||{}) as Partial<Day>, results:Result[]=[]
 if(Array.isArray(v.results))for(const r of v.results.slice(0,steps.length)){
   if(r!=='solo'&&r!=='guided')break
   results.push(r)
 }
 const draft=Array.isArray(v.draft)?v.draft.slice(0,steps[results.length]?.items.length||0)
  .map(val=>typeof val==='string'&&/^\d{0,6}([.,]\d{0,3})?$/.test(val)?val:''):[]
 while(draft.length&&!draft.at(-1))draft.pop()
 return {results,draft,help:v.help===true&&results.length<steps.length,cloth:v.cloth==='sage'||v.cloth==='honey'?v.cloth:'berry'}
}
type Review={kind:'right'}|{kind:'empty'|'error',at:number,message:string}
export function assess(a:Activity,values:string[]):Review{
 const missing=a.items.findIndex((_,i)=>!values[i]?.trim())
 if(missing>=0)return {kind:'empty',at:missing,message:'Trage noch die fehlende Menge ein.'}
 for(const [at,item] of a.items.entries()){
  const raw=values[at].trim(),x=Number(raw.replace(',','.'))
  if(!numeric.test(raw))return {kind:'error',at,message:'Gib die Menge als Zahl ein. Ein Dezimalkomma ist erlaubt.'}
  if(x*a.from===item.amount*a.to)continue
  let reason='Wie viel brauchst du für eine einzige Portion?'
  if(x===item.amount+a.to-a.from)reason='Du hast die Anzahl und die Menge um denselben Wert verändert. Die Menge pro '+(a.group==='Kinder'?'Kind':a.group==='Töpfe'?'Topf':'Glas')+' soll gleich bleiben.'
  else if(x===item.amount/a.from)reason='Das ist die Menge für eine Portion. Wie viel brauchst du für alle '+a.to+'?'
  else if(a.to<a.from&&x>=item.amount)reason='Für weniger Gläser brauchst du auch weniger Saft.'
  else if(item.unit==='ml'&&x<1)reason='Prüfe die Einheit. Hier sind Milliliter gefragt.'
  else if(at>0)reason='Übertrage das Verhältnis der Kinderzahlen auch auf diese Zutat.'
  return {kind:'error',at,message:item.name+' · '+reason}
 }
 return {kind:'right'}
}
export function submitDay(state:SaveState,index:number,values:string[]):Review|{kind:'stale'}{
 const d=state.dayStory
 if(!d||index!==d.results.length||!steps[index])return {kind:'stale'}
 const r=assess(steps[index],values)
 if(r.kind==='right'){
  d.results.push(d.help?'guided':'solo')
  d.help=false;d.draft=[]
 }else if(r.kind==='error')d.help=true
 return r
}
