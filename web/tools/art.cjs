// Sonnenwinkel · original 96 x 96 pixel tiles. Drawn back to front.
const fs=require('fs'), z=require('zlib');
const N=96, sheet=Buffer.alloc(288*288*4);
let tile,rand;
const ink='422631',shade='603136',bark='85412d',oak='b15c33',cut='da8344',honey='f6b953',lit='ffdf8a',
 white='fff4cb',sky='96e2dc',jade='25615b',teal='388d78',mint='7eca8d',
 pine='264837',moss='487536',green='8faa3d',lime='cee563',wine='8e2940',red='d8453f',rose='ff7850',sun='ffbc22';
function r(x,y,w,h,col){
 if(!col)return;
 let v=Number.parseInt(col.slice(0,6)+'ff',16);
 for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)
  if(i>=0&&i<N&&j>=0&&j<N)tile.writeUInt32BE(v,(j*N+i)*4)
}
function l(x,y,a,b,c,w=1){
 const n=Math.max(Math.abs(a-x),Math.abs(y-b),1);
 for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
}
function e(x,y,a,b,c){
 for(let j=-b;j<=b;j++){let v=Math.round(a*Math.sqrt(1-(j/(b+.35))**2));r(x-v,y+j,2*v+1,1,c)}
}
function edge(x,y,w,h,body,border=ink){
 r(x,y,w,h,border);r(x+1,y+1,w-2,h-2,body)
}
function poly(c,...p){
 for(let y=0;y<N;y++){
  let xs=[];
  for(let i=0;i<p.length;i+=2){let j=(i+2)%p.length;
   if((p[i+1]>y)!==(p[j+1]>y))xs.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]))}
  xs.sort((a,b)=>a-b);for(let n=0;n<xs.length;n+=2)r(Math.round(xs[n]),y,Math.round(xs[n+1])-Math.round(xs[n])+1,1,c)
 }
}
function plank(x,y,w,h,v=false,deep=false){
 edge(x,y,w,h,deep?bark:oak);r(x+1,y+1,w-3,h-3,deep?oak:cut);
 r(x+1,y+1,w-2,1,deep?cut:honey);r(x+1,y+1,1,h-3,deep?cut:honey);
 const a=v?h:w,b=v?w:h;
 for(let i=0;i<a*b/20;i++){
  const m=2+Math.floor(rand()*(a-5)),n=2+Math.floor(rand()*(b-4)),len=Math.min(a-1-m,1+Math.floor(rand()*6));
  r(x+(v?n:m),y+(v?m:n),v?1:len,v?len:1,[deep?bark:oak,deep?cut:honey,bark][i%3])
 }
 if(w>12&&h>=6)for(let k of [x+3,x+w-5]){r(k,y+3,2,2,bark);r(k,y+2,1,1,lit)}
}
function oval(x,y,a,b,c1,c2,c3){
 e(x,y,a,b,ink);e(x,y,a-1,b-1,c1);e(x-1,y-1,a-2,b-2,c2);if(c3)e(x-1,y-2,a-3,b-3,c3)
}
function leaf(x,y,d=-1){
 l(x,y,x+d*5,y-3,pine,3);l(x,y-1,x+d*4,y-4,moss,3);l(x,y-1,x+d*4,y-4,green);r(x+(d<0?-4:4),y-4,2,1,lime)
}
function apple(x,y,a=3){
 e(x,y,a,a,ink);e(x,y,a-1,a-1,wine);e(x-1,y-1,a-2,a-2,red);r(x-1,y-1,2,2,rose);r(x-1,y-2,1,1,white);r(x,y-a,1,2,bark);r(x+1,y-a-1,2,2,moss);r(x+2,y-a-1,2,1,lime)
}
function daisy(x,y,c=white){r(x-2,y-1,5,3,c);r(x-1,y-2,3,5,c);r(x-1,y,3,2,cut);r(x,y,2,1,sun)}
function pot(x,y){
 oval(x,y-4,7,5,bark,oak,cut);edge(x-8,y-10,17,5,oak);r(x-7,y-9,15,1,honey);r(x-5,y-7,2,5,rose);
 for(let i=-1;i<2;i++){let b=x+i*5,d=y-11-(i===0?5:1);l(b,d,x,y-9,pine,2);leaf(b,d+2,i===1?1:-1);daisy(b,d-1,i?white:sun)}
}
function wheel(x,y,a){
 e(x,y,a,a,ink);e(x,y,a-1,a-1,bark);e(x-1,y-1,a-2,a-2,cut);e(x,y,a-3,a-3,ink);
 for(let i=0;i<8;i++){const t=i*Math.PI/4;l(x,y,x+Math.cos(t)*(a-3),y+Math.sin(t)*(a-3),oak,2)}
 oval(x,y,4,4,bark,honey,lit);r(x-1,y-1,2,2,shade)
}
function crate(x,y){
 edge(x,y,24,14,bark);
 for(let i=0;i<3;i++)apple(x+5+7*i,y-2,4);
 for(let i=0;i<4;i++)apple(x+3+6*i,y+1);
 plank(x-1,y+2,26,6);plank(x-1,y+8,26,6,false,true);
 for(let j of [0,20]){edge(x+j,y+1,4,13,cut);r(x+j+1,y+2,1,2,lit)}
}
function pennants(x,y,a,b,n){
 let prev=0;
 for(let j=0;j<=a;j++){let d=Math.round(4*j*(a-j)*b/a/a);r(x+j,y+d,1,2,ink);prev=d}
 for(let i=0;i<n;i++){let j=Math.round((i+.5)*a/n),v=x+j,w=y+Math.round(4*j*(a-j)*b/a/a)+1;
  poly(ink,v-4,w,v+4,w,v,w+9);poly([sun,red,teal,rose][i%4],v-3,w,v+3,w,v,w+7);r(v-2,w,4,1,[lit,rose,mint,lit][i%4])}
}
function lamp(x,y){
 l(x,y-6,x,y,bark);edge(x-4,y,9,10,honey);r(x-2,y+2,5,6,sun);r(x-2,y+1,3,6,white);edge(x-5,y,11,3,cut);r(x-2,y+9,6,2,bark)
}
function awning(){
 // Linen with sunlit folds, rolled scallops and a narrow stitched hem.
 for(let j=0;j<21;j++){
  const left=14-Math.round(j*.35),right=82+Math.round(j*.35);
  r(left-2,18+j,right-left+5,1,ink);
  for(let i=0;i<9;i++){
   let x=Math.round(left+(right-left+1)*i/9),w=Math.round(left+(right-left+1)*(i+1)/9)-x;
   const cols=i%2?[white,'fffbe1','ebc589','c38454']:['ec4b40',rose,'bb3441',wine];
   r(x,18+j,w,1,cols[j<3?2:j>17?1:0]);r(x,18+j,1,1,cols[2]);r(x+1,18+j,1,1,cols[1]);r(x+w-1,18+j,1,1,cols[2])
  }
 }
 for(let i=0;i<9;i++){
  const x=8+i*9,cols=i%2?['b57b50','efbe7b',white]:[wine,'b92e40',red];
  e(x+4,40,5,6,ink);e(x+4,40,4,5,cols[0]);e(x+4,40,4,3,cols[1]);r(x,37,9,4,cols[1]);r(x,36,9,2,cols[2]);r(x+1,41,7,1,cols[2]);r(x,37,9,1,i%2?white:'ff9472')
 }
 plank(13,15,71,5,false,true)
}
function badge(){
 // carved apple medallion
 for(let x of [39,57]){leaf(x,17,x===57?1:-1);leaf(x,20,x===57?1:-1)}
 oval(48,17,14,13,shade,oak,honey);e(48,17,11,10,bark);e(48,17,10,9,white);
 for(let x of [45,51]){e(x,18,5,6,wine);e(x,17,4,5,red)}
 r(46,16,6,7,red);e(44,16,2,2,rose);r(43,15,2,2,white);r(49,20,3,2,rose);l(48,14,46,9,bark,2);leaf(49,12,1)
}
function bottle(x,y,col=sun,cap=red){
 edge(x-2,y-14,6,6,sky,jade);edge(x-4,y-10,10,11,sky,jade);r(x-3,y-8,8,8,col);r(x-3,y-9,8,1,lit);r(x-3,y-10,1,8,white);r(x-2,y-15,6,3,ink);r(x-2,y-14,6,1,cap);
 r(x-1,y-7,5,4,white);r(x,y-6,3,2,cap);r(x-1,y-12,1,3,white)
}
function stand(){
 for(let x of [17,71])plank(x,27,8,57,true,true);
 edge(23,31,50,33,shade);r(25,34,46,27,'532d30');
 for(let i=0;i<7;i++)r(25+i*7,42,5,18,'713835');
 plank(22,51,52,5,false,true);
 for(let x of [29,35,59,65]){edge(x-2,45,5,6,x<40?teal:cut);r(x-1,45,2,4,x<40?sky:honey)}
 r(24,38,47,10,'351e25');
 for(let i=0;i<6;i++)plank(18+i*10,62,11,20,true,i%2===1);
 plank(16,77,64,6,false,true);plank(13,59,70,7);
 // green inset panel, inlaid brass diamonds
 edge(33,67,30,11,oak);edge(34,68,28,9,jade,bark);r(36,69,24,1,teal);
 for(let x of [38,57]){l(x-1,72,x+1,72,honey,2);r(x,71,2,4,honey)}
 e(48,72,6,5,lit);apple(48,72,4);
 awning();badge();
 lamp(16,46);lamp(80,46);
 for(let x of [26,32,38])apple(x,57,3);
 apple(31,53,4);edge(22,58,21,3,oak);r(23,58,19,1,lit);
 bottle(48,59);bottle(59,59,'ed6551',green);
 // glass with bent straw
 edge(66,52,7,8,sky,jade);r(67,54,5,5,sun);r(67,53,1,5,white);l(70,54,72,48,rose);r(72,48,3,1,red);
 crate(6,72);pot(83,86);
 // menu board with a chalk drawing of a drink
 plank(62,67,3,20,true);plank(74,67,3,20,true);edge(60,65,19,19,cut);edge(62,67,15,15,'27443e',bark);
 r(65,72,8,2,white);r(66,74,6,6,white);r(67,75,4,4,sun);l(69,75,72,69,rose);r(72,69,3,1,rose);r(64,70,2,1,lit)
}
function bouquet(){
 for(let [x,y,a] of [[48,24,12],[26,36,10],[70,35,10],[39,48,9],[58,49,9]]){
  l(x,y,x+(48-x)/3,71,pine,4);l(x+1,y,x+(48-x)/3+1,70,green,1);
  for(let d of [-1,1]){leaf(x+d*2,y+14,d);leaf(x+d*3,y+17,d)}
  for(let i=0;i<12;i++){
   const t=i*Math.PI/6,X=x+Math.round(Math.cos(t)*a*.79),Y=y+Math.round(Math.sin(t)*a*.79);
   e(X,Y,4,4,bark);e(X,Y-1,3,3,sun);e(X-1,Y-2,2,2,lit);r(X,Y,2,2,honey)
  }
  oval(x,y,Math.round(a*.64),Math.round(a*.64),shade,bark,oak);
  for(let j=-3;j<=3;j+=2)for(let k=-3;k<=3;k+=2)r(x+j,y+k,1,1,shade)
 }
 for(let j=0;j<8;j++){leaf(23+j*7,65,j%2?1:-1);leaf(25+j*7,68,j%2?1:-1)}
 for(let i=0;i<7;i++)plank(20+8*i,65,9,19,true,i%2===0);
 plank(17,63,63,7);plank(19,79,59,6,false,true);for(let i=0;i<6;i++)daisy(25+9*i,65,i%2?white:rose);
 oval(48,75,9,7,bark,oak,lit);daisy(48,74,white)
}
function wagon(){
 l(66,72,87,41,ink,5);l(67,73,88,42,cut,2);edge(82,39,12,6,bark);r(83,40,9,1,lit);
 plank(16,64,54,8,false,true);
 for(let i=0;i<4;i++){let x=19+i*13;oval(x,48,10,10,shade,red,rose);leaf(x,40,1)}
 for(let y of [48,57]){plank(9,y,64,10);r(10,y+2,61,6,wine);r(11,y+2,60,4,red);r(12,y+2,58,1,rose)}
 for(let x of [12,35,65])plank(x,46,6,23,true);
 for(let x of [23,59])wheel(x,74,11);
 plank(12,13,4,39,true);poly(ink,14,14,38,18,14,30);poly(teal,16,15,34,18,16,27);daisy(21,20,lit);oval(14,12,3,3,cut,sun,lit);
 for(let x of [25,31,46,55])daisy(x,44,x>43?white:sun)
}
function star(x,y){
 poly(bark,x,y-10,x+3,y-4,x+10,y-3,x+5,y+2,x+6,y+9,x,y+5,x-6,y+9,x-5,y+2,x-10,y-3,x-3,y-4);
 poly(sun,x,y-8,x+2,y-3,x+8,y-2,x+4,y+2,x+5,y+7,x,y+4,x-5,y+7,x-4,y+2,x-8,y-2,x-2,y-3);
 l(x,y-5,x,y+3,lit,2);r(x-4,y-2,9,2,white)
}
function fir(){
 plank(43,61,11,23,true,true);
 for(let j=0;j<4;j++){
  const y=70-j*13,a=32-j*5;
  for(let i=0;i<5;i++){
   let x=Math.round(48+(i-2)*a*.4),yy=y-Math.abs(i-2)*2;
   let b=Math.round(a*.29);
   for(let p=0;p<4;p++){
    let c=[ink,pine,jade,teal][p];
    poly(c,48,yy-28,x+b-p,yy-4-p*2,x,yy+1-p*2,x-b+p,yy-4-p*2)
   }
   for(let h=-2;h<3;h++)l(x+h*2,yy-8-Math.abs(h),x+h*2+Math.sign(h),yy-5-Math.abs(h),h===-1?white:sky)
  }
  for(let t=-a+6;t<=a-6;t++){
   let yy=Math.round(y-10-6*t*t/(a*a));
   r(48+t,yy,1,1,honey);if(!(t%6))r(48+t,yy,2,2,white);
   if(!((t+6*j)%14))oval(48+t,yy+4,3,3,wine,(j+t)%3?red:sun,lit)
  }
 }
 star(48,13);
 for(let [x,y,a,c] of [[22,68,17,red],[57,64,20,teal],[43,73,12,oak],[68,73,13,rose]]){
  edge(x,y,a,a,c);edge(x-1,y,a+2,5,c);r(x+1,y+1,a-2,1,white);r(x+Math.floor(a/2)-1,y,3,a,lit);
  for(let d of [-1,1])oval(x+Math.floor(a/2)+d*3,y-2,3,2,oak,honey)
 }
}
function theatre(){
 plank(13,25,70,56,true,true);edge(17,30,62,46,'27344f');r(19,43,58,27,'385482');
 for(let i=0;i<19;i++)r(22+rand()*53,37+rand()*26,2,1,white);
 e(54,44,7,7,lit);e(57,42,6,6,'385482');
 for(let d of [-1,1]){
  let x=48+d*30;plank(x-3,19,7,65,true);
  for(let j=0;j<4;j++){
   let a=x-d*6*j;
   for(let y=30;y<=67;y++){let b=x+(a-x)*Math.abs(55-y)/25;
    r(b-4,y,9,1,ink);r(b-3,y,7,1,wine);r(b-2,y,4,1,red);r(b-2,y,1,1,rose)}
  }
  edge(x-6,52,13,5,honey);r(x-5,53,11,1,lit)
 }
 for(let x=23;x<82;x+=13){oval(x,29,9,7,bark,honey,red);r(x-5,28,11,4,wine)}
 plank(8,21,80,8);for(let x=14;x<86;x+=7)r(x,24,2,2,white);
 oval(48,21,18,11,bark,oak,honey);oval(48,21,15,9,wine,red);star(48,19);
 for(let x of [37,59]){
  let b=x<45;for(let d of [-1,1])oval(x+d*5,b?48:46,3,b?3:7,b?bark:oak,b?cut:white);
  oval(x,54,8,7,bark,b?cut:white);e(x,57,4,3,lit);r(x-1,55,3,2,ink);
  for(let d of [-1,1])r(x+d*4,51,2,3,ink);
  edge(x-6,60,14,9,b?teal:red);r(x-3,61,8,2,white)
 }
 plank(10,65,76,7);edge(14,72,68,11,shade);edge(17,73,62,9,red,bark);plank(11,81,74,5,false,true);
 for(let x=21;x<80;x+=9)daisy(x,76,x%2?lit:white)
}
function easel(){
 plank(45,10,7,67,true,true);
 for(let d of [-1,1]){l(46+d*4,24,45+d*25,81,ink,6);l(47+d*4,24,46+d*25,81,cut,4);l(47+d*4,24,46+d*25,81,honey)}
 plank(15,18,66,50);edge(18,21,60,44,white,bark);r(21,24,54,38,sky);
 e(60,33,7,7,lit);r(26,32,14,3,white);r(30,30,6,3,white);
 poly('56909e',21,49,35,32,46,46,54,38,74,50,74,56,21,56);poly(white,31,37,35,32,40,38,36,36,34,38);
 for(let i=0;i<6;i++)e(25+9*i,51,5,6+i%3,teal);
 r(21,52,54,10,green);poly(sky,35,52,47,52,65,62,41,62);
 for(let i=0;i<11;i++)r(24+i*4,54+rand()*6,3,1,i%2?lit:rose);
 plank(39,14,18,8);plank(10,65,76,7);
 for(let i=0;i<3;i++){edge(16+i*9,59,9,8,[teal,red,sun][i]);r(17+i*9,60,7,2,lit)}
 oval(73,74,15,10,bark,oak,honey);e(77,76,3,2,bark);
 for(let i=0;i<6;i++)e(64+i*4,75-Math.round(Math.sin(.65*i)*6),2,2,[red,rose,sun,teal,jade,white][i]);
 l(62,81,86,57,ink,3);l(63,81,86,58,cut);l(83,60,86,57,red,2)
}
function mill(){
 poly(ink,34,30,62,30,72,83,24,83);
 for(let y=33;y<82;y++){
  let a=Math.floor((y-29)/5+13);r(48-a,y,2*a,1,oak);r(49-a,y,2*a-4,1,'e8ac73');r(50-a,y,2*a-10,1,white);
  if(y%5===0)r(48-a+rand()*a*1.6,y,4,2,'e6b980')
 }
 plank(24,78,48,6,false,true);plank(27,56,43,6);
 for(let j=0;j<3;j++){
  let y=18+j*7;poly(ink,48,y-9,70,y+8,26,y+8);poly(wine,48,y-7,67,y+7,29,y+7);poly(red,48,y-6,57,y+6,30,y+6);
  for(let k=0;k<4;k++)r(36+k*5,y+2,4,1,rose)
 }
 oval(48,69,8,8,bark,oak,cut);edge(40,69,17,14,bark);r(42,68,13,14,oak);for(let j=0;j<3;j++)r(44+4*j,68,1,14,bark);r(51,74,2,2,lit);
 for(let x of [36,60]){edge(x-3,45,7,9,jade);r(x-2,46,3,4,sky);r(x-4,53,9,2,oak)}
 for(let i=0;i<2;i++)pot(24+i*48,86)
}
function rotor(angle){
 for(let j=0;j<4;j++){
  const t=angle+j*Math.PI/2;
  const pt=(a,b)=>[48+Math.round(a*Math.cos(t)-b*Math.sin(t)),39+Math.round(a*Math.sin(t)+b*Math.cos(t))];
  const seg=(x,y,u,v,c)=>l(...pt(x,y),...pt(u,v),c);
  poly(ink,...pt(0,-2),...pt(37,-2),...pt(37,3),...pt(0,3));
  poly(white,...pt(11,1),...pt(36,1),...pt(36,11),...pt(11,11));
  for(let a=-2;a<3;a++)seg(0,a,37,a,a===-2||a===2?ink:a===-1?honey:bark);
  for(let b=3;b<=11;b++)seg(12,b,36,b,b===11?ink:b===10?cut:white);
  for(let a of [12,18,24,30,36])seg(a,1,a,11,bark);
  seg(12,7,36,7,honey)
 }
 oval(48,39,7,7,shade,oak,cut);oval(48,39,4,4,bark,honey,lit)
}
function tent(){
 e(48,78,40,7,bark);e(48,77,39,6,rose);e(48,76,32,4,lit);
 for(let d of [-1,1]){l(45+d*7,8,46-d*35,78,ink,5);l(46+d*7,8,47-d*35,78,cut,3)}
 poly(ink,48,17,85,78,10,78);poly(jade,48,20,83,77,13,77);
 poly(ink,48,32,68,76,27,76);poly('693538',48,35,65,75,31,75);
 for(let d of [-1,1]){
  poly(teal,48,20,48+d*35,76,48+d*20,71,48+d*7,48);
  l(48+d*3,24,48+d*31,73,mint,2);l(48,25,48+d*18,74,lit,2);
  l(48+d*16,51,48+d*24,53,lit,2)
 }
 pennants(14,31,68,9,8);lamp(49,45);
 oval(38,70,10,6,wine,red,rose);oval(58,70,9,6,oak,sun,lit);
 for(let d of [-1,1]){
  poly(bark,48,74,48+d*13,71,48+d*16,81,48,84);
  poly(white,48,74,48+d*12,71,48+d*14,79,48,82);
  l(48+d*3,76,48+d*10,74,cut);l(48+d*3,78,48+d*10,76,cut)
 }
 pot(81,85)
}
function bath(){
 const stone=(x,y,a,b)=>oval(x,y,a,b,'495462','819396','c7cfb6');
 stone(48,78,22,6);stone(48,74,16,5);edge(39,49,19,25,'758584');r(41,49,13,24,'a7b3a5');r(42,49,3,24,'e0dfba');
 for(let y of [70,55])stone(48,y,12,4);stone(48,46,28,12);stone(48,43,32,10);
 e(48,42,28,7,jade);e(48,43,26,6,'479ca7');e(50,44,23,4,sky);
 r(39,41,11,1,white);r(48,45,10,1,white);
 for(let d of [-1,1]){
  let x=48+d*19,y=d<0?34:37,c=d<0?red:'367591';
  l(x,y,x+d*14,y-8,ink,4);l(x,y,x+d*14,y-8,c,2);
  r(x-1,y+4,2,6,bark);r(x+3,y+4,2,6,bark);
  oval(x,y,10,7,shade,c,white);oval(x+d*3,y-1,7,4,shade,c,d<0?rose:sky);oval(x-d*5,y-7,7,7,shade,c,d<0?rose:sky);
  e(x-d*7,y-8,2,2,ink);r(x-d*7,y-9,1,1,white);poly(bark,x-d*10,y-8,x-d*17,y-5,x-d*10,y-3);r(x-d*13-1,y-6,4,2,sun)
 }
 for(let i=0;i<5;i++){for(let d of [1,-1])leaf(27+42*(i%2)+i,83-i,d);daisy(22+(i%2)*41+i*2,81-i,i%2?rose:lit)}
}
function draw(k,t=0){
 tile=Buffer.alloc(N*N*4);let seed=2026;rand=()=> (seed=seed*16807%2147483647)/2147483647;
 [bouquet,stand,wagon,fir,theatre,easel,mill,tent,bath][k]();
 if(k===6)rotor(Math.PI*(.25+t/24));
 for(let j=0;j<N;j++)tile.copy(sheet,((Math.floor(k/3)*N+j)*288+(k%3)*N)*4,j*N*4,(j+1)*N*4)
 return tile
}
function int(i){let b=Buffer.alloc(4);b.writeUInt32BE(i);return b}
function png(w,h,pixels){
 const chunk=(k,d)=>{let b=Buffer.concat([Buffer.from(k),d]);return Buffer.concat([int(d.length),b,int(z.crc32(b))])};
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(w),int(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(Buffer.concat(Array.from({length:h},(_,y)=>Buffer.concat([Buffer.of(0),pixels.subarray(y*w*4,(y+1)*w*4)]))))),chunk('IEND',Buffer.alloc(0))])
}
for(let i=0;i<9;i++)draw(i);
fs.writeFileSync('public/hof.png',png(288,288,sheet));
let frames=Buffer.alloc(96*96*4*12);
for(let f=0;f<12;f++)draw(6,f).copy(frames,f*96*96*4);
fs.writeFileSync('public/mill.png',png(96,96*12,frames))
