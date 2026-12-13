import {drawLumi} from './People.ts'
export const worlds=['Pfirsichhain','Nebeltal','Sternensee','Auroragipfel'];
let islands:HTMLImageElement|undefined;
type C=CanvasRenderingContext2D;
export function island(c:C,x:number,y:number,zone:number,on:boolean,flower:boolean){
  if(!islands){islands=new Image();islands.src='./sonne/flug.webp'}
  const sprites=islands;
  if(!sprites.naturalWidth)return;
  c.drawImage(sprites,on||flower?627:0,205,627,252,x-30,y-9,60,24);
}
export function spirit(c:C,x:number,y:number,t:number,form:number,flip=false,air=false){
  c.save();c.translate(x,y);c.scale(.79,.79)
  drawLumi(c,0,0,air?(flip?'left':'right'):'down',air?Math.floor(t*14):0,t*60,form,air)
  c.restore();
}
export function sparks(c:C,t:number,win:boolean){
  for(let i=0;i<(win?60:14);i++){
    const x=(i*71+Math.sin(t+i)*4+6)%192, y=(i*33+220-(t*(win?24:4))%220)%220;
    c.fillStyle=i%2?'#fffbb0':'#fff9e8';
    c.beginPath();c.arc(x,y,.6+.3*Math.sin(t*3+i*8),0,2*Math.PI);c.fill();
  }
}
