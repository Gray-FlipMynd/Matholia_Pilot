export const worlds=['Pfirsichhain','Nebeltal','Sternensee','Auroragipfel'];
const image=(name:string)=>{
  const img=new Image();
  img.src=name==='flug'?'./sonne/flug.webp':'./sonne/fest.webp';
  return img;
};
let sheets:HTMLImageElement[]|undefined;
export function skyArt(){
  return sheets??=[image('flug'),image('fest')];
}
type C=CanvasRenderingContext2D;
export function island(c:C,x:number,y:number,zone:number,on:boolean,flower:boolean){
  const [sprites]=skyArt();
  if(!sprites.naturalWidth)return;
  c.drawImage(sprites,on||flower?627:0,205,627,252,x-30,y-9,60,24);
}
export function spirit(c:C,x:number,y:number,t:number,form:number,flip=false,air=false){
  const [sprites,fox]=skyArt();
  if(!sprites.naturalWidth||!fox.naturalWidth)return;
  c.save();
  c.translate(x,y);
  if(flip)c.scale(-1,1);
  if(air)c.drawImage(sprites,0,627,627,627,-21,-32,42,42);
  else if(form>=3)c.drawImage(sprites,627,627,627,627,-17,-30,34,34);
  else c.drawImage(fox,627,0,627,627,-16,-28,32,32);
  if(form){
    c.fillStyle=['','#45724a','#995118','#455c99','#9f4165'][form];
    c.strokeStyle='white';c.lineWidth=.9;
    for(let i=0;i<form;i++){
      const dx=(i-(form-1)/2)*5;
      c.beginPath();c.arc(dx,2,1.9,0,2*Math.PI);c.fill();c.stroke();
    }
  }
  c.restore();
}
export function sparks(c:C,t:number,win:boolean){
  for(let i=0;i<(win?60:14);i++){
    const x=(i*71+Math.sin(t+i)*4+6)%192, y=(i*33+220-(t*(win?24:4))%220)%220;
    c.fillStyle=i%2?'#fffbb0':'#fff9e8';
    c.beginPath();c.arc(x,y,.6+.3*Math.sin(t*3+i*8),0,2*Math.PI);c.fill();
  }
}
