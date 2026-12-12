import {displayed} from '../core/year';
import {totalLP} from '../core/state';
import {drawSoftShadow,isPath,getZoneAt} from './GardenEngine';
export {giftAt,pixelGift,paintValley,sproutFlag};
// The same indexed artwork drives the farm, reward preview and shelf.
const orchardAtlas=new Image(),millAtlas=new Image();
orchardAtlas.src='./hof.png';millAtlas.src='./mill.png';
const orchardScale=[60,76,68,70,72,61,72,72,57];
function giftGeometry(k){
 const w=orchardScale[k];
 return {w,x:119-w/2,y:126-w*0.9}
}
function giftAt(st,x,y){
 const k=displayed(st.year,totalLP(st));if(k<0)return -1;
 const o=giftGeometry(k),dx=(x-o.x)/o.w,dy=(y-o.y)/o.w;
 return dx>=.06&&dx<=.94&&dy>=.09&&dy<=.93&&!(dy<.23&&Math.abs(dx-.5)>.29)?k:-1
}
function pixelGift(c,st,time){
 const k=displayed(st.year,totalLP(st));if(k<0||!orchardAtlas.naturalWidth)return;
 const {x,y,w}=giftGeometry(k),spin=k===6&&millAtlas.naturalWidth;
 c.save();
 drawSoftShadow(c,120,124,w*.47,w*.09);drawSoftShadow(c,119,124,w*.37,w*.045);
 c.translate(x,Math.round(y));c.scale(w/96,w/96);
 c.imageSmoothingEnabled=false;
 const frame=Math.floor(time/8)%12;
 c.drawImage(spin?millAtlas:orchardAtlas,spin?0:k%3*96,spin?frame*96:Math.floor(k/3)*96,96,96,0,0,96,96);
 const night=st.farm32.evening;
 const spark=(a,b,t)=>{
  const size=[0,1,2,3,2,1][Math.floor(t/5)%6];if(!size)return;
  c.fillStyle='#ffefa5';c.fillRect(a-size,b,size*2+1,1);c.fillRect(a,b-size,1,size*2+1);
  c.fillStyle='#fffef1';c.fillRect(a-1,b-1,3,3)
 };
 const light=(a,b,s)=>{
  if(!night)return;
  let m=s+Math.sin(time*.06),g=c.createRadialGradient(a,b,1,a,b,m);
  g.addColorStop(0,'#fffadaec');g.addColorStop(.24,'#ffb5378f');g.addColorStop(1,'#ff841200');
  c.fillStyle=g;c.fillRect(a-m,b-m,2*m,2*m)
 };
 if(k===1){
  for(const a of [16,80])light(a,51,21);
  const t=time%270;if(t<30)spark(45,53,t);if(t>35&&t<65)spark(69,54,t-35);
 }
 if(k===7)light(49,50,24);
 if(k===3){light(48,13,16);if(time%134<30)spark(48,12,time)}
 if(k===8){const t=time%110;if(t<30)spark(46,45,t);if(t>36&&t<66)spark(56,42,t-36)}
 if(k===4&&time%215<8){c.fillStyle='#edbd84';c.fillRect(33,51,10,3);c.fillStyle='#422631';c.fillRect(33,53,2,1);c.fillRect(41,53,2,1)}
 c.restore()
}

function paintValley(t,s,time){
 if(!paintValley.cache||paintValley.s!==s){
  const c=document.createElement('canvas');c.width=512;c.height=448;let g=c.getContext('2d'),seed=123;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h)};
  const winter=s==='winter',autumn=s==='autumn';
  const palette=winter?['#516c76','#8baab4','#c3d6e5','#fcfcf8']:autumn?['#784638','#ac5528','#e0812c','#f6bb4e']:s==='spring'?['#26583e','#417e40','#79ab47','#b2cf5b']:['#20533d','#347644','#5a9a3e','#99bf49'];
  function tuft(x,y,r){
   for(let j=0;j<4;j++){
    const a=Math.round(r*(1-j*.21));
    for(let b=-a;b<a;b+=2){
     const u=Math.round(Math.sqrt(a*a-b*b)*1.3);
     rect(x-u,y+b*.68-j*r*.26,u*2,2,palette[j])
    }
   }
   for(let n=0;n<11;n++)rect(x+(rand()-.5)*r*1.6,y-r*.6+(rand()-.5)*r,3,2,palette[Math.floor(rand()*3)+1])
  }
  for(let n=0;n<1600;n++){
   const x=rand()*512,y=rand()*448;
   if(isPath(x>>5,y>>5)||getZoneAt(x>>5,y>>5)||y>410)continue;
   rect(x,y,3,1,'#24351539');rect(x+1,y-2,1,2,'#f9ff975e')
  }
  for(let j=0;j<3;j++)for(let x=-5;x<542;x+=16)tuft(x,4+j*13+rand()*7,11+rand()*9);
  for(let y=21;y<417;y+=12)for(let x of [3,20,491,509])tuft(x+rand()*7,y,9+rand()*8);
  for(let j=0;j<42;j++){
   const x=j<21?rand()*198:319+rand()*190,y=47+rand()*53;
   tuft(x,y,6+rand()*6)
  }
  for(let n=0;n<350;n++){
   let x=Math.floor(rand()*512),y=Math.floor(rand()*405);
   if(x>56&&x<456&&y>96&&y<387&&!(y>118&&y<152&&Math.abs(x-251)>53))continue;
   if(x>180&&x<326)continue;
   const col=['#fba0b0','#ffde75','#fff8e4','#bfabea'][n%4];
   rect(x,y,1,5,'#335d32');rect(x-2,y+2,2,1,'#669849');rect(x-2,y-1,5,2,col);rect(x,y-2,2,4,col);rect(x,y,1,1,'#ff9126')
  }
  for(let x=0;x<512;x+=2){
   const y=412+Math.round(3*Math.sin(x/11)+2*Math.cos(x/6));
   rect(x,y,2,38,'#816344');rect(x,y+5,2,33,'#276c78');rect(x,y+9,2,32,'#3b9c9c');rect(x,y+12,2,32,'#60bdb4');rect(x,y-2,2,3,palette[3])
  }
  for(let x of [0,286])for(let n=0;n<32;n++)tuft(x+n*7,411+rand()*6,5+rand()*4);
  for(let y=402;y<448;y+=7){rect(226,y,60,7,'#664026');rect(227,y,58,6,'#b47643');rect(227,y,58,1,'#ffcc7b');rect(230+rand()*22,y+3,19,1,'#89512d')}
  for(let x of [222,282]){rect(x,400,8,48,'#553624');rect(x+1,400,5,48,'#ae6530');for(let y of [399,431]){rect(x-1,y,10,9,'#58301c');rect(x,y,8,6,'#f1ba6c')}}
  paintValley.cache=c;paintValley.s=s
 }
 t.drawImage(paintValley.cache,0,0);
 for(let i=0;i<42;i++){
  const x=(i*89+Math.floor(time*.24))%512;if(x>212&&x<293)continue;
  t.fillStyle=i%2?'#bceaca':'#378f9d';t.fillRect(x,426+i*13%21,3+i%7,1)
 }
 for(let i=0;i<4;i++){let x=Math.round(90+104*i+20*Math.sin(time*.023+i*5)),y=Math.round(82+Math.cos(i+time*.035)*9);t.fillStyle='#553422';t.fillRect(x,y,5,3);t.fillStyle='#ffce46';t.fillRect(x+1,y,2,3);t.fillStyle='#fff9';t.fillRect(x,y-(time%10<5?2:1),4,2)}
}
function sproutFlag(t,p,x,y,time){
 if(p.stage>=4)return;
 t.fillStyle='#422e20';t.fillRect(x+4,y+27,24,4);
 for(let j=0;j<4;j++){t.fillStyle=j<p.stage?'#bcee6e':'#8c7454';t.fillRect(x+5+6*j,y+28,4,2)}
 if(p.wet){t.fillStyle='#154858';t.fillRect(x+23,y+2,7,8);t.fillStyle='#69dcfc';t.fillRect(x+24,y+4,5,5);t.fillRect(x+25,y+2,3,3);t.fillStyle='#fff';t.fillRect(x+25,y+5,1,2)}
}
