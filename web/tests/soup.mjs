import assert from 'node:assert/strict'
import {freshState,migrateOrValidate,advanceWateredCrops} from '../src/core/state.ts'
import {soupStatus,checkSoup,plantSoup} from '../src/core/soup.ts'
import {requiredLP} from '../src/core/year.ts'
import {approachPath} from '../src/garden/walk.ts'
assert.deepEqual([0,1,2,3].map(requiredLP),[1,4,8,0])
const s=freshState()
assert(plantSoup(s))
assert(!plantSoup(s))
assert.equal(soupStatus(s).plants.length,6)
for(const p of soupStatus(s).plants)p.moisture=3
for(let i=0;i<3;i++){
 assert.equal(soupStatus(s).ripe,0)
 advanceWateredCrops(s)
}
assert.equal(soupStatus(s).ripe,6)
assert(checkSoup(s,6,1200))
s.farm32.basket.carrot=6
s.levels[0].stars[0]=3
assert(checkSoup(s,6,1200))
s.levels[0].stars[1]=1
assert(checkSoup(s,5,1200))
assert(checkSoup(s,6,1100))
assert.equal(checkSoup(migrateOrValidate(s),6,1200),'')
s.soup='served'
assert(checkSoup(migrateOrValidate(s),6,1200))
const clear=(x,y)=>x>0&&x<500&&y>0&&y<430&&!(x>=192&&x<320&&y<128)
for(let i=0;i<100;i++){
 const path=approachPath({x:98,y:77},{x:350+i%43,y:69+i%30},clear)
 const end=path.at(-1)
 assert(Math.hypot(end.x-350-i%43,end.y-69-i%30)<40)
 assert(path.some(p=>p.y>128))
}
console.log('Soup, saved progress, LP thresholds, 100 detours OK')
