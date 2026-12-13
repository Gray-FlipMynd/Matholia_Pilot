import type {SaveState,SeasonId} from '../types'
import {built} from './Residents.ts'
type C=CanvasRenderingContext2D
const ink='#4c2530',dark='#80392b',oak='#bd5a2c',honey='#ef963d',gold='#ffbe39',cream='#fff0c1',sun='#ffde65',green='#136860',mint='#55c6a9',red='#ed493c'
const foliage={
 spring:['#276443','#559b43','#95cf48','#dbef79'],
 summer:['#145344','#2a8146','#74b53d','#b7df56'],
 autumn:['#863930','#c55023','#fa892d','#ffc84b'],
 winter:['#405674','#688eac','#add5e6','#fffefa']
}
function illustrate(c:C,n:number,s:SeasonId,night:boolean,name:string){
 c.lineCap=c.lineJoin='round'
 const snow=s==='winter',glass=night?'#ffcd48':'#84dcd4'
 function finish(f:string,b:string,w:number){
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
 }
 function box(x:number,y:number,w:number,h:number,f:string,r=1,b=ink,l=2){
  c.beginPath();c.roundRect(x,y,w,h,r);finish(f,b,l)
 }
 function oval(x:number,y:number,r:number,h:number,f:string,b=ink,l=2,a=0){
  c.beginPath();c.ellipse(x,y,r,h,a,0,Math.PI*2);finish(f,b,l)
 }
 function p(d:string,f:string,b=ink,l=2){
  const q=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(q)}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(q)}
  return q
 }
 function line(x:number,y:number,u:number,v:number,f=ink,l=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish('',f,l)
 }
 function beam(x:number,y:number,u:number,v:number,w=6){
  line(x,y,u,v,ink,w+3);line(x,y,u,v,oak,w);line(x-1,y-1,u-1,v-1,honey,w*.46)
 }
 function flower(x:number,y:number,r:number,col:string){
  for(let i=0;i<5;i++)oval(x+r*Math.sin(i*1.257),y+r*Math.cos(i*1.257),r*.85,r*.85,col,'')
  oval(x,y,r*.68,r*.68,gold,'')
 }
 function tuft(x:number,y:number,r:number){
  c.save();c.translate(x,y);c.scale(r/20,r/20)
  const pal=foliage[s]
  for(let i=0;i<4;i++){
   c.save();c.translate(-i*.8,-i*2.7);c.scale(1-i*.11,1-i*.14)
   p('M-16 6C-25 2 -21 -8 -15 -9Q-14 -18 -6 -15C0 -24 10 -19 12 -14Q22 -14 20 -5C28 1 21 10 16 10Q12 18 4 14Q-4 21 -10 13Q-18 15 -16 6Z',pal[i],i===0?ink:'',1.6)
   c.restore()
  }
  for(const [a,b] of [[-8,-12],[4,-9],[12,3],[-11,4],[1,8]]){
   oval(a,b,3,1.3,'#fffacf9c','',1,.45);oval(a+4,b-1,2,1.2,'#fffacf9c','',1,-.65)
  }
  if(s==='spring'){flower(4,-4,2.4,'#fff6f1');flower(-6,2,1.7,'#ffc3cd')}
  c.restore()
 }
 oval(73,132,52,7,'#34261b46','')
 for(const [x,y,r] of [[31,60,24],[109,61,26],[63,44,37],[98,34,27],[40,36,26],[119,53,19],[20,55,17]])tuft(x,y,r)
 // Branches carry the deck. The same trunk stays visible through every build.
 p('M37 134Q62 122 58 92L51 74Q23 70 17 51Q36 66 46 61L39 35L66 59L76 30L81 59Q96 58 116 38Q111 62 91 69Q75 79 82 96L99 80L116 78Q99 91 84 108Q86 125 110 133L82 130L73 136L57 131Z',oak,ink,3)
 p('M48 132Q70 115 61 85L56 71L68 78Q74 116 60 128Z',honey,'')
 p('M76 134Q84 119 74 97L82 103Q84 121 98 131L82 127Z',dark,'')
 p('M69 119Q74 110 69 98M56 126Q63 115 64 104M82 89L103 65','',dark,2)
 for(const [x,y,r] of [[25,40,18],[51,26,20],[80,25,22],[111,37,21],[127,65,13],[15,66,12]])tuft(x,y,r)
 for(const x of [30,107]){
  oval(x,131,18,4,green,'')
  for(let i=-2;i<=2;i++){
   oval(x+i*5,126,3,7,i%2?mint:'#82b949',green,1,i*.46)
   if(i%2)flower(x+i*6,124,2.3,snow?cream:i>0?red:sun)
  }
 }
 if(!n){
  for(let i=0;i<3;i++)box(29+i*3,123-i*7,44-i*4,7,honey,2)
  box(76,88,34,26,cream,3)
  p('M81 102L93 92L105 102M85 100V109H101V100M91 109V103H96V109','',green,2.4)
  oval(93,91,2.3,2.3,red)
  beam(81,115,81,129,3);beam(105,115,105,129,3)
  p('M23 76Q67 96 119 76','',ink)
  for(let i=0;i<7;i++){
   const y=86-(i-3)**2*.83
   p('M'+(26+i*13)+' '+y+'h11l-5 10Z',[red,gold,mint][i%3],ink,1.6)
  }
  return
 }
 beam(32,94,58,114);beam(110,94,85,114)
 p('M30 80H111L124 94H18Z',honey)
 for(let i=0;i<10;i++)line(31+i*9,81,20+i*11.4,94,dark,1.3)
 if(n===1){
  for(let i=0;i<3;i++)box(67+i*3,81-i*6,36,6,honey,2)
  p('M31 80L52 76L61 86L38 90Z',cream)
  for(let i=0;i<3;i++)line(37+i*5,81-i,42+i*5,87-i,green,1.2)
 }
 if(n===2){
  for(const x of [32,59,80,109])beam(x,48,x,88)
  beam(31,48,110,48);beam(31,71,109,71,4)
  beam(24,52,54,24);beam(54,24,85,52);beam(55,24,96,24);beam(96,24,116,50)
  beam(85,85,105,55,4)
 }
 if(n>=3){
  box(29,48,83,42,honey,2,ink,3)
  for(let j=0;j<6;j++){
   box(30,50+j*6,81,6,j%2?honey:'#ffb651',1,dark,1)
   line(33,51+j*6,109,51+j*6,'#ffdb81',1)
  }
  for(const x of [31,76,110])beam(x,48,x,88,4)
  // Overlapping glazed tiles, swept eaves, then the front gable.
  const roof=p('M50 24Q77 26 100 23Q108 44 124 55Q111 60 62 58Z',green,ink,3)
  c.save();c.clip(roof)
  for(let j=3;j>=0;j--)for(let i=0;i<7;i++){
   const x=52+11*i+j*4,y=20+j*8
   box(x,y,11,13,j%2?'#268d86':'#37ac96',4,green,1.5)
   line(x+3,y+10,x+7,y+10,mint,1.5)
  }
  c.restore()
  beam(54,23,100,23,4)
  p('M24 56L53 24L82 56Z',cream)
  p('M19 57Q31 51 53 18Q71 46 87 56L80 60L53 31L26 61Z',green,ink,3)
  p('M18 56Q32 47 53 18Q70 43 87 55','',snow?'#fff':mint,snow?5:2)
  if(snow)p('M82 51Q96 48 104 50T120 52L124 55L88 57Z','#fff','')
  // Each name gets a distinct crest.
  oval(53,45,10,10,green,ink,2)
  if(name==='Blätterdach'){
   p('M50 51Q42 40 60 38Q62 52 50 51Z','#bde954',pine,1)
   line(47,52,56,43,pine,1.6)
  }else if(name==='Wolkenburg'){
   p('M46 49V41H50V44H52V39H55V44H57V41H60V49Z',cream,'')
   box(51,46,4,4,green,1,'')
  }else{
   p('M46 38L53 42L60 38V47Q54 57 46 47Z',oak,ink,1.3)
   for(const x of [50,56]){oval(x,45,3.5,4,cream,'');oval(x,45,1.6,2,ink,'')}
   p('M51 48H55L53 51Z',gold,'')
  }
  p('M41 90V70A12 12 0 0 1 65 70V90Z',green,ink,2.6)
  for(let x=45;x<=61;x+=4)line(x,67,x,89,'#208c80',1.6)
  oval(53,68,6,6,glass,ink,1.8);line(48,68,58,68);line(53,63,53,73)
  oval(60,80,2.5,2.5,gold,ink,1.3)
  box(82,60,22,18,glass,3)
  box(84,62,18,5,night?cream:'#d4fcea',1,'')
  line(93,61,93,76);line(83,68,103,68)
  box(80,76,26,6,oak,2)
  for(let i=0;i<5;i++){oval(83+i*5,75,4,3,green,'');flower(83+i*5,73-i%2,1.9,i%2?red:cream)}
  line(102,24,102,5,ink,3)
  p('M103 5Q111 1 121 8L115 11L119 16L103 14Z',red)
  oval(108,10,2,2,sun,'')
  if(night)for(const x of [53,93]){
   const g=c.createRadialGradient(x,68,1,x,68,18)
   g.addColorStop(0,'#ffda78b0');g.addColorStop(1,'#ffba3500');c.fillStyle=g;c.fillRect(x-18,50,36,36)
  }
 }
 box(17,91,108,9,oak,3,ink,2.5);line(20,93,122,93,gold,2.5)
 for(let x=24;x<125;x+=16)oval(x,96,1.5,1.5,ink,'')
 for(const [a,b] of [[20,37],[68,121]]){
  for(let x=a;x<=b;x+=9)beam(x,83,x,91,3)
  box(a-3,80,b-a+6,5,honey,2)
 }
 for(const x of [42,62])beam(x,98,x-10,134,3.6)
 for(let i=0;i<5;i++)beam(41-i*2,101+i*7,61-i*2,101+i*7,2.7)
 line(111,100,111,105)
 box(106,105,10,13,night?sun:gold,3)
 box(104,103,14,4,green,2)
 line(109,109,109,114,cream,2)
}
const pine='#174e46'
let cache:{key:string,canvas:HTMLCanvasElement}|undefined
export function treehouse(st:SaveState){
 const n=Math.min(3,built(st)),{season,evening}=st.farm32,name=st.summer?.house||'Eulennest'
 const key=[n,season,evening,name].join('/')
 if(cache?.key!==key){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=576
  const c=canvas.getContext('2d')!;c.scale(4,4)
  illustrate(c,n,season,!!evening,name)
  cache={key,canvas}
 }
 return cache.canvas
}
