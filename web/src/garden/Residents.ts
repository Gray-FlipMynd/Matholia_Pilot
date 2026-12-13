import {cast,drawPerson,drawLumi} from './People.ts'
import {table,herbs} from './DayArt.ts'
import type {SaveState} from '../types'
export type Friend='mila'|'sami'|'nora'|'lumi'|'kaya'
type Context=CanvasRenderingContext2D
type Facing='left'|'right'|'up'|'down'
export type Actor={id:Friend,x:number,y:number,dir:Facing,walk:number}
export const built=(s:SaveState)=>s.summer?.replay?12:s.summer?.scores.length||0
export const formOf=(s:SaveState)=>Math.floor((s.skyStars?.filter(Boolean).length||0)/4)
export function actors(s:SaveState,inside:boolean,tick:number,pauses:Partial<Record<Friend,number>>={}):Actor[]{
  const list:Actor[]=[]
  // Short round trips, with a pause for the character's own idle action.
  function stroll(id:Friend,x:number,y:number,w:number,h:number,delay:number){
    const t=(tick-(pauses[id]||0)+delay)%840
    const leg=Math.floor(t/210), k=Math.min(1,(t%210)/105)
    const dir:Facing=t%210>=105?'down':(['right','down','left','up'] as Facing[])[leg]
    list.push({id,x:Math.round(x+w*[k,1,1-k,0][leg]),y:Math.round(y+h*[0,k,1,1-k][leg]),dir,walk:t%210<105?Math.floor(t/5)%8:0})
  }
  if(inside){
    stroll('kaya',219,307,12,22,330)
    stroll('nora',216,227,29,25,120)
    stroll('sami',332,245,31,23,410)
    stroll('mila',276,295,36,23,695)
  }else{
    stroll('kaya',218,251,10,23,375)
    stroll('mila',397,143,32,18,146)
    stroll('sami',113,161,39,12,562)
    stroll('nora',315,328,28,12,221)
    const k=Math.min(1,Math.max(0,(tick-(pauses.lumi||0)-70)/88))
    list.push({id:'lumi',x:Math.round(448-58*k),y:Math.round(383-10*k),dir:k===1?'down':'left',walk:k===1?0:Math.floor(tick/4)%8})
  }
  return list
}
const ink='#492634',gold='#ffd25d',paper='#fff2c7',rust='#a74a28'
function pixels(c:Context){
  return (x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
}
export function drawActor(c:Context,a:Actor,t:number,form:number,focus:boolean){
  const {id,x,y,dir,walk}=a,adult=id==='nora'||id==='kaya',pet=id==='lumi'
  c.save();c.fillStyle='#42283351';c.beginPath();c.ellipse(x,y,12,4,0,0,Math.PI*2);c.fill();c.restore()
  if(id==='lumi')drawLumi(c,x,y,dir,walk,t,form)
  else drawPerson(c,id,x,y,dir,walk,t+id.charCodeAt(0)*7,cast[id])
  if(focus){
    c.save();c.translate(x,y-(adult?62:pet?44:49)+Math.round(Math.sin(t*.06)*2))
    const b=pixels(c)
    b(-7,-5,14,10,ink);b(-6,-6,12,12,ink);b(-6,-4,12,8,paper);b(-5,-5,10,10,paper);b(-2,5,4,2,ink);b(-1,5,2,1,paper)
    for(const i of [-3,0,3])b(i-1,-1,2,2,'#ac4523')
    c.restore()
  }
}

// World coordinates are shared with the interaction targets.
export function landmark(s:SaveState,x:number,y:number):Friend|undefined{
  const n=built(s)
  if(x>=379&&x<=465&&y>=17&&y<=106)return 'mila'
  if(n>=3&&x>=56&&x<101&&y>=115&&y<155)return 'sami'
  if((n>=9||s.dayStory?.results.length)&&x>=291&&x<360&&y>=334&&y<=378)return 'nora'
}
export function courtyard(c:Context,s:SaveState,t:number){
  const n=built(s)
  c.save();c.scale(2,2)
  const p=pixels(c)
  function plank(x:number,y:number,w:number){
    p(x,y,w,4,ink);p(x+1,y+1,w-2,2,'#ac5930');p(x+1,y+1,w-3,1,'#ffb95d')
    for(let i=2;i<w-1;i+=7)p(x+i,y+2,1,1,'#713421')
  }
  if(n>=3){
    plank(29,70,19);plank(30,73,17)
    for(let j=0;j<(n>=6?14:n-3);j++){
      const x=31+(j*7)%16,y=69-j%4*2
      p(x,y,1,71-y,'#27493a');p(x-1,y,3,2,'#438054');p(x-1,y,2,1,'#a8c94b')
      if(j%2)p(x,y-1,2,2,j%3?paper:gold)
    }
  }
  if(s.dayStory?.results.length){
    c.save();c.translate(146,169);c.scale(.79,.8);table(c,0,0,s.dayStory);c.restore()
    if(s.dayStory.results.length>=2){c.save();c.translate(28,78);c.scale(.58,.65);herbs(c,0,0,5);c.restore()}
  }else if(n>=9){
    for(let i=0;i<8;i++)for(let j=0;j<4;j++)p(146+i*4,174+j*3,4,3,['#fff0c8','#f39872','#bb433e'][i%2+j%2])
    p(152,175,8,5,ink);p(153,176,6,3,'#de8937');p(153,172,6,4,ink);p(154,173,4,3,'#f08941')
    p(153,175,3,2,'#d33e23');p(156,174,2,2,'#65993d');p(158,175,2,2,gold)
    p(152,177,8,1,rust);p(153,178,5,1,gold);p(166,170,6,1,ink);p(171,172,2,4,ink);p(167,178,4,1,ink)
    p(167,171,4,8,paper);p(168,173,3,5,'#ffa42c');p(168,170,2,1,rust)
    for(let i=0;i<3;i++){p(162+i*4,181,3,2,paper);p(163+i*4,180,1,2,rust)}
  }
  if(s.soup==='served'){
    if(!s.dayStory?.results.length){p(146,171,34,11,ink);p(147,172,32,8,'#ce6944')}
    for(const x of [149,161,173]){
      p(x-1,174,8,2,ink);p(x,176,6,2,paper);p(x,174,6,1,'#ff9126')
      const h=Math.floor(t/10+x)%7
      p(x+2+Math.round(Math.sin(h)),172-h,1,3,'#fffde4cc')
    }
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
