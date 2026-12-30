// Full-state regression fingerprints including rival scale, attitudes and product pricing.
// No wall clock, browser, or external fixtures. Replay all five companies on save/reload.
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const D=require('../site/genesis.js')
const {createCheckpoint:create}=require('../site/checkpoints.js')
function replay(id){
 let g=id?create(D,id):D.founding(319)
 if(!id){
  assert.ok(D.choose(g,0))
  D.assign(g,5,g.team[0])
  D.start(g,5,2,3)
  D.start(g,0,3,6)
 }else D.setPlan(g,[2,3],100,10,0)
 const hash=createHash('sha256')
 for(let i=0;i<52&&!g.end;i++){
  while(g.queue.length)assert.ok([0,1,2,3].some(k=>D.choose(g,k)))
  if(i%7===0)g=D.restore(JSON.parse(JSON.stringify(g)))
  assert.ok(D.tick(g))
  hash.update(JSON.stringify(g))
 }
 return [id,g.week,hash.digest('hex')]
}
const actual=[0,1,2,8,10].map(replay)
assert.deepEqual(actual,[
 [0, 53, "8df5665bf7d698f368a67272666a0ea1baf1f4c8686bee2027abf87afdf2a90f"],
 [1, 70, "ee09ba097d3539935c964ab3491b5d153b870c7af8dd90e07d77127565d153d9"],
 [2, 120, "8ccf5c573d3a5c070c7d8e4ac8ccaec86bc76351f69dd7b5a599cd4055c7b072"],
 [8, 153, "ca6349d585ac31b167e7bdff8c3f67335903938dd55e732db2bb01e70bfa1a77"],
 [10, 197, "2dc3ae13a0e635d865375a8e00f2dc62da760fb9749708fa915c6a68da03334d"]
])
