// Artwork is rasterized once per pose. The same originals serve world, tools and inventory.
type C=CanvasRenderingContext2D
const ink='#4c2530',pine='#174e39',leaf='#68b938',lime='#b5e753',forest='#23844c',red='#eb3438',gold='#ffb51f',sun='#ffdf59',milk='#fff5d6',white='#fffcf1',rust='#a74726',oak='#d57938',peach='#ffc97c',teal='#219782'
function pen(c:C){
 c.lineCap=c.lineJoin='round'
 function finish(f:string,b:string,l:number){
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.lineWidth=l;c.strokeStyle=b;c.stroke()}
 }
 function box(x:number,y:number,w:number,h:number,f:string,r=2,b=ink,l=3){
  c.beginPath();c.roundRect(x,y,w,h,r);finish(f,b,l)
 }
 function o(x:number,y:number,r:number,h:number,f:string,b=ink,l=3,a=0){
  c.beginPath();c.ellipse(x,y,r,h,a,0,Math.PI*2);finish(f,b,l)
 }
 function p(d:string,f:string,b=ink,l=3){
  const q=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(q)}
  if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke(q)}
 }
 function line(x:number,y:number,u:number,v:number,f=ink,l=3){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish('',f,l)
 }
 function blade(x:number,y:number,a:number,r=1,f=leaf){
  c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
  p('M0 0 Q-20 -14 -3 -34 Q16 -23 0 0Z',f,pine,3.8)
  p('M-3 -30Q-9 -18 0 -4L-1 -24Z',lime,'')
  line(0,0,-2,-18,pine,2);c.restore()
 }
 function flower(x:number,y:number,r:number,petals=7,f=white,center=gold){
  c.save();c.translate(x,y);c.scale(r,r)
  for(let i=0;i<petals;i++){c.rotate(Math.PI*2/petals);o(0,-12,6,10,f,ink,2)}
  o(0,0,10,10,center);o(-3,-4,4,2.4,sun,'');c.restore()
 }
 return {box,o,p,line,blade,flower}
}
const species=['carrot','daisy','strawberry','lavender','tulip','sunflower','blueberry','pumpkin']
function crop(c:C,id:string,stage:number){
 const {o,p,line,blade,flower}=pen(c)
 o(48,81,35,7,'#3b1a2550','')
 if(stage===0){o(48,76,10,6,peach,ink,3,-.4);return}
 const ripe=stage===4,small=stage===3
 if(stage<3){
  line(48,78,48,stage===1?64:49,pine,6)
  blade(48,70,-1.06,stage===1?.68:1.04);blade(48,68,.76,stage===1?.74:1.1,forest)
  if(stage===2){blade(48,54,-.58,.85);blade(48,51,1.05,.72,lime)}
  return
 }
 c.save();c.translate(48,80);if(small)c.scale(.77,.77);c.translate(-48,-80)
 line(48,79,48,34,pine,7);line(47,77,47,35,leaf,2.5)
 for(const j of [-1,1]){
  blade(48,79,j*1.24,1.17,forest);blade(48,74,j*.78,1.15)
 }
 switch(id){
 case 'carrot':
  for(let j=-2;j<=2;j++)blade(48,47,j*.51,j%2?1:1.26,j%2?leaf:forest)
  p('M25 57C22 34 78 35 71 60Q64 76 41 87Q30 79 25 57Z',ripe?'#ff7719':'#f3bf52')
  p('M29 58Q27 44 53 46Q34 52 38 72Z','#ffba39','')
  line(57,61,69,58,rust);line(33,69,44,68,rust);line(34,54,43,52,milk,4)
  break
 case 'pumpkin':
  p('M48 53Q38 28 59 20L65 28Q51 30 55 49Z',forest,pine,4)
  p('M53 39Q84 7 80 37C79 49 62 40 72 33','',pine,3)
  blade(46,45,-.76,1.3,leaf)
  for(const j of [-1,1,0])o(48+j*20,62,18,22,ripe?(j?'#ff741a':'#ffa220'):leaf,ink,3,j*.23)
  o(41,54,4,9,sun,'',1,.4);break
 case 'strawberry':
  blade(46,51,-.82,1.18);blade(51,48,.65,1.1,forest)
  flower(31,35,.61,5)
  for(const [x,y,a] of [[62,50,.32],[36,65,-.25]]){
   c.save();c.translate(x,y);c.rotate(a)
   p('M0 22C-9 22 -21 3 -18 -8C-13 -23 13 -23 18 -8C22 3 8 22 0 22Z',ripe?red:peach)
   p('M-16 -14L-5 -15L0 -24L6 -15L16 -14L7 -7L0 -11L-8 -6Z',leaf,pine,2.5)
   for(const [u,v] of [[-9,-1],[0,2],[9,-1],[-5,9],[5,9]])o(u,v,1.6,2.3,milk,'')
   c.restore()
  }break
 case 'blueberry':
  for(const j of [-1,1])blade(48,46,j*.67,1.18,j>0?forest:leaf)
  for(const [x,y] of [[35,40],[61,38],[24,59],[71,57],[48,67]]){
   o(x,y,13,13,ripe?'#5455bd':'#8fc5ba')
   o(x-4,y-5,5,3,'#c6ebff','',1,-.46)
   o(x+3,y+3,4,3.4,'#35275f','')
  }break
 case 'sunflower':
  flower(48,35,ripe?1.39:1.1,12,gold,'#903920')
  for(let j=0;j<7;j++)o(48+7*Math.cos(j*.898),35+7*Math.sin(j*.898),1.6,1.6,peach,'')
  break
 case 'daisy':
  for(const [x,y,r] of [[22,52,.83],[68,47,.94],[42,27,1.03]]){line(48,76,x,y,pine,4);flower(x,y,ripe?r:.58,8)}
  break
 case 'tulip':
  for(const [x,y] of [[24,44],[70,39],[46,24]]){
   line(48,77,x,y,pine,5)
   c.save();c.translate(x,y);if(!ripe)c.scale(.7,.74)
   p('M-14 -11L-5 -5L0 -16L7 -5L14 -11Q18 17 0 18Q-19 16 -14 -11Z',x===46?'#ff7692':red)
   p('M-9 -3Q-7 11 0 12','',peach,3);c.restore()
  }break
 case 'lavender':
  for(let j=-1;j<=1;j++){
   c.save();c.translate(48,75);c.rotate(j*.45);line(0,0,0,-53,pine,4)
   for(let i=0;i<(ripe?6:4);i++)o((i%2?1:-1)*4,-29-i*6,7,9,i%2?'#9665d6':'#ce99ff',ink,2.4,i%2?.54:-.54)
   c.restore()
  }break
 }
 c.restore()
}
function pet(c:C,kind:string,pose:string){
 const {p,o,line,box}=pen(c)
 const hen=kind==='hen',dog=kind==='pet_puppy',rabbit=kind==='pet_bunny',calico=kind==='pet_calico_cat'
 const asleep=pose==='sleep',blink=pose==='blink',up=pose==='sit_1',peck=pose==='peck'
 const fur=hen||calico?white:dog?'#d77b36':rabbit?'#e7d3be':'#ffaf55'
 if(hen){
  p('M19 54Q-3 19 24 31Q25 12 38 32L42 61Z',white)
  for(const x of [38,56]){line(x,67,x,81,ink,5);line(x-4,82,x+7,82,ink,5);line(x-3,82,x+6,82,gold,2)}
  o(43,54,31,22,white);p('M23 49Q30 73 51 58Q46 41 23 49Z',milk)
  c.save();c.translate(peck?68:61,peck?62:32);if(peck)c.rotate(.92)
  for(let i=-1;i<=1;i++)o(i*7-4,-16+Math.abs(i)*3,6,9,red,ink,2)
  o(10,16,6,9,red);o(0,1,19,18,white);p('M16 -1L28 5L15 9Z',gold)
  o(5,0,3.5,4.5,ink,'');o(6,-2,1.6,1.6,white,'');o(1,8,5,2.6,'#ffa88b','');c.restore();return
 }
 const patch=dog?'#894537':calico?'#463340':'#db6927'
 if(!rabbit){
  const d=asleep?'M32 71Q7 80 8 61Q7 50 20 57':up?'M65 72Q92 76 87 44':'M65 71Q94 77 84 54'
  p(d,'',ink,16);p(d,'',patch,10)
  if(!asleep)o(up?87:84,up?44:54,5,5,milk,'')
 }else o(75,63,12,12,white)
 if(asleep){o(53,66,34,17,fur);o(67,63,13,11,calico?patch:milk,'')}
 else{
  o(48,63,23,22,fur);o(48,66,15,17,milk,'')
  for(const x of [34,62])o(x,80,10,6,white)
  box(32,55,32,8,teal,4);o(48,64,5,5,gold,ink,2)
 }
 c.save();c.translate(asleep?38:48,asleep?60:rabbit?43:up?34:36)
 if(asleep){c.rotate(-.16);c.scale(.88,.82)}
 for(const j of [-1,1]){
  if(rabbit){
   const tilt=asleep?j*1.15:j*(up?.42:.23)
   o(j*15,-22,9,20,fur,ink,3,tilt);o(j*15,-23,4,13,'#fc9e99','',1,tilt)
  }else if(!dog){
   c.save();c.scale(j,1)
   p('M8 -14L25 -27Q30 -12 25 3Z',calico&&j>0?patch:fur)
   p('M14 -14L23 -21L23 -8Z','#ed8381','');c.restore()
  }
 }
 o(0,1,27,22,fur)
 if(dog)for(const j of [-1,1])o(24*j,-2,9,18,patch,ink,3,-.36*j)
 if(calico){
  p('M-23 -10Q-18 -21 0 -19L-5 -4Q-16 5 -23 -10Z',oak,'')
  p('M23 -10Q15 -21 4 -19Q7 -3 23 -10Z',patch,'')
 }else if(!dog&&!rabbit)for(let j=-1;j<=1;j++)line(6*j,-18,5*j,-11+Math.abs(j)*-2,patch,3)
 o(0,11,14,9,white,'')
 for(const j of [-1,1]){
  const x=j*11
  if(asleep||blink)p('M'+(x-4)+' 2q4 4 8 0','',ink,3)
  else {o(x,1,3.6,5,ink,'');o(x-1,-1,1.6,1.8,white,'')}
  o(j*17,8,4,2.3,'#ff9b80','')
  if(!dog)for(const y of [6,11])line(j*21,y,j*31,y+(y===6?-2:2),ink,1.7)
 }
 o(0,7,dog?5:3.3,dog?3.5:2.4,dog?ink:'#e68b80',ink,1.7)
 p('M-6 12Q-3 16 0 11Q3 16 6 12','',ink,1.8)
 c.restore()
}
function furniture(c:C,id:string){
 const {o,p,line,box,flower,blade}=pen(c)
 if(id==='lantern'){
  box(42,35,12,49,rust);box(33,79,30,7,oak)
  box(30,18,36,39,gold,7);box(37,25,22,25,sun,5,'');line(48,24,48,54,rust)
  p('M20 24L48 7L76 24Z',teal);o(48,8,5,5,gold)
  box(25,53,46,7,teal);return
 }
 if(id==='bench'){
  for(const x of [18,70])box(x,34,8,50,rust)
  for(const y of [26,39])box(10,y,76,12,oak)
  p('M13 55H82L91 66H5Z',peach);box(5,66,86,7,oak)
  for(const x of [21,73])o(x,32,2,2,ink,'');return
 }
 if(id==='crate'){
  box(12,33,72,48,rust);for(let y=34;y<80;y+=16)box(12,y,72,14,oak)
  for(const x of [16,72]){box(x,32,8,51,peach);o(x+4,39,2,2,ink,'')}
  box(34,39,28,5,ink);return
 }
 if(id==='flowerpot'){
  for(let j=-2;j<=2;j++){blade(48,59,j*.59);flower(48+j*15,23+j*j*4,.58,6,j%2?red:milk)}
  p('M22 56H74L66 86H30Z',oak);box(17,49,62,12,peach);flower(48,72,.4);return
 }
 box(42,50,12,36,rust);box(22,28,52,39,oak)
 p('M13 32L48 7L83 32L77 38L48 18L19 38Z',id==='birdhouse'?red:teal)
 if(id==='birdhouse'){o(48,44,10,10,ink);box(35,56,26,6,peach)}
 else for(let j=0;j<3;j++)for(let i=0;i<2;i++)o(33+j*15,41+i*15,6,6,gold,ink,4)
}
const sprites=new Map<string,HTMLCanvasElement>()
export function harvestArt(name:string){
 const saved=sprites.get(name);if(saved)return saved
 const cropMatch=/^crop_([a-z]+)_([0-4])$/.exec(name)
 const animal=/^(cat|pet_bunny|pet_puppy|pet_calico_cat|hen)_(sleep|sit_0|sit_1|blink|peck|stand)$/.exec(name)
 const decor=/^deco_(lantern|bench|flowerpot|birdhouse|beehotel|crate)$/.exec(name)
 if(!(cropMatch&&species.includes(cropMatch[1]))&&!animal&&!decor)return
 const a=document.createElement('canvas');a.width=a.height=288
 const c=a.getContext('2d')!;c.scale(3,3)
 if(cropMatch)crop(c,cropMatch[1],+cropMatch[2])
 if(animal)pet(c,animal[1],animal[2])
 if(decor)furniture(c,decor[1])
 sprites.set(name,a)
 return a
}

// A planter for each shared meal, plus a lit arch at the end of the year.
export function bridgeGarden(c:C,choices:readonly string[],finished:boolean,t:number){
 if(!choices.length)return
 c.save()
 const {box,o,p,flower,blade}=pen(c)
 if(finished){
  p('M221 417V387C221 365 291 365 291 387V417','',ink,6)
  p('M221 417V387C221 365 291 365 291 387V417','',oak,3)
  for(let i=0;i<11;i++){
   const a=i*Math.PI/10,x=256+35*Math.cos(a),y=389-18*Math.sin(a)
   o(x,y,5,4,forest,pine,1)
   flower(x,y,.19,6,i%2?milk:gold)
   o(x,y+5,1.9,1.9,sun,ink,.6)
   c.globalAlpha=.22+.14*Math.sin(i+t*.05);o(x,y+5,5,5,gold,'');c.globalAlpha=1
  }
 }
 choices.forEach((v,i)=>{
  c.save();c.translate([202,310,167,345][i],410);c.scale(.37,.37)
  box(-39,-17,78,28,oak,4,ink,4)
  box(-42,-22,84,10,peach,3)
  for(let j=-1;j<=1;j++){
   const x=j*23
   blade(x,-17,-.76,.86,forest);blade(x,-17,.75,.88,leaf)
   flower(x,-39+6*Math.abs(j),.64,6,v==='berry'?(j?milk:'#ff7291'):(j?gold:sun),v==='berry'?gold:rust)
  }
  c.restore()
 })
 c.restore()
}

// Small oak buffet. Each shared project has a permanent place, in any completion order.
let buffet:{key:string,image:HTMLCanvasElement}|undefined
export function gardenTable(c:C,items:string[],t:number){
 if(!items.length)return
 const key=items.join('/')
 if(buffet?.key!==key){
  const image=document.createElement('canvas')
  image.width=456;image.height=348
  const g=image.getContext('2d')!
  g.scale(2,2)
  const {box,o,p,line,blade,flower}=pen(g)
  const has=(id:string)=>items.includes(id)
  o(114,151,108,16,'#3b41273d','')
  for(const x of [25,184]){
   box(x,100,18,56,rust,3,ink,4);box(x+3,119,6,31,oak,2,'')
   o(x+9,139,3,3,gold,ink,1.3)
  }
  box(32,131,160,11,oak,2)
  p('M12 98L29 69H198L216 98V114H12Z',rust,ink,5)
  p('M12 98L29 69H198L216 98Z',peach)
  box(14,101,200,7,oak,1,'')
  p('M37 70H188L199 98V120H27V98Z',milk)
  g.save();g.clip(new Path2D('M37 70H188L199 98V120H27V98Z'))
  for(let i=0;i<11;i++)box(28+i*17,70,8,50,'#df443971',0,'')
  for(let i=0;i<4;i++)box(25,75+i*13,176,6,'#df44396b',0,'')
  g.restore()
  line(28,98,198,98,rust,2)
  for(let i=0;i<14;i++)o(35+12*i,120,6,4,milk,ink,1.5)
  if(items.length>=4){
   for(const x of [19,208]){
    box(x-3,18,6,74,oak);o(x,17,6,6,gold)
   }
   p('M19 18Q112 54 208 18','',ink,3)
   for(let i=1;i<=8;i++){
    const u=i/9,x=19+189*u,y=18+72*u*(1-u)
    p('M'+(x-9)+' '+y+'l9 15 9 -15Z',[red,sun,teal][i%3],ink,1.7)
   }
  }
  if(has('sunflower')||has('tulip')){
   for(const x of [45,68]){
    const tall=has('sunflower'),y=x===45?33:47
    line(x,y,56,71,pine,4);blade(56,68,x===45?-.94:.94,.67)
    if(tall)flower(x,y,.76,10,sun,rust)
    else flower(x,y,.6,5,'#ff7788')
   }
   box(43,60,26,24,teal,7);box(41,58,30,6,milk,2)
  }
  if(has('tulip')){
   for(const j of [-1,1]){
    o(90+j*8,53,6,10,'#fb5993',ink,2,j*.65)
    o(90+j*6,63,5,6,'#ffac67',ink,1.8)
   }
   line(90,54,90,66)
   line(90,66,90,78,pine,2)
  }
  if(has('daisy')){
   o(167,59,13,12,milk);o(145,62,20,19,'#35aba5')
   p('M130 58L114 48L108 51L128 72',teal)
   o(145,47,16,5,milk);o(145,40,4,4,gold)
   flower(145,63,.4)
  }
  if(has('lavender')){
   o(192,48,9,13,'',ink,3)
   box(179,49,26,35,sun,4)
   box(175,77,34,8,teal)
   p('M174 51L188 38H196L210 51Z',pine)
   p('M192 74Q181 68 193 55Q204 70 192 74',white,'')
   for(let i=0;i<5;i++)o(177+i,66-i*4,4,3,'#b191ff',ink,1.4)
  }
  if(has('strawberry')){
   o(90,88,30,7,'#ad392d66','')
   box(69,54,42,36,'#f35256',10,ink,4)
   box(72,57,36,9,'#fe9388',4,'')
   box(65,49,50,12,'#e32c45',4)
   for(let i=0;i<5;i++)box(69+i*10,50,5,9,milk,1,'')
   box(73,65,6,15,'#ffd7bc',3,'')
   p('M93 84C71 71 87 62 93 71C102 62 113 73 93 84Z',milk,'')
   blade(108,48,.85,.39);blade(107,48,-.4,.31)
   if(!has('carrot')&&!has('daisy')){
    p('M114 75Q134 111 157 75Z',teal)
    o(135,75,22,7,milk);o(135,76,17,4,'#ffb3a5','')
    line(143,76,161,53,ink,7);line(143,76,161,53,peach,3)
    p('M135 79Q113 69 132 72Q148 66 135 79',red,'')
   }
  }
  if(has('carrot')){
   o(134,88,25,7,'#f9fffa',ink,3)
   for(const [x,y] of [[125,83],[143,83],[134,74]]){
    o(x,y,11,7,'#ed933e',ink,2);o(x-3,y-2,5,2,sun,'')
    o(x+4,y,1.8,1.5,rust,'')
   }
  }
  if(has('blueberry')){
   p('M18 82H61L52 98H29Z',teal)
   for(let i=0;i<6;i++){
    const x=24+i*6,y=81-(i%2)*6
    o(x,y,5,5,'#615aa7',ink,1.5);o(x-1,y-2,1.6,1.2,milk,'')
   }
  }
  if(has('pumpkin')){
   for(const [x,y] of [[24,143],[197,148]]){
    box(x-3,y-24,6,11,pine,2)
    for(const j of [-1,1,0])o(x+j*10,y,12,16,'#ff8b23',ink,2)
    for(const j of [-1,1])o(x+j*7,y-3,3,4,sun,ink,2)
    p('M'+(x-7)+' '+(y+4)+'q7 9 14 0Z',sun,ink,2)
   }
  }
  buffet={key,image}
 }
 c.drawImage(buffet.image,303,101,76,58)
 if(items.includes('lavender')){
  const light=c.createRadialGradient(367,123,1,367,123,11)
  light.addColorStop(0,'#fff380aa');light.addColorStop(1,'#ffbc3200')
  c.save();c.globalAlpha=.74+Math.sin(t*.07)*.2;c.fillStyle=light;c.fillRect(356,112,22,22);c.restore()
 }
}
