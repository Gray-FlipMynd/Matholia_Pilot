import type {SaveState} from '../types'
export type Friend='mila'|'sami'|'nora'|'lumi'
type Context=CanvasRenderingContext2D
type Facing='left'|'right'|'up'|'down'
export type Actor={id:Friend,x:number,y:number,dir:Facing,walk:number}
export const built=(s:SaveState)=>s.summer?.replay?12:s.summer?.scores.length||0
export const formOf=(s:SaveState)=>Math.floor((s.skyStars?.filter(Boolean).length||0)/4)
export function actors(s:SaveState,inside:boolean,tick:number):Actor[]{
  const n=built(s), list:Actor[]=[]
  // Short round trips, with a pause for the character's own idle action.
  function stroll(id:Friend,x:number,y:number,w:number,h:number,delay:number){
    const t=(tick+delay)%840
    const leg=Math.floor(t/210), k=Math.min(1,(t%210)/105)
    const dir:Facing=t%210>=105?'down':(['right','down','left','up'] as Facing[])[leg]
    list.push({id,x:Math.round(x+w*[k,1,1-k,0][leg]),y:Math.round(y+h*[0,k,1,1-k][leg]),dir,walk:t%210<105?Math.floor(t/10)%4:0})
  }
  if(inside){
    stroll('nora',216,227,29,25,120)
    stroll('sami',332,245,31,23,410)
    stroll('mila',276,295,36,23,695)
  }else{
    stroll('mila',345,141,52,21,146)
    stroll('sami',113,161,39,12,562)
    if(n>=6)stroll('nora',315,328,28,12,221)
    const k=Math.min(1,Math.max(0,(tick-70)/88))
    list.push({id:'lumi',x:Math.round(448-58*k),y:Math.round(383-10*k),dir:k===1?'down':'left',walk:k===1?0:Math.floor(tick/8)%4})
  }
  return list
}
const ink='#492634',gold='#ffd25d',paper='#fff2c7',rust='#a74a28'
function pixels(c:Context){
  return (x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
}
function stamp(c:Context,rows:string[],x:number,y:number,colors:Record<string,string>){
  const put=pixels(c)
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')put(x+i,y+j,1,1,colors[ch])}))
}
const hair=[
 '.....######.....',
 '...##hhlllh##...',
 '..#hhlllhhhhh#..',
 '.#hhlhhhhhdddh#.',
 '.#lhhhhdddhhdd#.',
 '.#hhdddsssdhhd#.',
 '.#hdssffffffhd#.',
 '.#dsffffffffsd#.',
 '#ssdff#ff#ffsd#.',
 '#fsdff#ff#ffsfs#',
 '.#ssffrrrrffss#.',
 '..##sffffffs##..',
 '....##ssss##....',
 '......####......']
const fox=[
 '..##......##.....',
 '..#o#....#o#.....',
 '..#wo####ow#.....',
 '..#wooyyoow#.....',
 '.#oooyyyooo#.....',
 '.#oooyyyooo#.....',
 '#woo#oyy#oow#..##',
 '#wwo#ooo#oww#.#w#',
 '.#www##wwww#.#ww#',
 '..##wwww##..#ooo#',
 '...#ggggg###oyo#.',
 '...#gywgg#ooyo#..',
 '..#oowwwoo#oo#...',
 '..#roowwoor##....',
 '..####.####......']
export function drawActor(c:Context,a:Actor,t:number,form:number,focus:boolean){
  const {id,x,y,dir,walk}=a, adult=id==='nora', sami=id==='sami', pet=id==='lumi'
  const beat=Math.floor(t/38)%4, blink=(t+x)%230<8
  const side=dir==='right'||dir==='left', back=dir==='up', step=[0,1,0,-1][walk]
  c.save();c.translate(x,y)
  c.fillStyle='#42283351';c.beginPath();c.ellipse(0,0,12,4,0,0,Math.PI*2);c.fill()
  c.scale((pet?dir==='right':dir==='left')?-1:1,1)
  const scale=adult?1.82:pet?1.77:1.55
  c.scale(scale,scale);c.translate(-8,-(adult?26:pet?15:23))
  const p=pixels(c)
  if(pet){
    const palette={w:paper,'#':ink,o:['#ee802f','#d9662a','#ffac30','#6b69b0','#9c56a4'][form],r:rust,y:gold,g:['#80a642','#3daf66','#eb6734','#61d9cd','#ffcf54'][form]}
    const bob=step?1:0
    stamp(c,fox.map(row=>row.slice(0,13)),0,-bob,palette)
    stamp(c,fox.map(row=>row.slice(13)),13,beat%2-bob,palette)
    if(blink)p(4,6-bob,5,1,palette.o)
    if(form){p(5,-1,4,1,palette.g);p(6,-2,2,2,gold);p(9,-2,2,1,palette.g)}
    for(let i=0;i<1+form;i++){
      const dx=Math.round(7+Math.sin(t*.026+5*i)*11),dy=Math.round(4+Math.cos(t*.026+5*i)*8)
      p(dx,dy,1,3,paper);p(dx-1,dy+1,3,1,gold)
    }
  }else{
    const h=sami?'#593027':adult?'#714029':'#a14420',l=sami?'#965433':adult?'#b16c39':'#e27a30'
    const f=sami?'#dc8547':'#ffc487',s=sami?'#a0482a':'#e2814d'
    const shirt=sami?'#60b687':adult?paper:'#fa6250', bib=sami?'#464769':adult?'#7b9753':'#ffb730'
    const bottom=adult?26:23, top=step?0:1
    for(const i of [-1,1]){
      const foot=(side?step*i:0), lift=step===i?1:0,dx=6+3*i+foot
      p(dx,18,4,bottom-18-lift,ink);p(dx+1,18,2,bottom-20-lift,adult?bib:f)
      p(dx+1,bottom-2-lift,3,1,adult?rust:'#fa6539');p(dx+1,bottom-1-lift,2,1,paper)
    }
    c.translate(0,top)
    p(3,11,10,8,ink);p(4,12,8,6,shirt);p(4,16,8,3,bib)
    for(const i of [2,11]){
      p(i,12,3,6,ink);p(i+1,13,1,3,shirt);p(i+1,16,1,1,f)
      if(!sami){p(i===2?5:10,12,1,5,bib);p(i===2?5:10,15,1,1,paper)}
    }
    p(6,16,4,2,sami?shirt:adult?'#597542':'#d3792c')
    if(!sami)for(const x of adult?[3]:[0,11]){
      p(x,-1,5,5,ink);p(x+1,-2,3,7,ink);p(x+1,-1,3,5,h);p(x+1,0,2,1,l);p(x,3,5,1,gold)
    }
    stamp(c,hair,0,0,{'#':ink,h,l,f,s,r:'#f27758',d:'#452126'})
    if(sami)for(let i=2;i<14;i+=3){p(i,i%2,3,3,ink);p(i+1,i%2,2,2,h);p(i+1,i%2,1,1,l)}
    if(back){p(2,5,12,6,h);p(3,10,10,2,ink);p(4,6,3,1,l)}
    else{
      p(5,8,6,2,f)
      for(const i of side?[10]:[5,10]){
        p(i,blink?9:8,1,blink?1:2,ink)
        if(adult){p(i-1,7,4,1,ink);p(i-1,10,4,1,ink);p(i-1,8,1,2,ink);p(i+2,8,1,2,ink);p(8,8,1,1,ink)}
      }
      if(side){p(2,5,5,6,h);p(5,9,2,2,s);p(7,6,1,3,ink)}
      p(side?11:7,11,2,1,rust)
      if(sami||adult){
        const y=beat===1&&!walk?12:14
        p(6,y,8,5,ink);p(7,y,6,4,adult?'#bd5632':'#387787');p(7,y,6,1,paper);p(10,y+1,1,3,gold);p(6,y+2,2,2,f)
      }else if(!walk&&beat===2){p(13,10,2,5,ink);p(14,9,2,3,f);p(13,12,1,2,shirt)}
    }
  }
  c.restore()
  if(focus){
    c.save();c.translate(x,y-(adult?57:pet?40:48)+Math.round(Math.sin(t*.06)*2))
    const b=pixels(c)
    b(-7,-5,14,10,ink);b(-6,-6,12,12,ink);b(-6,-4,12,8,paper);b(-5,-5,10,10,paper);b(-2,5,4,2,ink);b(-1,5,2,1,paper)
    for(const i of [-3,0,3])b(i-1,-1,2,2,'#ac4523')
    c.restore()
  }
}

// World coordinates are shared with the interaction targets.
export function landmark(s:SaveState,x:number,y:number):Friend|undefined{
  const n=built(s)
  if(x>=389&&x<=461&&y>=33&&y<=104)return 'mila'
  if(n>=3&&x>=56&&x<101&&y>=115&&y<155)return 'sami'
  if(n>=9&&x>=291&&x<360&&y>=334&&y<=378)return 'nora'
}
export function courtyard(c:Context,s:SaveState,t:number){
  const n=built(s)
  c.save();c.scale(2,2)
  const p=pixels(c)
  // raised timber reading nook, shingles, window and rope ladder
  function plank(x:number,y:number,w:number){
    p(x,y,w,4,ink);p(x+1,y+1,w-2,2,'#ac5930');p(x+1,y+1,w-3,1,'#ffb95d')
    for(let i=2;i<w-1;i+=7)p(x+i,y+2,1,1,'#713421')
  }
  c.save();c.translate(47,9);c.scale(.8,.82)
  if(n<3){
    for(let i=0;i<3;i++)plank(186+i,48-i*3,23-i*2)
    if(n){p(191,35,2,10,ink);p(190,34,8,2,'#466573');p(191,34,6,1,paper)}
    p(211,43,9,7,ink);p(212,44,7,5,paper);p(213,45,5,1,rust);p(215,46,1,2,rust)
  }else{
    for(let i=0;i<6;i++)plank(188,24+i*3,31)
    for(let i=0;i<10;i++){
      const left=184+i*2
      p(left,30-i,41-i*3,1,ink)
      p(left+1,30-i,39-i*3,1,['#205254','#30837b','#64b6a1'][i%3])
      for(let j=left+5+i%3;j<222-i;j+=6)p(j,30-i,1,1,'#214956')
      p(left+2,30-i,2,1,gold)
    }
    p(184,31,42,1,ink)
    for(let i=0;i<8;i++){
      const left=186+i
      p(left,30-i,17-2*i,1,ink);p(left+1,30-i,15-2*i,1,i%2?rust:'#ea8d3c')
      p(left,30-i,1,1,paper);p(202-i,30-i,1,1,gold)
    }
    p(193,27,3,3,ink);p(194,28,1,1,paper)
    p(203,15,1,7,ink);p(204,15,6,3,'#ea5338');p(204,15,5,1,gold)
    p(192,33,7,9,ink);p(193,34,5,7,'#6d3635');p(206,33,9,7,ink)
    for(let i=0;i<4;i++)p(207+i%2*4,34+Math.floor(i/2)*3,3,2,i%2?gold:paper)
    for(let i=0;i<9;i++)p(185+i*5,39,2,5,ink)
    plank(183,42,44);plank(203,37,22)
    for(let i=0;i<4;i++){p(192-i,45+i*2,9,2,ink);p(193-i,45+i*2,7,1,gold)}
  }
  c.restore()
  if(n>=3){
    plank(29,70,19);plank(30,73,17)
    for(let j=0;j<(n>=6?14:n-3);j++){
      const x=31+(j*7)%16,y=69-j%4*2
      p(x,y,1,71-y,'#27493a');p(x-1,y,3,2,'#438054');p(x-1,y,2,1,'#a8c94b')
      if(j%2)p(x,y-1,2,2,j%3?paper:gold)
    }
  }
  if(n>=9){
    for(let i=0;i<8;i++)for(let j=0;j<4;j++)p(146+i*4,174+j*3,4,3,['#fff0c8','#f39872','#bb433e'][i%2+j%2])
    p(152,175,8,5,ink);p(153,176,6,3,'#de8937');p(153,172,6,4,ink);p(154,173,4,3,'#f08941')
    p(153,175,3,2,'#d33e23');p(156,174,2,2,'#65993d');p(158,175,2,2,gold)
    p(152,177,8,1,rust);p(153,178,5,1,gold);p(166,170,6,1,ink);p(171,172,2,4,ink);p(167,178,4,1,ink)
    p(167,171,4,8,paper);p(168,173,3,5,'#ffa42c');p(168,170,2,1,rust)
    for(let i=0;i<3;i++){p(162+i*4,181,3,2,paper);p(163+i*4,180,1,2,rust)}
  }
  if(n>=12){
    for(let a=0;a<2;a++)for(let i=0;i<74;i++){
      const x=34+a*115+i, y=12+Math.round(9*Math.sin(i/74*Math.PI))
      p(x,y,1,1,ink)
      if(i%9===2){
        const color=['#f45c42',gold,'#459d92'][i%4%3]
        p(x-2,y+1,5,3,color);p(x-1,y+4,3,1,color);p(x,y+5,1,1,color)
        if(i%2){p(x-1,y+2,3,2,Math.floor(t/48)%2?paper:gold);p(x,y+6,1,2,rust)}
      }
    }
  }
  c.restore()
}
