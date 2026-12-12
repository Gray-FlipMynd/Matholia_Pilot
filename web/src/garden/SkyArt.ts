// Sprite frames and landscape drawn on a low resolution pixel grid.
type C = CanvasRenderingContext2D;
export const worlds=['Pfirsichhain','Nebeltal','Sternensee','Auroragipfel'];
const palettes=[
 ['#694498','#ed85a0','#ffcc94','#ffe4aa','#995588','#593f76','#322d5a','#fb7991','#ffc697'],
 ['#214979','#49afbe','#ffdeb1','#f8fcd9','#648da7','#3a6587','#223553','#58ceb7','#d6f484'],
 ['#151749','#534b9b','#fa91ac','#ffe6c8','#60458c','#37346b','#181c44','#a284ed','#fac3ff'],
 ['#102456','#148a9a','#afecd7','#ffffc4','#387695','#2d426f','#162347','#28b599','#82ffe0']
];
const round=Math.round;
export function scenery(zone:number){
  const bg=document.createElement('canvas');bg.width=192;bg.height=218;
  const c=bg.getContext('2d')!, p=palettes[zone];
  let seed=762+zone*451;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))};
  const oval=(x:number,y:number,r:number,h:number,color:string)=>{
    for(let i=-h;i<=h;i++){
      const a=round(Math.sqrt(1-i*i/(h*h))*r);
      rect(x-a,y+i,a*2+1,1,color);
    }
  };
  const g=c.createLinearGradient(0,0,0,146);
  g.addColorStop(0,p[0]);g.addColorStop(.63,p[1]);g.addColorStop(1,p[2]);
  c.fillStyle=g;c.fillRect(0,0,192,218);
  for(let i=0;i<90;i++)rect(rand()*192,rand()*94,1,1,'#ffffff82');
  oval(145,36,26,26,'#ffefe01a');oval(145,36,21,21,'#ffefe028');oval(145,36,17,17,p[3]);
  for(let i=0;i<19;i++){
    const x=rand()*220-15,y=15+rand()*105;
    rect(x-10,y,34,1,'#fff4de80');
    for(let k=0;k<5;k++)rect(x+rand()*20-8,y-k,rand()*19+3,1,'#ffe6de50');
  }
  for(let layer=0;layer<3;layer++){
    const col=p[4+layer];
    for(let x=0;x<192;x+=2){
      const y=114+layer*24+12*Math.sin(x/17+zone+layer)+9*Math.sin(x/9+layer)+rand()*3;
      rect(x,y,2,218-y,col);
      if(rand()<.21){
        const h=4+round(rand()*12);
        for(let i=0;i<h;i++){const w=round(i/5);rect(x-w,y-h+i,1+w*2,2,col)}
      }
    }
  }
  for(const x of [3,181,30,163,9,190]){
    const y=145+rand()*61;
    rect(x-2,y-14,4,88,p[6]);
    for(let k=0;k<25;k++){
      const dx=rand()*24-12,dy=rand()*13-14+Math.abs(dx)/3;
      oval(x+dx,y+dy,5,4,p[7]);oval(x+dx,y+dy-2,4,2,p[8]);
    }
  }
  for(let i=0;i<100;i++)rect(rand()*192,185+rand()*34,2,1,'#ffeab755');
  return bg;
}
const fur=['','#291e43','#d65041','#ff8a40','#ffbd5b','#fff5d5','#ff8e95','#38ac90','#b2f783'];
const fox=[
'    11      11     ',
'    131    131     ',
'    1631111361     ',
'    1433333341     ',
'   133344433331  11',
'   131133311331 151',
'   1511555115511541',
'   1555515555515331',
'    115555551133321',
'     1778887113321 ',
'     133553311221  ',
'     14355333111   ',
'     111111111     '];
export function spirit(c:C,x:number,y:number,t:number,form:number,flip=false,air=false){
  c.save();c.translate(round(x),round(y));if(flip)c.scale(-1,1);
  fox.forEach((s,j)=>[...s].forEach((a,i)=>{
    if(a===' ')return;
    c.fillStyle=(!air&&t%4>3.84&&j===5&&a==='1'&&i>4&&i<13)?fur[3]:fur[+a];
    c.fillRect(i-9,j-13+(i>=15?round(Math.sin(t*5)):0),1,1);
  }));
  if(form>0){
    c.fillStyle=['','#9afac0','#fee190','#9cdaff','#ffacf6'][form];
    c.fillRect(-2,-15,4,2);c.fillRect(-4,-16,3,2);c.fillRect(1,-17,2,3);
    if(form>=2)for(const d of [-1,1]){c.fillRect(d*7,-6,3,2);c.fillRect(d*9,-8,3,3)}
    if(form>=3){c.fillRect(-4,-20,8,1);c.fillRect(-6,-19,2,1);c.fillRect(4,-19,2,1)}
    if(form===4){c.fillStyle='#ffec84';c.fillRect(-1,-23,2,6);c.fillRect(-3,-21,6,2)}
  }
  c.restore();
}
export function island(c:C,x:number,y:number,zone:number,on:boolean,flower:boolean){
  const p=palettes[zone];
  const r=(dx:number,dy:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x+dx,y+dy,w,h)};
  for(let j=0;j<14;j++){
    const w=round(23-j*1.35+Math.sin(j*2)*2);
    r(-w,j,w*2,1,p[6]);r(-w,j,round(w*.6),1,p[5]);r(1,j,round(w*.36),1,'#ffffff1d');
  }
  for(let i=0;i<6;i++)r(-19+i*7,1,2,3+(i*7)%6,'#396477');
  r(-23,-2,46,5,'#294057');r(-20,-4,40,6,'#418781');r(-23,-2,46,3,on?'#ffc365':'#79c99d');
  r(-19,-4,38,3,on?'#fff39c':'#b8e4a4');
  for(let i=-1;i<=1;i+=2){
    r(i*17,-7,1,4,'#308168');r(i*17-2,-6,3,1,'#3f997a');
    if(flower){r(i*17-2,-9,5,3,p[7]);r(i*17-1,-10,3,5,p[8]);r(i*17,-8,1,1,'#fff589')}
  }
}
export function sparks(c:C,t:number,win:boolean){
  for(let i=0;i<(win?65:22);i++){
    const x=round((i*71+Math.sin(t+i)*4+6)%192), y=round((i*33+220-(t*(win?24:4))%220)%220);
    c.fillStyle=i%2?'#fffbb0':'#fff9e8';
    c.fillRect(x,y,1,1);
    if(Math.sin(t*3+i*8)>.78){c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3)}
  }
}
