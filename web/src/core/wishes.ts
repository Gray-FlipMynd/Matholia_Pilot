import type {SaveState} from '../types'
import {projects} from './year.ts'

export const wishes=[
 {level:0,crop:'strawberry',label:'Erdbeeren',title:'Lieblingskompott',
  ask:'Hast du zwei Erdbeeren für mein Apfelkompott? Dann wird es rosa!',
  memory:'Schau mal, die roten Schlieren im Apfelmus! Sami hat mit dem Löffel ein Herz daraus gemacht.'},
 {level:3,crop:'carrot',label:'Karotten',title:'Karottenkekse',
  ask:'Mit zwei geraspelten Karotten könnten wir noch eine Sorte backen.',
  memory:'Die kleinen orangefarbenen Streifen verraten unsere Geheimzutat. Einen Keks hebe ich für Nora auf.'},
 {level:6,crop:'daisy',label:'Kamillenblüten',title:'Wintertee',
  ask:'Mit zwei Kamillenblüten kann ich auch eine Kanne Tee für die Kinder aufsetzen.',
  memory:'Sami hält beide Hände um seinen Becher. „Das riecht nach der Wiese im Sommer“, sagt er.'},
 {level:8,crop:'lavender',label:'Lavendelzweige',title:'Duftlaterne',
  ask:'Ich möchte den Henkel unserer Laterne mit zwei Zweigen Lavendel umwickeln.',
  memory:'Mach mal die Augen zu. Findest du unsere Laterne auch am Duft?'},
 {level:11,crop:'tulip',label:'Tulpen',title:'Blütenfalter',
  ask:'Bringst du mir zwei Tulpen? Ihre Blütenblätter sehen aus wie Schmetterlingsflügel.',
  memory:'Ich habe die Flügel aus Blüten gelegt. Auf jeder Seite genau gleich, wie bei unserem Druck!'},
 {level:14,crop:'sunflower',label:'Sonnenblumen',title:'Schattensonnen',
  ask:'Zwei Sonnenblumen vor der Lampe wären ein schöner Wald für unser Schattentheater.',
  memory:'Als Mila die Lampe näher rückte, wurden unsere Blumen an der Wand zu riesigen Bäumen.'},
 {level:17,crop:'blueberry',label:'Blaubeeren',title:'Beerenrätsel',
  ask:'Ich möchte neben dem Beutel ein Ratespiel mit zwei Blaubeeren ausprobieren.',
  memory:'Eine Beere in jeder Faust! Egal, welche Hand Nora wählt, sie bekommt eine. Ein sicheres Ereignis.'},
 {level:20,crop:'pumpkin',label:'Kürbisse',title:'Kürbislichter',
  ask:'Mit zwei Kürbissen können wir dem Glücksrad beim Abschlussfest ein leuchtendes Gesicht geben.',
  memory:'Einer lacht, einer zwinkert. Wenn sich das Rad dreht, tanzen ihre Schatten mit.'}
]
export function wishStatus(s:SaveState,level:number){
 const w=wishes.find(v=>v.level===level)
 const chapter=s.year?.chapters[level]
 if(!w||!chapter)return
 const plots=Object.values(s.farm32.plots).filter(p=>p.cropId===w.crop)
 const ripe=plots.filter(p=>p.stage===4).length
 const dry=plots.filter(p=>p.stage<4&&!p.moisture).length
 const count=s.farm32.basket[w.crop]||0
 const who=projects[level][2],finished=chapter.steps.length===3
 const shared=!!chapter.shared
 const action=count>=2 ? (finished?'give':'wait')
   : ripe?'harvest'
   : plots.length+count<2?'seed'
   : dry?'water':'grow'
 return {...w,who,ripe,count,shared,finished,action} as const
}
export type Wish=NonNullable<ReturnType<typeof wishStatus>>
const tableTiles=['9,4','10,4','11,4']
export function atTable(st:SaveState,tx:number,ty:number){
 return ty===4&&tableTiles.includes(tx+','+ty)&&st.year?.chapters.some(ch=>ch.shared)
}
export function contribute(s:SaveState,level:number){
 const w=wishStatus(s,level)
 if(!w||w.shared||w.action!=='give')return false
 const basket=s.farm32.basket
 basket[w.crop]-=2
 if(!basket[w.crop])delete basket[w.crop]
 // Keep previously placed decorations in the player's inventory.
 const {decos,decoInventory}=s.farm32
 for(const tile of tableTiles){
  const id=decos[tile]
  if(!id)continue
  decoInventory[id]=(decoInventory[id]||0)+1
  delete decos[tile]
 }
 s.year!.chapters[level].shared=true
 return true
}
