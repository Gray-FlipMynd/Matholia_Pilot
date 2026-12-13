type Point={x:number,y:number}
// Walk on a half-tile grid. Prefer a place beside the speaker over standing on their feet.
export function approachPath(from:Point,to:Point,clear:(x:number,y:number)=>boolean){
 const cell=(n:number)=>Math.floor(n/16)*16+8
 type Node=Point&{prev?:Node}
 const start:Node={x:cell(from.x),y:cell(from.y)}, queue=[start], seen=new Set([start.y*512+start.x])
 let best=start, score=Infinity
 for(const p of queue){
  const d=Math.hypot(to.x-p.x,to.y-p.y)
  const cost=Math.abs(d-32)+Math.max(0,22-Math.abs(to.x-p.x))
  if(cost<score){best=p;score=cost}
  if(score<7)break
  for(const [x,y] of [[p.x+16,p.y],[p.x-16,p.y],[p.x,p.y+16],[p.x,p.y-16]]){
   const key=y*512+x
   if(!seen.has(key)&&clear(x,y)&&Math.hypot(x-to.x,y-to.y)>17){
    queue.push({x,y,prev:p});seen.add(key)
   }
  }
 }
 const path:Point[]=[]
 for(let p:Node|undefined=best;p;p=p.prev){
  const [a,b]=path
  if(b&&(a.x===b.x&&a.x===p.x||a.y===b.y&&a.y===p.y))path.shift()
  path.unshift({x:p.x,y:p.y})
 }
 return path
}
