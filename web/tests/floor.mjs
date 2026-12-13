import assert from 'node:assert/strict'
import {isFloor} from '../src/core/summer.ts'

// Independent oracle: slide each valid rectangle over every possible origin.
let tested=0,accepted=0
for(const columns of [4,5,6]){
  const length=columns-1
  const allowed=new Set()
  for(const [w,h] of [[length,2],[2,length]]){
    for(let x=0;x<=columns-w;x++)for(let y=0;y<=3-h;y++){
      let mask=0
      for(let dx=0;dx<w;dx++)for(let dy=0;dy<h;dy++)
        mask|=1<<(x+dx+columns*(y+dy))
      allowed.add(mask)
    }
  }
  for(let mask=0;mask<2**(3*columns);mask++){
    const tiles=new Set()
    for(let j=0;j<3*columns;j++)if(mask&(1<<j))tiles.add(j)
    const result=isFloor(tiles,columns)
    assert.equal(result,allowed.has(mask),'columns='+columns+' mask='+mask)
    tested++
    if(result)accepted++
  }
}
console.log({tested,accepted})
