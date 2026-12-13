import type {SeasonId} from '../types'
type C=CanvasRenderingContext2D
const ink='#532e30',wood='#a4512e',honey='#edaa56',butter='#ffe3a2',white='#fffae5',pine='#215742'
const palettes={
 spring:['#a4d76b','#407950','#6cab52','#b2df69','#ffe0ec'],
 summer:['#99ca54','#1c604b','#398648','#86bf42','#c2e663'],
 autumn:['#b8c965','#8d392f','#d85927','#f49929','#ffd462'],
 winter:['#dcecef','#37566a','#7095ac','#c3dfea','#fffefe']
}
function studio(c:C,s:SeasonId){
 c.lineJoin=c.lineCap='round'
 let seed=812
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const pick=(a:string[])=>a[Math.floor(rand()*a.length)]
 function fill(f:string,b='',w=1){
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
 }
 function box(x:number,y:number,w:number,h:number,f:string,r=0,b='',line=1){
  c.beginPath();c.roundRect(x,y,w,h,r);fill(f,b,line)
 }
 function oval(x:number,y:number,w:number,h:number,f:string,b='',line=1,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);fill(f,b,line)
 }
 function path(d:string,f:string,b='',w=1){
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
  return p
 }
 function flower(x:number,y:number,r:number,col:string){
  for(let i=0;i<5;i++)oval(x+r*Math.sin(i*1.257),y+r*Math.cos(i*1.257),r*.78,r*.78,col)
  oval(x,y,r*.68,r*.68,'#ffb229')
 }
 const pal=palettes[s],snow=s==='winter'
 function bush(x:number,y:number,r:number,colors=pal){
  // Scalloped clusters with an upper sunlit edge.
  for(let k=1;k<=4;k++){
   const radius=r*(1.12-.12*k),cx=x-r*k*.06,cy=y-r*k*.17
   oval(cx,cy,radius,radius*.77,colors[k])
   for(let j=0;j<10;j++){
    const a=j*.628+rand()*.28
    oval(cx+Math.cos(a)*radius*.81,cy+Math.sin(a)*radius*.63,radius*.31,radius*(.2+.11*rand()),colors[k])
   }
   for(let i=0;i<6;i++)oval(cx+(rand()-.5)*radius*1.5,cy+radius*(.47+rand()*.26),radius*.13,radius*.06,colors[Math.min(k+1,4)],'',1,rand()-.5)
  }
  for(let i=0;i<12;i++){
   const x0=x+(rand()-.61)*r*1.35,y0=y-r*(.32+rand()*.63)
   oval(x0,y0,r*.095,r*.046,i%3?'#fffbd388':colors[3],'',1,i%2?.55:-.55)
  }
 }
 return {box,oval,path,flower,bush,pal,snow,pick,rand}
}
function landscape(c:C,s:SeasonId){
 const {box,oval,path,bush,flower,pal,snow,pick,rand}=studio(c,s)
 box(0,0,512,448,pal[0])
 for(let i=0;i<490;i++)oval(rand()*512,rand()*430,4+rand()*22,2+rand()*7,rand()<.5?'#ffffa51c':'#3e795315')
 // Flagstones follow the two walkable paths, with staggered joints.
 for(const [x,y,w,h] of [[224,110,64,300],[56,160,400,32]]){
  box(x-3,y-3,w+6,h+6,'#55472943',7)
  box(x,y,w,h,snow?'#9eaebe':'#c2925b',5)
 }
 for(let y=112;y<408;y+=8){
  const across=y>=160&&y<192,end=across?456:288
  let x=across?56:224
  while(x<end){
   let w=10+rand()*12
   if(end-x<w+7)w=end-x
   box(x+.4,y+.3,w-.8,7.5,snow?'#d1dce0':pick(['#ecc38a','#f7da9f','#edbc80','#f8ce90']),2)
   box(x+2,y+.55,w-4,1.1,'#fff6caab',.5)
   x+=w
  }
 }
 for(let i=0;i<2600;i++){
  const x=rand()*512,y=rand()*410
  if(Math.abs(x-256)<33||Math.abs(y-176)<17)continue
  if(i%5)oval(x,y,rand()*1.7+.3,.7,snow?'#ffffff':'#f0ee8a')
  else for(let j=-1;j<=1;j++)oval(x+j*1.6,y,.7,1.6+rand(),snow?'#b4d2de':'#689943','',1,-j*.55)
 }
 for(let y=4;y<64;y+=22)for(let x=0;x<550;x+=27)bush(x+rand()*11,y,16+rand()*10)
 for(let y=50;y<418;y+=19)for(const x of [1,28,490,516])bush(x,y+rand()*12,13+rand()*9)
 for(let i=0;i<200;i++){
  const x=54+rand()*404,y=64+rand()*330
  if(Math.abs(x-256)<36||Math.abs(y-176)<20||snow)continue
  if(y>145&&y<390&&x>62&&x<450)continue
  const col=pick([white,'#ff7882','#ffec76','#c3a1ff'])
  for(let j=0;j<3;j++){
   const u=x+rand()*8,v=y+rand()*5
   oval(u,v,1.9,1.2,pine);flower(u,v-2,.65+rand()*.65,col)
  }
 }
 // Brook and footbridge
 box(0,408,512,42,'#247986')
 box(0,420,512,30,'#47b9ba')
 for(let x=0;x<540;x+=14)if(x<222||x>287)bush(x,410+rand()*3,7+rand()*5)
 for(let y=400;y<450;y+=7){
  box(226,y,60,7,wood,1,ink);box(227,y,58,5,'#dc8851',1);box(228,y,56,1,butter)
  oval(236+rand()*39,y+3,4,.65,wood)
 }
 for(let x of [225,287]){
  box(x-3,400,6,50,honey,2,ink)
  for(let y of [399,432]){box(x-5,y,10,12,wood,2,ink);oval(x,y,5,4,butter,ink);oval(x,y,2,1.3,honey)}
 }
 // Lily pond with a double stone rim.
 oval(400,322,49,32,'#334d384f')
 oval(400,320,45,28,'#236073',ink)
 oval(400,323,41,23,snow?'#c2e6f4':'#37a4af')
 oval(398,327,36,17,snow?'#ecffff':'#5acdc1')
 for(let j=0;j<28;j++){
  const a=j*Math.PI/14,x=400+44*Math.cos(a),y=320+27*Math.sin(a)
  oval(x,y,6,4.7,'#90806e','#543f35');oval(x-.4,y-1.6,5.2,3.3,snow?white:'#d7c6a1')
 }
 if(!snow)for(const [x,y] of [[376,329],[420,312],[410,335],[385,306]]){
  oval(x,y,6,3,pine);oval(x,y-1,5,2.4,'#a5cf42');flower(x-1,y-3,1.65,'#ffbdd6')
 }
 for(const x of [371,428])for(let i=-2;i<=2;i++){
  const y=299+rand()*6
  oval(x+i*3,y,1.6,9,pine,'',1,i*.28)
  if(i%2)oval(x+i*5,y-8,1.6,4,wood,ink,.5)
 }
}
function tree(c:C,s:SeasonId){
 const {path,bush,oval,flower,snow}=studio(c,s)
 oval(36,72,27,6,'#35442c46')
 path('M17 72 Q32 66 29 47 L16 29 35 42 52 27 40 50 Q36 65 54 72 L38 70 32 75 29 70Z',wood,ink,2)
 path('M23 70Q35 65 31 48L35 53Q35 66 23 70',honey)
 for(const [x,y,r] of [[19,42,15],[50,41,16],[35,47,15],[19,27,15],[50,28,15],[35,26,18]])bush(x,y,r)
 if(!snow)for(const [x,y] of [[12,29],[23,40],[43,24],[53,39],[37,46],[29,19]]){
  if(s==='spring')flower(x,y,2.4,white)
  else {oval(x,y,3.3,3.6,'#f44932',ink,.8);oval(x-1,y-1,1,1,butter);oval(x+2,y-4,2.4,1,pine,'',1,-.5)}
 }
}
function cottage(c:C,s:SeasonId,night:boolean,stage:number){
 const {path,oval,box,snow,flower}=studio(c,s)
 const glass=night?'#ffcd54':'#75c6c6'
 // Front elevation in world coordinates. Door centered on the garden path.
 oval(256,123,72,8,'#47342d4a')
 box(196,57,120,64,'#ffd791',3,ink,2)
 box(197,75,118,11,'#cc7946')
 for(let x=197;x<316;x+=5)box(x,88,1,29,'#eca660')
 for(let x of [197,234,273,310]){
  box(x,73,5,45,wood,1,ink,1.3);box(x+1,76,1,40,honey)
 }
 for(let x=196;x<316;x+=10)box(x,115,10,7,'#b29b7a',2,ink)
 box(291,19,14,38,'#b1492f',1,ink,2)
 for(let y=24;y<50;y+=5){box(292,y,12,1,honey);box(294+y%2*6,y,1,5,honey)}
 box(289,17,18,6,snow?white:wood,1,ink,1.6)
 const roof=path('M186 77Q196 68 204 35Q254 31 308 35Q314 63 326 77Q270 81 186 77Z','#97342b',ink,2)
 c.save();c.clip(roof)
 for(let j=0;j<6;j++)for(let i=0;i<16;i++){
  const x=184+i*10+j%2*5,y=30+j*8
  box(x,y,10,8,['#c13d2a','#e96635','#d45328','#ee7b3b'][(i*3+j*j)%4],2,'#8e2922',.8)
  box(x+1,y+1,7,1.6,'#ffb458',.7)
 }
 c.restore()
 box(202,31,108,6,snow?white:'#ee8637',3,ink,1.6)
 path('M186 76Q256 80 326 76L323 82H189Z',wood,ink,2)
 if(snow)path('M188 75Q194 62 206 67T233 67L281 66Q310 59 324 75Z',white)
 for(const x of [217,294]){
  box(x-12,86,24,23,glass,4,ink,2)
  box(x-10,88,20,5,night?white:'#c5f9ec',1)
  box(x-1,87,2,20,wood);box(x-11,94,22,2,wood)
  for(const d of [-1,1]){
   box(x+d*14-2,87,4,19,'#229383',1,ink)
   path('M'+(x+d*10)+' 88l'+(-d*6)+' 0q0 7 '+(d*6)+' 13Z',white)
  }
  box(x-13,107,26,7,'#c45b33',2,ink,1.5)
  box(x-14,106,28,3,honey,1,ink)
  for(let i=-2;i<=2;i++){
   oval(x+i*5,105,4,3,pine)
   flower(x+i*5,103+i%2,1.65,snow?white:i%2?'#ff7889':'#ffed91')
  }
 }
 path('M238 121V96A18 18 0 0 1 274 96V121Z',wood,ink,2)
 path('M242 121V97A14 14 0 0 1 270 97V121Z','#168073',ink,1.6)
 for(let x=245;x<270;x+=5)box(x,95,1,25,'#105854')
 oval(256,95,8,8,glass,ink,1.6)
 box(255,87,2,16,wood);box(249,94,14,2,wood)
 oval(265,109,2,2,'#ffbc27',ink)
 for(let i=0;i<2;i++)box(239-3*i,120+i*4,34+i*6,5,honey,1.5,ink)
 // High gable and sun medallion
 path('M222 76L256 23L290 76Z',butter,ink,2)
 for(let x=232;x<=280;x+=6)box(x,34+Math.abs(x-256)*1.6,1,41-Math.abs(x-256)*1.6,'#e6a14b')
 path('M215 79Q238 47 256 16Q274 47 297 79L289 81L256 32L223 81Z',wood,ink,2.4)
 path('M215 76Q238 44 256 16Q274 44 297 76','',snow?white:'#ffb75a',snow?5:2.4)
 oval(256,57,13,13,'#166a61',ink,1.8)
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5
  oval(256+8*Math.sin(a),57+8*Math.cos(a),1.2,2.6,butter,'',1,-a)
 }
 oval(256,57,5,5,'#ffbd21',ink)
 for(const x of [235,277]){
  box(x-3,86,6,9,night?white:'#ffcc44',2,ink,1.5)
  if(night)oval(x,91,9,10,'#ffe68955')
 }
 if(stage>=1){
  oval(256,96,7,7,'',pine,3.8)
  for(let j=0;j<8;j++)flower(256+7*Math.cos(j*.785),96+7*Math.sin(j*.785),.94,j%2?'#ff5876':white)
 }
 if(stage>=2)for(let x of [189,275]){
  path('M'+x+' 75q23 10 46 0','',ink)
  for(let i=0;i<5;i++){
   const u=x+6+8*i,v=80-(i-2)**2*.7
   path('M'+u+' '+v+'l6 0 -3 6Z',['#fc5b63',butter,'#45beb0'][i%3],ink,.6)
   if(night)oval(u,v,4,4,'#ffdb7777')
  }
 }
 if(stage>=3){
  box(192,115,16,9,wood,2,ink)
  for(let i=-2;i<=2;i++)oval(200+i*3,112,2,5,pine,'',1,i*.4)
  box(309,103,2,20,ink)
 }
}
function cached(w:number,h:number,paint:(c:C)=>void){
 const target=document.createElement('canvas')
 target.width=w*3;target.height=h*3
 const c=target.getContext('2d')!
 c.scale(3,3);paint(c)
 return target
}
let base:{season:SeasonId,ground:HTMLCanvasElement,tree:HTMLCanvasElement}|undefined
let home:{key:string,image:HTMLCanvasElement}|undefined
export function garden(c:C,s:SeasonId,t:number){
 if(base?.season!==s)base={season:s,ground:cached(512,448,g=>landscape(g,s)),tree:cached(72,80,g=>tree(g,s))}
 c.drawImage(base.ground,0,0,512,448)
 c.save();c.lineCap='round'
 for(let i=0;i<48;i++){
  const pond=i<10
  if(pond&&s==='winter')continue
  const x=pond?378+i*5+Math.sin(i+t*.03)*5:(i*89+t*.17)%512
  if(x>210&&x<295)continue
  const y=pond?313+i*7%16:426+i*13%21
  c.strokeStyle='rgba(233,255,234,'+(.45+.35*Math.sin(t*.05+i))+')'
  c.beginPath();c.moveTo(x,y);c.lineTo(x+2+i%7,y);c.stroke()
 }
 if(s!=='winter')for(let i=0;i<3;i++){
  const x=[115,350,429][i]+Math.sin(t*.023+i)*16,y=94+Math.cos(i+t*.035)*13
  c.fillStyle=ink;c.beginPath();c.ellipse(x,y,3,2,0,0,Math.PI*2);c.fill()
  c.fillStyle=honey;c.fillRect(x-1,y-1.6,2,3.2)
  c.fillStyle='#fffd';c.beginPath();c.ellipse(x,y-2,2,1.3+.6*Math.sin(t*.6),0,0,Math.PI*2);c.fill()
 }
 c.restore()
}
export function orchardTree(c:C,x:number,y:number){
 if(base)c.drawImage(base.tree,x-4,y-8,72,80)
}
export function house(c:C,s:SeasonId,night:boolean,stage:number,t:number){
 const key=s+night+stage
 if(home?.key!==key)home={key,image:cached(152,132,g=>{g.translate(-180,0);cottage(g,s,night,stage)})}
 c.drawImage(home.image,180,0,152,132)
 c.save()
 for(let i=0;i<3;i++){
  const f=(t*.009+i/3)%1
  c.fillStyle='rgba(255,252,238,'+(.73*(1-f))+')'
  c.beginPath();c.arc(298+f*10+Math.sin(t*.04+i)*2,16-f*19,2+f*4,0,Math.PI*2);c.fill()
 }
 if(stage>=3){
  c.translate(310,103);c.rotate(t*.045)
  for(const col of ['#ff5876',butter,'#45beb0',white]){
   c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(0,-7);c.lineTo(5,-6);c.fill();c.rotate(Math.PI/2)
  }
 }
 c.restore()
}
