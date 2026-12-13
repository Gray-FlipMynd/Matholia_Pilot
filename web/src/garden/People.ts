import type {HatStyleId} from '../types'
type Facing='left'|'right'|'up'|'down'
export const cast={
 mila:{hair:'#c25326',skin:'#ffd2a1',cloth:'#e74d39'},
 sami:{hair:'#44232a',skin:'#c98557',cloth:'#289676'},
 nora:{hair:'#804024',skin:'#ffd1a7',cloth:'#739348'},
 kaya:{hair:'#392634',skin:'#dc9161',cloth:'#188789'},
 lea:{hair:'#a94420',skin:'#ffcc9a',cloth:'#9164b2'},
 karl:{hair:'#d8cfbe',skin:'#edb781',cloth:'#41689b'}
}
export type Person=keyof typeof cast
type Palette={hair:string,skin:string,cloth:string,hat?:HatStyleId}
const ink='#40202a',cream='#fff0c8',coral='#e34b39',gold='#ffbc34'
function mix(a:string,b:string,f:number){
 const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16)
 return 'rgb('+[16,8,0].map(k=>Math.round(((n>>k)&255)*(1-f)+((m>>k)&255)*f)).join(',')+')'
}
const shapes=new Map<string,Path2D>()
// Coordinates in the character's own frame. The middle of the soles is (0,100).
export function drawPerson(c:CanvasRenderingContext2D,id:Person|'player',x:number,y:number,dir:Facing,walk:number,tick:number,look:Palette,watering=0,bend=0){
 const {hair,skin,cloth}=look
 const side=dir==='right'||dir==='left',back=dir==='up',blink=tick%217>210
 const child=id==='mila'||id==='sami'
 const deep=mix(hair,'#240f22',.52),light=mix(hair,'#ffb554',.48),shadow=mix(skin,'#ad392d',.38)
 const seam=mix(cloth,'#132338',.48),edge=mix(cloth,'#ffffbc',.42)
 const stride=Math.sin(walk*Math.PI/4),bounce=Math.abs(stride)*2
 function paint(p:Path2D,fill:string,stroke:string,width:number){
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
 }
 function path(d:string,fill:string,stroke=ink,w=2.3){
  let p=shapes.get(d)
  if(!p){p=new Path2D(d);shapes.set(d,p)}
  paint(p,fill,stroke,w)
 }
 function oval(x:number,y:number,a:number,b:number,fill:string,stroke='',w=2){
  const p=new Path2D();p.ellipse(x,y,a,b,0,0,Math.PI*2);paint(p,fill,stroke,w)
 }
 function local(x:number,y:number,ang:number,fn:()=>void){
  c.save();c.translate(x,y);c.rotate(ang);fn();c.restore()
 }
 function flower(x:number,y:number,size:number,color=cream){
  local(x,y,.2,()=>{
   c.scale(size,size)
   for(let j=0;j<6;j++){oval(0,-4,2.4,3.8,color,'#b45529',.7);c.rotate(Math.PI/3)}
   oval(0,0,3,3,gold,'#a04e21',1);oval(-1,-1,1,1,'#fffedb')
  })
 }
 c.save();c.translate(Math.round(2*x)/2,Math.round(2*y)/2)
 const scale=child?.414:id==='kaya'?.477:.52
 c.scale(dir==='left'?-scale:scale,scale);c.translate(0,-100)
 c.lineJoin='round';c.lineCap='round'
 function leg(i:number){
  const lift=Math.max(0,i*stride)*5
  local(i*(side?3.5:8)+(side?i*stride*8:0),-lift,0,()=>{
   path('M-6 71H6L5 91H-5Z',seam)
   path('M-6 77L4 79V84H-6Z',cloth,'')
   path('M-6 86H6L7 91Q12 93 9 99H-6Z','#914326')
   path('M-6 86H6V89H-6Z','#e59846','#642b22',1.4)
   path('M-5 97H9','',ink,2.6);oval(5,94,3,1.3,'#ec904a')
  })
 }
 if(bend){
  // Feet stay at ground level while the knees fold and the upper body reaches forward.
  c.save();c.translate(0,100);c.scale(1,1-.48*bend);c.translate(0,-100)
  leg(-1);leg(1);c.restore()
  c.translate(0,76+12*bend);c.rotate(bend*.32);c.translate(0,-76)
 }else{leg(-1);leg(1)}
 c.translate(0,-bounce)
 function arm(i:number){
  local(i*(side?2:15)+bend*7,56+12*bend,watering?-.94:bend?-.52*bend:i*stride*.44,()=>{
   oval(0,13,5.1,6.6,skin,ink)
   path('M-5 10Q-9 -6 0 -7Q9 -5 5 10Z',child?edge:cream)
   path('M-5 6L5 7L5 10L-5 10Z','#e39a61','#9b4c32',1.3)
   oval(-2,1,2.3,4,'#fffce7')
  })
 }
 arm(1)
 path('M-12 50Q0 45 12 50L17 76Q10 82 0 78Q-9 82 -17 76Z',cloth)
 path('M-15 69Q-3 78 14 67L16 76Q7 80 0 77Q-9 81 -16 76Z',seam,'')
 path('M-13 51Q0 64 13 51L11 46H-11Z',cream)
 if(!side&&!back){
  for(const i of [-1,1]){oval(i*9,58,3,3,gold,ink,1.6);oval(i*9-1,57,1,1,cream)}
  path('M-8 64H8V70L0 74L-8 70Z',seam,edge,1.6)
  path('M0 70L-4 66Q-4 63 0 65Q4 63 4 66Z',gold,'')
 }
 if(id==='mila'){
  path('M-13 65Q0 68 13 65L21 80Q0 86 -21 80Z',cloth)
  path('M-18 77Q0 81 18 77','',gold,3)
  flower(side?9:0,62,.68)
 }
 if(id==='kaya'){
  path('M-10 53Q0 61 10 53L16 79Q0 83 -16 79Z',cream)
  path('M-9 68H9Q8 79 0 77Q-8 79 -9 68Z',cloth,seam,1.3)
  path('M-13 63H13','',coral,4)
 }
 if(id==='nora'||id==='sami'){
  path('M-14 52Q0 57 14 52L10 59L1 58L-6 63L-10 58Z',id==='sami'?gold:'#f07835')
 }
 if((id==='player'||id==='sami')&&(back||side))local(side?-12:0,53,0,()=>{
  path('M-13 5Q-13 0 -6 0H7Q14 0 14 6V21Q0 26 -13 21Z','#b15c29')
  path('M-13 3Q0 -2 14 3V11Q0 17 -13 10Z','#f3ac4e')
  path('M-2 10H3V16H-2Z',gold,ink,1.5)
  path('M-9 5Q0 2 10 5','',cream,1.5)
 })
 arm(-1)
 function braid(i:number){
  local(i*(side?20:19),40,i*(-.17+stride*.16),()=>{
   path('M-5 18Q-9 25 -3 29L1 26L4 30Q8 23 4 18Z',hair)
   for(let j=0;j<3;j++){
    const dx=j%2?2:-1
    oval(dx,5+j*5,5.5,5.5,hair,deep,2);oval(dx-2,3+j*5,2,1.5,light)
   }
   oval(0,20,6,2.6,coral,ink,1.5)
  })
 }
 if(id==='player'){
  if(!side)braid(1)
  braid(-1)
 }
 if(id==='nora'||id==='sami'){
  if(!back)local(side?10:1,68,-.14,()=>{
   path('M-13 -9H11V10H-13Z',id==='nora'?'#9d3627':'#26548a')
   path('M-11 -7H11','',cream,2.4)
   path('M-9 -5V9','',gold,1.6)
   path('M2 -4L4 0L8 1L4 3L2 7L0 3L-4 1L0 0Z',gold,'')
   oval(-12,3,4,4,skin,ink)
  })
 }
 if(id==='kaya'&&!back)local(side?13:18,68,.28+.1*stride,()=>{
  path('M0 5V-13','',ink,5);path('M0 4V-13','','#dd9047',2)
  oval(0,-16,4.5,6.6,'#ce7030',ink);oval(0,-16,2,4,'#95451f')
  oval(0,0,4.5,4,skin,ink)
 })
 if(id==='mila'||id==='lea'){
  for(const i of side?[-1]:[-1,1])local(i*21,23,i*(.1+stride*.15),()=>{
   path('M-5 -3Q-15 1 -11 17L-14 24L-7 22L-7 28Q7 24 6 11Q10 1 -5 -3Z',hair)
   path('M-7 5Q-10 11 -7 18Q-6 7 0 3Z',light,'')
  })
 }
 if(id==='nora'){
  oval(side?-15:0,10,14,10,hair,ink,2.8)
  oval(side?-18:-3,7,7,3,light)
  oval(side?-13:0,14,13,3,cloth,ink)
 }
 local(0,0,watering?.10*Math.sin(watering*Math.PI/24):0,()=>{
  path('M-23 42Q-31 13 -9 9Q22 1 25 25Q29 40 20 47L13 44Q0 55 -18 44L-21 48Z',hair,ink,2.7)
  if(!back){
   local(side?7:0,0,0,()=>{
    oval(-20,39,5,6,skin,ink)
    if(!side)oval(20,39,5,6,skin,ink)
    path('M-21 27Q-22 52 0 53Q22 52 21 29Q5 8 -21 27Z',shadow)
    path('M-18 33Q-18 49 1 51Q20 49 20 31L5 22Z',skin,'')
    for(const i of side?[1]:[-1,1]){
     const ex=side?8:i*10
     oval(ex,43,5.7,2.4,mix(skin,'#ff5545',.54))
     path(i===1?'M6 31Q10 28 14 31':'M-14 31Q-10 28 -6 31','',deep,1.7)
     local(ex,37,0,()=>{
      if(!blink){
       oval(0,0,4.2,5.3,'#fff7dd')
       oval(.3,0,3.6,5,'#301b22');oval(.6,2.2,2.4,2,'#ac5b25')
       oval(-.6,-1.7,1.65,1.65,'#fff');oval(1.7,2.4,.8,.8,cream)
      }
      path('M-4 -2Q-1 -6 4 -3L5 -4','',ink,2)
     })
    }
    local(side?13:0,0,0,()=>{path('M-3 45Q0 48 3 45','','#812d2d',1.8);oval(0,42,1.4,.9,shadow)})
   })
   path('M-23 39Q-26 20 -13 16L13 14Q23 19 24 33Q17 31 12 24Q10 29 3 31L5 25Q-2 32 -13 34L-10 28Q-18 33 -19 44Z',hair,deep,2)
   path('M-20 30Q-15 20 -5 20L-12 26L-8 25L-16 30ZM-4 28L1 21L6 21Z',light,'')
   if(side){
    path('M-22 26Q-11 27 1 23Q-6 34 -3 41L-8 38L-10 48Q-24 47 -22 26Z',hair,deep,1.5)
    path('M-19 29Q-20 36 -15 39L-15 33L-10 35L-8 28Z',light,'')
    path('M-15 43Q-6 38 -6 33','',deep,1.7)
   }
  }else{
   path('M-23 29Q-17 49 0 48Q19 49 23 28Q15 42 7 39L9 34Q0 42 -8 39L-12 35L-11 40Z',deep,'')
   path('M-16 26Q-15 34 -8 35M-9 26Q-7 32 -3 33M15 27Q13 34 8 35','',light,2.2)
  }
  if(id==='mila'||id==='lea'){
   for(const i of side?[-1]:[-1,1]){
    if(id==='mila')local(22*i,21,.28*i,()=>{
     path('M0 0Q-16 -13 -10 6L-2 4L-5 12L2 7L9 10L6 3L10 -5Q6 -8 0 0Z',coral)
     oval(0,1,3.8,3.8,gold,ink,1.6)
    })
    else flower(20*i,23,.95,'#e3b1fa')
   }
   if(!back)for(const i of side?[1]:[-1,1])for(let j=0;j<3;j++)oval(i*(13+j*2)+(side?2:0),42+j%2, .8,.8,'#af4b25')
  }
  if(id==='nora'&&!back){
   for(const i of side?[1]:[-1,1]){
    oval(side?15:i*10,37,8.5,7.8,'#fff5dc1c',ink,2.3)
    path(side?'M7 36L-3 34':'M-2 36Q0 34 2 36','',ink,2)
   }
   flower(-18,20,.75,gold)
  }
  if(id==='sami'){
   for(const [a,b,r] of [[-19,22,8],[-14,14,9],[-6,11,9],[5,11,10],[15,15,9],[20,23,7],[9,21,7],[-2,21,8],[-12,23,7]]){
    oval(a,b,r,r,hair,deep,1.6);oval(a-2,b-3,r*.52,r*.28,light)
   }
   if(!back){oval(side?3:-19,40,1.7,1.7,gold)}
  }
  if(id==='kaya'){
   path('M-21 22L-22 13C-38 4 -22 -12 -12 -6C-7 -16 10 -16 14 -6C27 -10 34 6 22 13L20 22Z','#fffbea',ink,2.8)
   path('M-22 8Q-12 16 -14 5Q-9 15 -1 11Q12 13 13 3Q13 11 22 7V16H-22Z','#efd5b2','')
   path('M-22 14Q0 10 22 14V22Q0 19 -22 22Z',cloth,ink)
   flower(side?-13:12,17,.66,gold)
  }
  if(id==='karl'&&!back){
   path('M-20 38Q0 52 20 38Q20 61 0 64Q-19 60 -20 38Z','#fff3dc',ink)
   path('M0 42Q-8 38 -16 47Q-7 52 0 46Q8 53 16 47Q8 39 0 42Z','#faf4e1','#856059',1.6)
   oval(0,41,4,3,shadow)
  }
  if(id==='karl'||look.hat==='straw'||look.hat==='ribbon_bow'){
   oval(0,22,32,6,'#a65026',ink,2.5)
   path('M-24 21Q-22 1 -7 2H8Q23 3 24 21Z','#e7a236')
   path('M-20 13Q-16 2 7 4L-1 6Q-13 6 -16 14Z','#ffe48e','')
   for(let i=-16;i<17;i+=5)oval(i,10+Math.abs(i)/9,1.5,.85,'#ba722e')
   path('M-23 13Q0 18 23 13L24 22H-24Z',cloth,deep,1.7)
   path('M-20 15Q-10 17 -4 17','',edge,1.6)
   path('M-32 21Q-14 16 0 19Q20 17 32 21Q25 27 0 25Q-25 27 -32 21Z','#ffcf59','#85421a',1.6)
   path('M-27 21Q-11 19 2 21','',cream,2)
   local(side?-14:back?-19:19,17,-.22,()=>{
    if(id==='karl')return;
    if(look.hat==='straw'){
     path('M0 1Q-15 0 -11 -7Q-5 -7 0 1Q7 -10 10 -7Q11 -1 0 1Z','#57934c','#335539',1.3)
     flower(0,0,1)
    }else{
     path('M0 0Q-14 -14 -10 7L-3 4L-6 14L0 10L6 14L4 4L10 6Q13 -12 0 0Z',coral)
     oval(0,1,3.5,3.5,gold,ink,1.6)
    }
   })
  }else if(look.hat==='beanie'){
   oval(0,3,7,6,cream,ink)
   path('M-25 24Q-24 6 0 6Q23 6 25 24Z',cloth)
   path('M-18 22Q-15 11 -9 10M-7 22L-4 10M6 22L5 10M18 22L13 12','',edge,2.3)
   path('M-25 19Q0 15 25 19L26 27Q0 22 -26 27Z',seam)
   for(let i=-22;i<24;i+=5)oval(i,21+i*i/140,1,2,edge)
  }else if(look.hat==='flower_crown'){
   path('M-25 23Q0 4 25 23','','#415b29',6)
   for(let i=-2;i<=2;i++)flower(i*11,14+2*i*i,.92,i%2?coral:cream)
  }else if(look.hat==='gold_crown'){
   path('M-20 21L-22 6L-10 13L0 0L10 13L22 6L20 21Z',gold)
   path('M-18 17H18','',cream,3);oval(0,14,4,5,coral,ink,1.5)
  }
 })
 if(watering){
  local(19,67,.48*Math.sin(watering*Math.PI/24),()=>{
   path('M-10 0Q-25 -5 -20 7Q-17 14 -9 8M-9 -5Q-5 -21 9 -7','','#24414c',5)
   path('M-11 -7H11V0L24 -14L28 -10L11 8V13Q0 16 -11 13Z','#44949b',ink)
   path('M-8 -3H9V1H-8ZM-8 3H-4V11H-8Z','#97e5df','')
   path('M21 -14L26 -19L33 -11L28 -7Z','#f4bd51',ink,2)
   flower(2,7,.6);oval(-11,-7,4,4,skin,ink)
   for(let i=0;i<4;i++){const t=(24-watering+i*4)%16;oval(31+i*2+t*.46,-12+t,1.4,2.5,'#6be6ff','#1878aa',.6)}
  })
 }
 c.restore()
}

export function drawLumi(c:CanvasRenderingContext2D,x:number,y:number,dir:Facing,walk:number,tick:number,form:number,air=false){
 const coat=['#f57821','#e66b25','#ff9b23','#6161ac','#995baf'][form]
 const scarf=['#3c9768','#33b478','#de4724','#54d7d1','#ffd040'][form]
 const side=dir==='right'||dir==='left',back=dir==='up'
 function shape(d:string,col:string,w=2.5){
  let p=shapes.get(d)
  if(!p){p=new Path2D(d);shapes.set(d,p)}
  c.fillStyle=col;c.fill(p)
  if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)}
 }
 function spot(x:number,y:number,r:number,col:string){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 c.save();c.translate(x,y);c.scale(dir==='right'?-.39:.39,.39)
 c.lineJoin='round'
 const step=Math.sin(walk*Math.PI/4)
 c.save();c.translate(13,-18);c.rotate(Math.sin(.055*tick)*.17+(air?.45:0))
 shape('M-3 5Q15 7 15 -9Q15 -30 42 -38Q38 -30 44 -24L40 -24Q55 13 10 16Z',coat)
 shape('M16 -16Q21 -29 42 -38Q38 -30 44 -24L40 -24L43 -13L35 -18L31 -9L27 -18L20 -13Z',cream,0)
 c.restore()
 for(const i of [-1,1]){
  c.save();c.translate(i*10,Math.min(0,step*7*i))
  shape('M-6 -19H6L7 -2Q0 2 -7 -2Z',coat)
  shape('M-6 -7Q0 -11 6 -7V-2H-6Z',ink,0);c.restore()
 }
 c.translate(0,-2*Math.abs(step))
 shape('M-16 -42Q-29 -6 -2 -6Q29 -3 16 -45Z',coat)
 if(!back)shape('M-15 -36Q-18 -14 -3 -12L-4 -16L3 -13L5 -18L10 -17L11 -33Z',cream,0)
 shape('M-19 -37L18 -39L30 -34L23 -31L25 -22L15 -28Q-4 -22 -19 -30Z',scarf)
 spot(-4,-28,5,ink);spot(-4,-28,3.8,gold);spot(-5,-29,1.4,cream)
 c.translate(side?-6:0,0)
 shape('M-26 -57Q-34 -73 -29 -86Q-15 -83 -9 -72Q0 -75 10 -72Q16 -83 30 -86Q34 -72 26 -56L32 -47L26 -48L29 -41Q0 -21 -30 -42L-27 -48L-33 -46Z',coat,3.2)
 for(const i of [-1,1]){
  c.save();c.scale(i,1)
  shape('M15 -69L28 -81L25 -61Z','#7e362c',0)
  shape('M18 -67L25 -74L23 -64Z','#ffae80',0)
  c.restore()
 }
 if(!back){
  shape('M-29 -49Q-16 -55 -8 -46L0 -43Q11 -51 29 -49L23 -44L26 -42Q0 -25 -26 -43L-22 -45Z',cream,0)
  for(const i of side?[-1]:[-1,1]){
   const u=i*13
   if(tick%187>179){c.fillStyle=ink;c.fillRect(u-5,-56,10,2)}
   else{spot(u,-55,5.6,ink);spot(u,-53,3,'#9b4b1f');spot(u-1,-57,2.2,'#fff')}
   spot(u+3*i,-47,2.6,'#ff9877')
  }
  c.save();c.translate(side?-13:0,0)
  shape('M-5 -46Q0 -49 5 -46L0 -41Z',ink,1)
  shape('M-5 -41Q-2 -38 0 -41Q3 -38 5 -41Q0 -34 -5 -41Z',ink,0)
  c.restore()
 }
 if(form){
  shape('M0 -78L4 -69L10 -67L4 -64L0 -58L-4 -64L-10 -67L-4 -69Z',gold,1.2)
  spot(0,-67,2.5,cream)
  for(let i=0;i<form;i++){
   c.save();c.translate(Math.sin(tick*.025+i*2)*38,-52+Math.cos(tick*.025+i*2)*37)
   shape('M0 -6L2 -2L6 0L2 2L0 6L-2 2L-6 0L-2 -2Z','#fff2ab',.8);c.restore()
  }
 }
 c.restore()
}

type Character=Person|'lumi'
export function portrait(id:Character,form=0){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=240
 const ctx=canvas.getContext('2d')!
 if(id==='lumi'){
  ctx.scale(5.5,5.5);drawLumi(ctx,19,40,'down',0,0,form)
 }else{
  const scale=(id==='sami'||id==='mila')?6.6:5.25
  ctx.scale(scale,scale);drawPerson(ctx,id,120/scale,310/scale, 'down',0,0,cast[id])
 }
 return canvas
}
const portraits=new Map<string,string>()
export function portraitUrl(id:Character,form=0){
 const key=id+form
 if(!portraits.has(key))portraits.set(key,portrait(id,form).toDataURL())
 return portraits.get(key)!
}
