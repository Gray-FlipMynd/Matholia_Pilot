import {drawFind} from './Finds.ts';
import {displayed} from '../core/year';
import {totalLP} from '../core/state';
import {drawSoftShadow} from './GardenEngine';
export {giftAt,pixelGift,sproutFlag};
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
 const k=displayed(st.year,totalLP(st));if(k<0)return;
 const {x,y,w}=giftGeometry(k);
 c.save();
 drawSoftShadow(c,120,124,w*.47,w*.09);drawSoftShadow(c,119,124,w*.37,w*.045);
 c.translate(x,Math.round(y));c.scale(w/96,w/96);
 c.imageSmoothingEnabled=true;
 drawFind(c,k,time);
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
 if(k===4&&time%215<8){
  c.fillStyle='#e99246';c.fillRect(29,50,10,4);c.fillStyle='#4c2631';c.fillRect(30,52,2,1);c.fillRect(36,52,2,1)
 }
 c.restore()
}

function sproutFlag(t,p,x,y){
 if(p.stage>=4)return;
 t.save();t.translate(x,y);
 const pill=(x,y,w,h,r,color)=>{
  t.fillStyle=color;t.beginPath();t.roundRect(x,y,w,h,r);t.fill()
 }
 pill(4,27,24,4,2,'#432929');
 for(let j=0;j<4;j++)pill(5+6*j,28,4,2,1,j<p.stage?'#c6f65a':'#916443')
 if(p.moisture){
  pill(10,0,21,8,4,'#35252a')
  for(let i=0;i<3;i++){
   const u=14+6*i;
   t.fillStyle=i<p.moisture?'#5adfff':'#826359'
   t.beginPath();t.moveTo(u,1);t.bezierCurveTo(u+7,9,u-7,9,u,1);t.fill()
   if(i<p.moisture)pill(u-1,4,1,1.5,.5,'white')
  }
 }
 t.restore()
}
