// Each collectible lives in a 96-unit square, with its feet on y=88.
type C=CanvasRenderingContext2D
const ink='#4c2631',red='#e44038',rose='#ff7970',gold='#ffb72c',sun='#ffe275',milk='#fff4d4',wood='#b65a32',oak='#e99246',teal='#168579',mint='#66d5ad',pine='#174e46',sky='#78dcf1',blue='#367698'
function paint(c:C,k:number){
 c.lineCap=c.lineJoin='round'
 function finish(f:string,b:string,w:number){
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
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
 }
 function line(x:number,y:number,u:number,v:number,f=ink,l=1.6){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish('',f,l)
 }
 function bloom(x:number,y:number,r:number,f:string){
  for(let i=0;i<5;i++)oval(x+r*Math.sin(i*1.257),y+r*Math.cos(i*1.257),r*.85,r*.85,f,'')
  oval(x,y,r*.68,r*.68,gold,'')
 }
 function stud(x:number,y:number,r=2.3,f=gold){
  oval(x,y,r,r,f,ink,1.3);oval(x-r*.28,y-r*.33,r*.35,r*.26,milk,'')
 }
 function star(x:number,y:number,r:number){
  c.save();c.translate(x,y);c.scale(r/10,r/10)
  p('M0 -10L3 -4 10 -3 5 2 6 9 0 6 -6 9 -5 2 -10 -3 -3 -4Z',gold,ink,1.8)
  p('M0 -8L1 0 -7 -2 -2 -3Z',sun,'');c.restore()
 }
 function apple(x:number,y:number,f=red){
  oval(x,y,5,5,f,ink,1.4);oval(x-1.6,y-2,1.5,1,milk,'')
  oval(x+2,y-5,3.8,1.8,mint,pine,1.2,-.55)
 }
 function bird(x:number,y:number,f:string){
  c.save();c.translate(x,y)
  p('M-3 -3L-13 -6Q-10 3 -5 3',f)
  oval(0,0,8,6,f);oval(2,1,5,4,milk,'')
  oval(5,-5,6,6,f);oval(6,-6,1.4,1.5,ink,'')
  p('M10 -6L15 -4 10 -2Z',gold,ink,1.3)
  oval(-3,-.6,5,3,f,ink,1.2,-.3);c.restore()
 }
 switch(k){
 case 0:
  for(const x of [23,48,73]){
   line(x,30,48+(x-48)*.8,72,pine,4)
   for(const j of [-1,1])oval(x+6*j,57,5,11,j>0?teal:'#82b944',pine,1.8,j*.92)
  }
  for(const [x,y,r] of [[48,24,19],[20,37,14],[76,37,14],[37,48,13],[60,49,12]]){
   c.save();c.translate(x,y);c.scale(r/18,r/18)
   for(let j=0;j<12;j++){
    c.rotate(Math.PI/6);oval(0,-11,4.6,7,gold,ink,1.35);oval(0,-14,2.4,3,sun,'')
   }
   oval(0,0,9,9,'#803228');oval(0,-2,7,5,'#a24e2b','')
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)oval(i*4,j*4,1,1,'#f09a3e','')
   c.restore()
  }
  box(15,69,66,18,wood,3);box(18,71,60,11,oak,2,'')
  for(let i=23;i<80;i+=10)line(i,72,i,85,wood)
  box(12,65,72,7,gold,2);line(15,67,81,67,milk)
  for(const x of [19,77])stud(x,77)
  oval(48,75,11,10,teal);bloom(48,75,3.9,milk)
  break
 case 1:
  for(const x of [15,76])box(x,30,5,39,oak)
  box(11,60,74,27,wood,3);box(15,64,66,19,oak,1)
  for(let x=21;x<82;x+=9)line(x,66,x,81,wood)
  box(6,56,84,7,gold,2);line(10,58,86,58,milk)
  box(29,66,38,16,teal,8);apple(48,75)
  for(const x of [36,60])stud(x,74)
  for(const x of [21,29,37])apple(x,51,x===29?gold:red)
  for(const x of [46,59,72]){
   box(x,42,10,14,milk,3);box(x+1.5,46,7,8,x===46?gold:x===59?rose:mint,2,'')
   box(x+2,39,6,4,wood);line(x+3,47,x+3,50,milk)
  }
  for(let i=0;i<8;i++){
   const x=8+i*10,u=16+i*8,f=i%2?milk:red
   p('M'+u+' 18h8L'+(x+10)+' 33v2a5 5 0 0 1 -10 0v-2Z',f,ink,1.5)
   line(x+1,33,x+9,33,i%2?oak:rose,2)
  }
  box(14,15,68,5,oak,2);oval(48,17,14,13,gold);oval(48,17,11,10,milk,wood,1.5)
  c.save();c.translate(48,19);c.scale(1.48,1.48);apple(0,0);c.restore()
  break
 case 2:
  line(58,66,89,34,ink,6);line(58,66,89,34,oak,2.7);line(83,32,92,32,ink,5)
  line(12,16,12,56,ink,4);p('M13 15L38 22 13 31Z',teal);stud(12,14,3);bloom(21,22,2,milk)
  for(const x of [24,36,49,61]){apple(x,43,x===36?gold:red);apple(x-3,49)}
  apple(43,36,red);apple(55,37,gold)
  box(9,49,63,20,red,3);line(10,59,71,59,ink);line(11,52,70,52,rose,3)
  for(const x of [13,36,61]){box(x,48,6,21,oak);stud(x+3,52,1.6)}
  for(const x of [21,59]){
   oval(x,75,12,12,wood);oval(x,75,8,8,ink)
   for(let i=0;i<8;i++)line(x,75,x+8*Math.cos(i*.785),75+8*Math.sin(i*.785),oak,1.8)
   stud(x,75,4)
  }
  break
 case 3:
  box(38,63,20,24,wood,2)
  for(let i=2;i>=0;i--){
   const y=15+i*15,r=18+i*9
   c.save();c.translate(48,y);c.scale(r/36,1)
   p('M0 -5Q15 14 36 23Q30 29 19 26Q8 35 0 28Q-11 35 -20 26Q-30 30 -36 23Q-16 13 0 -5Z',i===2?pine:teal)
   p('M-29 20Q-12 27 0 22Q14 27 29 20','',mint,3)
   c.restore()
  }
  for(const [x,y] of [[44,28],[55,38],[34,46],[48,53],[65,51],[26,61],[57,66],[74,65]])stud(x,y,3.7,x%3?red:gold)
  star(48,15,12)
  for(const [x,y,f] of [[16,71,red],[58,74,teal]] as const){
   box(x,y,21,88-y,f,2);box(x-1,y,23,5,f,1);line(x+10,y+1,x+10,87,gold,4)
   for(const j of [-1,1])oval(x+10+j*4,y-2,5,2.7,gold,ink,1.3,j*-.5)
  }
  break
 case 4:
  box(13,23,70,62,wood,3);box(17,29,62,41,'#382442')
  for(const x of [13,78])box(x,23,5,59,gold)
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(96,0);c.scale(-1,1)}
   p('M15 25H48Q45 40 22 47Q30 54 28 68H15Z',red)
   p('M21 43Q29 39 34 29M21 52L22 64','',rose,3)
   box(14,46,11,4,gold,1)
   c.restore()
  }
  for(const x of [34,62]){
   oval(x,67,8,11,x===34?teal:rose)
   if(x===34)for(const d of [-6,6])oval(x+d,46,4,4,oak)
   else for(const d of [-4,4])oval(x+d,42,3,8,milk)
   oval(x,53,9,8,x===34?oak:milk)
   for(const d of [-3,3])oval(x+d,52,1.2,1.7,ink,'')
   oval(x,55,1.5,1,ink,'')
  }
  box(9,68,78,7,gold);box(12,75,72,12,red,2)
  for(let x=18;x<=78;x+=10)stud(x,81,2.4)
  box(9,18,78,9,red,3);for(let x=16;x<=80;x+=8)stud(x,22,2)
  oval(48,19,18,14,gold);oval(48,19,15,11,'#aa2938');star(48,17,10)
  break
 case 5:
  for(const d of [-1,1]){
   line(44+d*13,57,44+d*24,86,ink,8);line(44+d*13,57,44+d*24,86,oak,4)
  }
  box(40,8,8,60,oak)
  box(10,16,68,49,milk,2);box(14,20,60,41,sky,1,'',0)
  oval(60,31,7,7,sun,'')
  p('M14 49L30 28 45 45 55 37 74 52V61H14Z',blue,'')
  p('M22 39L30 28 38 37 31 35 29 38 26 36Z',milk,'')
  p('M14 43Q29 42 46 54Q61 44 74 46V61H14Z',teal,'')
  p('M14 51Q45 57 74 51V61H14Z','#acd24a','')
  for(let i=0;i<5;i++)bloom(19+i*7,56+i%2*2,1.3,i%2?milk:red)
  box(34,13,20,6,oak);stud(44,16,1.6);box(6,64,76,6,oak)
  oval(70,77,18,10,milk,ink,2,-.25)
  for(const [x,y,f] of [[59,77,red],[66,73,gold],[74,71,teal],[81,75,blue]] as const)oval(x,y,3,3,f,'')
  line(65,86,88,49,ink,5);line(65,86,88,49,wood,2.4)
  p('M82 54Q81 47 91 40Q93 53 86 55Z',red)
  break
 case 6:
  p('M31 38H65L74 85H22Z',milk)
  p('M57 39H64L72 84H61Z','#f3c585','')
  p('M18 45Q23 19 48 13Q73 19 78 45Z',red)
  p('M25 39Q34 20 48 17','',rose,4)
  box(17,43,62,6,wood,2)
  p('M39 85V70A9 9 0 0 1 57 70V85Z',teal)
  line(48,64,48,84,pine);stud(53,76,1.7)
  box(20,83,56,5,oak)
  for(const x of [18,78]){
   box(x-8,78,16,9,wood,2);box(x-10,74,20,5,oak)
   for(let j=-1;j<=1;j++){oval(x+5*j,73,4,4,pine,'');bloom(x+5*j,71+j%2,2,j?gold:rose)}
  }
  break
 case 7:
  line(41,10,76,79,ink,5);line(55,10,20,79,ink,5)
  p('M48 18Q71 46 87 81L10 81Q24 47 48 18Z',teal)
  p('M48 19Q55 59 81 79H63Z',mint,'')
  p('M48 26L70 81H25Z',wood)
  p('M48 30L34 79H62Z',ink,'')
  p('M48 22L24 81H15ZM48 22L72 81H81Z',milk,ink,1.4)
  p('M8 32Q48 52 88 32','',ink,2)
  for(let i=0;i<7;i++){
   const y=42-(i-3)**2*.9
   p('M'+(13+i*10)+' '+y+'h10l-5 10Z',[red,gold,mint][i%3],ink,1.3)
  }
  box(44,49,8,11,sun,2);box(43,48,10,3,oak)
  oval(48,81,39,7,red);oval(48,80,31,4,rose,'')
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(96,0);c.scale(-1,1)}
   p('M48 77Q40 72 29 73L25 82Q40 81 48 86Z',milk)
   line(32,77,43,79,oak,1);c.restore()
  }
  break
 case 8:
  oval(48,83,23,5,'#84aab5')
  p('M39 57H57Q52 72 65 79Q48 86 31 79Q44 72 39 57Z','#a0c7ca')
  line(45,64,43,76,milk,3);oval(48,62,13,4,blue)
  p('M12 46Q19 63 48 61Q77 63 84 46Z','#73a3b8')
  oval(48,45,38,10,'#bce3d8');oval(48,45,33,7,blue);oval(48,46,29,5,sky,'')
  line(40,47,51,47,milk,1.6)
  bird(27,36,red);c.save();c.translate(96,0);c.scale(-1,1);bird(27,36,blue);c.restore()
  for(const [x,y,a] of [[41,23,-.55],[48,17,.15],[54,25,.6]])oval(x,y,2,4,sky,blue,1.2,a)
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(96,0);c.scale(-1,1)}
   oval(25,82,10,4,pine,'');oval(22,79,8,3,teal,pine,1,-2.3)
   bloom(30,81,2.6,gold);bloom(22,83,2,rose);c.restore()
  }
  break
 }
}
function rotor(c:C,angle:number){
 c.save();c.translate(48,40);c.rotate(angle)
 c.lineJoin='round'
 for(let i=0;i<4;i++){
  c.rotate(Math.PI/2)
  c.fillStyle=milk;c.strokeStyle=ink;c.lineWidth=2
  c.beginPath();c.roundRect(-4,-37,12,25,1);c.fill();c.stroke()
  c.fillStyle=oak;c.fillRect(-3,-36,10,4)
  c.fillStyle=wood;c.fillRect(-4,-37,3,37);c.fillRect(2,-32,1,19)
  for(let j=0;j<3;j++)c.fillRect(-2,-30+j*6,10,1.4)
  c.strokeRect(-4,-37,3,37)
 }
 c.beginPath();c.arc(0,0,6,0,Math.PI*2);c.fillStyle=gold;c.fill();c.stroke()
 c.beginPath();c.arc(-1,-1,2,0,Math.PI*2);c.fillStyle=milk;c.fill();c.restore()
}
const originals=new Map<number,HTMLCanvasElement>()
const icons=new Map<number,string>()
function canvas(){
 const a=document.createElement('canvas');a.width=a.height=384
 a.getContext('2d')!.scale(4,4)
 return a
}
export function drawFind(c:C,k:number,time=0){
 let a=originals.get(k)
 if(!a){a=canvas();paint(a.getContext('2d')!,k);originals.set(k,a)}
 c.drawImage(a,0,0,96,96)
 if(k===6)rotor(c,Math.PI/4+time*.012)
}
export function findIcon(k:number){
 if(!icons.has(k)){
  const a=canvas();drawFind(a.getContext('2d')!,k);icons.set(k,a.toDataURL())
 }
 return icons.get(k)!
}
