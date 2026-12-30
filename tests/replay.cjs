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
 [0, 53, "aecf0b70320a4964a34a4cfdbab82445d7320b04bfdb7c774c920b0b0f61bf2a"],
 [1, 70, "fd53a2127f2f96d41a8b5ece0b065b69c41a9ffe9dd7b905c3bd888f627e7b7a"],
 [2, 120, "e7976bcfc6ab1830e7262fc8d4aa572a9bbee2018e4164b1f08a9ea1587d37d2"],
 [8, 153, "6631ef90280364152206e42d0d6a2342cb477931d4d5bfb5486edd6320ce091a"],
 [10, 197, "71bca0cb7b7187e883d75eaa418e63d3b0c62f6219840ccedce26377d0756454"]
])
