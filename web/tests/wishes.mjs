import assert from 'node:assert/strict'
import {freshState,totalLP,migrateOrValidate,advanceWateredCrops} from '../src/core/state.ts'
import {yearState,done,giftCount,seasonOf} from '../src/core/year.ts'
import {wishes,wishStatus,contribute} from '../src/core/wishes.ts'

const start=freshState()
start.year=yearState(null)
start.farm32.tomorrowWeather='breeze'
advanceWateredCrops(start)
assert.equal(wishStatus(start,0).ripe,2)
assert.equal(contribute(start,0),false)
const farm=start.farm32
assert.equal(wishStatus(start,3).action,'water')
for(const plot of Object.values(farm.plots))if(plot.cropId==='carrot')plot.moisture=3
assert.equal(wishStatus(start,3).action,'grow')
advanceWateredCrops(start)
advanceWateredCrops(start)
advanceWateredCrops(start)
assert.equal(wishStatus(start,3).action,'harvest')
farm.basket.carrot=2
assert.equal(wishStatus(start,3).action,'wait')
assert.equal(wishStatus(start,17).action,'seed')
assert.equal(new Set(wishes.map(w=>seasonOf(w.level))).size,4)
for(const {level,crop} of wishes){
 const s=freshState()
 s.year=yearState(null)
 const chapter=s.year.chapters[level]
 s.levels[level].stars=[3,3,2,0,0]
 const b=s.farm32.basket
 b[crop]=3
 chapter.steps=[3,3]
 assert.equal(contribute(s,level),false)
 assert.equal(b[crop],3)
 chapter.steps.push(3)
 assert.equal(done(s.year),1)
 const before=[totalLP(s),s.sun,giftCount(s.year,totalLP(s)),s.water]
 b[crop]=1
 assert.equal(contribute(s,level),false)
 assert.equal(b[crop],1)
 s.farm32.decos['10,4']='bench'
 b[crop]=3
 s.year.selected=(level+2)%21
 assert.ok(contribute(s,level))
 assert.equal(s.farm32.decoInventory.bench,1)
 assert.equal(s.farm32.decos['10,4'],undefined)
 assert.equal(b[crop],1)
 assert.equal(contribute(s,level),false)
 assert.deepEqual([totalLP(s),s.sun,giftCount(s.year,totalLP(s)),s.water],before)
 const restored=migrateOrValidate(JSON.parse(JSON.stringify(s)))
 assert.equal(restored.year.chapters[level].shared,true)
 restored.farm32.basket[crop]=2
 assert.equal(contribute(restored,level),false)
 assert.equal(restored.farm32.basket[crop],2)
 chapter.steps=[]
 assert.ok(!yearState(s.year).chapters[level].shared)
}
console.log(wishes.length,'garden wishes: start, standard ending, late gift, duplicate, save, LP and resources OK')
