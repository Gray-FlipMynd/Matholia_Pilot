import assert from 'node:assert/strict'
import {freshState,migrateOrValidate,totalLP,levelLP,TOTAL_LP_MAX,isLevelOpen} from '../src/core/state.ts'
import {readDay,submitDay} from '../src/core/day.ts'
import {yearState,giftCount} from '../src/core/year.ts'
import {soupStatus} from '../src/core/soup.ts'
import {serveDinner,nextDinner,dinners} from '../src/core/harvest.ts'
const s=freshState()
s.dayStory=readDay(null);s.year=yearState(null)
for(const [i,v] of [['6','900','360'],['15'],['450']].entries()){
 assert.equal(submitDay(s,i,['1','2','3']).kind,'error')
 assert.equal(totalLP(s),i)
 assert.equal(submitDay(s,i,v).kind,'right')
 assert.equal(submitDay(s,i,v).kind,'stale')
 assert.equal(totalLP(s),i+1)
 assert.equal(giftCount(s.year,totalLP(s)),1)
 assert.equal(levelLP(s,0),0)
}
s.farm32.basket.carrot=6
assert(!soupStatus(s).ready)
s.levels[0].stars[0]=1
assert(soupStatus(s).ready)
s.levels[0].stars=[3,3,3,0,0]
assert.equal(totalLP(s),12)
assert(!isLevelOpen(s,1))
s.transfer=[true, false, false]
assert.deepEqual(migrateOrValidate(s).transfer,s.transfer)
const restored=migrateOrValidate(s)
assert.equal(totalLP(restored),12)
for(const l of s.levels)l.stars.fill(3)
assert.equal(totalLP(s),TOTAL_LP_MAX)
for(let mask=0;mask<16;mask++){
 const r=migrateOrValidate(s)
 r.farm32.basket={strawberry:8,carrot:8}
 for(const [i,d] of dinners.entries()){
  const choice=mask>>i&1?'berry':'honey'
  assert(!nextDinner(r).open)
  assert(serveDinner(r,i,choice,String(d.answer)))
  for(const entry of r.year.chapters.slice(0,d.at))entry.steps=[3,3,3]
  assert(nextDinner(r).open)
  const before=JSON.stringify(r)
  for(const bad of ['','-1','1e2','0','Infinity','25%','1.6.0'])assert(serveDinner(r,i,choice,bad))
  assert.equal(JSON.stringify(r),before)
  assert.equal(serveDinner(r,i,choice,String(d.answer).replace('.',',')),'')
  assert(serveDinner(r,i,choice,String(d.answer)))
  assert.equal(Object.values(r.farm32.basket).reduce((a,b)=>a+b),16-2*(i+1))
  assert.deepEqual(migrateOrValidate(r).dinners,r.dinners)
 }
 assert(!nextDinner(r).open)
}
assert.deepEqual(migrateOrValidate({...s,dinners:['berry']}).dinners,[])
s.year.chapters[0].steps=[3,3,3]
assert(serveDinner(s,0,'berry','5'))
assert(serveDinner(s,0,'__proto__','5'))
console.log('Praxis, LP, saves, 16 harvest paths and invalid submissions OK')
import {nextTopic,addRetryEntry,clearRetryEntry} from '../src/core/state.ts'
const w=freshState()
assert.equal(nextTopic(w,0),0)
addRetryEntry(w,0,3)
assert.equal(nextTopic(w,0),3)
assert.equal(nextTopic(w,0,3),0)
assert(clearRetryEntry(w,0,3))
assert(!clearRetryEntry(w,0,3))
assert.equal(nextTopic(w,0),0)
w.levels[0].stars.fill(3)
assert.equal(nextTopic(w,0),0)
assert.equal(nextTopic(w,0,2),3)
console.log('Due and deferred review order OK')
