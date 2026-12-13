import assert from 'node:assert/strict'
import {readDay,steps,assess,submitDay} from '../src/core/day.ts'
import {freshState,migrateOrValidate} from '../src/core/state.ts'
const s=freshState()
const d=s.dayStory=readDay(null)
assert.deepEqual(readDay({results:['fake'],draft:['<img>']}),d)
for(const [i,answers] of [['6','900','360'],['15'],['450']].entries()){
 const old=JSON.stringify(s)
 const snapshot=JSON.parse(old)
 assert.equal(submitDay(s,i,[]).kind,'empty')
 assert.equal(submitDay(s,i,answers.map(()=>'-40')).kind,'error')
 assert.equal(submitDay(s,i,answers.map(()=> '0x10')).kind,'error')
 assert.equal(d.help,true);d.help=false;assert.deepEqual(s,snapshot)
 const previous=d.results.length
 d.help=i===1
 assert.equal(submitDay(s,i,answers).kind,'right')
 assert.equal(d.results.length,previous+1)
 assert.equal(submitDay(s,i,answers).kind,'stale')
 assert.deepEqual(migrateOrValidate(JSON.parse(JSON.stringify(s))).dayStory,d)
}
assert.deepEqual(d.results,['solo','guided','solo'])
assert.equal(assess(steps[0],['6','900','']).kind,'empty')
assert.equal(assess(steps[0],['6,0','900','360']).kind,'right')
assert.equal(assess(steps[0],['10','900','360']).kind,'error')
assert.equal(assess(steps[2],['0,45']).kind,'error')
assert.equal(submitDay(s,3,[]).kind,'stale')
console.log('Day checks passed')
const prior=freshState()
prior.sun=378
prior.levels[0].stars=[3,3,3,3,0]
prior.summer={scores:[3,2,1],house:'Wolkenburg',plan:0,hints:0,errors:0,replay:0}
prior.skyStars=[3,1,...Array(14).fill(0)]
const upgraded=migrateOrValidate(JSON.parse(JSON.stringify(prior)))
for(const k of ['levels','sun','summer','skyStars'])assert.deepEqual(upgraded[k],prior[k])
assert.deepEqual(upgraded.dayStory,readDay(null))
assert.deepEqual(readDay({draft:['6','900',''],results:[],help:true}).draft,['6','900'])
console.log('Previous save and unfinished recipe passed')
