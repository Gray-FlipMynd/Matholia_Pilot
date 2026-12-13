import assert from 'node:assert/strict'
import {freshState,migrateOrValidate,advanceWateredCrops} from '../src/core/state.ts'
import {plantSoup,soupStatus} from '../src/core/soup.ts'
const s=freshState()
const f=s.farm32
const p=f.plots['4,6']
p.stage=0
p.moisture=3
s.soup='planted'
for(const [stage,moisture] of [[1,2],[2,1],[3,0],[3,0]]){
 f.tomorrowWeather='sunny'
 advanceWateredCrops(s)
 assert.deepEqual([p.stage,p.moisture],[stage,moisture])
 assert.deepEqual(migrateOrValidate(JSON.parse(JSON.stringify(s))).farm32.plots['4,6'],p)
}
s.daily.count=1
f.tomorrowWeather='rain'
advanceWateredCrops(s)
assert.deepEqual([p.stage,p.moisture],[3,3])
advanceWateredCrops(s)
assert.deepEqual([p.stage,p.moisture],[4,0])
for(const wet of [true,false]){
 const old=freshState()
 const q=old.farm32.plots['4,6']
 delete q.moisture
 q.wet=wet
 const converted=migrateOrValidate(old).farm32.plots['4,6']
 assert.equal(converted.moisture,wet?3:0)
 assert(!('wet' in converted))
}
const meal=freshState()
plantSoup(meal)
assert.equal(meal.water,6)
assert(soupStatus(meal).plants.every(c=>c.moisture===0))
meal.farm32.tomorrowWeather='sunny'
advanceWateredCrops(meal)
assert(soupStatus(meal).plants.every(c=>c.stage===1&&c.moisture===0))
console.log('Water charges, drought, rain, ripeness, old saves and soup OK')
