// Each jump acts on the previous total. Integer arithmetic avoids rounding ambiguity.
export type Op = [string,number];
export type Puzzle = {start:number; target:number; rows:Op[][]};
export function apply(value:number,[symbol,n]:Op){
  switch(symbol){
    case '+':return value+n;
    case '−':return value-n;
    case '×':return value*n;
    case ':':return value/n;
    case '%':return value*n/100;
    default:throw Error('Unknown stone');
  }
}
export function trace(p:Puzzle,path:number[]){
  const values=[p.start];
  path.forEach((col,row)=>values.push(apply(values[row],p.rows[row][col])));
  return values;
}
export function routes(rows:Op[][],prefix:number[]=[]):number[][]{
  return prefix.length===rows.length?[prefix]:rows[prefix.length].flatMap((_,i)=>routes(rows,[...prefix,i]));
}
export function evaluate(p:Puzzle,path:number[],help:boolean,retries:number){
  const values=trace(p,path);
  const delta=p.target-values[values.length-1];
  const won=path.length===p.rows.length && !delta;
  return {values,delta,won,stars:won?(help?1:retries?2:3):0};
}
export function guide(p:Puzzle,path:number[]){
  const solution=routes(p.rows).find(r=>evaluate(p,r,false,0).won)!;
  const mismatch=path.findIndex((v,i)=>v!==solution[i]);
  return {back:mismatch<0?0:path.length-mismatch, next:solution[path.length]};
}
export function puzzle(level:number):Puzzle{
  let seed=137147+level*99733;
  const pick=<T>(a:T[])=>a[Math.floor(((seed=seed*16807%2147483647)/2147483647)*a.length)];
  const shuffle=(a:Op[])=>{const b=[...a];return a.map(()=>b.splice(pick(b.map((_,i)=>i)),1)[0])};
  for(let attempt=0;attempt<500;attempt++){
    const start=level<8?pick([4,6,8,10]):pick([40,80,120,160]);
    const plus=():Op[]=>shuffle([['+',pick([1,3,5])],['+',pick([2,4,6])],['−',pick([1,2,4])]]);
    const times=():Op[]=>shuffle([['×',2],['×',3],['+',pick([3,5,7])]]);
    const rows:Op[][]=level<4?[plus(),plus(),plus()]:
      level<8?[plus(),times(),plus()]:
      level<12?[shuffle([[':',2],[':',4],[':',8]]),plus(),times()]:
      [shuffle([['%',25],['%',50],['%',75]]),times(),plus()];
    const paths=routes(rows);
    const ends=paths.map(r=>trace({start,rows,target:0},r).at(-1)!);
    const valid=ends.filter((v,i)=>v>0&&v<200&&ends.indexOf(v)===ends.lastIndexOf(v)
      && (level>=4||v>start)&&trace({start,rows,target:v},paths[i]).every(x=>x>=0)
      && (level<4||paths[i].some((c,j)=>rows[j][c][0]==='×')));
    if(valid.length){
      const target=pick(valid);
      if(level===0)rows[1].reverse();
      else rows[level%3].push(rows[level%3].shift()!);
      return {start,rows,target};
    }
  }
  throw Error('No unique route');
}
