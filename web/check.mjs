import assert from 'node:assert/strict';
import {createTaskGenerator} from './src/core/taskGen.js';
import {freshState, saveState, loadState, addRetryEntry, clearRetryEntry, advanceRetryEntry, todayKey} from './src/core/state.ts';
import {matchField, diagnoseWrongField} from './src/core/mathEval.ts';

let seed=47;
Math.random=()=> (seed=seed*16807%2147483647)/2147483647;
const state=freshState();
const bank=state.levels.map(()=>({tasks:Array.from({length:5},()=>[{name:'Test',ask:'bank'}])}));
const gen=createTaskGenerator(()=>bank,()=>state);
let count=0;
for(let li=0;li<21;li++) for(let si=0;si<5;si++) {
  for(let tier=1;tier<=3;tier++) for(let i=0;i<100;i++){
    const q=gen.pickFreshTask(li,si,tier);
    assert.equal(q.dynamic,gen.hasDynamicGen(li,si));
    if(!q.dynamic) break;
    count++;
    assert.doesNotMatch([q.ask,q.sol,q.hint,q.art].join(''),/NaN|undefined|Infinity/);
    for(const field of q.f) assert(matchField(field,String(field.v??field.val)),q.ask);
  }
}
assert.equal(count,29400);
for(let i=0;i<1000;i++){
  const garden=gen.pickFreshTask(8,3,3);
  const [area,perimeter]=garden.ask.match(/<b>\d+/g).map(s=>Number(s.slice(3)));
  const [a,b]=garden.f.map(f=>f.v);
  assert(a<b && a*b===area && 2*(a+b)===perimeter);
  const bed=gen.pickFreshTask(1,2,3);
  const [percent,price,fee]=bed.ask.match(/\d+/g).map(Number);
  assert.equal(bed.f[0].v,price-price*percent/100+fee);
  const bus=gen.pickFreshTask(7,3,3);
  const [x,p,y,r,z]=bus.ask.match(/\d+/g).map(Number);
  assert.equal(bus.f[0].v,(r-p)/(y-x));
  assert.equal(bus.f[1].v,p+(z-x)*(r-p)/(y-x));
}
const f={kind:'f',v:'1/10',label:'Vollständig gekürzter Bruch'};
for(const answer of ['10/100','0,10','1/0','10%']) assert(!matchField(f,answer));
assert(matchField(f,'1/10'));
assert.match(diagnoseWrongField(f,'10/100'),/Teile/);
assert(matchField({...f,label:'Wert'},'10/100'));
assert(!matchField({kind:'n',v:33.33},'33,34'));
assert(matchField({kind:'n',v:33.33},'33,33'));
addRetryEntry(state,0,0);
assert(clearRetryEntry(state,0,0));
assert(!clearRetryEntry(state,0,0));
assert.equal(advanceRetryEntry(state,0,0),'none');
state.farm32.retryQueue[0].nextDue=todayKey();
assert.equal(advanceRetryEntry(state,0,0),'mastered');
let raw;
globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>raw=v};
state.levels[0].stars[1]=2;
saveState(state);
assert.equal(loadState().levels[0].stars[1],2);
raw='{';
loadState();
saveState(freshState());
assert.equal(raw,'{');
console.log('OK: 29400 generated tasks, 3000 transfer checks, input, review and storage tests');

import {puzzle, routes, evaluate, guide} from './src/core/sky.ts';
for(let level=0;level<16;level++){
  const p=puzzle(level), all=routes(p.rows);
  assert.equal(all.length,27);
  const good=all.filter(path=>evaluate(p,path,false,0).won);
  assert.equal(good.length,1);
  assert.equal(evaluate(p,good[0],false,0).stars,3);
  assert.equal(evaluate(p,good[0],false,1).stars,2);
  assert.equal(evaluate(p,good[0],true,0).stars,1);
  for(const path of all){
    assert(evaluate(p,path,false,0).values.every(Number.isInteger));
    for(let i=0;i<3;i++){
      const prefix=path.slice(0,i);
      const hint=guide(p,prefix);
      if(!hint.back)assert.equal(hint.next,good[0][i]);
      else assert.deepEqual(prefix.slice(0,-hint.back),good[0].slice(0,i-hint.back));
    }
  }
}
console.log('OK: 16 sky puzzles, 432 routes, hints and scores');

import {summerTasks,summerState,checkSummer} from './src/core/summer.ts';
for(let variant=0;variant<3;variant++){
  const w=3+variant, length=120+20*variant,kids=16+4*variant;
  const tasks=summerTasks(variant);
  const expected=[2*w,200/20,25,length/20+1,length,Math.ceil(length/25),kids/4,kids/16,kids/2,8*w,2*w,(64*w+30)/10];
  assert.deepEqual(tasks.map(t=>t.answer),expected);
  for(const task of tasks){
    assert.equal(checkSummer(task,String(task.answer).replace('.',',')),'');
    assert(checkSummer(task,String(task.answer+.01)));
    assert(checkSummer(task,''));
    assert(checkSummer(task,'Infinity'));
    if(task.options)assert.equal(task.options.filter(o=>parseInt(o)===task.answer).length,1);
  }
}
assert.deepEqual(summerState({scores:[2,1,3,7],plan:5,house:'invalid'}).scores,[2,1,3]);
const festival=freshState();
festival.summer=summerState({scores:[3,2,1],house:'Wolkenburg'});
assert.equal(summerState(festival.summer).house,'Wolkenburg');
console.log('OK: 36 summer tasks, number formats and reloading');
