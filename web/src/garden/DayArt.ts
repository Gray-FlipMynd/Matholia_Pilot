import type {Day} from '../core/day'
type C=CanvasRenderingContext2D
const colors={berry:['#bd4540','#ef8770'],sage:['#267164','#61afa0'],honey:['#ce792b','#ffc45c']}
const ink='#4c2b2a',cream='#fff0c5'
function brush(c:C){
 return (x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
}
// All coordinates are in native pixels. The same furniture lives on the farm.
export function table(c:C,x:number,y:number,d:Day){
 const p=brush(c),[dark,light]=colors[d.cloth]
 c.save();c.translate(x,y)
 p(-2,17,50,3,'#49302d45')
 for(const i of [3,39]){p(i,9,4,10,ink);p(i+1,13,2,4,'#a85e30')}
 p(-1,4,48,10,ink);p(0,2,46,3,ink)
 for(let i=0;i<15;i++)for(let j=0;j<4;j++)p(i*3,j*2+3,3,2,[cream,light,dark][i%2+j%2])
 for(let i=0;i<15;i++)p(i*3,11,3,2,i%2?dark:light)
 if(d.results.length)for(const i of [3,15,27]){
   p(i,5,8,2,ink);p(i+1,7,6,2,ink);p(i+1,5,6,2,'#fffae4');p(i+2,7,4,1,'#73ada7')
   p(i+2,3,3,2,'#e84628');p(i+4,2,2,2,'#ffae42');p(i+3,2,1,1,'#417040')
 }
 if(d.results.length>=3){
   p(36,-2,7,10,ink);p(37,-1,5,8,cream);p(37,1,5,6,'#ed8729');p(38,1,1,5,'#ffdb6f')
   p(38,-5,2,4,'#30643d');p(40,-5,3,2,'#70a548');p(36,-6,3,2,'#579249')
 }
 c.restore()
}
export function herbs(c:C,x:number,y:number,count:number){
 const p=brush(c)
 for(let i=0;i<count;i++){
  const a=x+i*8,b=y-i%2*2
  p(a,b,7,4,ink);p(a+1,b+3,5,3,ink);p(a+1,b+1,5,2,'#f8ae5b');p(a+2,b+3,3,2,'#cd6332')
  p(a+3,b-5,1,5,'#325237');p(a,b-4,3,3,'#488043');p(a+4,b-6,3,4,'#326b3d')
  p(a,b-4,2,1,'#a6d859');p(a+4,b-6,3,2,'#93c944');p(a+3,b-1,3,1,'#77ad40')
 }
}
export function scene(canvas:HTMLCanvasElement,d:Day,index:number,drawActor:typeof import('./Residents').drawActor){
 const c=canvas.getContext('2d')!,p=brush(c)
 c.setTransform(canvas.width/240,0,0,canvas.height/74,0,0);c.imageSmoothingEnabled=false
 p(0,0,240,74,['#ffdb9d','#ace0d8','#ffb68a'][index])
 p(0,26,240,28,'#ffe8b6')
 for(let j=-10;j<=10;j++){const w=Math.round(Math.sqrt(100-j*j));p(179-w,17+j,2*w+1,1,'#fffada')}
 for(let i=0;i<240;i++){
  const y=Math.round(36+6*Math.cos(i/25)+4*Math.sin(i/15))
  p(i,y,1,25,'#84a66a')
  p(i,Math.round(42+4*Math.sin(i/22)),1,20,'#527c50')
 }
 p(0,51,240,23,'#a5bf5e');p(0,61,240,13,'#c7cd6a')
 for(let i=0;i<80;i++)p(i*43%240,52+i*7%22,i%3+1,1,i%4?'#97ad50':cream)
 for(const k of [0,190]){
  p(k,43,50,3,'#703e2b');p(k,43,50,1,'#faba65')
  for(let i=0;i<5;i++){p(k+i*12,39,4,15,ink);p(k+1+i*12,39,2,13,'#c07740')}
 }
 for(const x of [10,226]){
  p(x-4,9,9,49,ink);p(x-2,8,5,48,'#99532f');p(x-1,21,2,31,'#c37039')
  for(let i=0;i<14;i++){
   const a=x+Math.round(19*Math.cos(i*4)),b=i*13%25-4
   p(a-6,b,14,9,'#285842');p(a-9,b-3,19,8,'#508741');p(a-5,b-6,12,6,'#94b740')
   if(i%3===0){p(a,b+2,4,4,'#be3825');p(a+1,b+2,2,1,'#ffae52')}
  }
 }
 for(let i=0;i<18;i++){
  const x=31+i*10,y=Math.round(4+7*Math.sin(i/17*Math.PI))
  p(x,y,10,1,'#734334');p(x+2,y+1,5,4,['#d45740',cream,'#32927c','#fcae42'][i%4]);p(x+3,y+5,3,2,'#a66138')
 }
 const seated=d.results.length>0
 for(const [id,x] of [['nora',64],['sami',104],['mila',142]] as const)drawActor(c,{id,x,y:seated&&id!=='nora'?58:64,walk:0,dir:'down'},95,0,false)
 table(c,99,51,d)
 if(index>0)herbs(c,158,59,d.results.length>=2?5:3)
}

// Show the quantity being handled, without marking a solution before submission.
export function measure(canvas:HTMLCanvasElement,index:number,ingredient:number,amount:number,capacity:number){
 const p=brush(canvas.getContext('2d')!)
 const level=Math.min(1,Math.max(0,amount/capacity))
 if(index===0&&ingredient===0){
   for(let i=0;i<Math.min(8,Math.floor(amount));i++){
     const x=158+(i%4)*12,y=55-Math.floor(i/4)*9
     p(x,y,10,7,ink);p(x+1,y-1,8,9,ink)
     p(x+1,y,8,6,'#cc392b');p(x+2,y,5,4,'#ff6941');p(x+2,y+1,2,2,cream)
     p(x+5,y-3,1,3,ink);p(x+6,y-4,4,2,'#386329');p(x+7,y-4,2,1,'#b3d258')
   }
   return
 }
 const count=[1,5,6][index],w=index===0?22:9,h=index===0?23:14
 for(let i=0;i<count;i++){
   const x=index===0?169:121-Math.floor(count*(w+2)/2)+i*(w+2),base=65
   p(x,base-h,w,h,ink);p(x+1,base-h+1,w-2,h-2,index===1?'#e7a463':'#dcf2ea')
   const fill=Math.round((h-2)*level)
   p(x+1,base-fill-1,w-2,fill,index===0?(ingredient===1?'#fffef7':'#ce9039'):index===1?'#71422f':'#ed8828')
   p(x+2,base-h+2,1,h-5,'#fffcdd')
   if(index===1){p(x-1,base-h,11,3,ink);p(x,base-h+1,9,1,'#f5964d')}
   else for(let j=1;j<=3;j++)p(x+w-4,base-Math.round(j*(h-2)/4)-1,3,1,'#915430')
 }
}
