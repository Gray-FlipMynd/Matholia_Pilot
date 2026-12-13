import assert from 'node:assert/strict'
import * as a from '../src/core/state.ts?tab=a'
import * as b from '../src/core/state.ts?tab=b'
const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
const legacy=a.freshState()
legacy.sun=100
data.set('mathepfad_mobile_v2',JSON.stringify(legacy))
const current=a.loadState(),stale=b.loadState()
assert.equal(current.sun,100)
current.levels[0].stars[0]=1
current.farm32.basket={carrot:6}
current.farm32.ordersDone=2
a.saveState(current)
const good=data.get(a.KEY_SAVE)
stale.farm32.scene={mode:'indoor',x:200,y:90,dir:'down'}
b.saveScene(stale)
b.saveState(stale)
b.replaceSave(b.freshState())
data.set('mathepfad_mobile_v2',JSON.stringify(a.freshState()))
assert.equal(data.get(a.KEY_SAVE),good)
const again=b.loadState()
assert.equal(again.levels[0].stars[0],1)
assert.equal(again.farm32.basket.carrot,6)
assert.equal(again.farm32.ordersDone,2)
again.farm32.scene=stale.farm32.scene
b.saveScene(again)
assert.equal(data.get(a.KEY_SAVE),good)
assert.equal(a.loadState().farm32.scene.mode,'indoor')
a.replaceSave(a.freshState())
assert.equal(a.loadState().farm32.scene,undefined)
console.log('OK: migration, stale close, stale save, legacy write, scene restore and reset')
