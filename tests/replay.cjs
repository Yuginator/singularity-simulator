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
 [0, 53, "969def90fc19e0e1a4617e13fc57bb28b520874c5fc7fefadae01caa2f0ba8bb"],
 [1, 70, "9795f6e21283e737bb47676cf4044a521fd1616c53aac1a353f4f348bab900c9"],
 [2, 120, "aeb47c1b670a05765a7d67e16ab092774a7a0bf24cc5886c15da0b7411d07d22"],
 [8, 153, "b7a3a6f631404ccac7ec981fb8f62c6dabbff6cdf0a7a5c9d39fe943153c46c4"],
 [10, 197, "c743ece444279b61b523c734de2aec0d26ccb12135106f6d332a8cf1297735d3"]
])
