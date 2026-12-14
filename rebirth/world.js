const $=id=>document.getElementById(id),canvas=$('garden'),ctx=canvas.getContext('2d'),panel=$('panel'),box=$('body')
const key='lindenhain-bruch-1',defaults={x:690,y:618,step:0,draft:{},chosen:[],attempts:[],music:0,sound:.35,wood:0,growth:0,marks:[],review:[]}
let s=structuredClone(defaults),fail=false
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{fail=true}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{if(!fail)toast('Speichern ist in diesem Browser gesperrt.');fail=true}}
let timer
function toast(t){clearTimeout(timer);$('note').textContent=t;$('note').hidden=false;timer=setTimeout(()=>$('note').hidden=true,3600)}
const beds=new Image; beds.src="beds.webp"
const bg=new Image,atlas=new Image
bg.src='garden.webp';atlas.src='actors.webp'
const sprites=[]
function extract(){
 for(let i=0;i<16;i++){
 let a=document.createElement('canvas');a.width=a.height=156
 let g=a.getContext('2d');g.drawImage(atlas,i%4*156.75,Math.floor(i/4)*156.75,156.75,156.75,0,0,156,156)
 let d=g.getImageData(0,0,156,156)
 for(let j=3;j<d.data.length;j+=4)if(d.data[j]<105)d.data[j]=0
 g.putImageData(d,0,0);sprites.push(a)
 }
}
let ac,melody=0,last=0
function tone(f,v=.2,d=.3,music=false){
 if(!ac)return
 let o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime
 o.type='sine';o.frequency.value=f;o.connect(gain);gain.connect(ac.destination)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v*(music?s.music:s.sound),t+.035);gain.gain.exponentialRampToValueAtTime(.0001,t+d);o.start();o.stop(t+d+.02)
}
function audio(){if(!window.AudioContext)return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}
for(let e of ['pointerdown','keydown'])window.addEventListener(e,audio,{passive:true})
setInterval(()=>{
 if(!ac||!s.music||document.hidden)return
 let i=melody++%32,base=[196,146.83,164.81,130.81][i>>3],vol=panel.open?.035:.09
 if(i%8===0)tone(base,vol,3,true)
 let n=[2,3,3.75,0,3,2.5,0,0,3,4,5,0,4,3,0,2,2,3,4,4.76,0,3,0,0,4,5,6,0,4,0,3,0][i]
 if(n)tone(base*n,vol*.65,1.8,true)
},510)
let focusBed=false,width,height,scale,cx=770,cy=530,left,viewY,face=1,flip=false,travel=0,walking=false,path=[],goal=null,keys=new Set,ready=false
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function resize(){width=canvas.clientWidth;height=canvas.clientHeight;let dpr=Math.min(devicePixelRatio,2);canvas.width=width*dpr;canvas.height=height*dpr;scale=Math.max(width/1585,height/992,Math.min(width/1220,height/730));ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize()
const zones=[
 ['Mila',842,631,40,58,774,631],
 ['Beet',1055,613,124,80,900,650],
 ['Haus',462,209,285,140,455,372],
 ['Gewächshaus',1140,188,153,115,1170,326],
 ['Bank',163,571,98,46,300,593],
 ['Tisch',266,824,96,44,370,825],
 ['Bach',1425,463,110,108,1410,461]]
function free(x,y){
 if(x>=1300)return y>=449&&y<=482&&x<=1550
 // Enter from the grass behind the pergola. Posts and furniture have
 // ground footprints, independent of the height of the roof.
 if(y>=628&&x<491){
   if(y<=676)return x>=156
   if(x<167||x>378||y>886)return false
   return y<=786 || x>=366 || y>=877
 }
 // Only the trunk and bench block the player. The crown overhangs the grass.
 if(x<286)return (x>=240&&y>=470&&y<=512)||(x>=277&&y>=470&&y<=644)||(x>=156&&y>=628&&y<=644)
 if(y<363&&!(x>=1140&&x<=1230&&y>=311)||y>904||x>1270&&y>500)return false
 if(y<399&&x<392||y<430&&x<360||y>800&&x<553||y>850&&x>976||y>772&&x>1120)return false
 if(x>925&&x<1185&&y>553&&y<691||Math.hypot(x-842,y-631)<34)return false
 return true
}
// Search the walkable grid. Snap unreachable clicks to the nearest accessible point.
function route(x,y,action){
 focusBed=false;keys.clear();goal=action;path=[]
 let startX=Math.round(s.x/10)*10,startY=Math.round(s.y/10)*10
 let q=[{x:startX,y:startY}],seen=new Set(),best=q[0],dist=Infinity
 for(let k=0;k<q.length;k++){
  let a=q[k],d=(a.x-x)**2+(a.y-y)**2
  if(d<dist){best=a;dist=d}if(d<=50)break
  for(let [u,v] of [[10,0],[-10,0],[0,10],[0,-10],[10,10],[10,-10],[-10,10],[-10,-10]]){
   let X=a.x+u,Y=a.y+v,id=X*2000+Y
   if(!seen.has(id)&&free(X,Y)&&(!a.prev||free(a.x,Y)&&free(X,a.y))){seen.add(id);q.push({x:X,y:Y,prev:a})}
  }
 }
 for(let a=best;a.prev;a=a.prev)path.push(a)
 if(!path.length)arrive()
}
function arrive(){save();let f=goal;goal=null;if(f)f()}
function go(i){
 let [name,x,y,w,h,X,Y]=zones[i]
 route(X,Y,()=>{face=i===0||i===1||i===4||i===5?1:2;flip=i===4||i===5;visit(i)})
}
canvas.onpointerdown=e=>{
 if(!ready||panel.open)return
 let x=left+e.clientX/scale,y=viewY+e.clientY/scale
 let i=zones.findIndex(([name,X,Y,w,h])=>Math.abs(X-x)<w&&Math.abs(Y-y+(name==='Mila'?55:0))<h)
 if(x>236&&x<294&&y>748&&y<792)i=5
 if(Math.hypot(x-842,y-500)<34)i=0
 if(i>=0)go(i);else route(x,y)
}
const moves={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}
onkeydown=e=>{if(panel.open||!ready||e.ctrlKey||e.metaKey)return;let k=e.key.toLowerCase();if(moves[k]){e.preventDefault();path=[];goal=null;focusBed=false;keys.add(k)}
 if(k==='e'&&!e.repeat){let distances=zones.map(z=>Math.hypot(s.x-z[5],s.y-z[6]));go(distances.indexOf(Math.min(...distances)))}}
onkeyup=e=>{keys.delete(e.key.toLowerCase());if(!keys.size)save()}
onblur=()=>{keys.clear();save()};onpagehide=save
function update(dt){
 walking=false;if(panel.open)return
 let dx=0,dy=0
 if(keys.size)for(let k of keys){dx+=moves[k][0];dy+=moves[k][1]}
 else if(path.length){dx=path.at(-1).x-s.x;dy=path.at(-1).y-s.y}
 else return
 let len=Math.hypot(dx,dy),step=Math.min(keys.size?Infinity:len,dt*247)
 if(len){let X=s.x+dx/len*step,Y=s.y+dy/len*step
 if(free(X,Y)||path.length&&free(path.at(-1).x,path.at(-1).y)){s.x=X;s.y=Y;travel+=step;walking=true}
 else if(path.length){path=[];goal=null;return}
 face=Math.abs(dx)>=Math.abs(dy)-.01?1:dy>0?0:2;flip=face===1&&dx<0}
 if(path.length&&len<=step){path.pop();if(!path.length)arrive()}
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function oval(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill()}
function sprite(i,x,y,size,reverse=false){ctx.save();ctx.translate(x,y);if(reverse)ctx.scale(-1,1);ctx.drawImage(sprites[i],-size/2,-size,size,size);ctx.restore()}
function bed(t,c=ctx){
 const n=s.growth
 c.save();c.translate(944,562)
 c.drawImage(beds,0,s.wood===1?275:0,550,275,-12,-6,247,139)
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 if(s.wood===2)for(let i=12;i<218;i+=8){
 c.fillStyle=i%16===4?'#b98a4f':'#83502d';c.fillRect(i,96,7,18)
 }
 if(n>=2){c.fillStyle='#dca763';for(let i=1;i<4;i++)c.fillRect(12+i*50,26,3,68)}
 if(n>=3)for(let j=0;j<15;j++){
 let x=25+Math.floor(j/5)*50+j%2*22,y=34+j%5*13,w=n===3?21:32+Math.sin(j+t)
 c.drawImage(sprites[14],x-w/2,y-w+8,w,w)
 if(n===5){for(let i=0;i<5;i++)dot(x+4*Math.cos(i*1.257),y-13+4*Math.sin(i*1.257),3,'#fffbea');dot(x,y-13,2,'#ffb427')}
 if(n===6)for(let i=0;i<(j<6?3:2);i++){dot(x-6+i*6,y-9-i%2*5,4,'#cd3035');dot(x-7+i*6,y-10-i%2*5,1,'#ffcf75')}
 }
 if(n>=7){c.fillStyle='#9d582d';c.fillRect(174,63,37,20);for(let i=0;i<10;i++)dot(178+i%5*7,62-Math.floor(i/5)*6,4,'#e33436')}
 c.restore();if(n) c.drawImage(sprites[15],1154,637,72,72)
}
function picnic(c,t){
 c.save();c.translate(266,824)
 for(let i=0;i<3;i++){
 c.save();c.translate((i-1)*73,-12+Math.sin(t*3+i)*2)
 const guest=sprites[i===0?13:12]
 if(i===2)c.scale(-1,1)
 c.drawImage(guest,-39,-78,78,78)
 c.beginPath();c.rect(-39,-38,78,38);c.clip()
 c.filter='hue-rotate('+i*75+'deg)';c.drawImage(guest,-39,-78,78,78);c.restore()
 }
 c.fillStyle='#fff0cc';c.fillRect(-112,-32,224,59)
 for(let i=0;i<14;i++){c.fillStyle='#d5484944';c.fillRect(-112+i*16,-32,8,59);if(i<4)c.fillRect(-112,-32+i*16,224,8)}
 for(let i=0;i<24;i++){
 let x=-99+i%12*18,y=-17+Math.floor(i/12)*27
 c.fillStyle='#844927';c.fillRect(x-7,y-6,14,14)
 c.fillStyle=i<18?'#fffafa':'#ffce52';c.fillRect(x-6,y-6,12,11)
 c.fillStyle='#c13432';c.fillRect(x-3,y-4,6,5)
 }
 c.restore()
}
// World-space silhouette of the linden. Repaint the original pixels using
// the same camera transform so leaves cover only overlapping parts of a sprite.
const lindenCrown=new Path2D(`
 M 0 220 L 217 220 257 285 273 317 293 315 314 328 315 345
 326 347 340 355 337 361 346 368 349 376 343 377 348 386
 349 403 342 403 333 399 332 404 325 402 331 410 344 408
 351 414 361 423 361 430 354 431 358 437 358 446 354 448
 348 444 345 447 340 444 337 441 338 447 343 453 343 462
 340 462 339 467 333 465 327 459 327 454 333 449 327 451
 321 462 315 459 311 465 307 472 304 474 300 471 299 465
 291 468 284 460 288 469 286 473 292 473 297 481 297 491
 292 496 284 491 279 490 281 501 277 507 272 508 264 500
 257 495 253 511 249 508 247 516 241 520 235 517 232 509
 225 514 219 510 217 499 211 503 208 500 204 507 198 507
 193 501 195 488 188 492 182 491 177 486 158 504 0 504 Z`)
// Separate masks for overhead vines, the posts and the table. The skyward
// edge of the pergola is walkable even when the sprite overlaps the roof.
const vines=new Path2D(`
 M 89 700 H105 V684 H115 V678 H99 V663 H119 L131 651 141 655 154 646
 170 654 177 662 198 660 217 665 235 661 246 665 252 652 278 647
 290 655 314 656 317 647 331 652 340 642 363 646 373 657 389 651
 406 660 426 661 426 670 413 670 413 683 434 684 434 700 420 700
 420 715 400 716 389 732 380 721 374 716 361 715 356 724 363 739
 356 747 358 764 348 769 344 752 339 753 334 729 327 724 322 718
 308 720 302 730 294 718 266 716 263 738 253 749 246 743 244 725
 236 727 232 717 211 718 207 735 199 738 194 729 190 721 185 722
 181 745 174 748 179 761 174 772 166 766 164 746 157 737 154 722
 149 715 139 731 121 718 105 718 105 715 89 715 Z`)
const rearPosts=new Path2D('M134 711H153V806H134Z M373 710H392V806H373Z')
const pillars=new Path2D(`M110 712H165L128 757V845H133V867H107V845H111Z
 M354 712H413V846H414V867H390V845H393V755Z`)
const furniture=new Path2D(`M166 795L191 784 201 815 211 815 219 792 243 792
 L237 771 246 753 262 749 279 751 293 769 286 784 278 791
 H312L321 815H330L341 783 363 792 354 828V852H345V837H322V829
 H312V869H302V850H227V869H217V829H207V858H196V845H183V856H173V826Z`)
const handrail=new Path2D(`M1321 453L1326 449H1339V462H1479V450H1497V491H1480V474H1339V491H1321Z`)
function foreground(mask){
 ctx.save()
 ctx.clip(mask)
 ctx.drawImage(bg,0,0)
 ctx.restore()
}
function drawScenery(){
 if(s.x<510&&s.y>620){
   if(s.y<806)foreground(rearPosts)
   if(s.y<870){foreground(furniture);foreground(pillars)}
   foreground(vines)
 }
 if(s.x>1250&&s.y<520)foreground(handrail)

 if(s.x>430||s.y>650)return
 foreground(lindenCrown)
}
// Restore the left stile and crossbar from intact door joinery.
// These small patches live in world coordinates, like the handles.
function doorFrames(){
 for(const [x,y,bar] of [[430,247,13],[1134,224,12]]){
   ctx.drawImage(bg,x,y+bar+2,9,10,x,y,9,bar)
   ctx.drawImage(bg,x+15,y,6,bar,x+9,y,6,bar)
   ctx.drawImage(bg,x+8,y+bar+2,5,3,x+8,y+bar-1,5,3)
 }
}

const stillAir=matchMedia('(prefers-reduced-motion: reduce)')
const foliage=[]
const houseLight=new Path2D('M119 160L188 29H235V6H276V28H687L760 161H742V297H147V161Z')
const shade=document.createElement('canvas')
shade.width=384
shade.height=176
const ink=shade.getContext('2d')

// Small stepped leaf silhouettes, shaded along the lower edge.
function leaf(c,x,y,dir,light,dark){
 c.fillStyle=dark
 c.fillRect(x-3,y-2,7,5)
 c.fillRect(x+dir*3-2,y-4,5,5)
 c.fillRect(x+dir*5-1,y-5,3,3)
 c.fillStyle=light
 c.fillRect(x-2,y-2,5,2)
 c.fillRect(x+dir*3-2,y-4,4,2)
}
function growBranches(){
 let seed=315
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 // Branch origins, horizontal and vertical spread, number of shoots.
 for(const [cx,cy,w,h,count] of [
   [65,199,52,36,16],[93,266,82,42,27],[183,247,38,28,14],
   [79,347,74,60,30],[176,361,61,52,31],[295,390,37,35,13],
   [88,24,76,19,21],[842,37,105,30,31],[1260,29,79,24,14]
 ]){
  for(let i=0;i<count;i++){
   let x=Math.round(cx+(rand()*2-1)*w),y=Math.round(cy+(rand()*2-1)*h)
   let bright=(y<260||rand()>.65)&&rand()>.34
   foliage.push({x,y,phase:rand()*6.28,dir:rand()<.5?-1:1,
     light:bright?'#f0d844':'#97af2a',dark:bright?'#b0a321':'#507621'})
  }
 }
}
function windOn(){return s.wind ?? !stillAir.matches}
function gust(t,x,y){
 const u=t-x*.0026-y*.001
 return Math.sin(u*1.72)+.42*Math.sin(u*2.85+.3)+.19*Math.sin(u*4.6)
}
// Cast the same moving branches onto the house and the grass below.
// Draw before the actors so the player remains readable.
function windShadows(t){
 ink.clearRect(0,0,384,176)
 for(const b of foliage){
   if(b.x>1000)continue
   const force=gust(t,b.x,b.y)
   const sx=Math.round((b.x+(b.x>600?-202:181)+force*21)/2)
   const sy=Math.round((b.y+(b.y<100?54:-60)+force*6+4*Math.sin(t*3+b.phase))/2)
   leaf(ink,sx,sy,b.dir,'#241940','#241940')
   leaf(ink,sx-6*b.dir,sy+5,-b.dir,'#241940','#241940')
 }
 ctx.save()
 ctx.clip(houseLight)
 ctx.imageSmoothingEnabled=false
 ctx.globalAlpha=.25
 ctx.drawImage(shade,0,0,768,352)
 ctx.restore()
 ctx.save()
 ctx.globalAlpha=.15
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(shade,0,65,215,110,156,334,505,183)
 ctx.restore()
 // Wind runs through small tufts in the open meadow.
 for(let i=0;i<105;i++){
   let x=455+(i*137)%774,y=395+(i*83)%405
   if((x<637&&y>544)||(x>922&&y>545&&y<730))continue
   let f=gust(t,x,y),dx=Math.round(4*f)
   for(let j=-1;j<2;j++){
     let h=j===0?9:6
     rect(x+j*4,y,2,2,'#53682099')
     for(let k=1;k<=h/2;k++)rect(x+j*4+Math.round((dx+j*3)*k*k*4/(h*h)),y-k*2,2,2,k>=h/2-1?'#e1e878':'#72922d')
   }
 }
}
function breeze(t){
 for(const b of foliage){
   if(b.x<left-35||b.x>left+width/scale+35)continue
   const f=gust(t,b.x,b.y)
   const x=b.x+Math.round(7*f+1.6*Math.sin(4*t+b.phase))
   const y=b.y+Math.round(2.5*f+2*Math.sin(t*2.5+b.phase))
   leaf(ctx,x,y,b.dir,b.light,b.dark)
   leaf(ctx,x-b.dir*5,y+5,-b.dir,b.light,b.dark)
   leaf(ctx,x+6*b.dir,y+6,b.dir,b.light,b.dark)
 }
 // Loose leaves travel in arcs through the centre of the starting view.
 for(let i=0;i<10;i++){
   const v=(t*.095+i*.137)%1
   let x=205+v*1160+23*Math.sin(14*v+i)
   let y=302+i*34+125*v+32*Math.sin(13*v+i*1.8)
   ctx.save()
   ctx.globalAlpha=Math.min(1,v*10,(1-v)*10)
   oval(x-6,y+44,8,3,'#39291450')
   ctx.translate(Math.round(x),Math.round(y))
   ctx.rotate(Math.round(Math.sin(v*18+i)*5)*.24)
   ctx.scale(1.45,.65+Math.abs(Math.cos(i+v*24)))
   leaf(ctx,0,0,1,i%3?'#d9df44':'#ffce48',i%3?'#578425':'#bb751f')
   ctx.restore()
 }
}
function draw(ms){
 let t=ms/1000,dt=Math.min(.04,t-last);last=t;update(dt)
 let vw=width/scale,vh=height/scale
 cx+=((focusBed?Math.min(1015,s.x+vw*.41):s.x+Math.min(96,vw*.16))-cx)*Math.min(1,dt*5);cy+=(s.y-60-cy)*Math.min(1,dt*5)
 left=clamp(cx-vw/2,0,1585-vw);viewY=clamp(cy-vh/2,0,992-vh)
 ctx.save();ctx.scale(scale,scale);ctx.translate(-left,-viewY);ctx.drawImage(bg,0,0)
 doorFrames()
 const air=windOn(),windTime=Math.floor(t*20)/20
 if(air)windShadows(windTime)
 for(let i=0;i<64;i++){let y=(i*67+t*34)%930,x=1403+Math.sin(i*42)*40+Math.sin(t*2+i)*6;if(y<390||y>510)rect(x,y,6+5*Math.sin(i+t),2,'#edffff96')}
 for(let i=0;i<22;i++){let x=90+(i*313)%1240,y=350+i*97%495+Math.sin(t+i)*10;oval(x+Math.sin(t*.7+i)*16,y,2,2,'#fffac09c')}
 if(path.length)oval(path[0].x,path[0].y,12+Math.sin(7*t)*3,6,'#fff7b2c9')
 let layers=[[680,()=>bed(t)],[631,()=>{oval(846,630,33,9,'#24302370');sprite(t%7<1?13:12,842,631,96+Math.sin(3*t),true)}],[s.y,()=>{oval(s.x+6,s.y,34,10,'#24302370');let frame=walking?Math.floor(travel/22)%4:0;sprite(face*4+frame,s.x,s.y+3,129+(walking?0:Math.sin(3*t)),flip)}]]
 if(s.growth===8)layers.push([850,()=>picnic(ctx,t)])
 layers.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]())
 drawScenery()
 if(air)breeze(windTime)
 if(!s.step){let y=499+Math.sin(t*3)*4;oval(842,y,26,21,'#774228');oval(842,y-2,24,19,'#fff3cf');for(let x of [832,842,852])oval(x,y-2,3,3,'#633b23')}
 ctx.restore();requestAnimationFrame(draw)
}
Promise.all([beds.decode(),bg.decode(),atlas.decode()]).then(()=>{extract();growBranches();ready=true;caption();requestAnimationFrame(draw);if(fail)toast('Lokaler Speicher ist gesperrt.')}).catch(()=>toast('Grafiken konnten nicht geladen werden.'))
init()
